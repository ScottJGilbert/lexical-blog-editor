import { describe, it, expect } from "vitest";
import {
  getXssVectors,
  getValidIframeUrls,
  getInvalidIframeUrls,
  getHtmlInjectionVectors,
} from "../utils/fixture-loader";

describe("HTML Sanitization", () => {
  describe("XSS Vectors", () => {
    it("should load XSS test vectors", () => {
      const vectors = getXssVectors();
      expect(vectors.length).toBeGreaterThan(0);
    });

    it("should have vector structure", () => {
      const vectors = getXssVectors();
      vectors.forEach((vector: any) => {
        expect(vector).toHaveProperty("name");
        expect(vector).toHaveProperty("payload");
        expect(vector).toHaveProperty("description");
      });
    });

    it("should contain script tag vector", () => {
      const vectors = getXssVectors();
      const scriptVector = vectors.find((v: any) => v.name === "script tag");
      expect(scriptVector).toBeDefined();
      expect(scriptVector.payload).toContain("<script>");
    });

    it("should contain event handler vectors", () => {
      const vectors = getXssVectors();
      const hasHandlers = vectors.some(
        (v: any) =>
          v.payload.includes("onerror") ||
          v.payload.includes("onload") ||
          v.payload.includes("onclick"),
      );
      expect(hasHandlers).toBe(true);
    });

    it("should have 12 XSS vectors", () => {
      const vectors = getXssVectors();
      expect(vectors.length).toBe(12);
    });
  });

  describe("Valid Iframes", () => {
    it("should load valid iframe whitelist", () => {
      const validIframes = getValidIframeUrls();
      expect(validIframes.length).toBeGreaterThan(0);
    });

    it("should contain YouTube", () => {
      const validIframes = getValidIframeUrls();
      const youtube = validIframes.find((f: any) => f.provider === "YouTube");
      expect(youtube).toBeDefined();
      expect(youtube.url).toContain("youtube");
    });

    it("should contain Figma", () => {
      const validIframes = getValidIframeUrls();
      const figma = validIframes.find((f: any) => f.provider === "Figma");
      expect(figma).toBeDefined();
      expect(figma.url).toContain("figma");
    });

    it("should contain Twitter", () => {
      const validIframes = getValidIframeUrls();
      const twitter = validIframes.find((f: any) => f.provider === "Twitter");
      expect(twitter).toBeDefined();
      expect(twitter.url).toContain("twitter");
    });

    it("should have exactly 3 valid iframes", () => {
      const validIframes = getValidIframeUrls();
      expect(validIframes.length).toBe(3);
    });
  });

  describe("Invalid Iframes", () => {
    it("should load invalid iframe list", () => {
      const invalidIframes = getInvalidIframeUrls();
      expect(invalidIframes.length).toBeGreaterThan(0);
    });

    it("should have reasons for blocking", () => {
      const invalidIframes = getInvalidIframeUrls();
      invalidIframes.forEach((iframe: any) => {
        expect(iframe).toHaveProperty("url");
        expect(iframe).toHaveProperty("reason");
      });
    });

    it("should block evil.com", () => {
      const invalidIframes = getInvalidIframeUrls();
      const evil = invalidIframes.find((f: any) => f.url.includes("evil"));
      expect(evil).toBeDefined();
    });

    it("should have at least 4 invalid iframes", () => {
      const invalidIframes = getInvalidIframeUrls();
      expect(invalidIframes.length).toBeGreaterThanOrEqual(4);
    });
  });

  describe("HTML Injection Vectors", () => {
    it("should load injection vectors", () => {
      const vectors = getHtmlInjectionVectors();
      expect(vectors.length).toBeGreaterThan(0);
    });

    it("should contain base tag vector", () => {
      const vectors = getHtmlInjectionVectors();
      const baseVector = vectors.find((v: any) => v.name === "base tag");
      expect(baseVector).toBeDefined();
      expect(baseVector.payload).toContain("<base");
    });

    it("should contain meta refresh vector", () => {
      const vectors = getHtmlInjectionVectors();
      const metaVector = vectors.find((v: any) => v.name === "meta refresh");
      expect(metaVector).toBeDefined();
      expect(metaVector.payload).toContain("<meta");
    });

    it("should have 4 HTML injection vectors", () => {
      const vectors = getHtmlInjectionVectors();
      expect(vectors.length).toBe(4);
    });
  });

  describe("Sanitization Rules", () => {
    it("should identify script tag threats", () => {
      const vectors = getXssVectors();
      const scriptVectors = vectors.filter((v: any) => v.payload.includes("<script"));
      expect(scriptVectors.length).toBeGreaterThan(0);
    });

    it("should distinguish valid from invalid iframes", () => {
      const validIframes = getValidIframeUrls();
      const invalidIframes = getInvalidIframeUrls();

      expect(validIframes.length).toBeGreaterThan(0);
      expect(invalidIframes.length).toBeGreaterThan(0);

      // Ensure no overlap
      const validUrls = validIframes.map((f: any) => f.url);
      const invalidUrls = invalidIframes.map((f: any) => f.url);
      const overlap = validUrls.filter((url: string) => invalidUrls.includes(url));
      expect(overlap.length).toBe(0);
    });
  });
});
