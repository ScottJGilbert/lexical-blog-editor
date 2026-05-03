# Testing Guide

This directory contains comprehensive tests for @scottjgilbert/lexical-blog-editor across four tiers of environments.

## Test Tiers

### Tier 1: Unit Tests (`tests/unit/`)

- **Purpose**: Isolated unit tests for individual components, nodes, and utilities
- **Environment**: jsdom (simulated DOM)
- **Run locally**: Yes, always
- **Duration**: ~3 minutes
- **Command**: `pnpm test:unit`
- **Files**: Editor, Viewer, all custom nodes, plugins, utilities

### Tier 2: Client Environment Tests (`tests/client/`)

- **Purpose**: Integration tests validating client-side rendering and component behavior
- **Environment**: jsdom with React lifecycle
- **Run locally**: Yes, always
- **Duration**: ~5 minutes
- **Command**: `pnpm test:client`
- **Files**: Viewer rendering, ComponentProvider context, component overrides

### Tier 3: Server Environment Tests (`tests/server/`)

- **Purpose**: Validate SSR rendering, Node.js constraints, and server-side APIs
- **Environment**: Node.js (limited) + Docker Vercel runtime (full)
- **Run locally**: Limited tests (no window/document APIs)
- **Duration**: ~7 minutes (limited) + ~15 minutes (Docker)
- **Command**: `pnpm test:server` (limited) or `pnpm test:server:docker` (full)
- **Files**: HTML generation, SSR Viewer, sanitization

### Tier 4: Serverless Environment Tests (`tests/serverless/`)

- **Purpose**: Validate Lambda/Vercel runtime constraints, cold-start behavior, filesystem restrictions
- **Environment**: Official AWS Lambda and Vercel runtime containers
- **Run locally**: Requires Docker
- **Duration**: ~20 minutes
- **Command**: `pnpm test:serverless`
- **Files**: Filesystem (/tmp only), module resolution, timeout behavior, memory constraints

## Running Tests Locally

```bash
# Run all Tier 1-2 tests (always works)
pnpm test

# Watch mode for development
pnpm test:watch

# Run specific test file
pnpm exec vitest tests/unit/editor.test.ts

# Run with coverage
pnpm test:coverage

# Run only server tests (Node.js, no Docker)
pnpm test:server

# Run serverless tests (requires Docker)
pnpm test:serverless
```

## Running Tests in CI

```bash
# Fast CI job: Tier 1-2 (before every push)
pnpm test:ci

# Full CI job: All tiers (before every push + before release)
pnpm test:ci:full
```

## Test Fixtures

Fixtures are stored in `tests/fixtures/` and provide test data for complex scenarios:

- **complex-editor-state.json**: Editor state with all supported node types (text, heading, code, table, image, video, etc.)
- **malicious-html.json**: XSS injection vectors and malicious payloads for security testing
- **large-state.json**: Large editor state for performance testing

See individual fixture files for documentation on how to use them.

## Writing New Tests

Follow these patterns when adding new tests:

### Unit Test Template

```typescript
import { describe, it, expect } from 'vitest';
import { YourComponent } from '@/path/to/component';

describe('YourComponent', () => {
  it('should do something specific', () => {
    const result = YourComponent.method(input);
    expect(result).toBe(expectedValue);
  });
});
```

### Client Test Template (with Viewer rendering)

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Viewer } from '@/viewer/client';

describe('Viewer Client Rendering', () => {
  it('should render content in browser', () => {
    render(<Viewer editorState={mockState} />);
    expect(screen.getByText('expected text')).toBeInTheDocument();
  });
});
```

### Server Test Template

```typescript
import { describe, it, expect } from 'vitest';
import { generateHtmlFromNodes } from '@/viewer/server';

describe('Viewer Server Rendering', () => {
  it('should generate HTML without browser APIs', () => {
    const html = generateHtmlFromNodes(mockNodes);
    expect(html).toContain('expected html');
    expect(typeof window).toBe('undefined'); // Verify no browser APIs
  });
});
```

## Coverage Requirements

Minimum coverage targets:

- **Unit & Client**: 80% lines, 80% functions, 75% branches
- **Server**: 75% lines, 75% functions, 70% branches
- **Serverless**: 70% lines, 70% functions, 65% branches

View coverage report: `open coverage/index.html`

## Environment Variables

Tests respect these environment variables:

- `NODE_ENV=test` - Always set in test environments
- `VERCEL_ENV=production` - Set for Vercel runtime tests
- `AWS_LAMBDA_FUNCTION_NAME=test-function` - Set for Lambda tests

## Troubleshooting

### Tests timeout in jsdom

Increase timeout in vitest.config.ts: `test: { testTimeout: 20000 }`

### Docker containers won't start

Ensure Docker is running: `docker ps`

### Import errors with aliases

Check that `vitest.config.ts` has correct `resolve.alias` for your path structure

### Sanitization tests failing

Verify DOMPurify is installed: `pnpm list dompurify`

## Contributing

When adding new tests:

1. Place in appropriate tier directory (unit/client/server/serverless)
2. Name files `component.test.ts` following the source file name
3. Include descriptive test names and comments for complex scenarios
4. Ensure new code maintains coverage thresholds
5. Add fixtures to `tests/fixtures/` if testing complex states

See CONTRIBUTING.md for full guidelines.
