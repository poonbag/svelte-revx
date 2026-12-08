// geo.js — maps without a map library. A "projector" turns a latitude and longitude into x and y
// on a flat sheet. Close to the equator a degree of longitude is as wide as a degree of latitude;
// in New England it's narrower, by cos(latitude), so we squeeze the sheet sideways by that much.

// ✏️ STEP 26 · GEO1 · project, draw a line, measure a distance
//    Pure functions again: numbers in, numbers out. The map components do the drawing.
//    ⬇ paste here ⬇
// ✏️ end of GEO1

// ✏️ STEP 28 · GEO2 · where is the reader? (the Geolocation API, as a Promise)
//    navigator.geolocation.getCurrentPosition uses callbacks; we wrap it in a Promise so the
//    component can use {#await}. The browser asks the reader's permission first.
//    ⬇ paste here ⬇
// ✏️ end of GEO2
