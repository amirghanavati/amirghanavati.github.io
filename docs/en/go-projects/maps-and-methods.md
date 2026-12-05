---
title: Maps, method receivers, and state
---

## Maps

### Initializing a map { #initializing-a-map }

**Why initialize a map field before writing its first entry?**

The zero value of a map is `nil`. A lookup returns the element type’s zero value. Assigning an entry causes a panic. A constructor can initialize the field with `make(map[string]int)` so callers can write entries immediately.

```go
stock := make(map[string]int)
stock["tea"] = 2
```

### Incrementing a missing key { #incrementing-a-missing-key }

**How can one statement handle both a new key and an existing key in a map of counters?**

For a map that has been initialized, a missing key in `map[string]int` reads as `0`. Then `+=` stores the new total under the key. If the key is already present, the same statement adds to its current value.

```go
stock := make(map[string]int)
stock["tea"] += 2 // 2
stock["tea"] += 3 // 5
```

### Checking key presence { #checking-key-presence }

**How can you tell a missing map key from a key explicitly set to zero?**

Use the two-result form `count, ok := stock[key]`. In the example, both lookups return a count of zero. Only the stored key returns `true` for `ok`.

```go
stock := map[string]int{"tea": 0}
_, hasTea := stock["tea"]       // true
_, hasCoffee := stock["coffee"] // false
```

## Methods and state changes

### Toggling a boolean { #toggling-a-boolean }

**How do you flip a boolean field in one assignment?**

Assign the logical inverse with `lamp.on = !lamp.on`. A pointer receiver makes the field update visible to the caller. Calling the method twice restores the starting state.

```go
func (lamp *Lamp) Toggle() {
	lamp.on = !lamp.on
}
```

### Guard order { #guard-order }

**Which failure is reported when more than one sale condition fails?**

The first guard that fails determines the result. A sale that checks power before stock reports that the machine is off when it is both off and out of stock. Updates to stock and revenue belong after the guards.

```go
if !on {
	return "off"
}
if count == 0 {
	return "out of stock"
}
```

### Calling a value method on a pointer { #value-method-on-pointer }

**Can a pointer call a method declared with a value receiver?**

Yes. A method declared with receiver `Meter` is available on both `Meter` and `*Meter`. In `p.Total()`, Go uses the value that the non-nil pointer `p` points to as the receiver. For `p := &Meter{total: 15}`, the call returns `15`.

```go
func (m Meter) Total() int {
	return m.total
}
```

[Notes on GitHub](https://github.com/amirghanavati/go_projects/tree/main/intermediate/maps-and-methods)
