func RemoveDuplicates(numbers *[]int) {
	if numbers == nil || len(*numbers) < 2 {
		return
	}

	values := *numbers
	seen := make(map[int]struct{})
	writeIndex := 0

	for _, num := range values {
		if _, exists := seen[num]; exists {
			continue
		}
		seen[num] = struct{}{}
		values[writeIndex] = num
		writeIndex++
	}

	*numbers = values[:writeIndex]
}
