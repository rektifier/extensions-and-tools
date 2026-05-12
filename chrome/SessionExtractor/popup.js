// ─── Extract cookies from the active tab's domain ───

async function extractCookies() {
  const statusEl = document.getElementById("status");
  const resultsEl = document.getElementById("results");

  statusEl.className = "status info";
  statusEl.textContent = "Extracting cookies...";

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.url) {
      statusEl.className = "status error";
      statusEl.textContent = "Cannot access this tab.";
      return;
    }

    const url = new URL(tab.url);

    // chrome.cookies.getAll can read HttpOnly cookies
    const cookies = await chrome.cookies.getAll({ domain: url.hostname });

    // Also try parent domain (e.g. .preem.se)
    const parts = url.hostname.split(".");
    const parentDomain = parts.length > 2
      ? "." + parts.slice(-2).join(".")
      : "." + url.hostname;

    const parentCookies = await chrome.cookies.getAll({ domain: parentDomain });

    // Merge and deduplicate
    const allCookies = [...cookies];
    for (const pc of parentCookies) {
      if (!allCookies.find(c => c.name === pc.name && c.domain === pc.domain)) {
        allCookies.push(pc);
      }
    }

    if (allCookies.length === 0) {
      statusEl.className = "status error";
      statusEl.textContent = "No cookies found for this domain.";
      return;
    }

    // Sort: session/auth cookies first
    allCookies.sort((a, b) => {
      const aIs = /session|token|auth|sid|jwt/i.test(a.name) ? 0 : 1;
      const bIs = /session|token|auth|sid|jwt/i.test(b.name) ? 0 : 1;
      return aIs - bIs || a.name.localeCompare(b.name);
    });

    const sessionCount = allCookies.filter(c => /session|token|auth|sid|jwt/i.test(c.name)).length;
    statusEl.className = "status success";
    statusEl.textContent = `Found ${allCookies.length} cookies (${sessionCount} session-related).`;

    // Render each cookie with its own copy button
    resultsEl.innerHTML = "";
    for (const cookie of allCookies) {
      const isSession = /session|token|auth|sid|jwt/i.test(cookie.name);

      const div = document.createElement("div");
      div.className = "cookie-item" + (isSession ? " session-cookie" : "");

      const header = document.createElement("div");
      header.className = "cookie-header";

      const nameEl = document.createElement("span");
      nameEl.className = "cookie-name";
      nameEl.textContent = (isSession ? "\u{1F511} " : "") + cookie.name;

      const copyBtn = document.createElement("button");
      copyBtn.className = "copy-btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(cookie.value).then(() => {
          copyBtn.textContent = "Copied!";
          copyBtn.classList.add("copied");
          setTimeout(() => {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("copied");
          }, 1500);
        });
      });

      header.appendChild(nameEl);
      header.appendChild(copyBtn);

      const valueEl = document.createElement("div");
      valueEl.className = "cookie-value";
      valueEl.textContent = cookie.value.substring(0, 120) + (cookie.value.length > 120 ? "..." : "");

      const metaEl = document.createElement("div");
      metaEl.className = "cookie-meta";
      metaEl.textContent = `Domain: ${cookie.domain} | HttpOnly: ${cookie.httpOnly} | Secure: ${cookie.secure}`;

      div.appendChild(header);
      div.appendChild(valueEl);
      div.appendChild(metaEl);
      resultsEl.appendChild(div);
    }

  } catch (err) {
    statusEl.className = "status error";
    statusEl.textContent = `Error: ${err.message}`;
  }
}

// Auto-extract when popup opens
extractCookies();
