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

## Composition and embedding

Compose structs to give each part of your data its own type and reuse that type in different structs. For example, a computer has a CPU, memory, and storage. This is a `has-a` relationship.

### Composition with named fields

In `CPU CPU`, the first part is the field name and the second is its type. The selector `comp.CPU.Cores` makes it clear that the core count belongs to the CPU. You can use the same `CPU` type in a laptop or server struct.

```go
type CPU struct {
	Cores int
}

type Memory struct {
	CapacityGB int
}

type Storage struct {
	CapacityGB int
}

type Computer struct {
	CPU     CPU
	Memory  Memory
	Storage Storage
}

comp := Computer{
	CPU:     CPU{Cores: 8},
	Memory:  Memory{CapacityGB: 16},
	Storage: Storage{CapacityGB: 500},
}
fmt.Println(comp.CPU.Cores)         // 8
fmt.Println(comp.Memory.CapacityGB) // 16
```

### Embedding and field promotion

To embed a field, write its type without a separate name in the outer struct. Here, `Product` is both the field's type and its implicit name. Go lets you access its fields through the outer struct, a feature called field promotion. Both `shirt.Price` and `shirt.Product.Price` refer to the same field.

```go
type Product struct {
	Name  string
	Price int
}

type Clothing struct {
	Product
	Size string
}

shirt := Clothing{
	Product: Product{Name: "Shirt", Price: 30_000},
	Size:    "S",
}
shirt.Price = 35_000
fmt.Println(shirt.Product.Price) // 35000
```

Field promotion applies to dot selectors. A keyed struct literal requires a field declared on the struct itself. For example, `Clothing{Product: Product{Name: "Shirt"}}` is valid, while `Clothing{Name: "Shirt"}` fails to compile.

### Field shadowing

If the outer struct declares a field with the same name as a promoted field, the direct selector resolves to the outer field. Use the full path to access the inner field.

```go
type BaseUser struct {
	ID int
}

type AdminUser struct {
	BaseUser
	ID int
}

admin := AdminUser{BaseUser: BaseUser{ID: 10}, ID: 999}
fmt.Println(admin.ID)          // 999
fmt.Println(admin.BaseUser.ID) // 10
```

### Embedding and type compatibility

`Clothing` is a distinct type that contains a `Product`. If a function such as `printProduct` takes a `Product`, pass the inner value with `printProduct(shirt.Product)`. Access to promoted fields or methods does not make the two types interchangeable. Use an interface to accept different types with shared behavior.

| Feature | Named field | Embedded field |
| --- | --- | --- |
| Declaration | `CPU CPU` | `Product` |
| Access | `comp.CPU.Cores` | `shirt.Price` or `shirt.Product.Price` |
| Use | Keep component boundaries explicit | Make promoted fields or methods available on the outer type |

## Methods

A method adds behavior to a type. In the declaration `func (s Student) FullName() string`, the receiver `(s Student)` comes before the method name. Inside the method, use `s` to access the fields. Call it with `student.FullName()`.

### Value and pointer receivers

- A **value receiver** such as `(s Student)` receives a copy of the struct. Assigning to a field such as `s.Age` updates that copy.
- A **pointer receiver** such as `(s *Student)` receives a copy of the address. Assigning to `s.Age` through that address updates the field on the original struct.

In the example, `FullName` reads the fields, `WithAge` returns a copy with a new age, and `SetAge` updates the original student's age.

```go
package main

import "fmt"

type Student struct {
	FirstName string
	LastName  string
	Age       int
	Major     string
}

func (s Student) FullName() string {
	return s.FirstName + " " + s.LastName
}

func (s Student) WithAge(age int) Student {
	s.Age = age
	return s
}

func (s *Student) SetAge(age int) {
	s.Age = age
}

func main() {
	student := Student{FirstName: "Jane", LastName: "Smith", Age: 20}
	fmt.Println(student.FullName()) // Jane Smith

	updated := student.WithAge(21)
	fmt.Println(student.Age, updated.Age) // 20 21

	student.SetAge(22)
	fmt.Println(student.Age) // 22
}
```

