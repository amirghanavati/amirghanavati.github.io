---
title: پوینتر و استراکت
---

این فصل از اشتراک‌گذاری داده با پوینتر شروع می‌شود و به مدل‌سازی داده با استراکت و تعریف رفتار با متد و اینترفیس می‌رسد.

## آنچه در این فصل می‌آموزید

- **پوینتر (Pointer)** برای دسترسی به دادهٔ مشترک و کاهش کپی‌های غیرضروری.
- **استراکت (Struct)** برای گروه‌بندی فیلدهای مرتبط در یک نوع سفارشی.
- **ترکیب (Composition) و تعبیه (Embedding)** برای کنار هم قرار دادن انواع و تفاوت میان این دو روش.
- **متد (Method)** و انتخاب بین دریافت‌کنندهٔ مقداری (Value Receiver) و دریافت‌کنندهٔ پوینتری (Pointer Receiver).
- **اینترفیس (Interface)** برای کار با انواع مختلفی که رفتار مشترک دارند.
- **`any`، Type Assertion و Type Switch** برای بررسی نوع واقعی مقدار و انتخاب رفتار متناسب با آن.
- **تعریف نوع (Type Definition) و نام مستعار (Type Alias)** برای تشخیص اینکه یک اعلان نوع تازه‌ای می‌سازد یا نام دیگری برای نوع موجود تعریف می‌کند.

## حافظه و آدرس

فضای حافظه‌ای را که برنامه می‌بیند، مثل یک آرایهٔ بزرگ از بایت‌ها تصور کنید. آدرس هر بایت مانند اندیس آن در این آرایه است. هر بایت ۸ بیت دارد و می‌تواند مقادیر ۰ تا ۲۵۵ را نمایش دهد. به داشتن یک آدرس مستقل برای هر بایت، **آدرس‌پذیری بایتی** (Byte Addressability) می‌گویند.

یک مقدار `int32` چهار بایتِ پیوسته را اشغال می‌کند. Go آن چهار بایت را به‌عنوان یک عدد ۳۲ بیتی می‌خواند و می‌نویسد. آدرس‌ها معمولاً در مبنای ۱۶ (Hexadecimal) نمایش داده می‌شوند، مانند <bdi dir="ltr"><code>0x1040a0f0</code></bdi>. برنامه با آدرس‌های فضای حافظهٔ مجازی خودش کار می‌کند و سیستم‌عامل این فضا را از فضای برنامه‌های دیگر جدا نگه می‌دارد.

## پشته و هیپ

**پشته (Stack)** فضای لازم برای اجرای توابع را نگه می‌دارد. با فراخوانی یک تابع، قاب آن (Stack Frame) روی پشته قرار می‌گیرد و با پایان تابع برداشته می‌شود. آخرین قابی که اضافه شده، اولین قابی است که برداشته می‌شود (LIFO). کامپایلر معمولاً می‌تواند متغیرهای محلی کوتاه‌عمر را در پشته نگه دارد. فراخوانی‌های بازگشتی بسیار عمیق می‌توانند از ظرفیت قابل‌استفادهٔ پشته فراتر بروند و باعث Stack Overflow شوند.

**هیپ (Heap)** فضایی برای داده‌هایی است که ممکن است پس از پایان یک فراخوانی هم به آن‌ها نیاز باشد. مدت استفاده از این حافظه به دسترسی برنامه به داده بستگی دارد.

## پوینترها (Pointers)

پوینتر آدرس یک متغیر را نگه می‌دارد. اگر `p` به `x` اشاره کند، مقدار `p` آدرس `x` است و با دنبال کردن آن آدرس به مقدار `x` می‌رسید. خود متغیر `p` هم آدرس خودش را دارد که با `&p` به دست می‌آید.

### نوع پوینتر و مقدار `nil`

برای هر نوع `T`، نوع `*T` یعنی «پوینتر به `T`». در `var p *int`، متغیر `p` می‌تواند آدرس یک `int` را نگه دارد. برای نگه داشتن آدرس یک رشته، نوع `*string` را به کار می‌بریم.

