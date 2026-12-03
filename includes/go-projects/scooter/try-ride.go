func TryRide(s *Scooter, distance int) string {
	if s == nil || s.speed <= 0 || distance < 0 {
		return ""
	}

	batteryCost := distance / 2
	if s.battery < batteryCost {
		s.battery = 0
		return ""
	}

	s.battery -= batteryCost
	duration := float64(distance) / float64(s.speed)
	return strconv.FormatFloat(duration, 'f', 2, 64)
}
