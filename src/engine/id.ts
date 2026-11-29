export function nouvelId(prefixe = ''): string {
  return `${prefixe}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
