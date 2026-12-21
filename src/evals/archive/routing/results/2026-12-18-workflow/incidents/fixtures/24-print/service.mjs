import {packLabels} from './labels.mjs';

export function printManifest(manifest, printer) {
  return printer.send(packLabels(manifest.parcels));
}
