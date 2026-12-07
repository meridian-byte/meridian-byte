import { Product } from '@web/payload-types';

export function getImageUrl(image: Product['image']): string {
  if (typeof image === 'object' && image !== null && 'url' in image) {
    return image.url as string;
  }
  return ''; // Fallback placeholder if unpopulated
}

export function getImageAlt(image: Product['image']): string {
  if (typeof image === 'object' && image !== null && 'alt' in image) {
    return image.alt;
  }
  return 'Product image';
}
