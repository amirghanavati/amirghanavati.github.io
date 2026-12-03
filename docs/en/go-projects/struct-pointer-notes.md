---
title: Structs, pointers, and numeric results
---

## Structs and pointers

These examples share one struct.

```go
--8<-- "go-projects/scooter/type.go"
```

### Returning a pointer

**Can a Go function return a pointer to a struct it just created?**

Taking the address of the struct literal gives the caller a `*Scooter`. Go keeps the struct alive while it is reachable, so the pointer stays valid after the function returns.

```go
--8<-- "go-projects/scooter/new-scooter.go"
```

### Selecting a field through a pointer

**Do you need to write `(*p).Value` to read a field through a struct pointer?**

Go implicitly dereferences a struct pointer when you select a field. Here, `s.speed` is equivalent to `(*s).speed`. The caller supplies a valid pointer.

```go
--8<-- "go-projects/scooter/get-speed.go"
```

### Returning a field by value

**Will an `int` returned from a field change if the field is updated later?**

The returned `int` is a copy of the battery value at the time of the call. If `before := GetBattery(s)` captures `30` and another call later changes the battery to `35`, `before` still holds `30`.

```go
--8<-- "go-projects/scooter/get-battery.go"
```

### Updating caller-owned data

**Can a function with no return values update the caller’s struct?**

The assignment to `s.battery` updates the caller’s struct through the pointer. The caller can read the updated charge after the function returns. The `min` calls cap the battery at `100`.

```go
--8<-- "go-projects/scooter/charge-scooter.go"
```

## Numeric operations

### Preserving fractional results

**How do you divide two integers and return a string with exactly two decimal places?**

Convert both operands to `float64` before dividing. `strconv.FormatFloat` with `'f'` and precision `2` formats the result with exactly two decimal places. For example, distance `7` at speed `4` produces `"1.75"`.

```go
--8<-- "go-projects/scooter/try-ride.go"
```

[Complete Go source on GitHub](https://github.com/amirghanavati/go_projects/blob/main/intermediate/pointers-and-structs/solution/scooter.go)
