# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

JSON Cleaner is a VS Code extension that replaces all values in JSON structures with default/empty values (strings → "", numbers → 0, booleans → false). Useful for sanitizing JSON data while preserving structure.

## Development Commands

```bash
# Install dependencies
npm install

# Run/debug the extension
# Press F5 in VS Code, or use the "Run Extension" launch configuration
# This opens a new VS Code window with the extension loaded
```

## Testing the Extension

1. Press F5 to launch the Extension Development Host
2. Open a JSON file in the new VS Code window
3. Run command palette (Ctrl+Shift+P) → "Clean JSON"

## Architecture

Single-file extension (`extension.js`) with three functions:

- `activate()` - Registers the `jsonCleaner.cleanJson` command
- `cleanJsonValues(obj)` - Recursively traverses JSON, replacing primitive values
- `getEmptyValue(value)` - Returns empty equivalent for each type (string→"", number→0, boolean→false, null→null)

The extension activates on-demand when the command is invoked and replaces the entire active editor content with the cleaned JSON.