مقدار صفر پوینتر `nil` است. یعنی هنوز به متغیری اشاره نمی‌کند. خواندن یا نوشتن از طریق یک پوینتر `nil` باعث `panic` در زمان اجرا می‌شود. اگر پوینتر ممکن است `nil` باشد، قبل از دنبال کردن آدرس، با `p != nil` آن را بررسی کنید.

### عملگرهای آدرس و Dereference

| عبارت | کاربرد |
| --- | --- |
| <bdi dir="ltr"><code>*T</code></bdi> | نوع پوینتر به `T`، مثل `var p *int` |
| <bdi dir="ltr"><code>&amp;x</code></bdi> | گرفتن آدرس متغیر `x` |
| <bdi dir="ltr"><code>*p</code></bdi> | دنبال کردن آدرس برای خواندن یا تغییر مقدار اصلی (Dereference) |

```go
var p *int
fmt.Println(p == nil) // true

x := 20
p = &x
fmt.Println(*p) // 20

*p = 26
fmt.Println(x) // 26
```

در تعریف `var p *int`، ستاره بخشی از نوشتار نوع است. در انتساب `*p = 26`، ستاره آدرس را دنبال می‌کند و مقدار `x` را تغییر می‌دهد.

### ایجاد پوینتر با `new`

`new(T)` یک متغیر تازه از نوع `T` با مقدار صفر می‌سازد و پوینتر آن را برمی‌گرداند. این روش زمانی به کار می‌آید که مستقیم به پوینتر نیاز دارید.

```go
message := new(string)
fmt.Printf("%q\n", *message) // ""

*message = "Hello, Go!"
fmt.Println(*message) // Hello, Go!
```

در این مثال، `message` از نوع `*string` است و رشتهٔ جدید با مقدار خالی شروع می‌شود.

### ارسال پوینتر به تابع

Go همهٔ آرگومان‌ها را با کپی مقدار ارسال می‌کند (Pass-by-Value). اگر آرگومان یک `int` باشد، تابع کپی آن عدد را می‌گیرد. اگر آرگومان یک پوینتر باشد، تابع کپی آدرس را می‌گیرد. هر دو پوینتر به همان متغیر اشاره می‌کنند و تابع می‌تواند با `*p` مقدار اصلی را تغییر دهد.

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

برای تغییر خود داده یا دسترسی به یک مقدار بزرگ، مثل یک استراکت حجیم، می‌توانید پوینتر پاس بدهید. در این حالت فقط آدرس هنگام فراخوانی کپی می‌شود.

## تحلیل گریز

کامپایلر Go در زمان کامپایل با **تحلیل گریز** (Escape Analysis) بررسی می‌کند آیا دسترسی به داده می‌تواند از عمر قاب تابع فراتر برود. اگر بتواند ثابت کند داده محلی می‌ماند، می‌تواند آن را روی پشته نگه دارد یا تخصیصش را با بهینه‌سازی حذف کند. اگر داده ممکن است بعد از پایان فراخوانی هم لازم باشد، کامپایلر آن را روی هیپ تخصیص می‌دهد.

در مثال زیر، `newCounter` آدرس متغیر محلی `count` را برمی‌گرداند و فراخواننده بعد از پایان تابع هم می‌تواند آن را بخواند. `counterValue` مقدار عددی `value` را برمی‌گرداند و برای این کار کافی است عدد کپی شود.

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

مثال را در فایل `main.go` ذخیره کنید و برای دیدن گزارش کامپایلر، این دستور را اجرا کنید.

```bash
go build -gcflags='-m' main.go
```

