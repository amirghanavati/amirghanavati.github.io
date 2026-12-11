---
title: First reply with select and a timeout
---

## Selecting a reply

### Taking the first ready reply { #first-ready-reply }

**What does `FastPayment` return if the first gateway to reply declines the request?**

It returns the decline message with a `nil` error. Here, `nil` means a reply arrived. When several receive cases are ready together, `select` chooses among them without giving priority to channel order. [Go specification for select](https://go.dev/ref/spec#Select_statements)

### Skipping a closed gateway channel { #closed-gateway-channel }

**How can you tell a gateway that closed its channel without replying from one that sent an empty string?**

Use `message, ok := <-gateway`. A sent empty string gives `ok == true`. A closed, drained channel gives `ok == false`. Set the local channel variable to `nil` in that case, so its receive case stops being eligible on later iterations. [Go specification for receive operations](https://go.dev/ref/spec#Receive_operator)

## Deadline and senders

### Using one deadline { #one-batch-deadline }

**Where should the two-second timer start if `select` runs inside a loop?**

Start a single timer before the loop. Skipping a closed channel then leaves the original deadline in place. If no reply arrives, the timer case returns `` and `Timeout exceeded`. If a reply and the timer are ready together, either case can be selected. [Go documentation for time.NewTimer](https://pkg.go.dev/time#NewTimer) · [Go specification for select](https://go.dev/ref/spec#Select_statements)

### Handling late sends { #late-gateway-senders }

**What happens to a slow gateway goroutine after `FastPayment` returns?**

The sender can keep running. A send on an unbuffered channel needs a receiver, so a late reply can leave that goroutine blocked. If each gateway sends once, a separate channel of capacity `1` per gateway lets it send even after the caller has returned. [Go specification for send statements](https://go.dev/ref/spec#Send_statements)

## Implementation

```go
package main

import (
	"errors"
	"time"
)

func FastPayment(g1, g2, g3 <-chan string) (string, error) {
	timer := time.NewTimer(2 * time.Second)
	defer timer.Stop()

	for {
		select {
		case message, ok := <-g1:
			if ok {
				return message, nil
			}
			g1 = nil
		case message, ok := <-g2:
			if ok {
				return message, nil
			}
			g2 = nil
		case message, ok := <-g3:
			if ok {
				return message, nil
			}
			g3 = nil
		case <-timer.C:
			return "", errors.New("Timeout exceeded")
		}
	}
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/select-timeout)
