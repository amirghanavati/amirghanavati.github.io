---
title: اولین پاسخ با select و مهلت انتظار
---

## انتخاب پاسخ

### گرفتن اولین پاسخ آماده { #first-ready-reply }

**اگر اولین درگاه پاسخ ناموفق بدهد، `FastPayment` چه برمی‌گرداند؟**

همان پیام ناموفق را با خطای `nil` برمی‌گرداند. اینجا `nil` یعنی یک پاسخ دریافت شده است. اگر چند دریافت هم‌زمان آماده باشند، `select` یکی را انتخاب می‌کند و ترتیب نوشتن کانال‌ها اولویت ایجاد نمی‌کند. [مشخصات select در Go](https://go.dev/ref/spec#Select_statements)

### کنار گذاشتن کانال بستهٔ درگاه { #closed-gateway-channel }

**چطور کانالی را که بدون پاسخ بسته شده از کانالی که رشتهٔ خالی فرستاده تشخیص می‌دهی؟**

از `message, ok := <-gateway` استفاده کن. اگر رشتهٔ خالی ارسال شده، `ok` برابر `true` است. کانال بسته‌ای که پیام دیگری در آن نمانده، `ok == false` می‌دهد. در این حالت متغیر محلی کانال را `nil` کن تا در تکرارهای بعدی آن شاخهٔ دریافت آماده نباشد. [مشخصات دریافت از کانال در Go](https://go.dev/ref/spec#Receive_operator)

## مهلت انتظار و فرستنده‌ها

### استفاده از یک مهلت برای کل انتظار { #one-batch-deadline }

**وقتی `select` داخل حلقه است، تایمر دوثانیه‌ای را کجا باید ساخت؟**

یک تایمر قبل از حلقه بساز. با کنار گذاشتن یک کانال بسته، مهلت اولیه سر جایش می‌ماند. اگر پاسخی نرسد، شاخهٔ تایمر رشتهٔ `` و خطای `Timeout exceeded` را برمی‌گرداند. اگر پاسخ و تایمر هم‌زمان آماده باشند، هرکدام ممکن است انتخاب شود. [مستندات time.NewTimer](https://pkg.go.dev/time#NewTimer) · [مشخصات select در Go](https://go.dev/ref/spec#Select_statements)

### مدیریت ارسال پاسخ‌های دیررس { #late-gateway-senders }

**وقتی `FastPayment` برمی‌گردد، چه اتفاقی برای گوروتین درگاه کندتر می‌افتد؟**

فرستنده می‌تواند به کارش ادامه بدهد. ارسال روی کانال بدون بافر به گیرنده نیاز دارد، پس ارسال پاسخ دیررس ممکن است گوروتین را در انتظار نگه دارد. اگر هر درگاه فقط یک بار ارسال می‌کند، با یک کانال جداگانه با ظرفیت `1` برای هر درگاه، ارسال بعد از بازگشت فراخواننده هم انجام می‌شود. [مشخصات ارسال به کانال در Go](https://go.dev/ref/spec#Send_statements)

## پیاده‌سازی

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

[نسخهٔ انگلیسی در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/select-timeout)
