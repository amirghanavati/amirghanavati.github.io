---
title: ReverseSlice
---

## صورت سؤال

چطور با استفاده از پوینتر، ترتیب عناصر اسلایس را درجا برعکس می‌کنی؟

```go
func ReverseSlice(numbers *[]int)
```

## الزامات

- عناصر را در همان آرایهٔ زیربنایی جابه‌جا کن.
- اگر `numbers` برابر `nil` است، تغییری ایجاد نکن. اسلایس خالی یا تک‌عضوی هم تغییری نمی‌کند.

## مثال

اگر `values := []int{2, 8, 4, 9}` باشد، بعد از `ReverseSlice(&values)` مقدار اسلایس `[]int{9, 4, 8, 2}` است.

## پاسخ

دو اندیس را از دو سر اسلایس به سمت وسط حرکت می‌دهیم و در هر گام عناصر آن دو اندیس را با هم عوض می‌کنیم. زمان اجرا `O(n)` و فضای اضافه `O(1)` است.

```go
--8<-- "go-projects/reverse-slice.go"
```

[پاسخ در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/reverse-slice/solution)
