import { describe, it, expect } from "vitest";
import { loadComplexEditorState } from "../utils/fixture-loader";

describe("Node Types", () => {
  const complexState = loadComplexEditorState();
  const allNodes = complexState.root.children;

  it("should have valid node structure", () => {
    allNodes.forEach((node: any) => {
      expect(node).toHaveProperty("type");
      expect(node).toHaveProperty("version");
    });
  });

  describe("TextNode", () => {
    it("should have text content", () => {
      const textNodes = allNodes
        .flatMap((node: any) => node.children || [])
        .filter((node: any) => node.type === "text");

      expect(textNodes.length).toBeGreaterThan(0);
      textNodes.forEach((node: any) => {
        expect(node.text).toBeDefined();
        expect(node.detail).toBeDefined();
        expect(node.format).toBeDefined();
      });
    });

    it("should support text formatting", () => {
      const paragraphs = allNodes.filter((node: any) => node.type === "paragraph");
      const formattedParagraph = paragraphs.find((p: any) =>
        p.children.some((child: any) => child.format !== 0),
      );

      expect(formattedParagraph).toBeDefined();
    });
  });

  describe("HeadingNode", () => {
    it("should support h1-h6 tags", () => {
      const headings = allNodes.filter((node: any) => node.type === "heading");

      expect(headings.length).toBeGreaterThan(0);
      headings.forEach((heading: any) => {
        expect(heading.tag).toMatch(/^h[1-6]$/);
        expect(heading.children).toBeDefined();
      });
    });
  });

  describe("ListNode", () => {
    it("should support bullet and numbered lists", () => {
      const lists = allNodes.filter((node: any) => node.type === "list");

      expect(lists.length).toBeGreaterThan(0);
      lists.forEach((list: any) => {
        expect(["bullet", "number"]).toContain(list.listType);
        expect(list.children).toBeDefined();
        expect(list.children.length).toBeGreaterThan(0);
      });
    });

    it("should contain list items", () => {
      const lists = allNodes.filter((node: any) => node.type === "list");
      lists.forEach((list: any) => {
        const items = list.children.filter((item: any) => item.type === "listitem");
        expect(items.length).toBeGreaterThan(0);
      });
    });
  });

  describe("CodeNode", () => {
    it("should support language specification", () => {
      const codeBlocks = allNodes.filter((node: any) => node.type === "code");

      expect(codeBlocks.length).toBeGreaterThan(0);
      codeBlocks.forEach((code: any) => {
        expect(code.language).toBeDefined();
      });
    });
  });

  describe("LinkNode", () => {
    it("should have URL property", () => {
      const links = allNodes.filter((node: any) => node.type === "link");

      expect(links.length).toBeGreaterThan(0);
      links.forEach((link: any) => {
        expect(link.url).toBeDefined();
        expect(link.children).toBeDefined();
      });
    });

    it("should validate URL format", () => {
      const links = allNodes.filter((node: any) => node.type === "link");
      links.forEach((link: any) => {
        expect(link.url).toMatch(/^https?:\/\//);
      });
    });
  });

  describe("ImageNode", () => {
    it("should have required image properties", () => {
      const images = allNodes.filter((node: any) => node.type === "image");

      expect(images.length).toBeGreaterThan(0);
      images.forEach((image: any) => {
        expect(image.src).toBeDefined();
        expect(image.alt).toBeDefined();
      });
    });

    it("should support dimensions", () => {
      const images = allNodes.filter((node: any) => node.type === "image");
      images.forEach((image: any) => {
        expect(image.width).toBeDefined();
        expect(image.height).toBeDefined();
      });
    });
  });

  describe("VideoNode", () => {
    it("should have video src", () => {
      const videos = allNodes.filter((node: any) => node.type === "video");

      expect(videos.length).toBeGreaterThan(0);
      videos.forEach((video: any) => {
        expect(video.src).toBeDefined();
      });
    });
  });

  describe("YouTubeNode", () => {
    it("should have videoId", () => {
      const youtubeNodes = allNodes.filter((node: any) => node.type === "youtube");

      expect(youtubeNodes.length).toBeGreaterThan(0);
      youtubeNodes.forEach((yt: any) => {
        expect(yt.videoId).toBeDefined();
        expect(yt.videoId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      });
    });
  });

  describe("TableNode", () => {
    it("should contain table rows and cells", () => {
      const tableRows = allNodes.filter((node: any) => node.type === "tablerow");

      expect(tableRows.length).toBeGreaterThan(0);
      tableRows.forEach((row: any) => {
        expect(row.children).toBeDefined();
        const cells = row.children.filter((cell: any) => cell.type === "tablecell");
        expect(cells.length).toBeGreaterThan(0);
      });
    });

    it("should support table cell properties", () => {
      const tableRows = allNodes.filter((node: any) => node.type === "tablerow");
      tableRows.forEach((row: any) => {
        row.children
          .filter((cell: any) => cell.type === "tablecell")
          .forEach((cell: any) => {
            expect(cell.colSpan).toBeDefined();
            expect(cell.rowSpan).toBeDefined();
          });
      });
    });
  });
});
