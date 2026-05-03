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

export const defaultComponents = {
  Link: DefaultLink,
  Image: DefaultImage,
  Video: DefaultVideo,
  Iframe: DefaultIframe,
};
