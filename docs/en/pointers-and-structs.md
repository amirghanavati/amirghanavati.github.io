---
title: Pointers and Structs
---

This chapter starts with sharing data through pointers, then moves on to modeling data with structs and defining behavior with methods and interfaces.

## What you'll learn

- **Pointers** for accessing shared data and avoiding unnecessary copies.
- **Structs** for grouping related fields into a custom type.
- **Composition and embedding** for combining types and understanding how the two approaches differ.
- **Methods** and how to choose between a value receiver and a pointer receiver.
- **Interfaces** for working with different types that share a behavior.
- **`any`, type assertions, and type switches** for inspecting a value's concrete type and choosing how to handle it.
- **Type definitions and type aliases** for distinguishing a new type from another name for an existing type.

## Memory and addresses

Think of the memory a program sees as a large array of bytes. A byte's address is like its index in that array. Each byte contains eight bits and can represent values from 0 to 255. Giving each byte its own address is called **byte addressability**.

An `int32` value takes up four consecutive bytes. Go reads and writes those bytes as a single 32-bit integer. Addresses are typically shown in hexadecimal (base 16), such as `0x1040a0f0`. A program uses addresses in its own virtual address space, which the operating system keeps separate from other programs' address spaces.

## Stack and heap

The **stack** holds the space needed for function calls. A call adds a stack frame, and the frame is removed when the function returns. The last frame added is the first one removed (LIFO). The compiler can often keep short-lived local variables on the stack. Very deep recursion can exhaust the available stack space and cause a stack overflow.

The **heap** holds data that may be needed after a function call returns. How long this memory stays in use depends on whether the program can still reach the data.

## Pointers

A pointer holds the address of a variable. If `p` points to `x`, its value is the address of `x`. Following that address gives you the value of `x`. The variable `p` also has its own address, which you can get with `&p`.

### Pointer types and `nil`

For any type `T`, `*T` means “pointer to `T`.” In `var p *int`, `p` can hold the address of an `int`. Use `*string` for the address of a string variable.

The zero value of a pointer is `nil`, meaning it currently points to no variable. Reading or writing through a nil pointer causes a runtime `panic`. When a pointer might be nil, check `p != nil` before dereferencing it.

### Address and dereference operators

| Expression | Use |
| --- | --- |
| `*T` | Pointer type for `T`, as in `var p *int` |
| `&x` | Take the address of `x` |
| `*p` | Follow the address to read or change the original value (dereference) |

```go
var p *int
fmt.Println(p == nil) // true

x := 20
p = &x
fmt.Println(*p) // 20

*p = 26
fmt.Println(x) // 26
```

In `var p *int`, the asterisk is part of the type syntax. In `*p = 26`, it follows the address and updates `x`.

### Creating a pointer with `new`

`new(T)` creates a fresh variable of type `T`, sets it to the type's zero value, and returns a pointer to it. Use it when you need the pointer directly.

```go
message := new(string)
fmt.Printf("%q\n", *message) // ""

*message = "Hello, Go!"
fmt.Println(*message) // Hello, Go!
```

Here, `message` has type `*string`, and the new string starts out empty.

### Passing a pointer to a function

Go passes every argument by value. With an `int` argument, the function gets a copy of the number. With a pointer argument, it gets a copy of the address. Both pointers refer to the same variable, so the function can assign through `*p` to update the original.

```go
package main

import "fmt"

func setValue(value int) {
	value = 100
}

func setThroughPointer(p *int) {
	*p = 100
}

func main() {
	x := 25
	setValue(x)
	fmt.Println(x) // 25

	setThroughPointer(&x)
	fmt.Println(x) // 100
}
```

Pass a pointer when a function should update the original value or access a large value, such as a large struct. The call copies just the address.

## Escape analysis

At compile time, Go uses **escape analysis** to determine whether access to data can outlive a function's stack frame. If the compiler can prove the data stays local, it can keep it on the stack or optimize away the allocation. If the data may be needed after the call returns, the compiler allocates it on the heap.

In the example below, `newCounter` returns the address of the local variable `count`, so the caller can still read it after the function returns. `counterValue` returns the number in `value`, which can be copied to the caller.

```go
package main

import "fmt"

func newCounter() *int32 {
	count := int32(7)
	return &count
}

func counterValue() int32 {
	value := int32(2)
	return value
}

func main() {
	counter := newCounter()
	fmt.Printf("%p\n", counter) // The address can vary.
	fmt.Println(*counter, counterValue()) // 7 2
}
```

Save the example as `main.go` and run this command to see the compiler's diagnostics.

```bash
go build -gcflags='-m' main.go
```

