// Utilities to construct absolute URLs for files served by the backend
// Ensures links/images point to the Express static server instead of SPA routes

// Derive backend origin from Vite env VITE_API_BASE_URL (which usually ends with /api)
export const getBackendOrigin = (): string => {
  const base = ((import.meta as any)?.env?.VITE_API_BASE_URL as string) || 'http://127.0.0.1:3000/api';
  // Remove trailing /api or /api/ to get the origin for static files
  return base.replace(/\/?api\/?$/i, '');
};

export const toFileUrl = (path?: string): string => {
  if (!path) return '';
  // If already absolute, return as is
  if (/^https?:\/\//i.test(path)) return path;
  return `${getBackendOrigin()}${path}`;
};
