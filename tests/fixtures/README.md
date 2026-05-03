# Test Fixtures

This directory contains shared test data used across unit, client, and server tests.

## complex-editor-state.json
Editor state containing all supported custom node types. Used for comprehensive rendering and serialization tests.

## malicious-html.json
XSS injection vectors and malicious payloads. Used for sanitization security tests.

## large-state.json
Large editor state for performance testing. Used to validate memory usage and rendering performance with complex documents.

## Using Fixtures in Tests

Import fixtures in your test files:
```typescript
import complexState from '../fixtures/complex-editor-state.json';
import maliciousHtml from '../fixtures/malicious-html.json';
import largeState from '../fixtures/large-state.json';
```
