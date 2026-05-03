import React, { createContext, useContext } from "react";
import type {
  ViewerComponentOverrides,
  LinkProps,
  ImageProps,
  VideoProps,
  IframeProps,
} from "./types/ComponentTypes";

const ComponentContext = createContext<ViewerComponentOverrides | undefined>(
  undefined,
);

// Default components
const DefaultLink: React.FC<LinkProps> = ({
  href,
  children,
  className,
  title,
}) => (
  <a href={href} className={className} title={title}>
    {children}
  </a>
);

const DefaultImage: React.FC<ImageProps> = ({
  src,
  alt,
  className,
  width,
  height,
}) => (
  <img
    src={src}
    alt={alt}
    className={className}
    width={width}
    height={height}
  />
);

const DefaultVideo: React.FC<VideoProps> = ({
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

const DefaultIframe: React.FC<IframeProps> = ({
  src,
  className,
  width,
  height,
  frameBorder,
  allow,
  allowFullscreen,
}) => (
  <iframe
    src={src}
    className={className}
    width={width}
    height={height}
    frameBorder={frameBorder}
    allow={allow}
    allowFullScreen={allowFullscreen}
  />
);

const defaultComponents: ViewerComponentOverrides = {
  Link: DefaultLink,
  Image: DefaultImage,
  Video: DefaultVideo,
  Iframe: DefaultIframe,
};

export function ComponentProvider({
  children,
  components,
}: {
  children: React.ReactNode;
  components?: ViewerComponentOverrides;
}) {
  return (
    <ComponentContext.Provider value={components}>
      {children}
    </ComponentContext.Provider>
  );
}

export function useComponentContext(): ViewerComponentOverrides | undefined {
  return useContext(ComponentContext);
}

export function getComponent<K extends keyof ViewerComponentOverrides>(
  componentName: K,
  propComponents?: ViewerComponentOverrides,
  contextComponents?: ViewerComponentOverrides,
): React.ComponentType<any> {
  // Priority: prop > context > default
  if (propComponents?.[componentName]) {
    return propComponents[componentName]!;
  }
  if (contextComponents?.[componentName]) {
    return contextComponents[componentName]!;
  }
  // Return default component
  return defaultComponents[componentName] || DefaultLink;
}
