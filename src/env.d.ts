/// <reference types="astro/client" />

declare module 'virtual:luztech-assets' {
  const assets: import('@luztech-development/ui-build').AssetMap<
    typeof import('../site.config').default
  >;
  export default assets;
}
