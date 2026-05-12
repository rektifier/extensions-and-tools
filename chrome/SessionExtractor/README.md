# Session Extractor — Chrome Extension

A lightweight Chrome extension that extracts HttpOnly session cookies with one click. Built for workflows where you need to copy session tokens into Postman/Psychic Broccoli/Insomnia/whatever after a login.

## Install

1. Go to `chrome://extensions/` in Chrome
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select the unzipped `session-extractor-extension` folder

## Usage

1. Log in to your site (e.g. Preem with BankID)
2. Click the extension icon in the toolbar
3. Cookies are loaded automatically — click **Copy** on the one you need
4. Paste the value into Postman as a `Cookie` or `Authorization` header

## Supported domains

By default the extension has access to `https://www.mycompany.com/*`. To add more domains (e.g. a test environment), edit `manifest.json`:

```json
"host_permissions": [
  "https://www.mycompany.com/*",
  "https://private-test.mycompany.com/*"
]
```

After editing, go to `chrome://extensions/` and click the reload icon on the extension.

## Why not just use `document.cookie`?

Session tokens are typically set with the `HttpOnly` flag, which blocks JavaScript in the console from reading them. This extension uses Chrome's `chrome.cookies` API which has access to all cookies, including HttpOnly ones.