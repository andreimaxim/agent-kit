export function cropPhoto(width: number, height: number) {
  return { width: Math.min(width, height), height: Math.min(width, height) };
}
