/**
 * Loads prettier and the parsers for a code block language on demand.
 * Reached through the `#prettier-loader` import map entry (see package.json)
 * when the consumer's bundler resolves with the `browser` condition.
 */
const PARSER_MODULES = {
  css: [() => import("prettier/parser-postcss")],
  html: [() => import("prettier/parser-html")],
  js: [
    () => import("prettier/parser-babel"),
    () => import("prettier/plugins/estree"),
  ],
  markdown: [() => import("prettier/parser-markdown")],
  typescript: [
    () => import("prettier/parser-typescript"),
    () => import("prettier/plugins/estree"),
  ],
} as const;

export type PrettierLanguage = keyof typeof PARSER_MODULES;

export async function loadPrettierParserByLang(lang: string) {
  const dynamicImports = PARSER_MODULES[lang as PrettierLanguage];
  return Promise.all(dynamicImports.map((dynamicImport) => dynamicImport()));
}

export async function loadPrettierFormat() {
  const { format } = await import("prettier/standalone");
  return format;
}
