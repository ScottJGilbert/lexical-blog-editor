import fs from "fs";
import path from "path";

const FIXTURES_DIR = path.join(__dirname, "../fixtures");

/**
 * Load a JSON fixture file synchronously
 */
export function loadFixture(filename: string): any {
  const filePath = path.join(FIXTURES_DIR, filename);
  const content = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(content);
}

/**
 * Load complex editor state fixture
 */
export function loadComplexEditorState(): any {
  return loadFixture("complex-editor-state.json");
}

/**
 * Load malicious HTML fixture
 */
export function loadMaliciousHtml(): any {
  return loadFixture("malicious-html.json");
}

/**
 * Load large state fixture
 */
export function loadLargeState(): any {
  return loadFixture("large-state.json");
}

/**
 * Generate a large editor state with N paragraphs for performance testing
 * @param paragraphCount Number of paragraphs to generate (default 1000)
 */
export function generateLargeEditorState(paragraphCount: number = 1000): any {
  const baseState = loadLargeState();
  const paragraphs: any[] = [];

  for (let i = 0; i < paragraphCount; i++) {
    paragraphs.push({
      children: [
        {
          detail: 0,
          format: 0,
          mode: "normal",
          style: "",
          text: `Paragraph ${i + 1}: Lorem ipsum dolor sit amet, consectetur adipiscing elit.`,
          type: "text",
          version: 1,
        },
      ],
      direction: "ltr",
      format: "",
      indent: 0,
      type: "paragraph",
      version: 1,
    });
  }

  return {
    ...baseState,
    root: {
      ...baseState.root,
      children: [...baseState.root.children, ...paragraphs],
    },
  };
}

/**
 * Get all XSS vectors from malicious HTML fixture
 */
export function getXssVectors(): Array<{
  name: string;
  payload: string;
  description: string;
}> {
  const fixture = loadMaliciousHtml();
  return fixture.xssVectors;
}

/**
 * Get all valid iframe URLs from malicious HTML fixture
 */
export function getValidIframeUrls(): Array<{ url: string; provider: string }> {
  const fixture = loadMaliciousHtml();
  return fixture.validIframes;
}

/**
 * Get all invalid iframe URLs from malicious HTML fixture
 */
export function getInvalidIframeUrls(): Array<{ url: string; reason: string }> {
  const fixture = loadMaliciousHtml();
  return fixture.invalidIframes;
}

/**
 * Get all HTML injection vectors from malicious HTML fixture
 */
export function getHtmlInjectionVectors(): Array<{
  name: string;
  payload: string;
  description: string;
}> {
  const fixture = loadMaliciousHtml();
  return fixture.htmlInjectionVectors;
}
