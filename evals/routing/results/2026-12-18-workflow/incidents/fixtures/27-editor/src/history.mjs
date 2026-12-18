export class History {
  snapshots = [];
  lastEdit = -Infinity;
  record(slides, now = Date.now()) {
    if (now - this.lastEdit > 600) this.snapshots.push(structuredClone(slides));
    this.lastEdit = now;
  }
  undo() {
    this.lastEdit = -Infinity;
    return this.snapshots.pop();
  }
}