عبارت `moved to heap: count` یعنی کامپایلر برای `count` حافظهٔ هیپ در نظر گرفته است. گزارش می‌تواند پیام‌های دیگری هم داشته باشد. خروجی به نسخهٔ Go و بهینه‌سازی‌هایی مثل Inlining بستگی دارد. [راهنمای تحلیل گریز در Go](https://go.dev/doc/gc-guide#Escape_analysis)

## زباله‌روب (Garbage Collector)

زباله‌روب یا **GC** در زمان اجرا، پوینترها را از جاهایی مثل متغیرهای سراسری و پشته‌ها دنبال می‌کند تا داده‌هایی را که هنوز قابل‌دسترسی‌اند علامت بزند. حافظهٔ اشیائی که دیگر از هیچ‌کدام از این مسیرها قابل‌دسترسی نیستند، در چرخهٔ جمع‌آوری برای استفادهٔ دوباره آزاد می‌شود. برای مثال، تا وقتی یک مپ سراسری پوینتری را نگه دارد، دادهٔ پشت آن پوینتر قابل‌دسترسی است و GC آن را جمع نمی‌کند.

بخش عمدهٔ جمع‌آوری هم‌زمان با اجرای برنامه انجام می‌شود. در برخی مراحل، اجرای برنامه برای مدت کوتاهی متوقف می‌شود. به این توقف **GC Pause** می‌گویند. [راهنمای زباله‌روب Go](https://go.dev/doc/gc-guide)

### Green Tea

Green Tea کار اسکن اشیای کوچک را بر اساس صفحه‌های حافظه گروه‌بندی می‌کند تا چند شیء نزدیک به هم با هم بررسی شوند. این روش استفاده از کش پردازنده را بهتر می‌کند و می‌تواند هزینهٔ CPU زباله‌روب را کاهش دهد. [معرفی Green Tea در وبلاگ رسمی Go](https://go.dev/blog/greenteagc)

- **Go 1.25**. Green Tea آزمایشی بود و با تنظیم `GOEXPERIMENT=greenteagc` هنگام ساخت فعال می‌شد. [یادداشت انتشار Go 1.25](https://go.dev/doc/go1.25#new-experimental-garbage-collector)
- **Go 1.26**. Green Tea به زباله‌روب پیش‌فرض تبدیل شد. [یادداشت انتشار Go 1.26](https://go.dev/doc/go1.26#new-garbage-collector)

## استراکت‌ها (Structs)

وقتی چند مقدار به یک موجودیت تعلق دارند، آن‌ها را در یک استراکت گروه‌بندی کنید. برای مثال، نوع `Student` نام، نام خانوادگی، سن و رشتهٔ تحصیلی یک دانشجو را در چهار فیلد نگه می‌دارد. هر فیلد نام و نوع خودش را دارد.

### تعریف نوع و مقداردهی

برای تعریف یک نوع استراکت نام‌دار از `type` و `struct` استفاده کنید. در مثال زیر، نام فیلدها با حرف بزرگ شروع می‌شود و به همین دلیل از پکیج‌های دیگر هم قابل دسترسی‌اند (Exported). فیلدی با نامی مثل `age` فقط در پکیجی که آن را تعریف کرده قابل دسترسی است.

```go
type Student struct {
	FirstName string
	LastName  string
	Age       int
	Major     string
}
```

| روش | رفتار |
| --- | --- |
| <bdi dir="ltr"><code>var s Student</code></bdi> | هر فیلد با مقدار صفر نوع خودش شروع می‌شود، مثلاً `0` برای `int` و `""` برای `string`. |
| <bdi dir="ltr"><code>Student{FirstName: "Ella", Age: 20}</code></bdi> | نام فیلد مشخص می‌کند هر مقدار کجا قرار می‌گیرد. ترتیب اهمیتی ندارد و فیلدهای حذف‌شده مقدار صفر می‌گیرند. |
| <bdi dir="ltr"><code>Student{"Ella", "Smith", 20, "Physics"}</code></bdi> | همهٔ فیلدها باید به ترتیب تعریفشان مقدار بگیرند. |

مقداردهی با نام فیلدها خواناتر است. در مقداردهی موقعیتی، جابه‌جایی دو فیلد هم‌نوع می‌تواند معنای کد را همچنان که کامپایل می‌شود تغییر دهد. مثلاً ممکن است نام و نام خانوادگی جابه‌جا شوند.

### خواندن و تغییر فیلدها

با نقطه به فیلد دسترسی پیدا می‌کنید. `s.Age` سن را می‌خواند و `s.Major = "Physics"` رشتهٔ تحصیلی را تغییر می‌دهد. برای دیدن نام و مقدار همهٔ فیلدها در خروجی، از `%+v` استفاده کنید.

```go
s := Student{FirstName: "Ella", Age: 20}
fmt.Println(s.Age) // 20

s.Major = "Physics"
fmt.Printf("%+v\n", s) // {FirstName:Ella LastName: Age:20 Major:Physics}
```

### استراکت بی‌نام (Anonymous Struct)

اگر به ساختاری موقت در یک بخش کوچک از کد نیاز دارید، می‌توانید فیلدها و مقادیر را در همان عبارت تعریف کنید.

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

### مقایسهٔ استراکت‌ها

وقتی نوع همهٔ فیلدها مقایسه‌پذیر باشد، می‌توانید دو مقدار از همان نوع استراکت را با `==` یا `!=` مقایسه کنید. تفاوت در یک فیلد کافی است تا دو مقدار نابرابر باشند.

```go
first := Student{FirstName: "Oliver", Major: "Robotics", Age: 28}
second := Student{FirstName: "Oliver", Major: "Robotics", Age: 28}

fmt.Println(first == second) // true
second.FirstName = "John"
fmt.Println(first != second) // true
```

همین شرط برای کلید مپ هم برقرار است. مثلاً `Point` دو فیلد `int` دارد و می‌توان آن را به‌عنوان کلید یک `map[Point]string` به کار برد. وجود حتی یک فیلد از نوع اسلایس، مپ یا تابع باعث می‌شود نوع استراکت برای مقایسه یا استفاده به‌عنوان کلید معتبر نباشد.

```go
type Point struct {
	X, Y int
}

labels := make(map[Point]string)
labels[Point{X: 10, Y: 20}] = "A"
fmt.Println(labels[Point{X: 10, Y: 20}]) // A
```

### اسلایس استراکت‌ها

برای نگه داشتن فهرستی از دانشجوها از `[]Student` استفاده کنید. هر بار که عضو تازه‌ای اضافه می‌کنید، نتیجهٔ `append` را دوباره در اسلایس ذخیره کنید.

```go
var students []Student
students = append(students, Student{FirstName: "Helia", Age: 21})
students = append(students, Student{FirstName: "Taha", Age: 23})

for _, student := range students {
	fmt.Printf("%s: %d\n", student.FirstName, student.Age)
}
```

در این حلقه، `student` کپی عضو فعلی است. برای تغییر فیلدی در خود اسلایس، از اندیس استفاده کنید، مثل `students[i].Age++`.

### دسترسی به فیلد از طریق پوینتر

با `&student` می‌توانید آدرس یک متغیر از نوع `Student` را بگیرید. Go اجازه می‌دهد از نقطه روی پوینتر هم استفاده کنید. `ptr.Age` همان `(*ptr).Age` است و برای خواندن یا تغییر سنِ دانشجوی اصلی به کار می‌رود. اگر پوینتر ممکن است `nil` باشد، پیش از دسترسی به فیلد آن را بررسی کنید.

وقتی یک استراکت را مستقیماً به تابع می‌فرستید، تابع کپی آن را می‌گیرد و انتساب به یک فیلد فقط همان کپی را تغییر می‌دهد. برای تغییر فیلدهای استراکت اصلی، پوینتر آن را بفرستید. در این حالت تابع کپی آدرس را می‌گیرد و از طریق همان آدرس فیلد را تغییر می‌دهد.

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

## ترکیب و تعبیه (Composition and Embedding)

با ترکیب استراکت‌ها، هر بخش از داده را در نوع خودش تعریف می‌کنید و همان نوع را می‌توانید در چند استراکت به کار ببرید. برای مثال، یک کامپیوتر پردازنده، حافظه و فضای ذخیره‌سازی **دارد**. این رابطه را `has-a` می‌نامند.

### ترکیب با فیلد نام‌دار

در تعریف `CPU CPU`، بخش اول نام فیلد و بخش دوم نوع آن است. با `comp.CPU.Cores` صریحاً مشخص می‌کنید که تعداد هسته‌ها متعلق به پردازنده است. همین نوع `CPU` را می‌توانید در تعریف یک لپ‌تاپ یا سرور هم استفاده کنید.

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

### تعبیه و ارتقای فیلدها

برای تعبیه، نوع را بدون نام جداگانه در استراکت بیرونی می‌نویسید. در مثال زیر، `Product` هم نوع فیلد تعبیه‌شده و هم نام ضمنی آن است. Go دسترسی به فیلدهای آن را از طریق استراکت بیرونی ممکن می‌کند (Field Promotion). به همین دلیل، `shirt.Price` و `shirt.Product.Price` به همان فیلد اشاره می‌کنند.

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

ارتقای فیلد برای دسترسی با نقطه است. هنگام ساخت یک مقدار با Struct Literal، کلید باید فیلد خود استراکت باشد. برای نمونه، `Clothing{Product: Product{Name: "Shirt"}}` معتبر است، اما `Clothing{Name: "Shirt"}` کامپایل نمی‌شود.

### سایه‌اندازی فیلدها (Field Shadowing)

اگر استراکت بیرونی فیلدی هم‌نام با یک فیلد ارتقایافته داشته باشد، دسترسی مستقیم به فیلد بیرونی می‌رسد. برای دسترسی به فیلد درونی، مسیر کامل را بنویسید.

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

### تعبیه و سازگاری نوع‌ها

`Clothing` نوع مستقلی است که یک `Product` درون خودش دارد. اگر تابعی مثل `printProduct` پارامتری از نوع `Product` بگیرد، مقدار درونی را با `printProduct(shirt.Product)` بفرستید. دسترسی مستقیم به فیلدها یا متدهای ارتقایافته، این دو نوع را قابل‌جایگزینی نمی‌کند. برای پذیرش نوع‌های متفاوت با رفتار مشترک، از اینترفیس استفاده می‌شود.

| ویژگی | فیلد نام‌دار | فیلد تعبیه‌شده |
| --- | --- | --- |
| اعلان فیلد | <bdi dir="ltr"><code>CPU CPU</code></bdi> | <bdi dir="ltr"><code>Product</code></bdi> |
| دسترسی | <bdi dir="ltr"><code>comp.CPU.Cores</code></bdi> | <bdi dir="ltr"><code>shirt.Price</code></bdi> یا <bdi dir="ltr"><code>shirt.Product.Price</code></bdi> |
| کاربرد | مشخص نگه داشتن مرز هر مؤلفه | در دسترس قرار دادن فیلدها یا متدهای ارتقایافته روی نوع بیرونی |

## متدها (Methods)

متد رفتاری را به یک نوع اضافه می‌کند. در اعلان `func (s Student) FullName() string`، بخش `(s Student)` دریافت‌کننده (Receiver) است و قبل از نام متد می‌آید. داخل متد از `s` به فیلدها دسترسی دارید. برای فراخوانی هم می‌نویسید `student.FullName()`.

### دریافت‌کنندهٔ مقداری و پوینتری

- **دریافت‌کنندهٔ مقداری (Value Receiver)** مثل `(s Student)` کپی استراکت را می‌گیرد. انتساب به فیلدی مثل `s.Age` فقط همان کپی را تغییر می‌دهد.
- **دریافت‌کنندهٔ پوینتری (Pointer Receiver)** مثل `(s *Student)` کپی آدرس را می‌گیرد. انتساب به `s.Age` از طریق همان آدرس، فیلد استراکت اصلی را تغییر می‌دهد.

در مثال زیر، `FullName` فقط فیلدها را می‌خواند، `WithAge` نسخه‌ای با سن تازه برمی‌گرداند و `SetAge` سن خود دانشجو را تغییر می‌دهد.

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

چون متغیر `student` آدرس‌پذیر است، Go فراخوانی `student.SetAge(22)` را به‌صورت `(&student).SetAge(22)` انجام می‌دهد.

### انتخاب دریافت‌کننده

- برای تغییر مقدار اصلی، دریافت‌کنندهٔ پوینتری انتخاب کنید.
- برای استراکت بزرگ، دریافت‌کنندهٔ پوینتری از کپی کامل در هر فراخوانی جلوگیری می‌کند.
- برای نوع کوچک، وقتی متد فقط مقدار را می‌خواند یا یک نسخهٔ جدید برمی‌گرداند، دریافت‌کنندهٔ مقداری مناسب است.

اگر نوعی برای تغییر فیلدهایش به دریافت‌کنندهٔ پوینتری نیاز دارد، یکدست نگه‌داشتن دریافت‌کننده‌های آن نوع معمولاً انتخاب خوبی است.

## اینترفیس‌ها (Interfaces)

اینترفیس رفتار موردنیاز یک تابع را مشخص می‌کند. در اعلان `type MusicPlayer interface`، امضای متدهای `Play()` و `Stop()` را می‌نویسید. هر نوعی که هر دو متد را با همان امضا داشته باشد، به‌صورت ضمنی (Implicit) اینترفیس را پیاده‌سازی می‌کند.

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

`startMusic` برای هر دو دستگاه یک فراخوانی می‌نویسد و Go متد `Play` مربوط به نوع واقعی مقدار را اجرا می‌کند. به این رفتار **چندریختی (Polymorphism)** می‌گویند. امضای تابع به `MusicPlayer` وابسته است، پس حتی اگر تابع فقط `Play` را صدا بزند، هر ورودی باید `Stop` را هم داشته باشد.

### دریافت‌کننده و مجموعهٔ متدها

برای سازگاری با اینترفیس، Go **مجموعهٔ متدها (Method Set)** را بررسی می‌کند. متدی با دریافت‌کنندهٔ مقداری `T` در مجموعهٔ متدهای هر دو نوع `T` و `*T` قرار دارد. متدی با دریافت‌کنندهٔ پوینتری `*T` فقط در مجموعهٔ متدهای `*T` قرار دارد.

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

برای متغیر آدرس‌پذیر `counter`، فراخوانی مستقیم `counter.Increment()` مجاز است و Go آدرس را هنگام فراخوانی می‌گیرد. موقع انتساب به اینترفیس این تبدیل انجام نمی‌شود. چون `Increment` دریافت‌کنندهٔ پوینتری دارد، باید `&counter` را به `inc` اختصاص دهید.

### ترکیب اینترفیس‌ها

با تعبیهٔ اینترفیس‌های کوچک، می‌توانید قراردادی بسازید که همهٔ رفتارهای آن‌ها را بخواهد. در این مثال، `ReadWriter` هر دو متد را لازم دارد. این سه نوع برای همین مثال تعریف شده‌اند.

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

برای اینترفیس تک‌متدی، معمولاً نامی متناسب با رفتار آن انتخاب می‌شود، مثل `Reader` برای `Read` و `Writer` برای `Write`.

### سفارشی‌سازی چاپ با `fmt.Stringer`

اینترفیس `fmt.Stringer` یک متد با امضای `String() string` دارد. وقتی آن را برای یک نوع تعریف کنید، `fmt.Println` از متن برگشتی متد برای نمایش مقدار استفاده می‌کند.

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

### اینترفیس خالی و `any`

`any` نام مستعار `interface{}` است. این اینترفیس هیچ متدی نمی‌خواهد، پس می‌توانید مقداری از هر نوع به آن اختصاص دهید. وقتی اینترفیس مقداری را نگه می‌دارد، نوع واقعی آن (Dynamic Type) و خود مقدار (Dynamic Value) همچنان در دسترس Go هستند. `%T` نوع واقعی و `%v` مقدار را چاپ می‌کند.

```go
func describe(value any) {
	fmt.Printf("%T: %v\n", value, value)
}

func main() {
	describe(42)      // int: 42
	describe("Hello") // string: Hello
}
```

## بررسی و انتخاب نوع (Type Assertion and Type Switch)

نوع ایستای یک متغیر `any` در زمان کامپایل همان اینترفیس است. برای انجام عملیاتی که به نوع واقعی مقدار نیاز دارد، مثل جمع روی `int`، می‌توانید آن نوع را در زمان اجرا بررسی کنید.

### بررسی یک نوع (Type Assertion)

عبارت `value.(T)` مقدار داخل اینترفیس را با نوع `T` در اختیار شما می‌گذارد. اگر `T` یک نوع مشخص باشد، نوع واقعی مقدار باید دقیقاً `T` باشد. اگر `T` یک اینترفیس باشد، نوع واقعی باید متدهای آن اینترفیس را پیاده‌سازی کند.

شکل تک‌خروجی در صورت عدم تطابق یا اگر خود اینترفیس `nil` باشد، باعث `panic` می‌شود. وقتی ورودی می‌تواند چند نوع داشته باشد، از شکل دوخروجی یا *comma-ok* استفاده کنید. در صورت شکست، `ok` برابر `false` است و خروجی اول مقدار صفر نوع `T` را می‌گیرد.

```go
var value any = "Hello, Go!"
text := value.(string)
fmt.Println(text) // Hello, Go!

number, ok := value.(int)
fmt.Println(number, ok) // 0 false
```

همین الگو برای بررسی یک رفتار اختیاری هم کاربرد دارد. این تابع فقط وقتی `String()` را فراخوانی می‌کند که مقدار ورودی اینترفیس `fmt.Stringer` را پیاده‌سازی کرده باشد.

```go
func printIfStringer(value any) {
	if s, ok := value.(fmt.Stringer); ok {
		fmt.Println(s.String())
	}
}
```

### انتخاب میان چند نوع (Type Switch)

اگر برای چند نوع مسیرهای متفاوت دارید، از `switch v := value.(type)` استفاده کنید. در شاخه‌ای که یک نوع مشخص دارد، `v` از همان نوع است. در شاخهٔ چندنوعی، `case nil` و `default`، نوع ایستای `v` همان نوع اینترفیس ورودی است که در این مثال `any` است.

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

`case nil` زمانی اجرا می‌شود که خود اینترفیس `nil` باشد. برای نمونه، `process((*int)(nil))` به شاخهٔ `default` می‌رود، چون اینترفیس نوع واقعی `*int` را دارد، حتی اگر مقدار پوینتر `nil` باشد.

### تفاوت Type و Kind

در پکیج `reflect`، نوع (Type) هویت دقیق یک نوع را مشخص می‌کند و `Kind` دستهٔ زیربنایی آن را نشان می‌دهد. برای مثال، `UserID` و `int` دو نوع مجزا هستند که هر دو `reflect.Int` دارند. دستهٔ `int32` هم `reflect.Int32` است.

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

در Type Switch، شاخهٔ `case int` فقط نوع واقعی `int` را می‌گیرد. برای پردازش `UserID`، شاخهٔ `case UserID` را اضافه کنید.

## تعریف نوع و نام مستعار (Type Definition and Type Alias)

### تعریف نوع جدید (Type Definition)

`type T U` نوع جدیدی به نام `T` با همان نوع زیربنایی `U` می‌سازد. برای مثال، `UserID` نوع زیربنایی `int` را دارد، اما کامپایلر این دو را نوع‌های جداگانه می‌داند. این تمایز کمک می‌کند یک متغیر `int` را سهواً به تابعی که شناسهٔ کاربر می‌خواهد ارسال نکنید. برای جابه‌جایی بین این دو نوع، از تبدیل صریح مثل `int(id)` یا `UserID(num)` استفاده کنید.

می‌توانید در همان پکیجی که `UserID` را تعریف کرده‌اید، برای آن متد بنویسید. در این مثال، `IsValid` بررسی می‌کند که شناسه مثبت باشد.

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

### تعریف نام مستعار (Type Alias)

در اعلان `type T = U`، علامت `=` یعنی `T` نام دیگری برای همان نوع `U` است. در این مثال، `Temperature` مفهوم متغیر را روشن‌تر می‌کند و مقدار آن مستقیماً به متغیری از نوع `float64` قابل انتساب است.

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

یک نام مستعار مجموعهٔ متدهای همان نوع اصلی را دارد. برای مثال، `Temperature` همان `float64` داخلی است و نمی‌توانید برای آن متد جدید تعریف کنید. هنگام تغییر نام یک نوع نیز می‌توانید نام قدیمی را با `type OldName = NewName` حفظ کنید تا کدهای قبلی همچنان کار کنند.

| ویژگی | تعریف نوع | نام مستعار |
| --- | --- | --- |
| اعلان | `type T U` | `type T = U` |
| هویت نوع | نوعی مجزا با همان نوع زیربنایی | دو نام برای همان نوع |
| انتساب در مثال‌های بالا | بین `UserID` و `int` نیاز به تبدیل صریح دارد | بین `Temperature` و `float64` مستقیم است |
| کاربرد | ساخت نوع مستقل با معنای مشخص و متدهای مخصوص آن | حفظ سازگاری هنگام تغییر نام یا خواناتر کردن نام نوع |
