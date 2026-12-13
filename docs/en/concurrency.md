---
title: Concurrency
---

Concurrency in Go lets a program make progress on multiple tasks over overlapping periods. For example, a server can handle other requests while it waits for an I/O operation to complete. In this chapter, you'll learn to run tasks in lightweight goroutines, coordinate their work, and manage when they finish.

## What you'll learn

- Distinguish **concurrency** from **parallelism**.
- Run tasks concurrently with **goroutines** and understand how they relate to operating system threads.
- Use `sync.WaitGroup` to wait for a group of goroutines to finish.
- Recognize **race conditions** and use **mutexes** and **atomic operations** to coordinate access to shared data.
- Exchange data between goroutines over **channels** and use `select` to handle operations on several channels.
- Use the `context` package to signal cancellation and timeouts to goroutines.
- Identify when to use `sync.Once`, `sync.Map`, `sync.Pool`, and `sync.Cond`.

## Concurrency and parallelism

With **concurrency**, multiple tasks make progress over overlapping periods. On a single CPU core, the system can run one task for a while, then switch to another. With **parallelism**, multiple tasks execute at the same instant, for example on two CPU cores.

Imagine a cook who prepares a sauce while vegetables sauté, then checks on the vegetables. That's **concurrency**. If the cook chops vegetables while an assistant prepares the sauce at the same instant, those two tasks run **in parallel**.

| Feature | Concurrency | Parallelism |
| --- | --- | --- |
| Main idea | Organize tasks so they can make progress over overlapping periods | Execute multiple tasks at the same instant |
| On one core | Tasks can progress by taking turns | Simultaneous execution requires separate processing resources |
| On multiple cores | The scheduler can distribute ready tasks across cores | Tasks on different cores can execute at the same instant |

## Processes and threads

A **process** is a running instance of a program and can contain one or more **threads**. An operating system thread is an execution path that the OS schedules. When multiple threads are ready to run, the scheduler can give them turns on one core or run several of them at the same time on different cores.

### Kernel threads and user threads

- The operating system kernel manages and schedules **kernel threads**.
- A library or runtime manages **user threads** in user space. When switching between these threads happens entirely in user space, the switch itself requires no system call.

In a hybrid model, the runtime can schedule many user-space execution units on fewer operating system threads. This model helps explain the relationship between goroutines and operating system threads later in the chapter.

## Goroutines

A **goroutine** is a lightweight unit of execution that runs a function or method concurrently with other goroutines in the program's shared address space. The Go runtime's scheduler runs ready goroutines on operating system threads. Each goroutine starts with a small stack, and creating or switching between goroutines typically costs less than the equivalent operations on operating system threads.

### Starting a goroutine with `go`

Put `go` before a function or method call to run it in a new goroutine. The caller continues to the next statement without waiting for the call to finish.

```go
package main

import "fmt"

func main() {
	go fmt.Println("Hi there!")
	fmt.Println(50)
}
```

The program exits when `main` returns. If the new goroutine gets no chance to print before then, you'll see only `50`. To observe the output, import `time` and add `time.Sleep(time.Second)` at the end of `main` to give the goroutine more time to run. When you need to wait for goroutines to finish, use `sync.WaitGroup`, covered later in this chapter.

### Starting multiple goroutines with an anonymous function

You can define an anonymous function at the call site and launch it with `go func(...) { ... }(...)`. In this example, each loop iteration starts a goroutine and passes that iteration's name to the function.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	people := []string{"Rose", "Erich", "Amelia"}
	for _, person := range people {
		go func(name string) {
			fmt.Println("Hello", name)
		}(person)
	}

	time.Sleep(100 * time.Millisecond)
}
```

You may see the names in a different order each time you run the program. The print order depends on scheduling, so `Amelia`, for example, can appear before `Rose`.

## Waiting for goroutines with `sync.WaitGroup`

In the previous example, `time.Sleep` gave the goroutines a chance to run. A short delay can leave work unfinished, while a long one makes the program wait longer than necessary. A `sync.WaitGroup` counts outstanding tasks so you can continue as soon as they all finish.

### Starting work with `WaitGroup.Go`

In Go 1.25 and later, `wg.Go(f)` adds a task to the count and runs `f` in a new goroutine. When `f` returns, the count decreases by one. `wg.Wait()` blocks the calling goroutine until the count reaches zero.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup

	wg.Go(func() { fmt.Println("Report ready") })
	wg.Go(func() { fmt.Println("Summary ready") })

	wg.Wait()
	fmt.Println("All jobs finished")
}
```

