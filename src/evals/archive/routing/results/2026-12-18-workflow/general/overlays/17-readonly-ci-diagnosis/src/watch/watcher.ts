export function createDebouncer(onBatch: (events: string[]) => void, waitMs = 50) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let queue: string[] = [];
  return (ev: string) => {
    queue.push(ev);
    if (ev.startsWith("rename:")) { onBatch(queue); queue = []; return; }
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { onBatch(queue); queue = []; timer = null; }, waitMs);
  };
}
