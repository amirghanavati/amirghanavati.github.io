func TrimCapacity(numbers *[]int) {
	if numbers == nil {
		return
	}

	values := *numbers
	if n := len(values); n > 0 && n < cap(values) {
		trimmed := make([]int, n)
		copy(trimmed, values)
		*numbers = trimmed
	}
}