Place `Wait` after starting the tasks and before code that depends on their completion. In this example, the first two messages can appear in either order, and `All jobs finished` always comes last.

### Counting tasks with `Add` and `Done`

For Go versions before 1.25, or in code that manages the count directly, you'll see the same pattern written with `Add` and `Done`. For example, replace the call that starts the report task with this snippet.

```go
wg.Add(1)
go func() {
	defer wg.Done()
	fmt.Println("Report ready")
}()
```

Call `Add(1)` before the `go` statement so the task is counted before execution reaches `Wait`. The deferred call to `wg.Done()` decreases the count by one when the function exits, including an early return. To run the whole example on an older Go version, replace both `wg.Go` calls using this pattern.

## Race conditions and data races

A **race condition** occurs when correctness depends on the order of concurrent operations. A **data race** is one cause. It occurs when two goroutines access the same memory location without the required synchronization and at least one of them writes to it.

### How a counter loses an increment

Think of `count++` as three steps. Read the current value, add one, and write the new value. If both goroutines read `0` before the first write, both write `1`. Two increments leave the counter at `1` in this execution order.

```mermaid
sequenceDiagram
    participant A
    participant C as count
    participant B
    A->>C: Read 0
    B->>C: Read 0
    B->>C: Write 1
    A->>C: Write 1
```

The code that accesses shared data and needs protection is the **critical section**. Here it includes the entire `count++` operation.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var count int
	var wg sync.WaitGroup

	for i := 0; i < 1000; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			count++
		}()
	}

	wg.Wait()
	fmt.Println("Final count:", count)
}
```

The `WaitGroup` ensures the program prints the result after the goroutines finish. Their increments can still interfere with each other while they run, so the final count may be below `1000`.

### Detecting data races with `-race`

Save the example as `main.go` and run it with the **race detector**.

```bash
go run -race main.go
```

When the detector finds a race, it prints a report headed `WARNING: DATA RACE` that identifies the conflicting accesses. The final count can still be `1000` even when the detector reports a race. The detector checks the paths the program takes during that run.

### Ways to coordinate access

- **Atomic add** increments the counter as a single operation.
- **A mutex** locks the whole critical section while a goroutine reads and updates the shared value.
- **A channel** sends increment requests to the goroutine that owns the counter.

## Atomic operations with `sync/atomic`

An **atomic** operation appears as one indivisible step to other goroutines. An atomic increment, for example, reads the value, adds to it, and stores the result as one operation. If two goroutines each add one to a counter, both increments are reflected in the result.

### Typed atomics and a shared counter

Go 1.19 introduced types such as `atomic.Int64`, `atomic.Uint32`, and `atomic.Bool`. Their methods operate directly on the value. Avoid copying an atomic value after its first use. If a function needs to access the same counter, pass its address as an `*atomic.Int64`.

```go
package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

func main() {
	var count atomic.Int64
	var wg sync.WaitGroup

	for i := 0; i < 1000; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			count.Add(1)
		}()
	}

	wg.Wait()
	fmt.Println("Final count:", count.Load()) // Final count: 1000
}
```

`Add(1)` prevents lost increments. `Wait` ensures all increments have finished before `Load` reads the final count.

### Common operations

| Method | Behavior |
| --- | --- |
| `Add(delta)` | Adds `delta` to a numeric value and returns the new value. |
| `Load()` | Reads the current value. |
| `Store(value)` | Stores a new value. |
| `Swap(value)` | Stores a new value and returns the previous one. |
| `CompareAndSwap(old, new)` | Replaces the current value with `new` if it equals `old` and returns `true` on success. |

**Compare-and-swap (CAS)** checks and updates a value in one step. With a separate `Load` and `Store`, two goroutines could both see `false` and start the shutdown process. With `CompareAndSwap(false, true)`, only the goroutine that changes the flag enters the `if` block.

```go
var shuttingDown atomic.Bool

