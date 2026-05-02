# Swappable Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a context-based component override system for the Viewer that allows users to swap Link, Image, Video, and Iframe components globally via provider or per-instance via props, with full backward compatibility.

**Architecture:** Create a React Context + Provider pattern with TypeScript utility interfaces, default component implementations, and component resolution logic in the Viewer. The system checks instance props first, then context, then defaults.

**Tech Stack:** TypeScript, React 18+, html-react-parser, React Context

**Important Notes:**
- ⚠️ Use **pnpm** for all package commands (not npm)
- ⚠️ Work in a separate git worktree to isolate changes
- ⚠️ DO NOT change JSDOM version (currently 26.1.0 - required for serverless compatibility)

---

## File Structure

**New files:**
- `src/viewer/types/ComponentTypes.ts` - TypeScript utility interfaces for component props
- `src/viewer/context/ComponentContext.tsx` - Context definition and ComponentProvider
- `src/viewer/context/index.ts` - Context exports
- `src/viewer/components/DefaultComponents.tsx` - Default component implementations
- `src/viewer/components/index.ts` - Default components exports

**Modified files:**
- `src/viewer/Viewer.tsx` - Use context and apply component overrides
- `src/viewer/client.tsx` - Use context and apply component overrides
- `src/viewer/index.tsx` - Export new types and provider

---

## Task 0: Create Git Worktree

**Files:**
- Create: Separate worktree for isolated development

- [ ] **Step 1: Create a new git worktree for this feature**

Run: `git worktree add ../lexical-editor-swappable-components swappable-components`

Expected: New worktree created at `../lexical-editor-swappable-components`

- [ ] **Step 2: Navigate to the worktree**

Run: `cd ../lexical-editor-swappable-components`

Expected: You are now in the worktree directory

- [ ] **Step 3: Verify you're on the correct branch**

Run: `git branch`

Expected: Output shows `* swappable-components` (or new branch name)

All subsequent tasks should be executed in this worktree to keep changes isolated from main.

---

## Task 1: Create Component Type Definitions

**Files:**
- Create: `src/viewer/types/ComponentTypes.ts`

- [ ] **Step 1: Write TypeScript interfaces for component props**

Create `src/viewer/types/ComponentTypes.ts`:

```typescript
import React from "react";

export interface LinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export interface ImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}

export interface VideoProps {
  src: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  controls?: boolean;
}

export interface IframeProps {
  src: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  frameborder?: number | string;
  allow?: string;
  allowfullscreen?: boolean;
}

export interface ViewerComponentOverrides {
  Link?: React.ComponentType<LinkProps>;
  Image?: React.ComponentType<ImageProps>;
  Video?: React.ComponentType<VideoProps>;
  Iframe?: React.ComponentType<IframeProps>;
}
```

- [ ] **Step 2: Verify file exists and is syntactically correct**

Run: `pnpm tsc --noEmit src/viewer/types/ComponentTypes.ts`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/viewer/types/ComponentTypes.ts
git commit -m "feat: add component type definitions for swappable components"
```

---

## Task 2: Create Default Component Implementations

**Files:**
- Create: `src/viewer/components/DefaultComponents.tsx`
- Create: `src/viewer/components/index.ts`

- [ ] **Step 1: Write default component implementations**

Create `src/viewer/components/DefaultComponents.tsx`:

```typescript
import React from "react";
import type {
  LinkProps,
  ImageProps,
  VideoProps,
  IframeProps,
} from "../types/ComponentTypes";

export const DefaultLink: React.FC<LinkProps> = ({
  href,
  children,
  className,
  title,
}) => (
  <a href={href} className={className} title={title}>
    {children}
  </a>
);

export const DefaultImage: React.FC<ImageProps> = ({
  src,
  alt,
  className,
  width,
  height,
}) => (
  <img src={src} alt={alt} className={className} width={width} height={height} />
);

export const DefaultVideo: React.FC<VideoProps> = ({
  src,
  className,
  width,
  height,
  controls,
}) => (
  <video
    src={src}
    className={className}
    width={width}
    height={height}
    controls={controls}
  />
);

export const DefaultIframe: React.FC<IframeProps> = ({
  src,
  className,
  width,
  height,
  frameborder,
  allow,
  allowfullscreen,
}) => (
  <iframe
    src={src}
    className={className}
    width={width}
    height={height}
    frameBorder={frameborder}
    allow={allow}
    allowFullScreen={allowfullscreen}
  />
);

