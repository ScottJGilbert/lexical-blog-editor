import { describe, it, expect } from "vitest";
import { loadComplexEditorState, generateLargeEditorState } from "../utils/fixture-loader";

describe("Server-Side Rendering", () => {
  it("should not have window object", () => {
    expect(typeof window).toBe("undefined");
  });

  it("should not have document object", () => {
    expect(typeof document).toBe("undefined");
  });

  it("should load editor state on server", () => {
    const state = loadComplexEditorState();
    expect(state).toBeDefined();
    expect(state.root).toBeDefined();
  });

  it("should serialize state to JSON", () => {
    const state = loadComplexEditorState();
    const json = JSON.stringify(state);

    expect(json).toBeDefined();
    expect(typeof json).toBe("string");
    expect(json.length).toBeGreaterThan(0);
  });

  it("should parse JSON back to state", () => {
    const state = loadComplexEditorState();
    const json = JSON.stringify(state);
    const parsed = JSON.parse(json);

    expect(parsed.root).toBeDefined();
    expect(parsed.root.type).toBe("root");
  });

  it("should handle large states", () => {
    const largeState = generateLargeEditorState(100);

    expect(largeState).toBeDefined();
    expect(largeState.root.children.length).toBeGreaterThan(100);
  });

  it("should traverse node hierarchy", () => {
    const state = loadComplexEditorState();
    const visited = new Set();

    function traverse(node: any) {
      if (visited.has(node.type)) return;
      visited.add(node.type);

      if (node.children) {
        node.children.forEach(traverse);
      }
    }

    traverse(state.root);
    expect(visited.size).toBeGreaterThan(0);
  });

  it("should extract text content", () => {
    const state = loadComplexEditorState();
    const textNodes: string[] = [];

    function extractText(node: any) {
      if (node.type === "text" && node.text) {
        textNodes.push(node.text);
      }
      if (node.children) {
        node.children.forEach(extractText);
      }
    }

    state.root.children.forEach(extractText);
    expect(textNodes.length).toBeGreaterThan(0);
  });

  it("should maintain type information", () => {
    const state = loadComplexEditorState();
    const types = new Set();

    function collectTypes(node: any) {
      types.add(node.type);
      if (node.children) {
        node.children.forEach(collectTypes);
      }
    }

    state.root.children.forEach(collectTypes);
    expect(Array.from(types).length).toBeGreaterThan(1);
  });

  it("should generate HTML structure", () => {
    const state = loadComplexEditorState();
    let html = "<div>";

    function generateHtml(node: any): string {
      switch (node.type) {
        case "heading":
          return `<h1>${node.children?.map((c: any) => c.text).join("")}</h1>`;
        case "paragraph":
          return `<p>${node.children?.map((c: any) => c.text).join("")}</p>`;
        case "code":
          return `<pre><code>${node.children?.map((c: any) => c.text).join("")}</code></pre>`;
        default:
          return "";
      }
    }

    state.root.children.forEach((child: any) => {
      html += generateHtml(child);
    });
    html += "</div>";

    expect(html).toContain("<h1>");
    expect(html).toContain("</div>");
  });
});
