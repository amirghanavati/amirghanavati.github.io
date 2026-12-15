---
title: ارورها
---

در Go، خطا یک مقدار است که تابع می‌تواند آن را به فراخواننده برگرداند. فراخواننده تصمیم می‌گیرد خطا را همان‌جا مدیریت کند یا آن را همراه با جزئیات بیشتر به لایهٔ بالاتر بدهد. در این فصل یاد می‌گیرید چطور هنگام خطا رفتاری قابل پیش‌بینی داشته باشید و اطلاعات لازم برای پیدا کردن علت مشکل را حفظ کنید.

## آنچه در این فصل می‌آموزید

- رویکرد Go به مدیریت خطا را با سازوکار **Exception** در زبان‌های دیگر مقایسه کنید.
- با `errors.New` یک خطای ساده بسازید و با `fmt.Errorf` پیام خطا را قالب‌بندی کنید.
- خطاهای **نحوی**، **منطقی** و **زمان اجرا** را از هم تشخیص دهید.
- خطاهای شاخص (**Sentinel Errors**) و نوع‌های سفارشی خطا را با استراکت تعریف کنید.
- خطاها را با **Wrapping** همراه با جزئیات بیشتر برگردانید، با **Unwrapping** به خطای زیرین برسید و با `errors.Join` چند خطا را ترکیب کنید.
- با `errors.Is` یک خطای مشخص را تطبیق دهید و با `errors.As` خطایی از نوع موردنظر پیدا کنید.
- رفتار `panic` و `recover` را هنگام توقف اضطراری بررسی کنید.

## خطاهای نحوی، منطقی و زمان اجرا

| نوع خطا | چه اتفاقی می‌افتد؟ | مثال |
| --- | --- | --- |
| نحوی (Syntax Error) | کامپایلر کدی را که قواعد زبان را رعایت نکرده رد می‌کند. | پرانتز پایانی یک فراخوانی جا افتاده است. |
| منطقی (Logic Error) | برنامه اجرا می‌شود و نتیجهٔ اشتباه می‌دهد. | برای میانگین اعشاری از تقسیم صحیح استفاده می‌کنید. `5 / 2` مقدار `2` می‌دهد. |
| زمان اجرا (Runtime Error) | برنامه کامپایل می‌شود، اما اجرای یک عملیات نامعتبر می‌تواند به `panic` منجر شود. | اندیس یک اسلایس در زمان اجرا خارج از محدوده است. |

در تقسیم اعداد صحیح، مقسوم‌علیه ثابتِ صفر خطای کامپایل است. اگر مقدار مقسوم‌علیه در زمان اجرا به صفر برسد، تقسیم باعث `panic` می‌شود.

## خطا به‌عنوان مقدار

در زبان‌هایی که از Exception استفاده می‌کنند، پرتاب استثنا می‌تواند جریان اجرا را به هندلر منتقل کند. در Go، تابع می‌تواند شکست یک عملیات را با برگرداندن مقدار `error` گزارش کند و فراخواننده همان‌جا تصمیم بگیرد چه کاری انجام دهد. اینترفیس داخلی `error` یک متد دارد.

```go
type error interface {
	Error() string
}
```

هر نوعی که متد `Error() string` را پیاده‌سازی کند، می‌تواند به‌عنوان `error` برگردانده شود.

### ساخت خطا با `errors.New` و `fmt.Errorf`

برای پیام ثابت از `errors.New("cannot divide by zero")` استفاده کنید. اگر جزئیاتی مثل مقدار ورودی در پیام لازم است، `fmt.Errorf` آن‌ها را با قواعد قالب‌بندی `fmt.Printf` در متن می‌گذارد و خطای حاصل را برمی‌گرداند.

```go
input := -5
err := fmt.Errorf("invalid input: %d is negative", input)
```

### بررسی خطا و ثبت آن در لاگ

امضای `(int, error)` در مثال زیر نتیجه را اول و خطا را آخر برمی‌گرداند. تابع در حالت موفق `nil` برمی‌گرداند و اگر مقسوم‌علیه صفر باشد، پیش از انجام تقسیم خطا می‌دهد.

