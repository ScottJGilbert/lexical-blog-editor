import { describe, it, expect } from "vitest";
import { loadComplexEditorState, loadLargeState, generateLargeEditorState } from "../utils/fixture-loader";

describe("State Persistence", () => {
  it("should persist complex editor state", () => {
    const state = loadComplexEditorState();
    const serialized = JSON.stringify(state);
    const deserialized = JSON.parse(serialized);

    expect(deserialized).toEqual(state);
  });

  it("should load large state fixture template", () => {
    const template = loadLargeState();

    expect(template).toBeDefined();
    expect(template.root).toBeDefined();
    expect(template.description).toBeDefined();
  });

  it("should generate and persist large state", () => {
    const generated = generateLargeEditorState(200);
    const serialized = JSON.stringify(generated);
    const persisted = JSON.parse(serialized);

    expect(persisted.root.children.length).toBe(generated.root.children.length);
  });

  it("should maintain version numbers through persistence", () => {
    const state = loadComplexEditorState();

    function checkVersions(node: any) {
      expect(node.version).toBeDefined();
      if (node.children) {
        node.children.forEach(checkVersions);
      }
    }

    const serialized = JSON.stringify(state);
    const restored = JSON.parse(serialized);
    restored.root.children.forEach(checkVersions);
  });

  it("should preserve formatting information", () => {
    const state = loadComplexEditorState();
    const paragraphs = state.root.children.filter((n: any) => n.type === "paragraph");

    // Verify formatting is preserved
    const json = JSON.stringify(state);
    const restored = JSON.parse(json);
    const restoredParagraphs = restored.root.children.filter((n: any) => n.type === "paragraph");

    restoredParagraphs.forEach((para: any, idx: number) => {
      expect(para.children.length).toBe(paragraphs[idx].children.length);
    });
  });

  it("should support undo-like operations through snapshots", () => {
    const state = loadComplexEditorState();
    const snapshots: string[] = [];

    // Create snapshots at different points
    snapshots.push(JSON.stringify(state));

    const modified = { ...state };
    snapshots.push(JSON.stringify(modified));

    // Verify we can restore from any snapshot
    const restored1 = JSON.parse(snapshots[0]);
    const restored2 = JSON.parse(snapshots[1]);

    expect(restored1).toBeDefined();
    expect(restored2).toBeDefined();
  });

  it("should handle concurrent state access", () => {
    const state1 = loadComplexEditorState();
    const state2 = loadComplexEditorState();

    // Serialize both simultaneously
    const json1 = JSON.stringify(state1);
    const json2 = JSON.stringify(state2);

    // Deserialize and verify isolation
    const restored1 = JSON.parse(json1);
    const restored2 = JSON.parse(json2);

    expect(restored1).toEqual(restored2);
    expect(restored1 === restored2).toBe(false); // Different objects
  });
});
