import { describe, it, expect } from "vitest";
import {
  generateTestHtml,
  createMockEditorState,
  MINIMAL_STATE,
  XSS_VECTORS,
  WHITELISTED_IFRAMES,
} from "../utils/test-data";

describe("Test Utilities", () => {
  describe("generateTestHtml", () => {
    it("should generate simple HTML", () => {
      const html = generateTestHtml("Hello");
      expect(html).toBe("<p>Hello</p>");
    });

    it("should support different tags", () => {
      const html = generateTestHtml("Content", "div");
      expect(html).toBe("<div>Content</div>");
    });

    it("should default to p tag", () => {
      const html = generateTestHtml("Test");
      expect(html).toContain("<p>");
    });

    it("should handle empty content", () => {
      const html = generateTestHtml("");
      expect(html).toBe("<p></p>");
    });
  });

  describe("createMockEditorState", () => {
    it("should create valid root structure", () => {
      const state = createMockEditorState();
      expect(state.root).toBeDefined();
      expect(state.root.type).toBe("root");
    });

    it("should accept node types", () => {
      const state = createMockEditorState(["text", "heading"]);
      expect(state.root.children).toBeDefined();
      expect(state.root.children.length).toBe(2);
    });

    it("should create empty state by default", () => {
      const state = createMockEditorState();
      expect(state.root.children.length).toBe(0);
    });

    it("should preserve node type names", () => {
      const nodeTypes = ["paragraph", "heading", "list"];
      const state = createMockEditorState(nodeTypes);
      state.root.children.forEach((child: any, idx: number) => {
        expect(child.type).toBe(nodeTypes[idx]);
      });
    });
  });

  describe("Test Data Fixtures", () => {
    it("should have minimal state", () => {
      expect(MINIMAL_STATE).toBeDefined();
      expect(MINIMAL_STATE.root).toBeDefined();
    });

    it("should have root with children in minimal state", () => {
      expect(MINIMAL_STATE.root.children).toBeDefined();
      expect(MINIMAL_STATE.root.children.length).toBeGreaterThan(0);
    });

    it("should have XSS vectors", () => {
      expect(XSS_VECTORS).toBeDefined();
      expect(XSS_VECTORS.length).toBeGreaterThan(0);
      XSS_VECTORS.forEach((vector: string) => {
        expect(vector).toContain("<");
      });
    });

    it("should have whitelisted iframes", () => {
      expect(WHITELISTED_IFRAMES).toBeDefined();
      expect(WHITELISTED_IFRAMES.length).toBeGreaterThan(0);
      WHITELISTED_IFRAMES.forEach((url: string) => {
        expect(url).toContain("https://");
      });
    });

    it("should contain YouTube in whitelisted iframes", () => {
      const youtubeUrl = WHITELISTED_IFRAMES.find((url) => url.includes("youtube"));
      expect(youtubeUrl).toBeDefined();
    });

    it("should contain Figma in whitelisted iframes", () => {
      const figmaUrl = WHITELISTED_IFRAMES.find((url) => url.includes("figma"));
      expect(figmaUrl).toBeDefined();
    });
  });
});
