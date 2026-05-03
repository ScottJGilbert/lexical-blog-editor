import { LexicalEditor, LexicalNode } from "lexical";

/**
 * Creates a minimal editor state JSON for testing.
 * Useful for basic serialization tests.
 */
export const MINIMAL_STATE = {
  root: {
    children: [
      {
        children: [
          {
            detail: 0,
            format: 0,
            mode: "normal",
            style: "",
            text: "Hello world",
            type: "text",
            version: 1,
          },
        ],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1,
      },
    ],
    direction: "ltr",
    format: "",
    indent: 0,
    type: "root",
    version: 1,
  },
};

/**
 * XSS injection vectors for security testing.
 * Tests that sanitization removes malicious payloads.
 */
export const XSS_VECTORS = [
  '<img src="x" onerror="alert(1)">',
  '<svg onload="alert(1)">',
  '<iframe src="javascript:alert(1)">',
  "<script>alert(1)</script>",
  '<div onclick="alert(1)">Click me</div>',
  '<a href="javascript:alert(1)">Link</a>',
  '<body onload="alert(1)">',
  '<input onfocus="alert(1)" autofocus>',
  '<marquee onstart="alert(1)">',
  '<details open ontoggle="alert(1)">',
];

/**
 * Valid iframe URLs that should pass whitelist (YouTube, Figma, Twitter).
 */
export const WHITELISTED_IFRAMES = [
  "https://www.youtube.com/embed/dQw4w9WgXcQ",
  "https://www.figma.com/embed?link_key=abc123",
  "https://platform.twitter.com/embed/Tweet.html?id=1234567890",
];

/**
 * Invalid iframe URLs that should be removed by sanitization.
 */
export const BLOCKED_IFRAMES = [
  "https://evil.com/malware.html",
  "https://phishing.site/credentials",
  "https://attacker.io/payload",
];

/**
 * Helper to create a mock editor state with specific node types.
 * Used for testing complex rendering scenarios.
 */
export function createMockEditorState(nodeTypes: string[] = []): any {
  return {
    root: {
      children: nodeTypes.map((type, idx) => ({
        type,
        key: `node-${idx}`,
        version: 1,
        // Type-specific properties added by calling function
      })),
      type: "root",
      version: 1,
    },
  };
}

/**
 * Helper to generate HTML with specific content for parsing tests.
 */
export function generateTestHtml(
  content: string,
  nodeType: string = "p",
): string {
  return `<${nodeType}>${content}</${nodeType}>`;
}
