// loadStory.js — everything the app reads from the data/ folder comes through here.
// These functions use no global state: you hand them the base address, they hand back a
// Promise of the data. That makes them "pure" in the brief's sense, and easy to test.

// ✏️ STEP 3 · LOAD1 · fetch the story's data, all at once
//    assetUrl joins the base address and a file path. fetchJson asks for one file and checks
//    the answer (fetch does NOT fail on a 404 by itself!). loadStory asks for four files at
//    the same time with Promise.all and waits until all four have arrived.
//    ⬇ paste here ⬇

export function assetUrl(base, path) {
    const start = base.endsWith('/') ? base : base + '/'
    return start + path.replace(/^\//, '')
}

export async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Could not load ${url} (error ${response.status})`)
  const data = await response.json()
  console.log('loaded', url, data)
  return data
}


export async function loadStory(base) {
    const [story, cast, archive, places] = await Promise.all([
        fetchJson(assetUrl(base, 'data/story.json')),
        fetchJson(assetUrl(base, 'data/cast.json')),
        fetchJson(assetUrl(base, 'data/archive.json')),
        fetchJson(assetUrl(base, 'data/places.json')),

    ])

    return { ...story, cast: cast.cast, castRow: cast.row, people: cast.people, archive, places }

}

// ✏️ end of LOAD1

// ✏️ STEP 15 · LOAD2 · load one stage's panels, only when it is opened
//    Each stage has its own file (data/stages/s0.json …). We only fetch it when you open
//    that stage — "lazy loading" — so the start screen appears fast.
//    ⬇ paste here ⬇
// ✏️ end of LOAD2

// ✏️ STEP 19 · LOAD3 · load the About sheet when it opens
//    The same idea for "About · method · sources": its file is only fetched on the first click.
//    ⬇ paste here ⬇
// ✏️ end of LOAD3