Because the variable `student` is addressable, Go treats `student.SetAge(22)` as `(&student).SetAge(22)`.

### Choosing a receiver

- Use a pointer receiver when the method needs to update the original value.
- For a large struct, a pointer receiver avoids copying the whole struct on every call.
- For a small type, a value receiver works well when the method reads the value or returns an updated copy.

If a type needs pointer receivers to update its fields, using them consistently across that type's methods is usually a good default.

## Interfaces

An interface specifies the behavior a function needs. In `type MusicPlayer interface`, you declare the method signatures `Play()` and `Stop()`. Any type with both methods and matching signatures satisfies the interface implicitly.

```go
type MusicPlayer interface {
	Play()
	Stop()
}

type Phone struct{ Model string }

func (p Phone) Play() { fmt.Println(p.Model, "is playing music") }
func (p Phone) Stop() { fmt.Println(p.Model, "stopped the music") }

type Car struct{ Brand string }

func (c Car) Play() { fmt.Println(c.Brand, "audio is playing music") }
func (c Car) Stop() { fmt.Println(c.Brand, "audio stopped the music") }

func startMusic(player MusicPlayer) {
	player.Play()
}

func main() {
	startMusic(Phone{Model: "Pixel"}) // Pixel is playing music
	startMusic(Car{Brand: "Volvo"})   // Volvo audio is playing music
}
```

`startMusic` makes the same call for both devices, and Go runs the `Play` method of the concrete type. This is **polymorphism**. The function takes a `MusicPlayer`, so each argument must also have `Stop`, even though the function only calls `Play`.

### Receivers and method sets

Go checks the **method set** to determine whether a type satisfies an interface. A method with a value receiver `T` belongs to the method sets of both `T` and `*T`. A method with a pointer receiver `*T` belongs only to the method set of `*T`.

```go
type Incrementer interface {
	Increment()
}

type Counter struct{ count int }

func (c *Counter) Increment() {
	c.count++
}

func main() {
	var counter Counter
	var inc Incrementer = &counter
	inc.Increment()
	fmt.Println(counter.count) // 1
}
```

You can call `counter.Increment()` directly because `counter` is addressable and Go takes its address for the call. Interface assignment does not perform that conversion. Since `Increment` has a pointer receiver, assign `&counter` to `inc`.

### Composing interfaces

Embed small interfaces to build a contract that requires all of their behavior. Here, `ReadWriter` requires both methods. These three types are defined for this example.

```go
type Reader interface {
	Read() string
}

type Writer interface {
	Write(data string)
}

type ReadWriter interface {
	Reader
	Writer
}
```

Single-method interfaces are often named after their behavior, such as `Reader` for `Read` and `Writer` for `Write`.

### Customizing output with `fmt.Stringer`

The `fmt.Stringer` interface has one method, `String() string`. When a type defines that method, `fmt.Println` uses the returned text to display its value.

```go
type Track struct {
	Title  string
	Artist string
}

func (t Track) String() string {
	return fmt.Sprintf("%q from %s", t.Title, t.Artist)
}

func main() {
	track := Track{Title: "Gol-e Yakh", Artist: "Kourosh Yaghmaei"}
	fmt.Println(track) // "Gol-e Yakh" from Kourosh Yaghmaei
}
```

### The empty interface and `any`

`any` is an alias for `interface{}`. The empty interface requires no methods, so it can hold a value of any type. When an interface holds a value, Go retains its concrete type (the dynamic type) and the value itself (the dynamic value). `%T` prints the dynamic type and `%v` prints the value.

```go
func describe(value any) {
	fmt.Printf("%T: %v\n", value, value)
}

func main() {
	describe(42)      // int: 42
	describe("Hello") // string: Hello
}
```

## Type assertions and type switches

The static type of an `any` variable is the interface type. For operations that need the stored value's concrete type, such as adding an `int`, you can check its dynamic type at run time.

### Checking one type with a type assertion

The expression `value.(T)` gives you the value stored in the interface as type `T`. If `T` is a concrete type, the dynamic type must match it exactly. If `T` is an interface, the dynamic type must implement that interface's methods.