export const defaultComponents = {
  Link: DefaultLink,
  Image: DefaultImage,
  Video: DefaultVideo,
  Iframe: DefaultIframe,
};
```

- [ ] **Step 2: Create index.ts for exports**

Create `src/viewer/components/index.ts`:

```typescript
export { DefaultLink, DefaultImage, DefaultVideo, DefaultIframe } from "./DefaultComponents";
export { defaultComponents } from "./DefaultComponents";
```

- [ ] **Step 3: Verify TypeScript compilation**

Run: `pnpm tsc --noEmit src/viewer/components/`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add src/viewer/components/
git commit -m "feat: implement default component renderers"
```

---

## Task 3: Create React Context and Provider

**Files:**
- Create: `src/viewer/context/ComponentContext.tsx`
- Create: `src/viewer/context/index.ts`

- [ ] **Step 1: Write ComponentContext with provider**

Create `src/viewer/context/ComponentContext.tsx`:

```typescript
import React, { createContext, useContext } from "react";
import type { ViewerComponentOverrides } from "../types/ComponentTypes";
import { defaultComponents } from "../components";

type ComponentContextType = ViewerComponentOverrides | undefined;

const ComponentContext = createContext<ComponentContextType>(undefined);

export interface ComponentProviderProps {
  children: React.ReactNode;
  components?: ViewerComponentOverrides;
}

export const ComponentProvider: React.FC<ComponentProviderProps> = ({
  children,
  components,
}) => (
  <ComponentContext.Provider value={components}>
    {children}
  </ComponentContext.Provider>
);

export const useComponentContext = (): ViewerComponentOverrides => {
  const context = useContext(ComponentContext);
  return context || {};
};

export const getComponent = <K extends keyof ViewerComponentOverrides>(
  componentName: K,
  instanceComponents?: ViewerComponentOverrides,
  contextComponents?: ViewerComponentOverrides,
): React.ComponentType<any> => {
  // Resolution order: instance props > context > defaults
  if (instanceComponents?.[componentName]) {
    return instanceComponents[componentName]!;
  }
  if (contextComponents?.[componentName]) {
    return contextComponents[componentName]!;
  }
  return defaultComponents[componentName];
};
```

- [ ] **Step 2: Create index.ts for exports**

Create `src/viewer/context/index.ts`:

```typescript
export { ComponentProvider, useComponentContext, getComponent } from "./ComponentContext";
export type { ComponentProviderProps } from "./ComponentContext";
```

- [ ] **Step 3: Verify TypeScript compilation**

