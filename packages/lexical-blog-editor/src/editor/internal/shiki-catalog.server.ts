import type { BundledLanguageInfo, BundledThemeInfo } from "shiki";

/**
 * Stand-in for the shiki catalog in bundles that are not built for a browser
 * (server components, SSR, workers). The editor only renders a placeholder
 * there, so the several megabytes of grammars and themes would be dead weight
 * in a server bundle. Browser bundles resolve `#shiki-catalog` to the real one.
 */
export const bundledLanguagesInfo: BundledLanguageInfo[] = [];
export const bundledThemesInfo: BundledThemeInfo[] = [];
