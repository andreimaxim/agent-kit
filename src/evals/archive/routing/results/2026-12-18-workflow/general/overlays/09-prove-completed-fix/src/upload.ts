export function cropPhoto(width: number, height: number, exifOrientation = 1) {
  const rotated = exifOrientation === 6 || exifOrientation === 8;
  const w = rotated ? height : width;
  const h = rotated ? width : height;
  return { width: Math.min(w, h), height: Math.min(w, h), rotated };
}
