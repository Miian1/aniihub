
import { CORS_PROXY } from '../constants';

export const proxyUrl = (url: string | undefined): string => {
  if (!url) return '';
  // Only proxy external http URLs
  if (url.startsWith('http')) {
    return `${CORS_PROXY}?url=${encodeURIComponent(url)}`;
  }
  return url;
};
