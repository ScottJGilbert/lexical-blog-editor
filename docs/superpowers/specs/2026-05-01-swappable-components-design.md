# Swappable Component System for Viewer

**Date**: May 1, 2026  
**Status**: Design Approved  
**Priority**: High  

## Problem Statement

The Lexical Blog Editor package is designed as a plug-and-play solution but currently renders all HTML elements with framework-agnostic defaults. This makes it incompatible with framework-specific components that developers commonly use:

- **Next.js**: `Link` (instead of `<a>`), `Image` (instead of `<img>`)
- **Remix**: `Link` (instead of `<a>`)
- **Custom frameworks**: Media wrappers, embed handlers, layout components

To ensure broad compatibility and extensibility while maintaining backward compatibility, we need a system that allows users to swap out rendered components without breaking existing implementations.

## Goals

1. **Enable framework compatibility**: Allow users to swap HTML elements (like `<a>`, `<img>`) with framework-specific components (like Next.js `Link`, `Image`)
2. **Maintain backward compatibility**: Existing code must work unchanged; all new APIs are opt-in
3. **Support both global and instance-level customization**: Apps should be able to define defaults via a provider, with per-viewer overrides
4. **Type safety**: Provide strict TypeScript interfaces to catch prop mismatches
5. **Minimal implementation**: Focus on core swappable components; avoid over-engineering
6. **Cross-platform support**: Work in serverless, edge, and browser environments

## Solution Overview

### Architecture

The solution uses a **React Context + Provider pattern** with **props-based overrides**:

1. **ComponentContext**: Holds a map of swappable component overrides
2. **ComponentProvider**: Wraps the application and supplies default component overrides to all child components
3. **Viewer Props**: Accept per-instance `components` override that supersedes context defaults
4. **HTML Parser Integration**: Use `html-react-parser`'s `replace` callback to intercept specific HTML elements and render custom components

### Swappable Components

The following components are made swappable (initial set):

| Component | HTML Element | Primary Use Case | Props |
|-----------|--------------|------------------|-------|
| **Link** | `<a>` | Hyperlinks, navigation | `href`, `children`, `className?`, `title?` |
| **Image** | `<img>` | Image embeds | `src`, `alt`, `className?`, `width?`, `height?` |
| **Video** | `<video>` | Video embeds | `src`, `className?`, `width?`, `height?`, `controls?` |
| **Iframe** | `<iframe>` | Embeds (YouTube, Figma, etc.) | `src`, `className?`, `width?`, `height?`, `frameborder?`, `allow?`, `allowfullscreen?` |

**Note**: The root wrapper `<div>` remains fixed to ensure styling functions correctly.

## API Design

### TypeScript Utility Interfaces

Provided for users to ensure type safety when creating custom components:

```tsx
interface LinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}

interface ImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}

interface VideoProps {
  src: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  controls?: boolean;
}

interface IframeProps {
  src: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  frameborder?: number | string;
  allow?: string;
  allowfullscreen?: boolean;
}

interface ViewerComponentOverrides {
  Link?: React.ComponentType<LinkProps>;
  Image?: React.ComponentType<ImageProps>;
  Video?: React.ComponentType<VideoProps>;
  Iframe?: React.ComponentType<IframeProps>;
}
```

### Component Provider

Global component registration via context:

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

### Viewer Component Props

Updated `ViewerProps` interface:

```tsx
interface ViewerProps {
  state: EditorState | string;
  sanitize?: boolean;
  components?: ViewerComponentOverrides; // NEW: per-instance overrides
}
```

Instance-level override example:

```tsx
<Viewer 
  state={state} 
  components={{ 
    Link: CustomLink,
    Image: CustomImage 
  }} 
/>
```

When both provider and props are present, **props take precedence** for that specific component.

## Implementation Details

### File Structure

