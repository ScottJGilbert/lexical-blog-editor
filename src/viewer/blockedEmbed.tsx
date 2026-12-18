import React, { JSX } from "react";

/**
 * Returns a consent placeholder if the parsed element is a third-party embed
 * (YouTube, Figma, tweet, or any other iframe), otherwise undefined.
 */
export function blockedEmbed(
  name: string,
  attribs: Record<string, string>,
): JSX.Element | undefined {
  let provider: string;
  let linkText: string | undefined;
  let href: string | undefined;

  if (name === "div" && attribs["data-lexical-tweet-id"]) {
    provider = linkText = "X";
    href = `https://x.com/i/status/${encodeURIComponent(attribs["data-lexical-tweet-id"])}`;
  } else if (name === "iframe" && attribs["data-lexical-youtube"]) {
    provider = linkText = "YouTube";
    href = `https://www.youtube.com/watch?v=${encodeURIComponent(attribs["data-lexical-youtube"])}`;
  } else if (name === "iframe" && attribs["data-lexical-figma"]) {
    provider = linkText = "Figma";
    href = `https://www.figma.com/file/${encodeURIComponent(attribs["data-lexical-figma"])}`;
  } else if (name === "iframe") {
    provider = "a third party";
    try {
      const url = new URL(attribs.src);
      // Only link http(s) origins: unsanitized src could be javascript: etc.
      if (url.protocol === "https:" || url.protocol === "http:") {
        href = url.origin;
        linkText = url.hostname;
      }
    } catch {
      // Unparseable src: show the notice without a link.
    }
  } else {
    return undefined;
  }

  return (
    <div className="ViewerTheme__embedBlocked">
      <p>
        This content is hosted by {provider}. Accept non-essential cookies to
        view it.
      </p>
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer">
          View on {linkText}
        </a>
      )}
    </div>
  );
}
