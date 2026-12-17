---
title: Gutex with a buffered channel
---

## Acquiring and releasing the lock

### Representing the lock with one slot { #one-slot-lock }

**How does a channel with capacity one admit only one goroutine?**

`NewGutex` starts with an empty channel. `Lock` sends a `struct{}{}` into its only slot. A second send waits while the slot is full. `Unlock` receives the value, freeing room for a waiting sender. [Go specification for send statements](https://go.dev/ref/spec#Send_statements)

### Detecting an extra unlock { #unlocking-an-open-lock }

**How can `Unlock` panic immediately when the lock is open?**

Use a `select` with a receive case and a `default` case. If the channel is empty and the receive cannot proceed, `default` runs and calls `panic`. [Go specification for select](https://go.dev/ref/spec#Select_statements)

## Shared data and completion

### Making earlier writes visible { #visibility-after-unlock }

**Why can the next goroutine read the previous goroutine’s update to `count`?**

For a channel of capacity one, the receive that releases the lock synchronizes before the next send finishes acquiring it. An update made before `Unlock` is therefore visible to the next goroutine after its `Lock` returns. [Go memory model for channels](https://go.dev/ref/mem#chan)

### Waiting for the worker { #waiting-for-the-worker }

**What makes `fmt.Println(count)` print `2` reliably in the example?**

The lock serializes the two increments. The worker then closes `done`, and `main` waits on `<-done` before reading `count`. Without that wait, `main` can exit before the worker increments the counter. [Go specification on program execution](https://go.dev/ref/spec#Program_execution)

## Implementation

```go
package main

import "fmt"

type Gutex struct {
	chMessages chan struct{}
}

func NewGutex() *Gutex {
	return &Gutex{chMessages: make(chan struct{}, 1)}
}

func (q *Gutex) Lock() {
	q.chMessages <- struct{}{}
}

func (q *Gutex) Unlock() {
	select {
	case <-q.chMessages:
	default:
		panic("unlock of unlocked Gutex")
	}
}

func main() {
	mu := NewGutex()
	count := 0
	done := make(chan struct{})

	go func() {
		mu.Lock()
		count++
		mu.Unlock()
		close(done)
	}()

	mu.Lock()
	count++
	mu.Unlock()

	<-done
	fmt.Println(count)
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/channel-mutex)