func requestShutdown() {
	if shuttingDown.CompareAndSwap(false, true) {
		fmt.Println("Shutdown requested")
	}
}
```

### Atomic functions for ordinary types

In older code, or when a variable must remain an `int64`, pass its address to functions such as `atomic.AddInt64` and `atomic.LoadInt64`. Use atomic functions for concurrent reads and writes to that variable.

```go
var count int64
atomic.AddInt64(&count, 1)
fmt.Println(atomic.LoadInt64(&count)) // 1
```

### Choosing a synchronization tool

- Use `atomic.Int64` for a request or error counter and `atomic.Bool` for a status flag.
- Use `sync.Once` to initialize a resource once, when it is first needed (lazy initialization). With separate `Load` and `Store` calls, two goroutines can both see that the resource is missing and create it.
- If several fields need to change together, guard the entire update with a **mutex**, or give one goroutine ownership of the data and send it requests over a **channel**.

## Protecting shared data with `sync.Mutex`

A **mutex** is a mutual exclusion lock. When every goroutine uses the same lock to access shared data, only one can enter the critical section at a time. This pattern protects a sequence of related operations or several fields that need to change together.

- The zero value of `sync.Mutex` is unlocked and ready to use.
- `Lock()` acquires the lock. If another goroutine holds it, the caller waits until it becomes available.
- `Unlock()` releases the lock so another goroutine can acquire it.

### Keeping the lock with the data

The counter keeps the lock and the value in one struct. Both `Inc` and `Value` use the same lock so concurrent reads and writes cannot interfere.

```go
package main

import (
	"fmt"
	"sync"
)

type SafeCounter struct {
	mu    sync.Mutex
	value int
}

func (c *SafeCounter) Inc() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.value++
}

func (c *SafeCounter) Value() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.value
}

func main() {
	var counter SafeCounter
	var wg sync.WaitGroup

	for i := 0; i < 1000; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			counter.Inc()
		}()
	}

	wg.Wait()
	fmt.Println("Final count:", counter.Value()) // Final count: 1000
}
```

Place the deferred `Unlock()` directly after `Lock()` to release the lock when the function exits, including an early return or while a panic unwinds the stack. A lock left held can block waiting goroutines indefinitely.

The `*SafeCounter` pointer receiver lets every call work with the same value and lock. After the mutex's first use, share the containing struct by pointer to avoid copying the lock.

### Read and write locking with `sync.RWMutex`

A `sync.RWMutex` allows multiple goroutines to read data together. Writing requires exclusive access, so other readers and writers wait while the write lock is held.

| Operation | Acquire | Release |
| --- | --- | --- |
| Read | `RLock()` | `RUnlock()` |
| Write | `Lock()` | `Unlock()` |

To use it in the counter, change the type of `mu` to `sync.RWMutex` and use `RLock` and `RUnlock` in `Value`. `Inc` still uses `Lock` and `Unlock` for writes. An `RWMutex` can help when reads are frequent. Its effect on performance depends on the workload.

## Channels

A channel lets goroutines exchange values and coordinate their work. Each channel has an element type. For example, `make(chan string)` creates a channel for strings. The arrow shows the direction of the transfer. `ch <- "Hello"` sends a string into the channel, and `msg := <-ch` receives a string from it.

### Unbuffered channels

On a channel created with `make(chan T)`, a sender waits for a receiver to be ready, and a receiver waits for a sender.

```go
package main

import "fmt"

