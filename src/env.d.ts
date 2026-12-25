/// <reference types="astro/client" />

interface Window {
  __closeLightbox?: (() => void) | null;
  __lightboxSwapBound?: boolean;
}

declare module 'virtual:luztech-assets' {
  const assets: import('@luztech-development/ui-build').AssetMap<
    typeof import('../site.config').default
  >;
  export default assets;
}
