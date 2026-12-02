---
title: FindMin
---

## صورت سؤال

چطور یک اسلایس را از طریق پوینتر می‌خوانی و کوچک‌ترین عنصر آن را برمی‌گردانی؟

```go
func FindMin(numbers *[]int) int
```

## الزامات

- کوچک‌ترین عدد را بدون تغییر اسلایس برگردان.
- اگر `numbers` برابر `nil` است یا اسلایس خالی است، `0` برگردان.

## مثال

برای `values := []int{6, -4, 9, -2}`، نتیجهٔ `FindMin(&values)` برابر `-4` است.

## پاسخ

عنصر اول را به‌عنوان کمینهٔ اولیه در نظر می‌گیریم و فقط عناصر بعدی را بررسی می‌کنیم. زمان اجرا `O(n)` و فضای اضافه `O(1)` است.

```go
--8<-- "go-projects/find-min.go"
```

[پاسخ در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/find-min/solution)