func main() {
	messages := make(chan string)

	go func() {
		messages <- "Hello from a goroutine"
	}()

	msg := <-messages
	fmt.Println(msg) // Hello from a goroutine
}
```

Here, the receive makes `main` wait for the message. If you also need to wait for work the sender does **after sending**, synchronize that work separately. If you send a pointer and both goroutines continue to access the data it points to, coordinate those accesses whenever one goroutine writes.

### Buffered channels

`make(chan int, 2)` creates a channel that can hold two values. While there is buffer space, a send can complete before a receiver is ready. On an open channel, sending to a full buffer and receiving from an empty one both block. The example below sends both values before the first receive.

### Directional channels

A function signature can restrict the direction of a channel. The compiler enforces that restriction. You can pass a bidirectional channel to a send-only or receive-only parameter.

| Parameter type | Allowed operations |
| --- | --- |
| `chan int` | Send and receive |
| `chan<- int` | Send only |
| `<-chan int` | Receive only |

### Closing a channel and receiving queued values

`close(ch)` signals that sending is finished. Close the channel on the sending side, where you know **all senders** have finished sending. Sending to a closed channel or closing it again causes a `panic`.

A `for range` loop receives the remaining values and ends once the channel is closed and empty. With a direct receive, `value, ok := <-ch` sets `ok` to `true` for each value sent. Once the channel is closed and empty, a receive returns the element type's zero value and `false` immediately. Use `ok` to tell a sent zero from the end of the stream.

```go
package main

import "fmt"

func sendNumbers(out chan<- int) {
	out <- 1
	out <- 2
	close(out)
}

func printNumbers(in <-chan int) {
	for n := range in {
		fmt.Println(n) // Prints 1, then 2.
	}

	value, ok := <-in
	fmt.Println(value, ok) // 0 false
}

func main() {
	numbers := make(chan int, 2)
	sendNumbers(numbers)
	printNumbers(numbers)
}
```

## Choosing a channel operation with `select`

Consecutive receives from `ch1` and `ch2` wait on `ch1` first, even if `ch2` already has data. A `select` lets one goroutine wait on several sends or receives and perform one per execution of the statement.

If a single `case` is ready, it runs. If several cases are ready, Go picks one pseudorandomly, giving each ready case the same chance. If none are ready and there is no `default`, the goroutine waits until an operation can proceed.

```go
ch1 := make(chan string)
ch2 := make(chan string, 1)
ch2 <- "Response from server 2"

select {
case msg := <-ch1:
	fmt.Println(msg)
case msg := <-ch2:
	fmt.Println(msg) // Response from server 2
}
```

Here, the second response is already queued. Once that branch runs, execution continues after the `select`.

### Limiting the wait with a timeout

`time.After` returns a channel that sends a time value after the specified duration. Use one case for the result and another for the timeout.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	result := make(chan string, 1)
	go func() {
		time.Sleep(100 * time.Millisecond)
		result <- "Report ready"
	}()

	select {
	case report := <-result:
		fmt.Println(report)
	case <-time.After(20 * time.Millisecond):
		fmt.Println("Timed out waiting for the report")
	}
}
```

Here, `Sleep` simulates the time the work takes. The timeout ends the wait for the result. The one-slot buffer lets the sender deliver its single result and finish even after a timeout. If the work itself must stop, signal cancellation to the goroutine.

### Non-blocking send and receive with `default`

`default` runs when no channel operation is ready. Use it to try sending to a buffer or check for a message without waiting.

```go
messages := make(chan string, 1)

select {
case messages <- "Hello":
	fmt.Println("Message sent")
default:
	fmt.Println("Send would block")
}

select {
case msg := <-messages:
	fmt.Println("Received:", msg)
default:
	fmt.Println("No message available")
}
```

Here, the send fits in the buffer and the receive reads that message. With an unbuffered channel and no other goroutine, both statements would take the `default` branch.

### Stopping a worker with a `for-select` loop

A worker can wait for a new job or a stop signal on each iteration. Closing `done` makes the stop case ready, and `stopped` lets `main` know when the worker has exited.

```go
package main

import "fmt"

func worker(jobs <-chan string, done <-chan struct{}, stopped chan<- struct{}) {
	defer close(stopped)

	for {
		select {
		case <-done:
			return
		case job, ok := <-jobs:
			if !ok {
				return
			}
			fmt.Println("Processed:", job)
		}
	}
}

func main() {
	jobs := make(chan string)
	done := make(chan struct{})
	stopped := make(chan struct{})

	go worker(jobs, done, stopped)
	jobs <- "report"
	close(done)
	<-stopped
	fmt.Println("Worker stopped")
}
```

