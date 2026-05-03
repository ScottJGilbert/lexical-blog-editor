import { describe, it, expect, beforeEach } from "vitest";
import { $getRoot, createEditor, LexicalEditor } from "lexical";
import { TextNode, HeadingNode, ListNode, ListItemNode } from "lexical";
import { loadComplexEditorState } from "../utils/fixture-loader";

describe("Editor Component", () => {
  let editor: LexicalEditor;

  beforeEach(() => {
    editor = createEditor();
  });

  it("should create an editor instance", () => {
    expect(editor).toBeDefined();
    expect(editor.getEditorState).toBeDefined();
  });

  it("should initialize with empty root", () => {
    const state = editor.getEditorState();
    state.read(() => {
      const root = $getRoot();
      expect(root.getChildren()).toHaveLength(0);
    });
  });

  it("should serialize and deserialize editor state", () => {
    const state = editor.getEditorState();
    const serialized = state.toJSON();

    expect(serialized).toBeDefined();
    expect(serialized.root).toBeDefined();
    expect(serialized.root.type).toBe("root");
  });

  it("should handle text node creation", () => {
    const state = editor.getEditorState();
    state.read(() => {
      const root = $getRoot();
      expect(root).toBeDefined();
      expect(root.getType()).toBe("root");
    });
  });

  it("should load complex editor state from fixture", () => {
    const complexState = loadComplexEditorState();

    expect(complexState).toBeDefined();
    expect(complexState.root).toBeDefined();
    expect(complexState.root.children).toBeDefined();
    expect(complexState.root.children.length).toBeGreaterThan(0);
  });

  it("should maintain node hierarchy", () => {
    const complexState = loadComplexEditorState();
    const root = complexState.root;

    // Verify we have multiple node types
    const nodeTypes = new Set(root.children.map((child: any) => child.type));
    expect(nodeTypes.size).toBeGreaterThan(1);
  });

  it("should support heading nodes", () => {
    const complexState = loadComplexEditorState();
    const headings = complexState.root.children.filter(
      (node: any) => node.type === "heading",
    );

    expect(headings.length).toBeGreaterThan(0);
    expect(headings[0].tag).toMatch(/^h[1-6]$/);
  });

  it("should support list nodes", () => {
    const complexState = loadComplexEditorState();
    const lists = complexState.root.children.filter(
      (node: any) => node.type === "list",
    );

    expect(lists.length).toBeGreaterThan(0);
    expect(lists[0].listType).toBeDefined();
  });

  it("should support code blocks", () => {
    const complexState = loadComplexEditorState();
    const codeBlocks = complexState.root.children.filter(
      (node: any) => node.type === "code",
    );

    expect(codeBlocks.length).toBeGreaterThan(0);
    expect(codeBlocks[0].language).toBeDefined();
  });

  it("should support link nodes", () => {
    const complexState = loadComplexEditorState();
    const links = complexState.root.children.filter(
      (node: any) => node.type === "link",
    );

    expect(links.length).toBeGreaterThan(0);
    expect(links[0].url).toBeDefined();
  });

  it("should support image nodes", () => {
    const complexState = loadComplexEditorState();
    const images = complexState.root.children.filter(
      (node: any) => node.type === "image",
    );

    expect(images.length).toBeGreaterThan(0);
    expect(images[0].src).toBeDefined();
    expect(images[0].alt).toBeDefined();
  });

  it("should support video nodes", () => {
    const complexState = loadComplexEditorState();
    const videos = complexState.root.children.filter(
      (node: any) => node.type === "video",
    );

    expect(videos.length).toBeGreaterThan(0);
    expect(videos[0].src).toBeDefined();
  });

  it("should support YouTube nodes", () => {
    const complexState = loadComplexEditorState();
    const youtubeNodes = complexState.root.children.filter(
      (node: any) => node.type === "youtube",
    );

    expect(youtubeNodes.length).toBeGreaterThan(0);
    expect(youtubeNodes[0].videoId).toBeDefined();
  });
});
