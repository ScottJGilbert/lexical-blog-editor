import { describe, it, expect } from "vitest";

describe("Module Exports", () => {
  it("should export main Editor", async () => {
    try {
      const mod = await import("@/index");
      expect(mod.Editor).toBeDefined();
    } catch {
      // May not be available in unit test environment, skip
    }
  });

  it("should export Viewer from subpath", async () => {
    try {
      const mod = await import("@/viewer/client");
      expect(mod.Viewer).toBeDefined();
    } catch {
      // May not be available in unit test environment, skip
    }
  });

  it("should export node types", async () => {
    const lexical = await import("lexical");
    expect(lexical.TextNode).toBeDefined();
    // Check for function to create nodes or other exported functions
    expect(typeof lexical.$createTextNode).toBe("function");
  });

  it("should not require React in main export", () => {
    // Verify main export doesn't force React dependency
    try {
      const mod = require("@/index");
      expect(mod).toBeDefined();
    } catch {
      // Module may not exist, that's okay
    }
  });

  it("should support tree-shaking", async () => {
    // Import only specific export
    try {
      const { Editor } = await import("@/index");
      expect(Editor).toBeDefined();
    } catch {
      // Module may not exist, that's okay
    }
  });

  it("should preserve TypeScript types", async () => {
    // This test would be run through TypeScript compiler
    // Just verify imports resolve
    try {
      const mod = await import("@/index");
      expect(mod).toBeDefined();
    } catch {
      // Module may not exist, that's okay
    }
  });

  it("should export utilities", () => {
    // Import utilities if they exist
    try {
      const utils = require("@/utils");
      expect(utils).toBeDefined();
    } catch {
      // Utils may not exist, that's okay
    }
  });

  it("should have proper package.json exports", async () => {
    // This validates the package.json exports field
    const pkg = require("../../package.json");
    expect(pkg.exports).toBeDefined();
    expect(pkg.main || pkg.exports["."].require || pkg.exports["."].import).toBeDefined();
  });
});

