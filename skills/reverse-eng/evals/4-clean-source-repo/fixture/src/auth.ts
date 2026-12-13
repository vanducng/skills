export function requireAuth(header?: string): boolean {
  return Boolean(header && header.startsWith('Bearer '));
}