```go
package main

import (
	"errors"
	"fmt"
	"log"
)

func divide(a, b int) (int, error) {
	if b == 0 {
		return 0, errors.New("cannot divide by zero")
	}
	return a / b, nil
}

func main() {
	a, b := 10, 0
	result, err := divide(a, b)
	if err != nil {
		log.Printf("divide %d by %d: %v", a, b, err)
		return
	}
	fmt.Println("Result:", result)
}
```

بلافاصله بعد از فراخوانی، `err != nil` را بررسی کنید. در این مثال، `main` خطا را همراه با مقادیر ورودی ثبت می‌کند و پیش از استفاده از نتیجه برمی‌گردد. لاگر پیش‌فرض پکیج `log` تاریخ و زمان را به پیام اضافه می‌کند و آن را در خروجی خطای استاندارد می‌نویسد.

عبارت `result, _ := divide(10, 0)` خطا را کنار می‌گذارد و `0` را در `result` قرار می‌دهد. اگر آن را به‌عنوان نتیجهٔ معتبر مصرف کنید، دلیل شکست تقسیم از دست می‌رود. وقتی تصمیم‌گیری به عهدهٔ فراخواننده است، خطا را به او برگردانید.

## خطاهای Sentinel و خطاهای سفارشی

### خطای Sentinel برای یک وضعیت شناخته‌شده

وقتی فراخواننده لازم است یک وضعیت مشخص مثل «تقسیم بر صفر» را تشخیص دهد، یک مقدار خطا تعریف کنید و همان مقدار را در همهٔ مسیرهای مربوط برگردانید. به این الگو **Sentinel Error** می‌گویند. این خطاها معمولاً متغیر سطح پکیج‌اند و نامشان با `Err` شروع می‌شود. هر بار فراخوانی `errors.New` مقدار تازه‌ای می‌سازد، حتی اگر متن یکسان باشد.

```go
package main

import (
	"errors"
	"fmt"
)

var ErrDivideByZero = errors.New("division by zero")

func divide(a, b int) (int, error) {
	if b == 0 {
		return 0, ErrDivideByZero
	}
	return a / b, nil
}

func main() {
	result, err := divide(10, 0)
	if err == ErrDivideByZero {
		fmt.Println("Use a nonzero divisor.")
		return
	}
	if err != nil {
		fmt.Println(err)
		return
	}
	fmt.Println("Result:", result)
}
```

در این مثال، `divide` خودِ `ErrDivideByZero` را برمی‌گرداند و `==` همان مقدار را تشخیص می‌دهد. اگر خطا بسته‌بندی شده باشد (Wrapping)، از `errors.Is(err, ErrDivideByZero)` برای پیدا کردن آن در خطای برگشتی استفاده کنید.

### خطای سفارشی برای اطلاعات ساخت‌یافته

اگر فراخواننده علاوه بر پیام، به داده‌ای مثل مقدار نامعتبر، نام فایل یا کد وضعیت نیاز دارد، آن داده‌ها را در فیلدهای یک استراکت نگه دارید. با متد `Error() string` تعیین کنید نمایش متنی خطا چگونه باشد.

```go
package main

import "fmt"

type InputError struct {
	Value   int
	Message string
}

func (e InputError) Error() string {
	return fmt.Sprintf("invalid input %d: %s", e.Value, e.Message)
}

func checkNonNegative(n int) (int, error) {
	if n < 0 {
		return 0, InputError{
			Value:   n,
			Message: "number must be non-negative",
		}
	}
	return n, nil
}

func main() {
	_, err := checkNonNegative(-5)
	if err == nil {
		return
	}

	fmt.Println(err)
	if inputErr, ok := err.(InputError); ok {
		fmt.Println("Rejected value:", inputErr.Value)
	}
}
```

متد `Error()` پیام خوانا را می‌سازد. وقتی خطا مستقیماً از نوع `InputError` باشد، با `err.(InputError)` و بررسی `ok` می‌توانید فیلد `Value` را برای تصمیم‌گیری در برنامه بخوانید.

