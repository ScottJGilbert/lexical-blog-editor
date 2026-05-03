# Custom Components Guide

The Lexical Blog Editor Viewer supports replacing default HTML components with your own implementations. This enables framework-specific optimizations, custom styling, and specialized behavior for links, images, videos, and iframes.

## Overview

By default, the Viewer renders standard HTML elements:
- `<a>` for links
- `<img>` for images
- `<video>` for videos
- `<iframe>` for embeds and third-party content

You can replace these with custom components using either:
1. **Per-instance props** — override components for individual Viewer instances
2. **Global context provider** — set defaults for all Viewers in a subtree

## Supported Components

### Link
Replace default `<a>` tags with your custom link component.

**Props:**
```typescript
interface LinkProps {
  href: string;
  title?: string;
  className?: string;
  children?: React.ReactNode;
}
```

### Image
Replace default `<img>` tags with optimized image components.

**Props:**
```typescript
interface ImageProps {
  src: string;
  alt?: string;
  width?: string | number;
  height?: string | number;
  className?: string;
}
```

### Video
Replace default `<video>` tags with custom video players.

**Props:**
```typescript
interface VideoProps {
  src: string;
  controls?: boolean;
  width?: string | number;
  height?: string | number;
  className?: string;
}
```

### Iframe
Replace default `<iframe>` tags for embeds (YouTube, Figma, custom embeds).

**Props:**
```typescript
interface IframeProps {
  src: string;
  width?: string | number;
  height?: string | number;
  frameborder?: string;
  allow?: string;
  allowfullscreen?: boolean;
  className?: string;
}
```

## Usage Patterns

### Pattern 1: Per-Instance Props

Override components for a single Viewer instance:

```tsx
import { Viewer } from "@scottjgilbert/lexical-blog-editor/viewer";
import NextImage from "next/image";
import NextLink from "next/link";

export function BlogPost({ state }: { state: string }) {
  return (
    <Viewer
      state={state}
      components={{
        Image: NextImage,
        Link: NextLink,
      }}
    />
  );
}
```

**Use when:**
- Different Viewers need different components
- You want to override components for specific content
- You're integrating components at the component level

### Pattern 2: Global Context Provider

Use `ComponentProvider` to set defaults for all Viewers in a subtree:

```tsx
import { Viewer, ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import NextImage from "next/image";
import NextLink from "next/link";
import { CustomVideo } from "./CustomVideo";

export function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <ComponentProvider
      components={{
        Image: NextImage,
        Link: NextLink,
        Video: CustomVideo,
      }}
    >
      {children}
    </ComponentProvider>
  );
}
```

**Use when:**
- All Viewers should use the same components
- You want a consistent look/feel across the app
- You're setting up a layout or app-level provider

### Pattern 3: Combining Both

Props override context defaults:

```tsx
import { Viewer, ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import NextImage from "next/image";
import NextLink from "next/link";
import { OptimizedImage } from "./OptimizedImage";

// Global defaults
export function App({ children }: { children: React.ReactNode }) {
  return (
    <ComponentProvider
      components={{
        Image: NextImage,
        Link: NextLink,
      }}
    >
      {children}
    </ComponentProvider>
  );
}

// Override for specific post
export function SpecialPost({ state }: { state: string }) {
  return (
    <Viewer
      state={state}
      components={{
        Image: OptimizedImage, // Overrides NextImage from context
      }}
    />
  );
}
```

**Resolution order:** Instance props > Context defaults > Standard HTML

## Framework Integration Examples

### Next.js

Use Next.js Image and Link components for optimized performance:

```tsx
import { Viewer, ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import Image from "next/image";
import Link from "next/link";

export function BlogApp({ children }: { children: React.ReactNode }) {
  return (
    <ComponentProvider
      components={{
        Image,
        Link,
      }}
    >
      {children}
    </ComponentProvider>
  );
}

export function BlogPost({ state }: { state: string }) {
  return <Viewer state={state} />;
}
```

**Benefits:**
- Automatic image optimization (WebP, lazy loading, responsive)
- Next.js Link prefetching and client-side navigation
- Type-safe component usage

### Custom Video Player

Implement a custom video player with advanced controls:

```tsx
import { Viewer, ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import type { VideoProps } from "@scottjgilbert/lexical-blog-editor/viewer";
import { VideoPlayer } from "./VideoPlayer";

function CustomVideo(props: VideoProps) {
  return (
    <VideoPlayer
      src={props.src}
      controls={props.controls}
      width={props.width}
      height={props.height}
      className={props.className}
    />
  );
}

export function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <ComponentProvider
      components={{
        Video: CustomVideo,
      }}
    >
      {children}
    </ComponentProvider>
  );
}
```

### Custom Link Handler

Track link clicks and implement custom navigation:

```tsx
import { Viewer, ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import type { LinkProps } from "@scottjgilbert/lexical-blog-editor/viewer";
import { useRouter } from "next/router";

function TrackedLink({ href, children, ...props }: LinkProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    // Track analytics
    console.log("Link clicked:", href);

    // Prevent default for internal links
    if (href?.startsWith("/")) {
      e.preventDefault();
      router.push(href);
    }
  };

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}

export function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <ComponentProvider
      components={{
        Link: TrackedLink,
      }}
    >
      {children}
    </ComponentProvider>
  );
}
```

