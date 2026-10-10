/**
 * The full shiki catalog: every language and theme the code block supports.
 * Each `import()` inside these arrays becomes its own lazy chunk in the
 * consumer's bundle, so nothing is downloaded until a language is used.
 *
 * Reached through the `#shiki-catalog` import map entry (see package.json) when
 * the consumer's bundler resolves with the `browser` condition.
 */
export { bundledLanguagesInfo } from "shiki/langs";
export { bundledThemesInfo } from "shiki/themes";