### انتخاب شکل خطا

| نیاز فراخواننده | گزینه |
| --- | --- |
| خواندن پیام در لاگ یا نمایش آن | `errors.New` برای پیام ثابت یا `fmt.Errorf` برای پیام قالب‌بندی‌شده |
| تشخیص یک وضعیت مشخص و تکرارشونده | خطای Sentinel |
| خواندن و استفاده از جزئیات ساخت‌یافتهٔ خطا | نوع سفارشی که `error` را پیاده‌سازی می‌کند |

## بسته‌بندی و تشخیص خطاها (Wrapping)

وقتی خطا از یک لایه به لایهٔ بالاتر می‌رسد، نام عملیاتی را که شکست خورده به آن اضافه کنید. مثلاً خطای باز کردن فایل می‌تواند همراه با نام فایل و عملیاتی مثل خواندن تنظیمات برگردد. در `fmt.Errorf("read config %q: %w", path, err)`، فعل `%w` هم پیام خطای زیرین را در متن می‌آورد و هم خود خطا را برای بررسی فراخواننده حفظ می‌کند.

### دسترسی به خطای زیرین و تشخیص آن

| ابزار | کاربرد |
| --- | --- |
| `errors.Unwrap(err)` | یک لایه را باز می‌کند و خطای مستقیم زیر آن را برمی‌گرداند. |
| `errors.Is(err, target)` | خود خطا و خطاهای زیرین را برای یافتن مقدار مشخصی مثل یک Sentinel بررسی می‌کند. |
| `errors.As(err, &target)` | نخستین خطای سازگار با نوع موردنظر را پیدا و در متغیر `target` قرار می‌دهد. |

در مثال زیر، خطای `os.ReadFile` با نام عملیات بسته‌بندی می‌شود. `Unwrap` خطای مستقیم فایل را برمی‌گرداند. `Is` وضعیت پیدا نشدن فایل را تشخیص می‌دهد و `As` اطلاعاتی مثل مسیر فایل را از `*fs.PathError` در اختیار برنامه می‌گذارد.

```go
package main

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
)

func readConfig(path string) ([]byte, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read config %q: %w", path, err)
	}
	return data, nil
}

func main() {
	data, err := readConfig("config.json")
	if err == nil {
		fmt.Printf("Read %d bytes\n", len(data))
		return
	}

	fmt.Println(err)
	fmt.Println("Underlying error:", errors.Unwrap(err))

	if errors.Is(err, fs.ErrNotExist) {
		fmt.Println("Configuration file is missing")
	}

	var pathErr *fs.PathError
	if errors.As(err, &pathErr) {
		fmt.Println("File:", pathErr.Path)
	}
}
```

با `==` فقط مقدار خطای بیرونی مقایسه می‌شود. برای بررسی خطای بسته‌بندی‌شده، از `Is` کمک بگیرید. در فراخوانی `As`، آدرس متغیر `pathErr` را می‌دهیم تا تابع بتواند خطای پیدا‌شده را در آن قرار دهد.

## ترکیب چند خطا با `errors.Join`

هنگام اعتبارسنجی می‌توانید خطاهای مستقل را جمع کنید تا کاربر همهٔ مشکلات را یک‌جا ببیند. `errors.Join` خطاهای غیر `nil` را در یک خطا ترکیب می‌کند و پیام هرکدام را در خط جداگانه قرار می‌دهد. اگر مجموعه خالی باشد یا همهٔ خطاها `nil` باشند، نتیجه `nil` است.

```go
package main

import (
	"errors"
	"fmt"
)

var (
	ErrUsernameRequired = errors.New("username is required")
	ErrPasswordTooShort = errors.New("password is too short")
)

func validateSignup(username, password string) error {
	var issues []error
	if username == "" {
		issues = append(issues, ErrUsernameRequired)
	}
	if len(password) < 8 {
		issues = append(issues, ErrPasswordTooShort)
	}
	return errors.Join(issues...)
}

func main() {
	if err := validateSignup("", "123"); err != nil {
		fmt.Println(err)
		fmt.Println("Missing username:", errors.Is(err, ErrUsernameRequired))
	}
}
```

