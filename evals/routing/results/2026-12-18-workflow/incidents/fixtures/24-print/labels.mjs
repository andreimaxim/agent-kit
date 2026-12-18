const width = 64;
const encoder = new TextEncoder();

export function packLabels(parcels) {
  const batch = new Uint8Array(50 * width);
  parcels.forEach(({tracking}, index) => {
    batch.set(encoder.encode(tracking).slice(0, width), index * width);
  });
  return batch.subarray(0, parcels.length * width);
}