The message `moved to heap: count` means the compiler allocated `count` on the heap. The report can contain other messages. Its output depends on the Go version and optimizations such as inlining. [Go escape analysis guide](https://go.dev/doc/gc-guide#Escape_analysis)

## Garbage collection

At runtime, the **garbage collector** (GC) follows pointers from places such as global variables and stacks to mark data the program can still reach. During collection, it reclaims storage for objects that are unreachable through those paths. For example, as long as a global map holds a pointer, the object it points to is reachable and the GC keeps it.

Most of that work runs concurrently with the program. Some phases briefly pause execution. This is called a **GC pause**. [Go garbage collector guide](https://go.dev/doc/gc-guide)

### Green Tea

Green Tea groups the work of scanning small objects by memory page, so it can scan nearby objects together. This improves CPU cache locality and can reduce the CPU time spent on garbage collection. [Green Tea on the official Go blog](https://go.dev/blog/greenteagc)

- **Go 1.25**. Green Tea was experimental. Set `GOEXPERIMENT=greenteagc` at build time to enable it. [Go 1.25 release notes](https://go.dev/doc/go1.25#new-experimental-garbage-collector)
- **Go 1.26**. Green Tea became the default garbage collector. [Go 1.26 release notes](https://go.dev/doc/go1.26#new-garbage-collector)

## Structs

Use a struct to group values that belong to the same entity. For example, a `Student` holds a first name, last name, age, and major in four fields. Each field has its own name and type.

### Defining and initializing a struct

Use `type` and `struct` to define a named struct type. The field names below start with uppercase letters, so they are exported and accessible from other packages. A field named `age` would be accessible only within the package that defines it.

```go
type Student struct {
	FirstName string
	LastName  string
	Age       int
	Major     string
}
```

| Form | Behavior |
| --- | --- |
| `var s Student` | Each field starts at its type's zero value, such as `0` for `int` and `""` for `string`. |
| `Student{FirstName: "Ella", Age: 20}` | Field names identify each value. The order can vary, and omitted fields get their zero values. |
| `Student{"Ella", "Smith", 20, "Physics"}` | Supply every value in the order the fields were declared. |

Named fields make a literal easier to read. With a positional literal, reordering fields of the same type can change the meaning of code that still compiles. For example, the first and last names could be swapped.

### Reading and updating fields

Use a dot to access a field. `s.Age` reads the age, and `s.Major = "Physics"` changes the major. Use `%+v` to print the field names alongside their values.

```go
s := Student{FirstName: "Ella", Age: 20}
fmt.Println(s.Age) // 20

s.Major = "Physics"
fmt.Printf("%+v\n", s) // {FirstName:Ella LastName: Age:20 Major:Physics}
```

### Anonymous structs

For a temporary grouping used in one part of your code, you can declare the fields and supply their values in the same expression.

```go
product := struct {
	Name  string
	Price int
}{
	Name:  "Notebook",
	Price: 40_000,
}

fmt.Println(product.Name, product.Price) // Notebook 40000
```

### Comparing structs

When every field type is comparable, you can compare two values of the same struct type with `==` or `!=`. A difference in one field is enough to make the two values unequal.

```go
first := Student{FirstName: "Oliver", Major: "Robotics", Age: 28}
second := Student{FirstName: "Oliver", Major: "Robotics", Age: 28}

fmt.Println(first == second) // true
second.FirstName = "John"
fmt.Println(first != second) // true
```

The same condition applies to map keys. For example, `Point` has two `int` fields, so you can use it as the key in a `map[Point]string`. A single slice, map, or function field makes the struct type invalid for comparison or use as a map key.

```go
type Point struct {
	X, Y int
}

labels := make(map[Point]string)
labels[Point{X: 10, Y: 20}] = "A"
fmt.Println(labels[Point{X: 10, Y: 20}]) // A
```

### Slices of structs

Use `[]Student` to hold a list of students. Whenever you add an element, assign the result of `append` back to the slice.

```go
var students []Student
students = append(students, Student{FirstName: "Helia", Age: 21})
students = append(students, Student{FirstName: "Taha", Age: 23})

for _, student := range students {
	fmt.Printf("%s: %d\n", student.FirstName, student.Age)
}
```

In this loop, `student` is a copy of the current element. To update a field in the slice itself, use its index, as in `students[i].Age++`.

### Accessing fields through a pointer

Use `&student` to take the address of a `Student` variable. Go lets you use the dot on the pointer as well. `ptr.Age` means the same as `(*ptr).Age` and lets you read or update the original student's age. If the pointer might be `nil`, check it before accessing a field.

When you pass a struct directly to a function, the function receives a copy. Assigning to a field updates that copy. To update fields on the original struct, pass its pointer. The function receives a copy of the address and updates the field through it.

```go
func incrementAge(student *Student) {
	student.Age++
}

func main() {
	student := Student{FirstName: "John", Age: 40}
	ptr := &student
	fmt.Println(ptr.Age) // 40

	incrementAge(ptr)
	fmt.Println(student.Age) // 41
}
```
