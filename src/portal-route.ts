/** Legacy page links always open the existing workspace, never the public portal. */
export function isPublicPortal(location: Pick<Location, 'pathname' | 'search'>): boolean {
  return location.pathname === '/' && !new URLSearchParams(location.search).has('page');
}
