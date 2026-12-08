// ground.js — what is under a place, asked of three public APIs (no keys needed):
//   · the soil — USDA Soil Data Access (the SSURGO soil survey), with a SQL query
//   · the rock under the soil — Macrostrat's geologic map
//   · the height above the sea — Open-Meteo's elevation API
// Each answer is cached by place, so going back to a stage doesn't ask again.

// ✏️ STEP 27 · GROUND1 · ask the three APIs, and keep whatever answers
//    fetch() with method 'POST' sends a body (our SQL) instead of just asking for a URL.
//    Promise.allSettled waits for all three, even if one fails: a failed API leaves its line
//    blank ("—") instead of breaking the whole panel. That's why we don't use Promise.all here.
//    ⬇ paste here ⬇
// ✏️ end of GROUND1