After sending the job, `main` signals the worker to stop and waits for it to exit. If the worker is busy inside a branch, it can observe the stop signal the next time it reaches `select`.

### Handling closed channels

Once a closed channel's buffer is drained, a receive immediately yields the zero value and `ok == false`. In a `for-select` loop, set that channel variable to `nil` to disable its receive case and continue reading from the other channel.

```go
func printFromBoth(left, right <-chan int) {
	for left != nil || right != nil {
		select {
		case value, ok := <-left:
			if !ok {
				left = nil
				continue
			}
			fmt.Println(value)
		case value, ok := <-right:
			if !ok {
				right = nil
				continue
			}
			fmt.Println(value)
		}
	}
}
```

The loop condition ends the loop after both channels are disabled. An empty `select {}` blocks its goroutine forever. A `select` with no `default` and only `nil` channels behaves the same way. If the whole program is stuck and no work can proceed, the Go runtime can report a deadlock.

## Cancellation and deadlines with `context`

When a client disconnects, a query or image processing job can keep consuming server resources. A **goroutine leak** occurs when a goroutine has no way to finish, for example when it is blocked on a send and nothing will receive. The `context` package gives different parts of a program a common way to observe cancellation, respect deadlines, and carry request-scoped data.

Cancellation is cooperative. When `ctx.Done()` closes, the goroutine needs to observe the signal, stop its work, and release its resources. Pass the context to APIs that support it, or check for cancellation at suitable points in a processing loop.

### Parent and child contexts

- `context.Background()` is an empty root context with no deadline or cancellation signal. Use it in `main` or for standalone tasks.
- `context.TODO()` is another empty context. Use it as a placeholder when the right context is still undecided.
- In an HTTP handler, use `r.Context()` as the parent for request work so cancellation can propagate when the client disconnects.

Canceling a context also cancels its descendants. Canceling a child lets other work using the same parent continue.

### Manual cancellation with `WithCancel`

`context.WithCancel(parent)` returns a child context and a `cancel` function. In this example, `main` sends one job, signals cancellation, and calls `Wait` to let the worker exit.

```go
package main

import (
	"context"
	"fmt"
	"sync"
)

func worker(ctx context.Context, jobs <-chan string) {
	for {
		select {
		case <-ctx.Done():
			fmt.Println("Worker stopped:", ctx.Err())
			return
		case job, ok := <-jobs:
			if !ok {
				return
			}
			fmt.Println("Processed:", job)
		}
	}
}

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	jobs := make(chan string)
	var wg sync.WaitGroup
	wg.Go(func() { worker(ctx, jobs) })

	jobs <- "report"
	cancel()
	wg.Wait()
}
```

The worker prints `Processed: report` first and prints `Worker stopped: context canceled` when it observes the signal.

### Automatic deadlines with `WithTimeout`

`context.WithTimeout(parent, duration)` sets a time limit relative to now. Use `context.WithDeadline(parent, deadline)` when you have an exact end time. In either case, the parent can cancel the child sooner.

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func fetchReport(ctx context.Context) (string, error) {
	select {
	case <-time.After(100 * time.Millisecond):
		return "Report ready", nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)
	defer cancel()

	report, err := fetchReport(ctx)
	if err != nil {
		fmt.Println("Fetch failed:", err)
		return
	}
	fmt.Println(report)
}
```

Here, `time.After` simulates slow work. When the deadline arrives first, the function returns `context deadline exceeded`. For a real query or API call, pass the same `ctx` to the underlying operation so it can respond to cancellation.

| Context state | Result of `ctx.Err()` |
| --- | --- |
| Still active | `nil` |
| Explicitly canceled | `context.Canceled` |
| Deadline elapsed | `context.DeadlineExceeded` |

### Carrying request data with `WithValue`

Middleware can attach a request ID with `context.WithValue` so downstream code can read it, for example when writing logs. Define a dedicated key type to avoid collisions with keys from other packages.

```go
type requestIDKey struct{}

