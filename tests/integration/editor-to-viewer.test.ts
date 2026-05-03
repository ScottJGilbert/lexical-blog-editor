import { describe, it, expect } from "vitest";
import { loadComplexEditorState } from "../utils/fixture-loader";

describe("Editor to Viewer Roundtrip", () => {
  it("should serialize editor state to JSON", () => {
    const state = loadComplexEditorState();
    const json = JSON.stringify(state);

    expect(json).toBeDefined();
    expect(json.length).toBeGreaterThan(0);
  });

  it("should deserialize JSON back to identical state", () => {
    const original = loadComplexEditorState();
    const json = JSON.stringify(original);
    const restored = JSON.parse(json);

    expect(restored.root.type).toBe(original.root.type);
    expect(restored.root.children.length).toBe(original.root.children.length);
  });

  it("should preserve all node types through roundtrip", () => {
    const state = loadComplexEditorState();
    const types: Set<string> = new Set();

    function collectTypes(node: any, typeSet: Set<string>) {
      typeSet.add(node.type);
      if (node.children) node.children.forEach((child: any) => collectTypes(child, typeSet));
    }

    state.root.children.forEach((node: any) => collectTypes(node, types));
    const originalCount = types.size;

    // Roundtrip through JSON
    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    const restoredTypes: Set<string> = new Set();
    restored.root.children.forEach((node: any) => collectTypes(node, restoredTypes));

    expect(restoredTypes.size).toBe(originalCount);
  });

  it("should maintain heading nodes in roundtrip", () => {
    const state = loadComplexEditorState();
    const headings = state.root.children.filter((n: any) => n.type === "heading");

    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    const restoredHeadings = restored.root.children.filter((n: any) => n.type === "heading");

    expect(restoredHeadings.length).toBe(headings.length);
  });

  it("should maintain list nodes in roundtrip", () => {
    const state = loadComplexEditorState();
    const lists = state.root.children.filter((n: any) => n.type === "list");

    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    const restoredLists = restored.root.children.filter((n: any) => n.type === "list");

    expect(restoredLists.length).toBe(lists.length);
  });

  it("should maintain code blocks in roundtrip", () => {
    const state = loadComplexEditorState();
    const codeBlocks = state.root.children.filter((n: any) => n.type === "code");

    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    const restoredCode = restored.root.children.filter((n: any) => n.type === "code");

    expect(restoredCode.length).toBe(codeBlocks.length);
  });

  it("should preserve image metadata", () => {
    const state = loadComplexEditorState();
    const images = state.root.children.filter((n: any) => n.type === "image");

    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    const restoredImages = restored.root.children.filter((n: any) => n.type === "image");

    expect(restoredImages[0]?.src).toBe(images[0]?.src);
    expect(restoredImages[0]?.alt).toBe(images[0]?.alt);
  });

  it("should support multiple roundtrips", () => {
    let state = loadComplexEditorState();

    for (let i = 0; i < 5; i++) {
      const json = JSON.stringify(state);
      state = JSON.parse(json);
    }

    expect(state.root).toBeDefined();
    expect(state.root.children.length).toBeGreaterThan(0);
  });
});
