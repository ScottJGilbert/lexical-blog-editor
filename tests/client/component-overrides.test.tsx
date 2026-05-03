import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import React, { createContext, useContext } from "react";

// Mock ComponentProvider and Viewer
const ComponentContext = createContext<any>(null);

const ComponentProvider = ({ children, components }: any) => (
  <ComponentContext.Provider value={components}>
    {children}
  </ComponentContext.Provider>
);

const MockViewer = ({ editorState }: any) => {
  const components = useContext(ComponentContext) || {};
  
  return (
    <div data-testid="viewer-with-provider">
      {editorState?.root?.children?.map((node: any, idx: number) => {
        const CustomComponent = components[node.type];
        if (CustomComponent) {
          return <CustomComponent key={idx} node={node} />;
        }
        return <div key={idx} data-testid={`default-${node.type}`}>{node.type}</div>;
      })}
    </div>
  );
};

describe("Component Overrides", () => {
  const mockState = {
    root: {
      children: [
        { type: "heading", children: [{ text: "Title", type: "text" }] },
        { type: "paragraph", children: [{ text: "Content", type: "text" }] },
      ],
    },
  };

  it("should render with default components", () => {
    render(
      <ComponentProvider components={{}}>
        <MockViewer editorState={mockState} />
      </ComponentProvider>,
    );

    expect(screen.getByTestId("viewer-with-provider")).toBeInTheDocument();
  });

  it("should allow custom heading component", () => {
    const CustomHeading = ({ node }: any) => (
      <h2 data-testid="custom-heading">{node.children[0].text}</h2>
    );

    render(
      <ComponentProvider components={{ heading: CustomHeading }}>
        <MockViewer editorState={mockState} />
      </ComponentProvider>,
    );

    expect(screen.getByTestId("custom-heading")).toBeInTheDocument();
    expect(screen.getByTestId("custom-heading")).toHaveTextContent("Title");
  });

  it("should allow custom paragraph component", () => {
    const CustomParagraph = ({ node }: any) => (
      <section data-testid="custom-paragraph">{node.children[0].text}</section>
    );

    render(
      <ComponentProvider components={{ paragraph: CustomParagraph }}>
        <MockViewer editorState={mockState} />
      </ComponentProvider>,
    );

    expect(screen.getByTestId("custom-paragraph")).toBeInTheDocument();
  });

  it("should fallback to default when no override", () => {
    render(
      <ComponentProvider components={{ heading: () => <h1>Custom</h1> }}>
        <MockViewer editorState={mockState} />
      </ComponentProvider>,
    );

    expect(screen.getByTestId("default-paragraph")).toBeInTheDocument();
  });

  it("should support multiple overrides", () => {
    const CustomHeading = ({ node }: any) => <h2 data-testid="ch">{node.children[0].text}</h2>;
    const CustomParagraph = ({ node }: any) => <section data-testid="cp">{node.children[0].text}</section>;

    render(
      <ComponentProvider components={{ heading: CustomHeading, paragraph: CustomParagraph }}>
        <MockViewer editorState={mockState} />
      </ComponentProvider>,
    );

    expect(screen.getByTestId("ch")).toBeInTheDocument();
    expect(screen.getByTestId("cp")).toBeInTheDocument();
  });

  it("should pass node data to custom components", () => {
    const CustomHeading = ({ node }: any) => (
      <div data-testid="heading-with-data" data-node-type={node.type}>
        {node.children[0].text}
      </div>
    );

    render(
      <ComponentProvider components={{ heading: CustomHeading }}>
        <MockViewer editorState={mockState} />
      </ComponentProvider>,
    );

    expect(screen.getByTestId("heading-with-data")).toHaveAttribute("data-node-type", "heading");
  });
});
