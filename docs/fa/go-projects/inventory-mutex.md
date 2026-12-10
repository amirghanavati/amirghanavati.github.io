---
title: خرید هم‌روند با Mutex
---

## محافظت از دادهٔ مشترک

### قفل کردن خواندن مپ { #locking-map-reads }

**چرا `GetStock` با اینکه فقط می‌خواند قفل می‌گیرد؟**

گوروتین دیگری ممکن است همان مپ را هم‌زمان به‌روز کند. هر دسترسی به مپ مشترک را با Mutex همان انبار محافظت کن. خواندن موجودی، اضافه کردن موجودی و خرید همگی زیر همین قفل انجام می‌شوند. [مستندات Go دربارهٔ مپ‌ها و هم‌روندی](https://go.dev/blog/maps#concurrency)

### گرفتن دوبارهٔ همان قفل { #locking-twice }

**آیا `Purchase` می‌تواند بعد از گرفتن قفل انبار، `GetStock` را صدا بزند؟**

`GetStock` دوباره برای گرفتن همان Mutex منتظر می‌ماند. تا وقتی آن فراخوانی برنگشته، `defer` در `Purchase` هم قفل را آزاد نمی‌کند. داخل بخشی که قفل را گرفته، مقدار را مستقیم از مپ بخوان. [مستندات Mutex.Lock](https://pkg.go.dev/sync#Mutex.Lock)

### خواندن هم‌زمان موجودی { #concurrent-stock-reads }

**دو فراخوانی `GetStock` چطور هم‌زمان موجودی یک انبار را می‌خوانند؟**

با `sync.Mutex` خواندن‌ها نوبتی انجام می‌شوند. در نسخهٔ خواندن و نوشتن، فیلد را `mu sync.RWMutex` تعریف کن و در `GetStock` از `RLock` و `RUnlock` استفاده کن. چند فراخوانی می‌توانند هم‌زمان قفل خواندن داشته باشند. `AddStock` و `Purchase` روی همان فیلد از `Lock` و `Unlock` استفاده می‌کنند. نویسنده منتظر پایان خواندن‌های فعال می‌ماند و تا وقتی قفل نوشتن را دارد، خواننده‌ها منتظر می‌مانند. [مستندات RWMutex در Go](https://pkg.go.dev/sync#RWMutex)

```go
func (i *Inventory) GetStock(item string) int {
	i.mu.RLock()
	defer i.mu.RUnlock()

	return i.items[item]
}
```

## قواعد خرید

### بررسی و کاهش زیر یک قفل { #check-and-decrement }

**چطور دو درخواست برای آخرین کالا رقابت کنند و فقط یکی موفق شود؟**

از لحظهٔ خواندن موجودی تا کم کردن آن، قفل را نگه دار. اگر یک کالا مانده باشد، درخواست اول می‌تواند موجودی را صفر کند. درخواست دوم پس از آزاد شدن قفل موجودی را می‌خواند و صفر می‌بیند.

### اعتبارسنجی تعداد خرید { #valid-purchase-quantity }

**اگر تعداد درخواستی صفر یا منفی باشد، `Purchase` چه کند؟**

پیش از گرفتن قفل، `false` برگردان. خرید صفر در غیر این صورت موفق اعلام می‌شود و کم کردن عدد منفی موجودی را زیاد می‌کند. مثلاً اگر `-2` را از `5` کم کنی، موجودی به `7` می‌رسد.

## پیاده‌سازی

انبار را با `NewInventory()` بساز. اگر مجموع موجودی از محدودهٔ `int` بیشتر شود، `AddStock` موجودی را به همان مقدار قبلی نگه می‌دارد.

```go
package main

import (
	"math"
	"sync"
)

type Inventory struct {
	items map[string]int
	mu    sync.Mutex
}

func NewInventory() *Inventory {
	return &Inventory{items: make(map[string]int)}
}

func (i *Inventory) AddStock(item string, count int) {
	if count <= 0 {
		return
	}

	i.mu.Lock()
	defer i.mu.Unlock()

	stock := i.items[item]
	if count > math.MaxInt-stock {
		return
	}
	i.items[item] = stock + count
}

func (i *Inventory) GetStock(item string) int {
	i.mu.Lock()
	defer i.mu.Unlock()

	return i.items[item]
}

func (i *Inventory) Purchase(item string, count int) bool {
	if count <= 0 {
		return false
	}

	i.mu.Lock()
	defer i.mu.Unlock()

	stock := i.items[item]
	if stock < count {
		return false
	}
	i.items[item] = stock - count
	return true
}
```

[نسخهٔ انگلیسی در گیت‌هاب](https://github.com/amirghanavati/go_projects/tree/main/advanced/concurrency/inventory-mutex)
