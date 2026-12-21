package sync

type LedgerCache struct {
	settled map[string]bool
}

func (c *LedgerCache) MarkSettled(id string) {
	c.settled[id] = true
}