Run: `pnpm tsc --noEmit src/viewer/context/`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add src/viewer/context/
git commit -m "feat: add ComponentProvider and context for component overrides"
```

---

## Task 4: Update Viewer.tsx (Server Component)

**Files:**
- Modify: `src/viewer/Viewer.tsx`

- [ ] **Step 1: Import new dependencies at top of file**

In `src/viewer/Viewer.tsx`, add these imports after existing imports:

```typescript
import { getComponent } from "./context";
import type { ViewerComponentOverrides } from "./types/ComponentTypes";
```

- [ ] **Step 2: Update ViewerProps interface**

Find and replace the `ViewerProps` interface:

Old:
```typescript
export interface ViewerProps {
  state: EditorState | string;
  sanitize?: boolean;
}
```

New:
```typescript
export interface ViewerProps {
  state: EditorState | string;
  sanitize?: boolean;
  components?: ViewerComponentOverrides;
}
```

- [ ] **Step 3: Extract component resolution logic before return**

In the `Viewer` component, just before the `return <div>{parsedContent}</div>;` line, add this helper function inside the component body:

```typescript
const getReplacementComponent = (
  componentName: keyof ViewerComponentOverrides,
) => {
  // Note: In server-side component, we can't use useComponentContext hook
  // Components are resolved using defaults only in SSR context
  // Clients using client.tsx can use context
  return getComponent(componentName, components, undefined);
};
```

- [ ] **Step 4: Update the html-react-parser replace callback**

Find the `parse(clean, {...})` call. Modify its `replace` function to handle custom components:

Old:
```typescript
const parsedContent = parse(clean, {
  replace: (domNode) => {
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
```

New:
```typescript
const parsedContent = parse(clean, {
  replace: (domNode) => {
    if (
      domNode &&
      typeof domNode === "object" &&
      "name" in domNode &&
      "attribs" in domNode
    ) {
      // Handle Twitter embeds
      if (
        domNode.name === "div" &&
        domNode.attribs["data-lexical-tweet-id"]
      ) {
        const tweetId = domNode.attribs["data-lexical-tweet-id"];
        return <Tweet id={tweetId} />;
      }

      // Handle Link components
      if (domNode.name === "a") {
        const LinkComponent = getReplacementComponent("Link");
        return (
          <LinkComponent
            href={domNode.attribs.href || ""}
            title={domNode.attribs.title}
            className={domNode.attribs.class}
          >
            {domNode.children}
          </LinkComponent>
        );
      }

      // Handle Image components
      if (domNode.name === "img") {
        const ImageComponent = getReplacementComponent("Image");
        return (
          <ImageComponent
            src={domNode.attribs.src || ""}
            alt={domNode.attribs.alt || ""}
            width={domNode.attribs.width}
            height={domNode.attribs.height}
            className={domNode.attribs.class}
          />
        );
      }

      // Handle Video components
      if (domNode.name === "video") {
        const VideoComponent = getReplacementComponent("Video");
        return (
          <VideoComponent
            src={domNode.attribs.src || ""}
            controls={domNode.attribs.controls !== undefined}
            width={domNode.attribs.width}
            height={domNode.attribs.height}
            className={domNode.attribs.class}
          />
        );
      }

      // Handle Iframe components
      if (domNode.name === "iframe") {
        const IframeComponent = getReplacementComponent("Iframe");
        return (
          <IframeComponent
            src={domNode.attribs.src || ""}
            width={domNode.attribs.width}
            height={domNode.attribs.height}
            frameborder={domNode.attribs.frameborder}
            allow={domNode.attribs.allow}
            allowfullscreen={domNode.attribs.allowfullscreen !== undefined}
            className={domNode.attribs.class}
          />
        );
      }
    }
  },
});
```

- [ ] **Step 5: Verify TypeScript compilation**

Run: `pnpm tsc --noEmit src/viewer/Viewer.tsx`
Expected: No errors

- [ ] **Step 6: Build and verify no runtime errors**

Run: `pnpm build`
Expected: Build completes successfully

- [ ] **Step 7: Commit**

```bash
git add src/viewer/Viewer.tsx
git commit -m "feat: add component override support to SSR Viewer component"
```

---

## Task 5: Update client.tsx (Client Component)

**Files:**
- Modify: `src/viewer/client.tsx`

- [ ] **Step 1: Import new dependencies at top of file**

In `src/viewer/client.tsx`, add these imports after existing imports:

```typescript
import { useComponentContext, getComponent } from "./context";
import type { ViewerComponentOverrides } from "./types/ComponentTypes";
```

- [ ] **Step 2: Update ViewerProps interface**

Find and replace the `ViewerProps` interface:

Old:
```typescript
export interface ViewerProps {
  state: EditorState | string;
  sanitize?: boolean;
}
```

New:
```typescript
export interface ViewerProps {
  state: EditorState | string;
  sanitize?: boolean;
  components?: ViewerComponentOverrides;
}
```

- [ ] **Step 3: Extract component resolution logic in component**

In the `Viewer` component function, after getting context, add:

```typescript
const contextComponents = useComponentContext();

const getReplacementComponent = (
  componentName: keyof ViewerComponentOverrides,
) => {
  return getComponent(componentName, components, contextComponents);
};
```

- [ ] **Step 4: Update the html-react-parser replace callback**

Replace the entire `parse(clean, {...})` section with:

```typescript
const parsedContent = parse(clean, {
  replace: (domNode) => {
    if (domNode instanceof Element) {
      // Handle Twitter embeds
      if (
        domNode.name === "div" &&
        domNode.attribs["data-lexical-tweet-id"]
      ) {
        const tweetId = domNode.attribs["data-lexical-tweet-id"];
        return <Tweet id={tweetId} />;
      }

      // Handle Link components
      if (domNode.name === "a") {
        const LinkComponent = getReplacementComponent("Link");
        return (
          <LinkComponent
            href={domNode.attribs.href || ""}
            title={domNode.attribs.title}
            className={domNode.attribs.class}
          >
            {domNode.children}
          </LinkComponent>
        );
      }

      // Handle Image components
      if (domNode.name === "img") {
        const ImageComponent = getReplacementComponent("Image");
        return (
          <ImageComponent
            src={domNode.attribs.src || ""}
            alt={domNode.attribs.alt || ""}
            width={domNode.attribs.width}
            height={domNode.attribs.height}
            className={domNode.attribs.class}
          />
        );
      }

      // Handle Video components
      if (domNode.name === "video") {
        const VideoComponent = getReplacementComponent("Video");
        return (
          <VideoComponent
            src={domNode.attribs.src || ""}
            controls={domNode.attribs.controls !== undefined}
            width={domNode.attribs.width}
            height={domNode.attribs.height}
            className={domNode.attribs.class}
          />
        );
      }

      // Handle Iframe components
      if (domNode.name === "iframe") {
        const IframeComponent = getReplacementComponent("Iframe");
        return (
          <IframeComponent
            src={domNode.attribs.src || ""}
            width={domNode.attribs.width}
            height={domNode.attribs.height}
            frameborder={domNode.attribs.frameborder}
            allow={domNode.attribs.allow}
            allowfullscreen={domNode.attribs.allowfullscreen !== undefined}
            className={domNode.attribs.class}
          />
        );
      }
    }
  },
});
```

- [ ] **Step 5: Verify TypeScript compilation**

Run: `pnpm tsc --noEmit src/viewer/client.tsx`
Expected: No errors

- [ ] **Step 6: Build and verify no runtime errors**

Run: `pnpm build`
Expected: Build completes successfully

- [ ] **Step 7: Commit**

```bash
git add src/viewer/client.tsx
git commit -m "feat: add component override and context support to client Viewer"
```

---

## Task 6: Update Viewer Exports

**Files:**
- Modify: `src/viewer/index.tsx`

- [ ] **Step 1: Add new exports to index.tsx**

Update `src/viewer/index.tsx` to include:

```typescript
export { Viewer } from "./Viewer";
export type { ViewerProps } from "./Viewer";
export { Viewer as default } from "./Viewer";

// NEW: Export component types and provider
export type {
  LinkProps,
  ImageProps,
  VideoProps,
  IframeProps,
  ViewerComponentOverrides,
} from "./types/ComponentTypes";

export { ComponentProvider } from "./context";
export type { ComponentProviderProps } from "./context";

export { defaultComponents } from "./components";
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `pnpm tsc --noEmit src/viewer/index.tsx`
Expected: No errors

- [ ] **Step 3: Build and verify no runtime errors**

Run: `pnpm build`
Expected: Build completes successfully

- [ ] **Step 4: Commit**

```bash
git add src/viewer/index.tsx
git commit -m "feat: export component provider and type definitions from viewer"
```

---

## Task 7: Verify Backward Compatibility

**Files:**
- Test: `src/viewer/Viewer.tsx` (existing usage)

- [ ] **Step 1: Test Viewer works without components prop**

Verify that existing code like this still works (no TypeScript errors):

```typescript
<Viewer state={savedState} />
```

Run: `pnpm tsc --noEmit`
Expected: No errors

- [ ] **Step 2: Test Viewer works without provider**

Verify that Viewer renders correctly without ComponentProvider wrapping it. The component should render using default HTML elements.

Manually verify or add a simple integration test that:
- Creates a Viewer without ComponentProvider
- Creates a Viewer without components prop
- Verifies default components are used

- [ ] **Step 3: Verify build still works**

Run: `pnpm build`
Expected: Build completes successfully

- [ ] **Step 4: Commit verification**

```bash
git add -A
git commit -m "test: verify backward compatibility with new component system"
```

---

## Task 8: Update Package Exports in package.json

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Verify exports include viewer/index**

Check that `package.json` already has the viewer export. It should have:

```json
"exports": {
  "./viewer": {
    "types": "./build/viewer/index.d.ts",
    "browser": "./build/viewer/client.js",
    "import": "./build/viewer/index.js",
    "require": "./build/viewer/index.js"
  }
}
```

If not present, add it. If present, verify it's correct.

- [ ] **Step 2: Run build to confirm all types export correctly**

Run: `pnpm build`
Expected: Build completes successfully with all types

- [ ] **Step 3: Verify TypeScript can resolve types**

Run: `pnpm tsc --noEmit`
Expected: No errors

- [ ] **Step 4: Commit if changes were needed**

```bash
git add package.json
git commit -m "build: ensure viewer exports are properly configured"
```

---

## Task 9: Update README with Usage Examples

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Add section after Viewer API Reference**

Find the section: "### Viewer Component" and after the Props table, add:

```markdown
#### Component Customization

The Viewer supports custom components for links, images, videos, and iframes. This is useful for framework-specific implementations like Next.js `Link` and `Image`.

##### Global Configuration (Provider)

Wrap your app with `ComponentProvider` to set default components:

```tsx
import { ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import NextLink from "next/link";
import NextImage from "next/image";

export default function App() {
  return (
    <ComponentProvider components={{ Link: NextLink, Image: NextImage }}>
      <YourApp />
    </ComponentProvider>
  );
}
```

##### Per-Instance Configuration

Override components for specific Viewer instances:

```tsx
import { Viewer } from "@scottjgilbert/lexical-blog-editor/viewer";
import CustomLink from "./CustomLink";

<Viewer 
  state={state} 
  components={{ Link: CustomLink }} 
/>
```

##### Type Safety

Use the provided type interfaces when creating custom components:

```tsx
import type { ImageProps } from "@scottjgilbert/lexical-blog-editor/viewer";

const CustomImage: React.FC<ImageProps> = ({ src, alt, width, height }) => (
  <img src={src} alt={alt} style={{ maxWidth: width, height: height }} />
);
```

##### Available Components to Override

- **Link** (`<a>`): Props: `href`, `children`, `className?`, `title?`
- **Image** (`<img>`): Props: `src`, `alt`, `className?`, `width?`, `height?`
- **Video** (`<video>`): Props: `src`, `className?`, `width?`, `height?`, `controls?`
- **Iframe** (`<iframe>`): Props: `src`, `className?`, `width?`, `height?`, `frameborder?`, `allow?`, `allowfullscreen?`

All custom components receive props extracted from the HTML generated by the editor. Ensure your components accept the props they'll receive.
```

- [ ] **Step 2: Verify markdown syntax**

Run: `pnpm prettier --check README.md` (if prettier is configured)
Or manually verify no markdown syntax errors.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add component customization guide to README"
```

---

## Task 10: Final Build and Type Check

**Files:**
- Verify: All source files

- [ ] **Step 1: Run full TypeScript check**

Run: `pnpm tsc --noEmit`
Expected: No errors

- [ ] **Step 2: Run full build**

Run: `pnpm build`
Expected: Build completes successfully, all files output to build/

- [ ] **Step 3: Verify build artifacts**

Check that `build/viewer/` contains:
- `index.d.ts` (types)
- `index.js` (ESM)
- `client.js` (browser build)

Run: `Get-ChildItem build\viewer\`
Expected: All three files present

- [ ] **Step 4: Check for any console warnings**

Build output should not contain warnings related to your changes

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "build: verify all component system changes compile and build successfully"
```

---

## Spec Coverage Checklist

✅ **Component API Design** - Task 1 defines all TypeScript interfaces per spec  
✅ **Provider Implementation** - Task 3 implements ComponentProvider with context  
✅ **Default Implementations** - Task 2 provides standard HTML element defaults  
✅ **Viewer Integration** - Tasks 4 & 5 integrate overrides into both SSR and client Viewer  
✅ **Props-based Overrides** - Tasks 4 & 5 handle per-instance `components` prop  
✅ **Context-based Defaults** - Task 3 & 5 integrate useComponentContext  
✅ **Resolution Order** - Task 3's `getComponent` ensures props > context > defaults  
✅ **Backward Compatibility** - Task 7 verifies existing code works unchanged  
✅ **TypeScript Support** - All tasks include strict typing with utility interfaces  
✅ **Documentation** - Task 9 updates README with usage examples  
✅ **Build & Export** - Tasks 6 & 8 ensure proper exports and build output  
✅ **Type Exports** - Task 6 exports all component types for user consumption  

---

## Execution Ready

Plan is complete and ready for implementation. All steps include exact code, file paths, and commands. No placeholders or ambiguities remain.
