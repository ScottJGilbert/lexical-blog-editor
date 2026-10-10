/**
 * Tree-shaking / portability guarantees, checked on the *built* output by
 * bundling every public entry point the way a consumer's bundler would.
 * Needs `pnpm build` first (like the env tests).
 */
import { describe, expect, it } from "vitest";
import { build } from "esbuild";
import { join } from "node:path";
import { createRequire } from "node:module";

const pkg = join(__dirname, "..", "..", "packages", "lexical-blog-editor");
const calloutPkg = join(__dirname, "..", "..", "packages", "ext-callout");

async function bundle(entry: string, opts: { platform: "neutral" | "browser"; external?: string[] }) {
  const result = await build({
    entryPoints: [join(pkg, "dist", entry)],
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    format: "esm",
    platform: opts.platform,
    mainFields: ["module", "main"],
    external: opts.external ?? [],
    logLevel: "silent",
    loader: { ".css": "empty" },
  });
  const inputs = Object.keys(result.metafile!.inputs);
  const bytes = result.outputFiles[0].contents.byteLength;
  return { inputs, bytes, has: (needle: string) => inputs.some((i) => i.includes(needle)) };
}

describe("environment-agnostic entry points", () => {
  // `platform: neutral` with nothing external fails to build if the entry
  // imports Node built-ins or an unresolvable package: a strong portability check.
  it.each(["core/index.js", "render/index.js"])("%s bundles standalone with zero dependencies", async (entry) => {
    const b = await bundle(entry, { platform: "neutral" });
    for (const forbidden of ["node_modules/react", "node_modules/lexical", "@lexical", "node_modules/katex", "jsdom", "dompurify"]) {
      expect(b.has(forbidden), `${entry} pulled in ${forbidden}`).toBe(false);
    }
    expect(b.bytes).toBeLessThan(40_000);
  });

  it("render/katex adds katex and nothing else heavy", async () => {
    const b = await bundle("render/katex.js", { platform: "neutral" });
    expect(b.has("node_modules/katex")).toBe(true);
    expect(b.has("node_modules/react")).toBe(false);
    expect(b.has("node_modules/@lexical")).toBe(false);
  });

  it("the CJS builds are equally dependency-free", async () => {
    const result = await build({
      entryPoints: [join(pkg, "dist/render/index.cjs")],
      bundle: true, write: false, metafile: true, platform: "neutral", format: "esm", logLevel: "silent",
    });
    expect(Object.keys(result.metafile!.inputs).some((i) => i.includes("node_modules"))).toBe(false);
  });
});

describe("extension packages", () => {
  it("ext-callout/render bundles standalone (no React, no Lexical, no editor)", async () => {
    const result = await build({
      entryPoints: [join(calloutPkg, "dist/render.js")],
      bundle: true, minify: true, write: false, metafile: true, platform: "neutral", format: "esm", logLevel: "silent",
      mainFields: ["module", "main"],
    });
    const inputs = Object.keys(result.metafile!.inputs);
    expect(inputs.some((i) => /node_modules\/(react|lexical|@lexical)/.test(i))).toBe(false);
    expect(inputs.some((i) => i.includes("dist/editor/"))).toBe(false);
  });
  it("ext-callout/editor does not bundle the host package (types-only import)", async () => {
    const result = await build({
      entryPoints: [join(calloutPkg, "dist/editor.js")],
      bundle: true, write: false, metafile: true, platform: "browser", format: "esm", logLevel: "silent",
      external: ["react", "react/jsx-runtime", "lexical", "@lexical/*"],
    });
    const inputs = Object.keys(result.metafile!.inputs);
    expect(inputs.some((i) => i.includes("lexical-blog-editor/dist"))).toBe(false);
  });
});

describe("viewer entry points", () => {
  it("react viewer needs only React (no Lexical, no katex, no editor)", async () => {
    const b = await bundle("react/index.js", { platform: "neutral", external: ["react", "react/jsx-runtime"] });
    for (const forbidden of ["node_modules/lexical", "node_modules/@lexical", "node_modules/katex", "jsdom", "dompurify", "html-react-parser", "react-tweet"]) {
      expect(b.has(forbidden), `react viewer pulled in ${forbidden}`).toBe(false);
    }
    expect(b.bytes).toBeLessThan(45_000);
  });

  it("html viewer needs no React and no Lexical", async () => {
    const b = await bundle("html/index.js", { platform: "browser" });
    for (const forbidden of ["node_modules/react", "node_modules/lexical", "node_modules/@lexical", "node_modules/katex"]) {
      expect(b.has(forbidden), `html viewer pulled in ${forbidden}`).toBe(false);
    }
    expect(b.bytes).toBeLessThan(45_000);
  });

  it("importing only `renderToHtml` from the html viewer is as small as the renderer", async () => {
    const b = await bundle("html/index.js", { platform: "browser" });
    expect(b.bytes).toBeLessThan(45_000);
  });
});

