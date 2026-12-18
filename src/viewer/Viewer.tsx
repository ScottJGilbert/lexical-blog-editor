import { EditorState } from "lexical";
import { createHeadlessEditor } from "@lexical/headless";
import PlaygroundNodes from "../nodes/PlaygroundNodes/ServerPlaygroundNodes";
import React, { JSX, useMemo } from "react";
import DOMPurify from "dompurify";
import { $generateHtmlFromNodes } from "@lexical/html";
import { buildHTMLConfig } from "../buildHTMLConfig";
import { stripHtmlCode } from "@igorskyflyer/strip-html";
import { Tweet } from "react-tweet";
import parse, { Element } from "html-react-parser";
import { JSDOM } from "jsdom";
import theme from "../themes/ViewerTheme";
import { blockedEmbed } from "./blockedEmbed";

export interface ViewerProps {
  state: EditorState | string;
  sanitize?: boolean;
  /** Set to false to replace third-party embeds with a placeholder (e.g. when the user has not accepted non-essential cookies). Defaults to true. */
  allowThirdPartyEmbeds?: boolean;
}

/**
 * A viewer component for displaying parsed editor state in the DOM. Returns a div containing dangerouslySetInnerHTML.
 *
 * HTML content is sanitized by stripping tags and running DOMPurify by default. This can be disabled by setting the `sanitize` prop to false - **not recommended for client-facing editors**.
 *
 * Note: DOMPurify is configured to allow iframes. A custom whitelist is applied to only allow iframes from YouTube, Figma, and Twitter.
 *
 * Third-party embeds (YouTube, Figma, tweets, and any other iframe) load by default. Pass `allowThirdPartyEmbeds={false}` until the user has consented to non-essential cookies, and each embed is replaced with a placeholder that loads nothing from the third party.
 * @param {ViewerProps} props
 * @returns {JSX.Element}
 */

export const Viewer: React.FC<ViewerProps> = ({
  state,
  sanitize = true,
  allowThirdPartyEmbeds = true,
}: ViewerProps): JSX.Element => {
  if (typeof window === "undefined") {
    (global as any).window = new JSDOM("").window;
    (global as any).document = global.window.document;
  }
  // Create editor instance per component to avoid module-level singleton issues
  const editor = useMemo(
    () =>
      createHeadlessEditor({
        namespace: "ViewerEditor",
        nodes: [...PlaygroundNodes],
        onError(error) {
          throw error;
        },
        html: buildHTMLConfig(),
        theme,
      }),
    [],
  );
  try {
    if (typeof state === "string") {
      if (sanitize) state = stripHtmlCode(state);
      editor.setEditorState(editor.parseEditorState(state));
    } else {
      editor.setEditorState(state);
    }

    let clean = "";

    const purify = DOMPurify(window);

    if (sanitize)
      editor.update(() => {
        const html = $generateHtmlFromNodes(editor);

        clean = purify.sanitize(html, {
          ADD_TAGS: ["iframe", "blockquote", "a", "p"],
          ADD_ATTR: [
            "src",
            "width",
            "height",
            "frameborder",
            "allowfullscreen",
            "class",
            "href",
          ],
          FORBID_ATTR: ["on*"],
        });

        const allowedSources = [
          "https://www.youtube.com/embed",
          "https://www.youtube-nocookie.com/embed",
          "https://www.figma.com/embed",
          "https://platform.twitter.com/widgets.js",
        ];

        const parser = new window.DOMParser();
        const doc = parser.parseFromString(clean, "text/html");
        const iframes = doc.querySelectorAll("iframe");

        iframes.forEach((iframe) => {
          const src = iframe.getAttribute("src");
          if (
            !src ||
            !allowedSources.some((source) => src.startsWith(source))
          ) {
            iframe.remove();
          }
        });

        clean = doc.body.innerHTML;
      });
    else
      editor.update(() => {
        clean = $generateHtmlFromNodes(editor);
      });

    const parsedContent = parse(clean, {
      replace: (domNode) => {
        if (
          !allowThirdPartyEmbeds &&
          domNode &&
          typeof domNode === "object" &&
          "name" in domNode &&
          "attribs" in domNode
        ) {
          const blocked = blockedEmbed(domNode.name, domNode.attribs);
          if (blocked) return blocked;
        }
        if (
          domNode &&
          typeof domNode === "object" &&
          "name" in domNode &&
          "attribs" in domNode &&
          domNode.name === "div" &&
          domNode.attribs["data-lexical-tweet-id"]
        ) {
          const tweetId = domNode.attribs["data-lexical-tweet-id"];
          return <Tweet id={tweetId} />;
        }
      },
    });

    return <div>{parsedContent}</div>;
  } catch (error) {
    console.error(
      "Error generating viewer output. There may be an error in the editor state or the HTML generation process.\n",
      error,
    );
    return (
      <div className="LexicalBlogViewer__Error">
        <strong>Error:</strong> Unable to render content.
      </div>
    );
  }
};

export default Viewer;
