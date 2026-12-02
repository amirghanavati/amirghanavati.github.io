---
title: SwapElements
---

## صورت سؤال

چطور مقادیر دو اندیس را از طریق پوینتر اسلایس به‌صورت امن جابه‌جا می‌کنی؟

```go
func SwapElements(numbers *[]int, i, j int)
```

## الزامات

- مقادیر اندیس‌های `i` و `j` را در همان آرایهٔ زیربنایی جابه‌جا کن.
- اگر `numbers` برابر `nil` است یا هر کدام از اندیس‌ها منفی است یا به طول اسلایس رسیده یا از آن بیشتر است، اسلایس را دست‌نخورده بگذار.

## مثال

برای `values := []int{7, 2, 6}`، فراخوانی `SwapElements(&values, 0, 2)` اسلایس را به `[]int{6, 2, 7}` تغییر می‌دهد. فراخوانی `SwapElements(&values, 0, 3)` تغییری ایجاد نمی‌کند.

## پاسخ

پیش از دسترسی به عناصر، پوینتر و هر دو اندیس را بررسی می‌کنیم. سپس با انتساب هم‌زمان دو مقدار را جابه‌جا می‌کنیم. زمان اجرا `O(1)` است.

```go
--8<-- "go-projects/swap-elements.go"
```

[پاسخ در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/intermediate/pointers-and-slices/swap-elements/solution)
