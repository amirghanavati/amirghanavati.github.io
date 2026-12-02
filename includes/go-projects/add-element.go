func AddElement(numbers *[]int, element int) {
	if numbers == nil {
		return
	}

	*numbers = append(*numbers, element)
}