The single-result form panics if the assertion fails or the interface itself is `nil`. Use the two-result form, known as *comma-ok*, when the input can have several types. On failure, `ok` is `false` and the first result is the zero value of `T`.

```go
var value any = "Hello, Go!"
text := value.(string)
fmt.Println(text) // Hello, Go!

number, ok := value.(int)
fmt.Println(number, ok) // 0 false
```

The same pattern can check for optional behavior. This function calls `String()` only if the input implements `fmt.Stringer`.

```go
func printIfStringer(value any) {
	if s, ok := value.(fmt.Stringer); ok {
		fmt.Println(s.String())
	}
}
```

### Handling several types with a type switch

Use `switch v := value.(type)` when different types need different handling. In a case that lists one type, `v` has that type. In a multi-type case, `case nil`, or `default`, the static type of `v` is the input's interface type, which is `any` in this example.

```go
func process(value any) {
	switch v := value.(type) {
	case nil:
		fmt.Println("No value")
	case int:
		fmt.Printf("Integer: %d\n", v)
	case string:
		fmt.Printf("Text: %s\n", v)
	case bool:
		fmt.Printf("Boolean: %t\n", v)
	case int32, int64:
		fmt.Println("Another integer type:", v)
	default:
		fmt.Printf("Unhandled type %T: %v\n", v, v)
	}
}
```

`case nil` runs when the interface itself is `nil`. For example, `process((*int)(nil))` takes the `default` branch because the interface has the dynamic type `*int`, even though the pointer value is `nil`.

### Type and Kind

In the `reflect` package, Type identifies the exact type and `Kind` describes its underlying category. For example, `UserID` and `int` are distinct types that both have kind `reflect.Int`. The kind of `int32` is `reflect.Int32`.

```go
type UserID int

func main() {
	for _, value := range []any{UserID(101), int(101), int32(101)} {
		fmt.Printf("%T → %s\n", value, reflect.TypeOf(value).Kind())
	}
}
```

```text
main.UserID → int
int → int
int32 → int32
```

In a type switch, `case int` matches the dynamic type `int`. Add `case UserID` to handle `UserID` values.

## Type definitions and aliases

### Defining a new type

`type T U` creates a distinct type named `T` with the same underlying type as `U`. For example, `UserID` has the underlying type `int`, but the compiler treats them as separate types. This helps prevent accidentally passing an `int` variable to a function that expects a user ID. To move between these two types, use an explicit conversion such as `int(id)` or `UserID(num)`.

You can declare methods on `UserID` in the package that defines it. In this example, `IsValid` checks that the ID is positive.

```go
package main

import "fmt"

type UserID int

func (id UserID) IsValid() bool {
	return id > 0
}

func main() {
	var id UserID = 101
	num := int(id)
	// num = id // Compile error: UserID and int are distinct types.
	fmt.Printf("%T, %T\n", id, num) // main.UserID, int
	fmt.Println(id.IsValid())      // true
}
```

### Declaring a type alias

In `type T = U`, the `=` means that `T` is another name for the same type `U`. Here, `Temperature` makes the variable's purpose clearer, and its value is directly assignable to a `float64` variable.

```go
package main

import "fmt"

type Temperature = float64

func main() {
	var temp Temperature = 25.5
	var value float64 = temp
	fmt.Printf("%T: %g\n", temp, value) // float64: 25.5
}
```

An alias shares the original type's method set. For example, `Temperature` is the built-in type `float64`, so you cannot declare new methods on it. When renaming a type, you can also keep the old name with `type OldName = NewName` so existing code continues to work.

| Feature | Type definition | Type alias |
| --- | --- | --- |
| Declaration | `type T U` | `type T = U` |
| Type identity | A distinct type with the same underlying type | Two names for the same type |
| Assignment in the examples | Explicit conversion between `UserID` and `int` | Direct assignment between `Temperature` and `float64` |
| Use | Create a distinct type with a specific meaning and its own methods | Preserve compatibility during a rename or use a clearer type name |
