import { describe, it, expect, vi } from "vitest";
import React from "react";

describe("JSX Output Validation", () => {
  it("should generate valid React elements", () => {
    const element = React.createElement("div", { className: "test" }, "Content");
    expect(element).toHaveProperty("type", "div");
    expect(element.props.className).toBe("test");
  });

  it("should support nested JSX", () => {
    const nested = React.createElement(
      "div",
      null,
      React.createElement("p", null, "Nested"),
    );
    expect(nested.props.children).toBeDefined();
  });

  it("should preserve attributes", () => {
    const link = React.createElement("a", { href: "http://example.com" }, "Link");
    expect(link.props.href).toBe("http://example.com");
  });

  it("should support data attributes", () => {
    const el = React.createElement("div", { "data-test": "value" });
    expect(el.props["data-test"]).toBe("value");
  });

  it("should render lists correctly", () => {
    const items = [1, 2, 3].map((n) => React.createElement("li", { key: n }, n));
    const list = React.createElement("ul", null, items);
    expect(Array.isArray(list.props.children)).toBe(true);
  });

  it("should support conditional rendering", () => {
    const condition = true;
    const element = condition ? React.createElement("p", null, "True") : null;
    expect(element).toBeDefined();
  });

  it("should support component composition", () => {
    const Component = (props: any) => React.createElement("div", null, props.children);
    const composed = React.createElement(Component, null, "Content");
    expect(composed).toBeDefined();
  });

  it("should preserve event handlers", () => {
    const handler = vi.fn();
    const button = React.createElement("button", { onClick: handler });
    expect(button.props.onClick).toBe(handler);
  });
});
