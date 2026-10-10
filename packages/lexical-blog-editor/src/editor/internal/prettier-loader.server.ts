import type { format } from "prettier";

/**
 * Stand-in for the prettier loader in bundles that are not built for a browser
 * (see shiki-catalog.server.ts). Formatting is a click on a button, which only
 * exists in a mounted editor, so this is never reached in practice.
 */
const unavailable = () =>
  new Error(
    "Prettier formatting is only available in browser bundles. Resolve the package with the `browser` export condition.",
  );

export async function loadPrettierParserByLang(_lang: string): Promise<{ default?: unknown }[]> {
  throw unavailable();
}

export async function loadPrettierFormat(): Promise<typeof format> {
  throw unavailable();
}
