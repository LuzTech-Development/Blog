import { languages } from './locale.config.ts';
import { defineSite } from '@luztech-development/ui-build';
import { website } from '@luztech-development/ui-build/presets';

const name = 'LuzTech Blog';

export default defineSite({
  extends: website(),
  name,
  title: name,
  shortName: 'Blog',
  origin: 'https://blog.luztech.dev.br',
  i18n: languages,
  theme: { colorScheme: 'light dark' },
  assets: {
    icons: {
      blog: {
        catalog: 'blog',
        variants: ['color-inverted'],
        sizes: [64, 128]
      }
    }
  },
  icon: { catalog: 'clean', variants: ['color-inverted'] },
  favicon: true,
  routes: [
    // This isolated article demo is not a standalone article.
    {
      path: '/posts/stargazed-container2wasm/emscripten-simple/',
      public: false,
      indexing: false
    }
  ],
  manifest: { icons: { variant: 'color-inverted' } },
  openGraph: { image: { source: '/luztech-og.png' } }
});
