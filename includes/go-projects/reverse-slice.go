func ReverseSlice(numbers *[]int) {
	if numbers == nil {
		return
	}

	values := *numbers
	for i, j := 0, len(values)-1; i < j; i, j = i+1, j-1 {
		values[i], values[j] = values[j], values[i]
	}
}
