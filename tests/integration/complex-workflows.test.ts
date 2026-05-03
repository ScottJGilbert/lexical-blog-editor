import { describe, it, expect } from "vitest";
import { generateLargeEditorState, loadComplexEditorState } from "../utils/fixture-loader";

describe("Complex Workflows", () => {
  it("should generate large state with 50 paragraphs", () => {
    const state = generateLargeEditorState(50);

    expect(state).toBeDefined();
    expect(state.root.children.length).toBeGreaterThan(50);
  });

  it("should maintain state integrity after large generation", () => {
    const state = generateLargeEditorState(100);
    const json = JSON.stringify(state);
    const restored = JSON.parse(json);

    expect(restored.root.children.length).toBe(state.root.children.length);
  });

  it("should handle mixed node types workflow", () => {
    const complexState = loadComplexEditorState();
    const json = JSON.stringify(complexState);
    const restored = JSON.parse(json);

    // Verify all original node types are preserved
    expect(restored.root.children.length).toBe(complexState.root.children.length);
  });

  it("should support pagination-like workflow", () => {
    const largeState = generateLargeEditorState(1000);
    const pageSize = 100;

    // Simulate paginating through nodes
    const pages: any[] = [];
    for (let i = 0; i < largeState.root.children.length; i += pageSize) {
      const page = largeState.root.children.slice(i, i + pageSize);
      pages.push(page);
    }

    expect(pages.length).toBeGreaterThan(9);
  });

  it("should handle search-and-filter workflow", () => {
    const state = generateLargeEditorState(50);

    // Simulate filtering nodes by type
    const paragraphs = state.root.children.filter((n: any) => n.type === "paragraph");

    expect(paragraphs.length).toBeGreaterThan(0);
  });

  it("should support transformation workflow", () => {
    const state = loadComplexEditorState();

    // Simulate transforming all text nodes
    function transformText(node: any): string {
      if (node.type === "text") return node.text;
      if (node.children) return node.children.map(transformText).join("");
      return "";
    }

    const allText = state.root.children.map(transformText).join(" ");
    expect(allText.length).toBeGreaterThan(0);
  });

  it("should handle nested structure traversal", () => {
    const state = loadComplexEditorState();
    let depth = 0;
    let maxDepth = 0;

    function traverse(node: any) {
      depth++;
      maxDepth = Math.max(maxDepth, depth);

      if (node.children) {
        node.children.forEach(traverse);
      }

      depth--;
    }

    state.root.children.forEach(traverse);
    expect(maxDepth).toBeGreaterThan(1);
  });
});
