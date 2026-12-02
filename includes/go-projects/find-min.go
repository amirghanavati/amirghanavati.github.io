func FindMin(numbers *[]int) int {
	if numbers == nil || len(*numbers) == 0 {
		return 0
	}

	values := *numbers
	min := values[0]
	for _, num := range values[1:] {
		if num < min {
			min = num
		}
	}
	return min
}
