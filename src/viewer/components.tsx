import React from "react";
import type { ViewerComponentOverrides, LinkProps, ImageProps, VideoProps, IframeProps } from "./types/ComponentTypes";

// Default components - simple HTML implementations
const DefaultLink: React.FC<LinkProps> = ({ href, children, className, title }) => (
  <a href={href} className={className} title={title}>
    {children}
  </a>
);

const DefaultImage: React.FC<ImageProps> = ({ src, alt, className, width, height }) => (
  <img src={src} alt={alt} className={className} width={width} height={height} />
);

const DefaultVideo: React.FC<VideoProps> = ({ src, className, width, height, controls }) => (
  <video src={src} className={className} width={width} height={height} controls={controls} />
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
    frameBorder={frameBorder as any}
    allow={allow}
    allowFullScreen={allowFullscreen}
  />
);

// Type that requires all keys to be present
type RequiredComponentOverrides = Required<ViewerComponentOverrides>;

export const defaultComponents: RequiredComponentOverrides = {
  Link: DefaultLink,
  Image: DefaultImage,
  Video: DefaultVideo,
  Iframe: DefaultIframe,
};
