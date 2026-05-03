# Contributing to @scottjgilbert/lexical-blog-editor

## Overview

This package contains comprehensive test infrastructure for the Editor and Viewer components across multiple environments:
- **Tier 1**: Unit tests (jsdom)
- **Tier 2**: Client integration tests (jsdom + React)
- **Tier 3**: Server-side rendering tests (Node.js)
- **Tier 4**: Serverless environment tests (AWS Lambda, Vercel)

## Running Tests Locally

```bash
# All Tier 1-2 tests (always works)
pnpm test

# Watch mode for development
pnpm test:watch

# With coverage
pnpm test:coverage

# Server tests (Node.js only)
pnpm test:server

# All tiers (requires Docker for Tier 4)
pnpm test:ci:full
```

## Adding New Tests

1. Determine which tier your test belongs to:
   - Unit tests: `tests/unit/`
   - Client tests: `tests/client/`
   - Server tests: `tests/server/`
   - Serverless tests: `tests/serverless/`
   - Integration tests: `tests/integration/`

2. Create a new `.test.ts` file in the appropriate directory

3. Import fixtures from `tests/utils/fixture-loader.ts`:
   ```typescript
   import { loadComplexEditorState, getXssVectors } from "../utils/fixture-loader";
   ```

4. Follow the test templates in `tests/README.md`

5. Ensure coverage thresholds are met:
   - Unit/Client: 80% lines, 80% functions, 75% branches
   - Server: 75% lines, 75% functions, 70% branches
   - Serverless: 70% lines, 70% functions, 65% branches

## CI/CD Pipeline

All tests are required before merge:
1. `test.yml` runs on every push/PR (Tier 1-2)
2. `test-serverless.yml` runs Tier 3-4 and integration tests
3. `npm-publish.yml` requires all tests to pass before publishing

## Test Fixtures

Use fixtures from `tests/fixtures/` for realistic test data:
- `complex-editor-state.json` - All custom node types
- `malicious-html.json` - XSS and security vectors
- `large-state.json` - Performance testing template

See `tests/fixtures/README.md` for details.

## Questions?

Refer to `tests/README.md` for comprehensive testing documentation.
