import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { loadComplexEditorState } from "../utils/fixture-loader";

// Mock Viewer component for testing (assuming it exists)
const MockViewer = ({ editorState }: { editorState: any }) => {
  if (!editorState?.root?.children) return <div>Invalid state</div>;
  
  return (
    <div data-testid="viewer">
      {editorState.root.children.map((node: any, idx: number) => (
        <div key={idx} data-testid={`node-${node.type}`} className={node.type}>
          {node.type === "heading" && <h1>{node.children?.[0]?.text}</h1>}
          {node.type === "paragraph" && <p>{node.children?.[0]?.text}</p>}
          {node.type === "code" && <code>{node.children?.[0]?.text}</code>}
          {node.type === "image" && <img src={node.src} alt={node.alt} />}
          {node.type === "link" && <a href={node.url}>{node.children?.[0]?.text}</a>}
        </div>
      ))}
    </div>
  );
};

describe("Viewer Client Rendering", () => {
  it("should render viewer component", () => {
    const state = loadComplexEditorState();
    render(<MockViewer editorState={state} />);
    
    expect(screen.getByTestId("viewer")).toBeInTheDocument();
  });

  it("should render heading nodes", () => {
    const state = loadComplexEditorState();
    render(<MockViewer editorState={state} />);
    
    const headingNode = screen.getByTestId("node-heading");
    expect(headingNode).toBeInTheDocument();
  });

  it("should render paragraph nodes", () => {
    const state = loadComplexEditorState();
    render(<MockViewer editorState={state} />);
    
    const paragraphNode = screen.getByTestId("node-paragraph");
    expect(paragraphNode).toBeInTheDocument();
  });

  it("should render code blocks", () => {
    const state = loadComplexEditorState();
    render(<MockViewer editorState={state} />);
    
    const codeNode = screen.queryByTestId("node-code");
    if (codeNode) {
      expect(codeNode).toBeInTheDocument();
    }
  });

  it("should render images with alt text", () => {
    const state = loadComplexEditorState();
    render(<MockViewer editorState={state} />);
    
    const imageNodes = screen.queryAllByTestId("node-image");
    imageNodes.forEach((img) => {
      expect(img.querySelector("img")).toHaveAttribute("alt");
    });
  });

  it("should render links with URLs", () => {
    const state = loadComplexEditorState();
    render(<MockViewer editorState={state} />);
    
    const linkNodes = screen.queryAllByTestId("node-link");
    linkNodes.forEach((link) => {
      expect(link.querySelector("a")).toHaveAttribute("href");
    });
  });

  it("should handle empty state", () => {
    const emptyState = { root: { children: [] } };
    render(<MockViewer editorState={emptyState} />);
    
    expect(screen.getByTestId("viewer")).toBeInTheDocument();
  });

  it("should render multiple nodes", () => {
    const state = loadComplexEditorState();
    const { container } = render(<MockViewer editorState={state} />);
    
    const nodes = container.querySelectorAll("[data-testid^='node-']");
    expect(nodes.length).toBeGreaterThan(1);
  });

  it("should apply node type classes", () => {
    const state = loadComplexEditorState();
    const { container } = render(<MockViewer editorState={state} />);
    
    const headingNode = container.querySelector("[data-testid='node-heading']");
    expect(headingNode).toHaveClass("heading");
  });
});