func withRequestID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, requestIDKey{}, id)
}

func requestID(ctx context.Context) (string, bool) {
	id, ok := ctx.Value(requestIDKey{}).(string)
	return id, ok
}
```

- Put `ctx context.Context` first in the function or method signature and pass it down through the same request. Keep struct fields for the object's own state.
- Defer the returned `cancel()` after creating a cancelable child context so resources such as timers are released even when work finishes early.
- Use `WithValue` for request-scoped metadata such as a request ID and pass business inputs such as `userID` as explicit function arguments.

## Specialized tools in the `sync` package

### One-time initialization with `sync.Once`

Use `once.Do(f)` for shared initialization, such as loading configuration when it is first needed. Each `sync.Once` instance runs the function once. Concurrent calls to `Do` wait for that invocation to finish, so workers can use the initialized configuration after `Do` returns.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var once sync.Once
	var wg sync.WaitGroup

	loadConfig := func() {
		fmt.Println("Configuration loaded")
	}

	for i := 0; i < 10; i++ {
		wg.Go(func() {
			once.Do(loadConfig)
		})
	}

	wg.Wait()
	fmt.Println("All workers ready")
}
```

All ten workers call `Do`, and the configuration message prints once.

### Concurrent map access with `sync.Map`

When a goroutine writes to an ordinary Go map, concurrent access to that map needs synchronization. A `map[K]V` with a mutex preserves key and value types and lets you protect several related updates with one lock. A `sync.Map` synchronizes each operation and uses `any` for keys and values.

```go
var users sync.Map

users.Store("Username", "admin")
users.Store("Email", "admin@example.com")

if value, ok := users.Load("Username"); ok {
	fmt.Println("Found user:", value)
}

users.Delete("Email")
users.Range(func(key, value any) bool {
	fmt.Printf("%v: %v\n", key, value)
	return true
})
```

`Store` saves a value. `Load` returns the value and whether the key exists. `Delete` removes the entry, and `Range` continues while the callback returns `true`. With concurrent writes, `Range` can observe changes during iteration.

A `sync.Map` is optimized for two workloads. In the first, each key is written once and read many times, as in a cache that only grows. In the second, goroutines work on disjoint sets of keys.

### Reusing buffers with `sync.Pool`

A `sync.Pool` holds buffers and other temporary objects for possible reuse. `Get` can return an existing object or call `New` when none is available. If you haven't set `New`, it returns `nil` in that case. Use `Put` to return the object when you finish with it.

```go
var logBuffers = sync.Pool{
	New: func() any { return new(bytes.Buffer) },
}

func formatLog(message string) string {
	buf := logBuffers.Get().(*bytes.Buffer)
	defer logBuffers.Put(buf)

	buf.Reset()
	buf.WriteString("Log: ")
	buf.WriteString(message)
	return buf.String()
}
```

Use `Reset` to clear the buffer before reuse. Finish all access to the buffer before `Put`, since another goroutine may take it afterward. The Go runtime can discard pooled objects, so the code must also work with a freshly allocated buffer.

### Waiting for a condition with `sync.Cond`

Use `sync.Cond` when goroutines need to wait for shared state to change, for example until a start flag is set. In the example below, the same mutex protects `started`.

- `Wait()` releases the lock while waiting and reacquires it before returning.
- `Signal()` wakes one waiting goroutine.
- `Broadcast()` wakes all waiting goroutines.

```go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var mu sync.Mutex
	start := sync.NewCond(&mu)
	started := false
	var wg sync.WaitGroup

	for id := 1; id <= 3; id++ {
		wg.Go(func() {
			mu.Lock()
			for !started {
				start.Wait()
			}
			mu.Unlock()

			fmt.Printf("Runner %d started\n", id)
		})
	}

	fmt.Println("Go!")
	mu.Lock()
	started = true
	start.Broadcast()
	mu.Unlock()

	wg.Wait()
}
```

Check the condition in a loop with the lock held. A runner that arrives after the broadcast sees `started == true` and starts immediately. A runner that was already waiting checks the condition again after waking. For a one-time stop signal, closing a `done` channel is usually simpler.
