---
title: ساخت Gutex با کانال بافرشده
---

## گرفتن و آزاد کردن قفل

### نمایش قفل با یک خانه { #one-slot-lock }

**چطور یک کانال با ظرفیت یک فقط یک گوروتین را وارد می‌کند؟**

کانال در `NewGutex` خالی است. `Lock` یک `struct{}{}` در تنها خانهٔ آن می‌فرستد. تا وقتی خانه پر است، ارسال بعدی منتظر می‌ماند. `Unlock` مقدار را دریافت می‌کند و برای یکی از فرستنده‌های منتظر جا باز می‌شود. [مشخصات ارسال به کانال در Go](https://go.dev/ref/spec#Send_statements)

### تشخیص باز کردن قفل باز { #unlocking-an-open-lock }

**اگر قفل از قبل باز باشد، `Unlock` چطور همان لحظه پنیک می‌کند؟**

یک `select` با شاخهٔ دریافت و شاخهٔ `default` بنویس. وقتی کانال خالی است و دریافت نمی‌تواند انجام شود، شاخهٔ `default` اجرا می‌شود و `panic` را صدا می‌زند. [مشخصات select در Go](https://go.dev/ref/spec#Select_statements)

## دادهٔ مشترک و پایان کار

### دیدن تغییرات پیش از آزاد شدن قفل { #visibility-after-unlock }

**چرا گوروتین بعدی تغییر قبلیِ `count` را می‌بیند؟**

در کانال با ظرفیت یک، دریافتِ آزادکنندهٔ قفل پیش از کامل شدن ارسالِ بعدی همگام می‌شود. بنابراین گوروتین بعدی بعد از برگشتن `Lock`، تغییراتی را که قبل از `Unlock` انجام شده‌اند می‌بیند. [مدل حافظهٔ Go برای کانال‌ها](https://go.dev/ref/mem#chan)

### منتظر ماندن برای گوروتین { #waiting-for-the-worker }

**چطور مطمئن می‌شویم که `fmt.Println(count)` در این مثال عدد `2` را چاپ می‌کند؟**

قفل باعث می‌شود دو افزایش نوبتی انجام شوند. گوروتین پس از افزایش شمارنده، `done` را می‌بندد و `main` پیش از خواندن `count` در `<-done` منتظر می‌ماند. بدون این انتظار، ممکن است `main` قبل از افزایش شمارنده توسط گوروتین پایان یابد. [مشخصات Go دربارهٔ اجرای برنامه](https://go.dev/ref/spec#Program_execution)

## پیاده‌سازی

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

[نسخهٔ انگلیسی در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/channel-mutex)