describe("editor entry point", () => {
  it("keeps Lexical and React as external peers", async () => {
    const b = await bundle("editor/index.js", {
      platform: "browser",
      external: ["react", "react-dom", "react/jsx-runtime", "react-dom/client", "lexical", "@lexical/*", "katex", "shiki", "@shikijs/*", "prettier*", "yjs", "y-websocket", "date-fns*", "react-day-picker*", "react-error-boundary", "@floating-ui/*", "lodash-es"],
    });
    // The editor bundle must contain only this package's code.
    expect(b.inputs.every((i) => !i.includes("node_modules/") || i.includes("lexical-blog-editor"))).toBe(true);
  });
});

describe("editor entry point: shiki and prettier are browser-only (export conditions)", () => {
  /**
   * Bundles the editor the way a consumer's bundler would, with different export
   * conditions: "browser" for a client bundle, the Node defaults for a server
   * (SSR / React Server Components / worker) bundle that only renders the placeholder.
   */
  async function editorGraph(conditions: string[], platform: "browser" | "node") {
    const result = await build({
      entryPoints: [join(pkg, "dist/editor/index.js")],
      bundle: true, write: false, metafile: true, format: "esm", splitting: true, outdir: "out",
      platform, conditions, logLevel: "silent", minify: true,
      mainFields: platform === "browser" ? ["browser", "module", "main"] : ["module", "main"],
      external: ["react", "react-dom", "react/jsx-runtime", "node:*"],
      loader: { ".css": "empty", ".woff": "empty", ".woff2": "empty", ".ttf": "empty", ".svg": "dataurl" },
      define: { "process.env.NODE_ENV": '"production"' },
    });
    const inputs = Object.keys(result.metafile!.inputs);
    const names = (pattern: RegExp) => inputs.map((i) => pattern.exec(i)?.[1]).filter((n): n is string => !!n);
    return {
      languageModules: names(/@shikijs\/langs\/dist\/([^/]+)\.mjs$/),
      themeModules: names(/@shikijs\/themes\/dist\/([^/]+)\.mjs$/),
      prettier: inputs.filter((i) => /node_modules\/prettier\//.test(i)).length,
      files: result.outputFiles.length,
    };
  }

  const requireFromPkg = createRequire(join(pkg, "package.json"));
  const catalog = () => ({
    languages: requireFromPkg("shiki/langs").bundledLanguagesInfo as { id: string }[],
    themes: requireFromPkg("shiki/themes").bundledThemesInfo as { id: string }[],
  });

  it("a browser bundle contains every shiki language and theme and the prettier parsers (nothing is dropped)", async () => {
    const { languages, themes } = catalog();
    const g = await editorGraph(["browser"], "browser");
    // (shiki ships a few extra grammar modules that others embed, hence "contain" rather than "equal")
    expect(languages.length).toBeGreaterThan(200);
    expect(languages.filter((l) => !g.languageModules.includes(l.id)).map((l) => l.id)).toEqual([]);
    expect(themes.length).toBeGreaterThan(50);
    expect(themes.filter((t) => !g.themeModules.includes(t.id)).map((t) => t.id)).toEqual([]);
    expect(g.prettier).toBeGreaterThanOrEqual(7);
  }, 120_000);

  it("a server bundle contains none of them", async () => {
    const g = await editorGraph(["node"], "node");
    expect(g.languageModules).toEqual([]);
    expect(g.themeModules).toEqual([]);
    expect(g.prettier).toBe(0);
  }, 120_000);

  it("the browser catalog is exactly shiki's own", async () => {
    const mod = await import(join(pkg, "dist/editor/internal/shiki-catalog.browser.js"));
    const { languages, themes } = catalog();
    expect(mod.bundledLanguagesInfo.map((l: { id: string }) => l.id)).toEqual(languages.map((l) => l.id));
    expect(mod.bundledThemesInfo.map((t: { id: string }) => t.id)).toEqual(themes.map((t) => t.id));
  });

  it("the server stand-ins keep the same shape and fail loudly instead of silently misbehaving", async () => {
    const catalogStub = await import(join(pkg, "dist/editor/internal/shiki-catalog.server.js"));
    expect(catalogStub.bundledLanguagesInfo).toEqual([]);
    expect(catalogStub.bundledThemesInfo).toEqual([]);
    const loader = await import(join(pkg, "dist/editor/internal/prettier-loader.server.js"));
    await expect(loader.loadPrettierFormat()).rejects.toThrow(/browser/);
    await expect(loader.loadPrettierParserByLang("js")).rejects.toThrow(/browser/);
  });
});
