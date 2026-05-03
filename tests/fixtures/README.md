# Test Fixtures

This directory contains test data and fixtures used across all test tiers.

## Files

### complex-editor-state.json

Complete editor state containing all supported node types:

- Heading (h1)
- Paragraph with formatting (bold, italic)
- List (bullet)
- Code block (JavaScript)
- Link
- Image
- Video
- YouTube embed
- Table row with cells

**Use Case:** Integration tests validating Viewer rendering with complex node combinations. Load with `loadComplexEditorState()`.

### malicious-html.json

Security test vectors organized by category:

- **xssVectors**: 10 XSS injection payloads (img onerror, svg onload, script, etc.)
- **htmlInjectionVectors**: HTML injection attacks (base tag, meta refresh, etc.)
- **validIframes**: Whitelisted iframe URLs (YouTube, Figma, Twitter)
- **invalidIframes**: Blocked iframe URLs with reasons

**Use Case:** Security and sanitization tests. Load with `loadMaliciousHtml()` and access specific categories with helper functions.

### large-state.json

Template for large editor state fixture (1000+ paragraphs).

**Use Case:** Performance testing. Generate with `generateLargeEditorState(paragraphCount)` which creates state dynamically rather than storing large file in git.

## Fixture Loader API

Load fixtures using `tests/utils/fixture-loader.ts`:

```typescript
import {
  loadComplexEditorState,
  loadMaliciousHtml,
  generateLargeEditorState,
  getXssVectors,
  getValidIframeUrls,
  getInvalidIframeUrls,
  getHtmlInjectionVectors,
} from "../utils/fixture-loader";

// Load complex state
const state = loadComplexEditorState();

// Generate large state with 500 paragraphs
const largeState = generateLargeEditorState(500);

// Get security test vectors
const xssVectors = getXssVectors();
const validIframes = getValidIframeUrls();
const invalidIframes = getInvalidIframeUrls();
const injectionVectors = getHtmlInjectionVectors();
```

## Adding New Fixtures

1. Create new JSON file in `tests/fixtures/`
2. Add loader function to `tests/utils/fixture-loader.ts`
3. Document in this README
4. Use in appropriate test tier (unit/client/server/serverless)

**Guidelines:**

- Keep fixture files small (< 100KB each)
- For large data, generate programmatically in fixture-loader.ts
- Store only realistic test scenarios in fixtures
- Comment complex fixtures in README with use cases
