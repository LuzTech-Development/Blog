import site from './site.config';
import { defineAstroPaperConfig } from './src/types/config';

export default defineAstroPaperConfig({
  site: {
    url: site.origin,
    title: site.name,
    description:
      'Official LuzTech technical blog — engineering articles, tutorials and insights.',
    author: 'LuzTech Development',
    profile: 'https://github.com/LuzTech-Development',
    ogImage: 'luztech-og.png',
    lang: 'en-US',
    timezone: 'UTC',
    dir: 'ltr'
  },
  posts: {
    perPage: 4,
    perIndex: 4,
    scheduledPostMargin: 15 * 60 * 1000
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: { enabled: false },
    search: 'pagefind'
  },
  socials: [
    { name: 'github', url: 'https://github.com/LuzTech-Development/Blog' }
  ],
  shareLinks: [
    { name: 'whatsapp', url: 'https://wa.me/?text=' },
    { name: 'facebook', url: 'https://www.facebook.com/sharer.php?u=' },
    { name: 'x', url: 'https://x.com/intent/post?url=' },
    {
      name: 'linkedin',
      url: 'https://www.linkedin.com/sharing/share-offsite/?url='
    },
    { name: 'telegram', url: 'https://t.me/share/url?url=' },
    { name: 'pinterest', url: 'https://pinterest.com/pin/create/button/?url=' },
    { name: 'mail', url: 'mailto:?subject=See%20this%20post&body=' }
  ]
});