```
src/viewer/
├── context/
│   ├── ComponentContext.tsx      (NEW: Context definition & provider)
│   └── index.ts                  (NEW: Exports)
├── components/
│   ├── DefaultComponents.tsx     (NEW: Default implementations)
│   └── index.ts                  (NEW: Exports)
├── Viewer.tsx                    (MODIFIED: Use context & apply overrides)
├── client.tsx                    (MODIFIED: Use context & apply overrides)
└── index.tsx                     (MODIFIED: Export new types & provider)
```

### Default Implementations

Default components render standard HTML elements with no additional logic:

```tsx
export const DefaultLink: React.FC<LinkProps> = ({ href, children, className, title }) => (
  <a href={href} className={className} title={title}>{children}</a>
);

export const DefaultImage: React.FC<ImageProps> = ({ src, alt, className, width, height }) => (
  <img src={src} alt={alt} className={className} width={width} height={height} />
);

// ... and so on for Video, Iframe
```

### Component Resolution Logic

In `Viewer.tsx`, when parsing HTML with `html-react-parser`:

1. Check for custom component in instance-level `components` prop
2. If not found, check for custom component in context
3. If not found, use default implementation
4. Pass appropriate props extracted from HTML element attributes

Example pseudocode:
```tsx
const getComponent = (componentName: string) => {
  return (
    components?.[componentName] || 
    contextComponents?.[componentName] || 
    DefaultComponents[componentName]
  );
};

const LinkComponent = getComponent('Link');
// Render: <LinkComponent href={...} {...otherProps} />
```

## Backward Compatibility

- **No breaking changes**: All new functionality is optional
- **Default behavior unchanged**: Without a provider or `components` prop, standard HTML elements render
- **Existing imports work**: Current users can import `Viewer` without any changes
- **Gradual adoption**: Users can add the provider at any point in their app lifecycle

## Type Safety

Users creating custom components should use the provided utility interfaces:

```tsx
import type { LinkProps } from "@scottjgilbert/lexical-blog-editor/viewer";

const CustomLink: React.FC<LinkProps> = ({ href, children, className, title }) => {
  // Custom implementation
  return <a href={href} className={className}>{children}</a>;
};
```

TypeScript will enforce prop compatibility.

**User Responsibility**: Props passed to custom components must be compatible. The system assumes users implement components according to the interfaces. No runtime validation occurs.

## Cross-Platform Compatibility

This design maintains cross-platform support:

- **React Context**: Supported in all React versions (18.0.0+)
- **No platform-specific APIs**: No use of `window`, `document`, or other browser-only APIs in context or provider logic
- **Server-side rendering (SSR)**: Works in Next.js, Remix, and other SSR frameworks
- **Serverless/Edge**: No Node.js-specific dependencies introduced
- **Client-side only**: When used in browser-only environments, works as expected

## Error Handling

- **Missing custom component props**: User's responsibility to ensure compatibility
- **Invalid HTML attributes**: Gracefully pass through; React handles prop filtering
- **Unsupported custom components**: Falls back to defaults (context/provider optional)

## Testing Strategy

- **Unit tests**: Test context provider, default components
- **Integration tests**: Test component resolution logic (instance override > context > default)
- **Type tests**: Ensure utility interfaces prevent common TypeScript errors
- **SSR tests**: Verify provider works in server environments
- **Backward compatibility tests**: Ensure existing Viewer usage works unchanged

## Future Extensibility

While this design focuses on core components, the architecture supports adding more swappable components later:

- Table components (`<table>`, `<tr>`, `<td>`)
- List components (`<ol>`, `<ul>`, `<li>`)
- Code blocks (`<pre>`, `<code>`)

Each would follow the same pattern: utility interface + default implementation + context resolution.

## Success Criteria

- ✅ Users can swap `Link`, `Image`, `Video`, `Iframe` components
- ✅ Both provider-based and props-based customization work
- ✅ Props-based overrides take precedence over provider defaults
- ✅ Full TypeScript type safety via utility interfaces
- ✅ Zero breaking changes; all existing code works unchanged
- ✅ Works in Next.js, Remix, Vite, and vanilla React
- ✅ Works in serverless and edge runtimes
