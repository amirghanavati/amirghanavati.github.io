func SwapElements(numbers *[]int, i, j int) {
	if numbers == nil {
		return
	}

	values := *numbers
	if i < 0 || i >= len(values) || j < 0 || j >= len(values) {
		return
	}

	values[i], values[j] = values[j], values[i]
}
