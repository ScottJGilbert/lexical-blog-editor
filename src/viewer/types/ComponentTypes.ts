import React from "react";

export interface LinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export interface ImageProps {
  src: string;
  alt: string; // Required; use empty string for decorative images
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
  frameBorder?: number | string;
  allow?: string;
  allowFullscreen?: boolean;
}

export interface ViewerComponentOverrides {
  Link?: React.ComponentType<LinkProps>;
  Image?: React.ComponentType<ImageProps>;
  Video?: React.ComponentType<VideoProps>;
  Iframe?: React.ComponentType<IframeProps>;
}