خطای ترکیبی همچنان با `errors.Is` و `errors.As` قابل بررسی است. `errors.Unwrap` فقط متد `Unwrap() error` را فراخوانی می‌کند. خطای ترکیبی چند زیرخطا دارد و آن‌ها را با `Unwrap() []error` در اختیار ابزارهای بررسی قرار می‌دهد.

## پنیک و بازیابی با `panic` و `recover`

وقتی پنیک رخ می‌دهد، اجرای عادی تابع در همان نقطه قطع می‌شود. Go از پشتهٔ همان گوروتین به عقب برمی‌گردد و در هر تابع، فراخوانی‌های ثبت‌شده با `defer` را به ترتیب معکوس اجرا می‌کند. اگر پنیک تا بالاترین تابع گوروتین ادامه پیدا کند، برنامه با گزارش پنیک پایان می‌یابد.

### پنیک زمان اجرا و ترتیب اجرای `defer`

در این مثال، دسترسی به اندیس صفرِ یک اسلایس خالی باعث پنیک می‌شود.

```go
package main

import "fmt"

func main() {
	defer fmt.Println("First defer")
	defer fmt.Println("Second defer")

	fmt.Println("Start")
	numbers := []int{}
	fmt.Println(numbers[0])
}
```

بعد از `Start` ابتدا `Second defer` و بعد `First defer` چاپ می‌شود. گزارش پنیک هم پیام `index out of range` و ردپای پشته (Stack Trace) را نشان می‌دهد. از نام تابع، مسیر فایل و شمارهٔ خط در این گزارش می‌توانید محل پنیک را پیدا کنید.

### پنیک دستی

تابع داخلی `panic` مقداری از هر نوع می‌پذیرد. می‌توانید از آن برای اعلام نقض یک پیش‌شرط حیاتی استفاده کنید. در این مثال، راه‌اندازی برنامه به آدرس دیتابیس وابسته است و کد تصمیم گرفته در صورت خالی بودن آن با پنیک متوقف شود.

```go
func requireDatabaseURL(url string) {
	if url == "" {
		panic("database URL is empty")
	}
}
```

### بازیابی در همان گوروتین

برای متوقف کردن روند پنیک، `recover()` باید مستقیماً در تابعی صدا زده شود که با `defer` در همان گوروتین ثبت شده است. در این حالت، `recover` مقدار پنیک را برمی‌گرداند. در اجرای عادی یا اگر فراخوانی از طریق یک تابع واسطه انجام شود، نتیجه `nil` است.

```go
package main

import "fmt"

func runJob(job func()) {
	defer func() {
		if value := recover(); value != nil {
			fmt.Println("Recovered from panic:", value)
		}
	}()

	job()
	fmt.Println("Job completed")
}

func main() {
	runJob(func() {
		panic("unexpected job state")
	})
	fmt.Println("Main continues")
}
```

در این مثال، `runJob` پنیک را ثبت می‌کند و به فراخواننده برمی‌گردد. اجرای `main` از دستور بعد از فراخوانی `runJob` ادامه پیدا می‌کند و `Main continues` چاپ می‌شود. عبارت `Job completed` فقط وقتی چاپ می‌شود که `job()` به‌طور عادی برگردد.

### انتخاب بین `error` و `panic`

برای شکست‌های قابل پیش‌بینی، مثل ورودی نامعتبر، باز نشدن فایل یا قطع شبکه، `error` برگردانید تا فراخواننده بتواند واکنش مناسب نشان دهد. `panic` را برای وضعیتی در نظر بگیرید که ادامهٔ کار معتبر نیست، مثل نقض یکی از فرض‌های حیاتی برنامه. در مرز یک درخواست یا کار مستقل، `recover` می‌تواند پنیک همان گوروتین را مهار کند تا پردازش کارهای بعدی ادامه یابد.