## TypeScript Support

Import types for strict type checking:

```tsx
import {
  Viewer,
  ComponentProvider,
  type LinkProps,
  type ImageProps,
  type VideoProps,
  type IframeProps,
  type ViewerComponentOverrides,
} from "@scottjgilbert/lexical-blog-editor/viewer";

// Create a custom component with proper typing
function CustomImage(props: ImageProps) {
  return <img {...props} loading="lazy" />;
}

// Pass to Viewer with type safety
<Viewer
  state={state}
  components={{
    Image: CustomImage, // ✅ Type-checked
  }}
/>;
```

## Backward Compatibility

This feature is fully backward compatible. Existing code works unchanged:

```tsx
// Old code still works
<Viewer state={state} />

// ComponentProvider is optional
<Viewer state={state} />
```

Without custom components or a ComponentProvider, the Viewer renders standard HTML elements with default styling.

## Best Practices

### 1. Type Your Components

Always import and use the prop types:

```tsx
import type { ImageProps } from "@scottjgilbert/lexical-blog-editor/viewer";

function MyImage(props: ImageProps) {
  return <img {...props} />;
}
```

### 2. Handle Missing Props

Components may not receive all optional props. Use defaults:

```tsx
function MyLink({ href = "", children, ...props }: LinkProps) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}
```

### 3. Preserve className

Maintain CSS classes from the editor for styling:

```tsx
function StyledImage(props: ImageProps) {
  return (
    <img
      {...props}
      className={`my-custom-class ${props.className || ""}`}
    />
  );
}
```

### 4. Context at App Level

Set ComponentProvider high in your component tree:

```tsx
// ✅ Good: App-level provider
export default function App() {
  return (
    <ComponentProvider components={...}>
      <BlogApp />
    </ComponentProvider>
  );
}

// Props override context where needed
export function SpecialPage() {
  return (
    <Viewer
      state={state}
      components={{ /* overrides */ }}
    />
  );
}
```

### 5. Server vs Client Components

When using Next.js App Router with Server Components:

```tsx
// app/layout.tsx (Server Component)
import { ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";
import Image from "next/image";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ComponentProvider
      components={{
        Image, // Next.js Image works in Server Components as context value
      }}
    >
      {children}
    </ComponentProvider>
  );
}

// app/blog/[slug]/page.tsx (Server Component)
import { Viewer } from "@scottjgilbert/lexical-blog-editor/viewer";

export default function BlogPage({ params }: { params: { slug: string } }) {
  // Viewer component must be Client Component ("use client")
  return <BlogPostClient state={state} />;
}

// components/BlogPostClient.tsx (Client Component)
"use client";
import { Viewer } from "@scottjgilbert/lexical-blog-editor/viewer";

export function BlogPostClient({ state }: { state: string }) {
  return <Viewer state={state} />;
}
```

## Troubleshooting

### Custom component not rendering

**Ensure the component is exported correctly:**
```tsx
// ✅ Correct
export function MyImage(props: ImageProps) {
  return <img {...props} />;
}

// ❌ Avoid default export for inline components
const MyImage = (props: ImageProps) => <img {...props} />;
```

**Pass the right type:**
```tsx
// ✅ Correct type
components={{ Image: MyImage }}

// ❌ Don't call the component
components={{ Image: <MyImage /> }}
```

### Props not matching

**Check the prop names** — React props use camelCase:

```tsx
// ✅ Correct
function MyIframe(props: IframeProps) {
  return (
    <iframe
      src={props.src}
      frameBorder={props.frameborder} // HTML: frameborder → React: frameBorder
      allowFullScreen={props.allowfullscreen} // HTML: allowfullscreen → React: allowFullScreen
    />
  );
}
```

### ComponentProvider not working

**Ensure Viewer is a Client Component** when using ComponentProvider:

```tsx
// ✅ Correct
"use client"; // Must be a Client Component to use hooks

import { Viewer, ComponentProvider } from "@scottjgilbert/lexical-blog-editor/viewer";

export function MyViewer({ state }: { state: string }) {
  return <Viewer state={state} />;
}

// ❌ Won't work without "use client"
import { Viewer } from "@scottjgilbert/lexical-blog-editor/viewer";

export default function MyViewer({ state }: { state: string }) {
  return <Viewer state={state} />;
}
```

## Performance Considerations

### Image Optimization

Use framework-specific image components for optimal performance:

```tsx
import Image from "next/image";

// ✅ Next.js Image handles:
// - Automatic format selection (WebP)
// - Responsive sizing
// - Lazy loading
// - AVIF support
<ComponentProvider components={{ Image }} />
```

### Lazy Loading

Implement lazy loading in custom components:

```tsx
function LazyImage({ src, alt, ...props }: ImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      {...props}
    />
  );
}

<ComponentProvider components={{ Image: LazyImage }} />
```

### Link Prefetching

Use Next.js Link for automatic prefetching:

```tsx
import Link from "next/link";

// ✅ Automatic prefetching for internal links
<ComponentProvider components={{ Link }} />
```

## See Also

- [Styling Guide](./styling.md) — Customize editor and viewer appearance
- [TypeScript Support](../README.md#typescript-support) — Full type definitions
- [API Reference](../README.md#api-reference) — Complete prop documentation
