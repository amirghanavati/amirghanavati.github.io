---
title: Atomic counters for concurrent metrics
---

## Atomic counters

### Starting at zero { #zero-value }

**Can you call the methods on `var m Metrics` immediately?**

Yes. The zero value of `atomic.Int64` is ready to use and loads as `0`. Both counters start at zero when you declare `var m Metrics`. [Go documentation for atomic.Int64](https://pkg.go.dev/sync/atomic#Int64)

### Incrementing concurrently { #atomic-increment }

**How can two goroutines each record one view without losing an increment?**

Use `Add(1)` on the same atomic field. Each call updates the counter as one operation. Two such calls on a counter starting at zero leave it at `2` once they both finish. [Go documentation for Int64.Add](https://pkg.go.dev/sync/atomic#Int64.Add)

## Receivers and reads

### Using pointer receivers { #pointer-receivers }

**Why should all three methods use `*Metrics`, including the read-only method?**

A value receiver would copy the struct and its atomic fields when the method is called. A pointer receiver operates on the original instance. Pass `*Metrics` around after first use to keep working with that same instance. [Go documentation for atomic.Int64](https://pkg.go.dev/sync/atomic#Int64)

### Reading two counters { #snapshot-consistency }

**Do two atomic loads give you a snapshot of both counters from the same instant?**

Each load is atomic on its own. For example, start at `(4, 1)` and read `4` views. Another goroutine records a view and then an error, taking the counters through `(5, 1)` and `(5, 2)`. The second load can now return `2` errors, giving `(4, 2)`, a pair that never existed. For a point-in-time pair, one option is to protect both updates and the paired read with the same mutex. [Go memory model for atomic operations](https://go.dev/ref/mem#atomic)

## Implementation

```go
package main

import "sync/atomic"

type Metrics struct {
	TotalViews   atomic.Int64
	ServerErrors atomic.Int64
}

func (m *Metrics) RecordView() {
	m.TotalViews.Add(1)
}

func (m *Metrics) RecordError() {
	m.ServerErrors.Add(1)
}

func (m *Metrics) GetStats() (int64, int64) {
	return m.TotalViews.Load(), m.ServerErrors.Load()
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/atomic-counters)
