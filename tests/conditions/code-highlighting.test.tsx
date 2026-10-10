// @vitest-environment jsdom
/**
 * The editor's shiki catalog is selected by the `browser` export condition (see
 * docs/testing.md, "export conditions"). This runs the *built* editor in jsdom twice:
 *
 *  - `conditions-default`: Vitest's default Node resolution -> the server stand-in -> no highlighting
 *  - `conditions-browser`: the documented recipe (`resolve.conditions: ["browser"]`) -> the real catalog
 *
 * so both the caveat and its fix are pinned.
 */
import { expect, it } from "vitest";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { $createTextNode, $getRoot } from "lexical";
import { Editor, builtinEditorNodes } from "@scottjgilbert/lexical-blog-editor/editor";

declare const __EXPECT_HIGHLIGHT__: boolean;

// jsdom lacks a few browser APIs the editor's UI touches; any consumer testing the editor needs these.
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
(window as any).matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
const emptyRect = { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, bottom: 0, right: 0 };
(Range.prototype as any).getBoundingClientRect ??= () => emptyRect;
(Range.prototype as any).getClientRects ??= () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} });

it(`code blocks are ${__EXPECT_HIGHLIGHT__ ? "" : "not "}syntax highlighted`, async () => {
  const host = document.createElement("div");
  document.body.append(host);
  let editor: any;
  await act(async () => {
    createRoot(host).render(<Editor onChange={() => {}} onReady={(e: any) => (editor = e)} />);
  });
  await act(async () => void (await new Promise((r) => setTimeout(r, 1500))));
  expect(editor).toBeTruthy(); // the editor itself works either way

  const CodeNode = (builtinEditorNodes as any[]).find((n) => n.getType() === "code");
  await act(async () => {
    editor.update(() => {
      const code = new CodeNode("javascript");
      code.append($createTextNode("const answer = 42;"));
      $getRoot().clear().append(code);
    });
    await new Promise((r) => setTimeout(r, 1500));
  });
  expect(document.querySelector("code")?.textContent).toBe("const answer = 42;");
  const colored = document.querySelectorAll("code span[style*='color']").length;
  if (__EXPECT_HIGHLIGHT__) expect(colored).toBeGreaterThan(1);
  else expect(colored).toBe(0);
}, 30_000);
