func ChargeScooter(s *Scooter, minutes int) {
	if s == nil || minutes <= 0 {
		return
	}

	const maxBattery = 100
	battery := min(s.battery, maxBattery)
	s.battery = min(battery+minutes/2, maxBattery)
}
