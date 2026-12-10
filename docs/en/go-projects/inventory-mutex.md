---
title: Concurrent purchases with a mutex
---

## Protecting shared state

### Locking map reads { #locking-map-reads }

**Why does `GetStock` take a lock when it only reads?**

Another goroutine may be updating the same Go map. Guard every access to the shared map with the inventory’s mutex. That includes stock lookups, restocks, and purchases. [Go documentation on maps and concurrency](https://go.dev/blog/maps#concurrency)

### Acquiring the same lock twice { #locking-twice }

**Can `Purchase` call `GetStock` after it acquires the inventory lock?**

`GetStock` would try to acquire the same mutex and block. The deferred unlock in `Purchase` cannot run until that call returns. Read the map directly inside the locked section. [Go documentation for Mutex.Lock](https://pkg.go.dev/sync#Mutex.Lock)

### Concurrent stock reads { #concurrent-stock-reads }

**How can two `GetStock` calls read the same inventory at the same time?**

A `sync.Mutex` makes them take turns. In the read-write version, declare the field as `mu sync.RWMutex` and use `RLock` and `RUnlock` in `GetStock`. Multiple callers can hold read locks at once. `AddStock` and `Purchase` use `Lock` and `Unlock` on the same field. A writer waits for the active readers, and readers wait while a writer holds the lock. [Go documentation for RWMutex](https://pkg.go.dev/sync#RWMutex)

```go
func (i *Inventory) GetStock(item string) int {
	i.mu.RLock()
	defer i.mu.RUnlock()

	return i.items[item]
}
```

## Purchase rules

### Checking and decrementing under one lock { #check-and-decrement }

**How can two requests compete for the last unit and only one succeed?**

Hold the mutex from the stock lookup through the decrement. With one unit left, the first request can reduce the stock to zero. The second request checks after the first releases the lock and sees zero.

### Validating the purchase quantity { #valid-purchase-quantity }

**What should `Purchase` do with a quantity of zero or less?**

Return `false` before acquiring the lock. A purchase of zero would otherwise report success, and subtracting a negative number would increase the stock. For example, deducting `-2` from `5` would leave `7`.

## Implementation

Create an inventory with `NewInventory()`. `AddStock` leaves the stock as-is when the requested total exceeds the range of `int`.

```go
package main

import (
	"math"
	"sync"
)

type Inventory struct {
	items map[string]int
	mu    sync.Mutex
}

func NewInventory() *Inventory {
	return &Inventory{items: make(map[string]int)}
}

func (i *Inventory) AddStock(item string, count int) {
	if count <= 0 {
		return
	}

	i.mu.Lock()
	defer i.mu.Unlock()

	stock := i.items[item]
	if count > math.MaxInt-stock {
		return
	}
	i.items[item] = stock + count
}

func (i *Inventory) GetStock(item string) int {
	i.mu.Lock()
	defer i.mu.Unlock()

	return i.items[item]
}

func (i *Inventory) Purchase(item string, count int) bool {
	if count <= 0 {
		return false
	}

	i.mu.Lock()
	defer i.mu.Unlock()

	stock := i.items[item]
	if stock < count {
		return false
	}
	i.items[item] = stock - count
	return true
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/inventory-mutex)
