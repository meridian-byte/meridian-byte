import type { CollectionConfig } from 'payload';
import path from 'path';
import { fileURLToPath } from 'url';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt', // Uses the alt text as the title in the admin list view
    group: 'Content',
  },
  upload: {
    // Defines where files are stored locally (relative to your payload root or project root)
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 1024,
        position: 'centre',
      },
      {
        name: 'tablet',
        width: 1024,
        height: undefined, // Maintains aspect ratio
        position: 'centre',
      },
    ],
    mimeTypes: ['image/*'], // Restrict uploads to images (optional)
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description: 'Important for accessibility and SEO.',
      },
    },
  ],
};
