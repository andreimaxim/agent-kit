package sync

import "sync"

type WorkerPool struct { cache *LedgerCache }

func (w *WorkerPool) processBatch(ids []string) {
	var wg sync.WaitGroup
	for _, id := range ids {
		wg.Add(1)
		go func(inv string) { defer wg.Done(); w.cache.MarkSettled(inv) }(id)
	}
	wg.Wait()
}
