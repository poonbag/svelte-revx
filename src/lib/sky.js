// sky.js — the sun and the moon on a given day, worked out here in the browser (no API needed).
// The sun: NOAA's "general solar position" equations. Times are LOCAL MEAN TIME — the clock of
// her own longitude — because in 1845 there were no time zones yet.

// ✏️ STEP 27 · SKY1 · sunrise, sunset and the moon, for a date and a place
//    The maths looks scary but it's just a recipe: day of the year → where the sun is → how long
//    it's above the horizon. Math.cos and friends work in radians, so we convert degrees first.
//    ⬇ paste here ⬇
// ✏️ end of SKY1
