# HER MARK, from step 4.8 — what each part is for

This replaces the old `TUTORIAL.md` from **step 4.8** onward. The code is exactly the same, and so are the ✏️ comments in your files. What's different:

- **Svelte is explained first**, in JavaScript terms, before you write any more of it.
- **Every step starts with why it exists**: what it does, and what it holds up.
- **Each step builds from where the new part shows on the page, inward**, instead of file by file. You plug the new part in first (it shows up empty), then fill it, and you see it grow on each save.
- **Every step has a "See it" section** (a `console.log` or `$inspect` to watch the data) and a **"Break it on purpose"** section (change one thing, predict what happens, look, then undo).

Put this file next to your old `TUTORIAL.md`, so the screenshots in `tutorial-images/` still show.

## Svelte, in JavaScript terms

### A `.svelte` file is a JavaScript file with HTML and CSS attached

Each `.svelte` file has three parts, always in this order:

```svelte
<script>
  // 1. ordinary JavaScript: variables, functions, imports
  let name = 'Susannah'
</script>

<!-- 2. HTML, which can use the script's variables inside { } -->
<h1>{name}</h1>

<style>
  /* 3. CSS that only touches this file's HTML */
  h1 { color: red; }
</style>
```

**The browser never sees Svelte.** When you save, Vite (the thing running in your terminal) translates each `.svelte` file into plain JavaScript. You can look at the translation: while `npm run dev` is running, open **http://localhost:3000/src/App.svelte** in a new tab. That's what the browser actually gets. Look for:

- your HTML, inside strings: `` $.from_html(`<div class="her-mark svelte-1n46o8q">…`) ``
- that odd class, something like `svelte-1n46o8q`: Svelte adds it to every element of the component and to every rule in its `<style>`. That's how a component's CSS only touches its own HTML.
- after step 4.8: `$.await(…)`, which is your `{#await}` turned into a function call, and `$.derived(() => loadStory(base()))`, which is your `$derived`.

So Svelte is a shortcut for writing DOM code. Here's what the shortcut saves you:

```js
// plain JS: you make the element, fill it, put it on the page…
const h1 = document.createElement('h1')
h1.textContent = name
box.append(h1)
// …and when `name` changes, you have to find that h1 and change it yourself
name = 'Mary'
h1.textContent = name
```

```svelte
<!-- Svelte: you say what it should look like. It does the rest, including the update -->
<h1>{name}</h1>
```

### A component is a function that returns a piece of the page

| In JavaScript | In Svelte |
|---|---|
| `function Start(start, herX) { … }` | `Start.svelte`, with `let { start, herX } = $props()` |
| `Start(data.start, herX)` (calling it) | `<Start start={data.start} {herX} />` (using it in another file's HTML) |
| `import Start from './Start.js'` | `import Start from './components/Start.svelte'` |

`{herX}` is short for `herX={herX}`, just like `{ herX }` in a JS object is short for `{ herX: herX }`.

Data only flows **down**, from parent to child, through props. A child talks back **up** by calling a function the parent handed it. That's a **callback prop**, exactly like the callback you hand to `addEventListener`:

```svelte
<!-- in Story (the parent): "when begin is clicked, run this" -->
<Start onbegin={() => go('cast')} />

<!-- in Start (the child): the button calls whatever it was given -->
<button onclick={onbegin}>begin</button>
```

### The `$` words ("runes") tell Svelte to watch something

| Rune | What it is | The plain-JS idea |
|---|---|---|
| `$props()` | the component's parameters | function arguments |
| `$state(x)` | a variable Svelte watches: change it and the HTML that uses it redraws | a variable plus all the DOM updates you'd write by hand |
| `$derived(expr)` | a value worked out from others, recalculated when they change | a spreadsheet formula, or a getter |
| `$effect(() => { … })` | code that runs after the HTML is on the page, and again whenever a value it reads changes | `addEventListener` for "this value changed" |
| `$inspect(x)` | `console.log(x)`, again every time `x` changes (only while developing) | a `console.log` that keeps watching |

### Logic in the HTML

| Svelte | JavaScript |
|---|---|
| `{#if x} … {:else} … {/if}` | `if (x) { … } else { … }` |
| `{#each list as item, i} … {/each}` | `list.forEach((item, i) => …)` |
| `{#await promise} … {:then value} … {:catch error} … {/await}` | `promise.then(value => …).catch(error => …)`, with something shown while you wait |
| `{#key x} … {/key}` | "when `x` changes, throw this part away and draw it again" |
| `onclick={fn}` | `el.addEventListener('click', fn)` |
| `bind:value={query}` | an `input` listener that copies the box's text into `query`, plus the reverse |
| `bind:this={el}` | `el = document.querySelector(…)`: the real element |
| `class:lit={isLit}` | `el.classList.toggle('lit', isLit)` |
| `style:--feel={colour}` | `el.style.setProperty('--feel', colour)` |

### Context: a toolbox handed down to every component inside

`Story.svelte` will put one object down: `setContext('herMark', { data, go, openView, … })`. Any component inside Story, however deep, can pick it up: `const { data, go } = getContext('herMark')`. It's like a global variable, except it only exists inside this app (two embeds on one page wouldn't clash).

## Watching things while you build

You'll use three tools:

- **`console.log(x)` in a function**: logs when that function runs.
- **`$inspect(x)`** at the top level of a `<script>`: logs `x` now, and again every time it changes. Use it for `$state` and `$derived` values.
- **The browser console can import your modules.** Vite serves your source files, so in DevTools → Console you can type:

```js
const router = await import('/src/lib/router.js')
router.screenFromHash('#s3', ['S0', 'S3'])   // → 'S3'
```

That's how you try out a pure module on its own, before anything uses it.

When you're done looking, delete the `console.log`s and `$inspect`s, or leave them: `$inspect` does nothing in the built version.

## The chain so far (steps 2–4.7)

```
index.html   <div data-her-mark data-base="/">   ← an empty box, and where the data lives
   │ loads
main.js      mount(App, { target: box, props: { base } })      "draw App in the box"
   │
App.svelte   loadStory(base) → a Promise   →  {#await}: wait  →  <Story {data} {base} />
   │                └── lib/loadStory.js: fetch 4 JSON files at once, return one object
Story.svelte  <Start start={data.start} {herX} />      (later: decides which screen)
   │
Start.svelte  draws the words and her X
```

Everything from here on hangs off this chain.

## The steps

- [4.8 · The start screen (4.8 → 4.10): the gate that waits for the data](#step-4)
- [5 · Verification marks: V, U, F](#step-5)
- [6 · Screens, the address bar, the keyboard](#step-6)
- [7 · Remember where she stopped reading: localStorage](#step-7)
- [8 · The ring, as maths](#step-8)
- [9 · The ring component](#step-9)
- [10 · The ring screen](#step-10)
- [11 · Signs and name tags](#step-11)
- [12 · The cast](#step-12)
- [13 · Find anyone: a form with validation](#step-13)
- [14 · A stage of her life](#step-14)
- [15 · Panels: fetched when you open a stage, drawn from blocks](#step-15)
- [16 · The archive: quotes, handwriting, scans](#step-16)
- [17 · The Viewer: a page, a line, a picture, big](#step-17)
- [18 · A person, opened: the dossier](#step-18)
- [19 · About · method · sources](#step-19)
- [20 · D3, and the first chart: bars](#step-20)
- [21 · Timelines](#step-21)
- [22 · Squares and the households](#step-22)
- [23 · Rings of files, and the round statements](#step-23)
- [24 · Diagrams, the claim's flow, the stone](#step-24)
- [25 · Her testimony on a canvas](#step-25)
- [26 · Maps](#step-26)
- [27 · The ground under her: three APIs, and the sky](#step-27)
- [28 · Light, distance, and a link to share](#step-28)
- [29 · One script and one stylesheet, for Webflow](#step-29)
- [30 · Put it on the internet, then in Webflow](#step-30)

---

<a id="step-4"></a>
## Step 4.8 · The start screen (4.8 → 4.10): the gate that waits for the data

### Why this part exists

Nothing can be drawn until the data has arrived: Story needs `data.start` for the words, `data.stages` for the ring… So **App is a gate**: it starts the download, shows "loading…" while it waits, and lets Story through when the data is there. If a file is missing, it shows the error instead.

**First, fix the two typos in `src/lib/loadStory.js`** from earlier: line 12 has `"/'`, which should be `'/'`, and line 24 needs `= await`. As soon as App imports loadStory (4.8), Vite reads that file, and a syntax error stops everything.

Then delete your hello test (below): it was there to prove App could draw something. From now on App's job is only the gate, and your "Hi my name is AUbrey" would sit on top of the story.

### How it connects

```
App.svelte  ──calls──▶  loadStory(base)            (lib/loadStory.js, step 3)
     │                      └─ Promise.all of 4 fetchJson() calls
     └─ {#await story} … {:then data} <Story {data} {base} /> {:catch error} …
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 🗑 Delete the placeholder `APPM1` in `src/App.svelte`

Find `✏️ STEP 2 · APPM1` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 2: everything between `⬇ paste here ⬇` and `✏️ end of APPM1`. *Why:* A first test that Svelte, the stylesheet and the fonts all work: the paper, a title. In step 4 you delete this and put the real thing in its place.

#### 🗑 Delete the placeholder `APPS1` in `src/App.svelte`

Find `✏️ STEP 2 · APPS1` inside `<style>` at the bottom. Delete what you pasted there in step 2: everything between `⬇ paste here ⬇` and `✏️ end of APPS1`. *Why:* The hello test's styles: big Bodoni letters in the middle of the paper.

#### 4.8 · `src/App.svelte` → `APP2` · start loading the story

📍 Find `✏️ STEP 4 · APP2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of APP2`.

loadStory(base) returns a Promise straight away; the `{#await}` block below shows "loading" until it resolves, then the story, or an error if it fails.

```js
  import { loadStory } from './lib/loadStory.js'
  import Story from './Story.svelte'

  const story = $derived(loadStory(base)) // a Promise: the data isn't here yet, but it's coming
```

#### 4.9 · `src/App.svelte` → `APPM2` · loading, then the story (or an error)

📍 Find `✏️ STEP 4 · APPM2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of APPM2`.

The three parts of `{#await}`: while waiting · `{:then}` when the data arrives · `{:catch}` if it fails.

```svelte
<div class="her-mark">
  {#await story}
    <p class="loading">Opening her file…</p>
  {:then data}
    <Story {data} {base} />
  {:catch error}
    <div class="failed">
      <p><b>The story couldn’t load.</b></p>
      <p>{error.message}</p>
      <p class="hint">Check that the data/ folder sits next to the app (inside public/ while you develop).</p>
    </div>
  {/await}
</div>
```

#### 4.10 · `src/App.svelte` → `APPS2` · loading and error messages

📍 Find `✏️ STEP 4 · APPS2` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of APPS2`.

How the "loading…" and "couldn't load" messages look while the data travels.

```css
  .loading,
  .failed {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    gap: 8px;
    text-align: center;
    font-style: italic;
    color: var(--ink-3);
  }
  .failed {
    font-style: normal;
    color: var(--ink);
  }
  .hint {
    font-size: var(--t-cap);
    color: var(--ink-3);
  }
```

### See it

**Your `console.log` in `fetchJson`**, moved to where it runs (before the `return`, and reading the body only once):

```js
export async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Could not load ${url} (error ${response.status})`)
  const data = await response.json()
  console.log('loaded', url, data)
  return data
}
```

Save, reload: four `loaded …` lines, in whatever order the files happen to arrive. Click one open: that's the JSON as a JavaScript object.

**The promise itself:** add `$inspect(story)` under your APP2 line. The console shows `Promise {<pending>}`: that's the gate closed. The data isn't in `story`. `{#await}` waits on the promise for you and names what comes out of it `data`.

**Network:** DevTools → Network → reload. Four `.json` requests start at the same moment: that's `Promise.all`.

### Break it on purpose

In `loadStory`, change `'data/story.json'` to `'data/storyX.json'`. Save.

**Predict:** the file doesn't exist, so the server answers 404, `response.ok` is `false`, `fetchJson` throws *Could not load /data/storyX.json (error 404)*. `Promise.all` fails as soon as one of its four fails, and `{#await}` jumps to `{:catch error}`.

**See:** *The story couldn't load*, yes, but the message is something like *Unexpected token '<', "<!doctype "... is not valid JSON*. Not a 404. Why?

Open DevTools → Network and click `storyX.json`: status **200**, type **html**. While you develop, Vite answers *any* address it doesn't know with `index.html` (so a single-page app's links never break). So `response.ok` was `true`, and `response.json()` choked on HTML: the `<` is the start of `<!doctype html>`. On the real site (step 29's preview, Vercel, Webflow) a missing file is a real 404, and you'd get your own message. Same chain, a different link breaks. Undo.

### Save and look

The start screen: her red X on the left; on the right *A WORK OF CREATIVE NONFICTION*, **HER MARK**, the subtitle, the lead, the punch line, the round **→ begin** button and **About · method · sources ↗**. The buttons do nothing yet: Start has places for callbacks (`onbegin`…), but nobody hands it any until step 6.

![What it looks like after step 4](tutorial-images/step-04.jpg)

### If it breaks

- **A white page, and the terminal says `Unexpected token` or `Missing initializer`** — the loadStory.js typos.
- **The hello test is still there** — delete APPM1 (see the top of this step).

---

<a id="step-5"></a>
## Step 5 · Verification marks: V, U, F

### Why this part exists

The story's text in the JSON carries little codes: `[V]` a page says it, `[U]` a tree or an inference, `[F]` invented, `[?]` to verify, `[n]` a number still to come. Right now the start screen's lead shows `[? To verify: …]` as raw text. This step teaches the app to **read** those codes (marks.js: text in, a list of pieces out) and **draw** them (Essay draws a paragraph, Mark draws one little raised letter).

Every paragraph in the whole story goes through Essay, so this is the step that makes all the text readable.

### How it connects

```
Start.svelte  <Essay paras={start.lead} />
                  │
Essay.svelte   tokens(paragraph)  ──▶  lib/marks.js   "text [V] more" → [{t:'text'…}, {t:'mark'…}, {t:'text'…}]
                  │ for each token:  text → <span> · mark → <Mark letters={…} /> · [?] → dashed box
Mark.svelte    one raised V / U / F, coloured, with the note as its tooltip
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 5.1 · `src/components/Start.svelte` → `START2` · draw the lead with its marks

📍 Find `✏️ STEP 5 · START2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of START2`.

Import Essay, which draws marks like [?] properly.

```js
  import Essay from './Essay.svelte'
```

#### 🗑 Delete the placeholder `STARTM2` in `src/components/Start.svelte`

Find `✏️ STEP 4 · STARTM2` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 4: everything between `⬇ paste here ⬇` and `✏️ end of STARTM2`. *Why:* For now the lead is plain text; the [?] shows as it is.

#### 5.2 · `src/components/Start.svelte` → `STARTM3` · the lead, with its to-verify mark drawn

📍 Find `✏️ STEP 5 · STARTM3` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STARTM3`.

Now the lead goes through Essay: the [?] becomes a small dashed 'to verify' box.

```svelte
    <div class="lead"><Essay paras={start.lead} /></div>
```

> 👀 Save after this one: **the lead disappears.** Start now hands the lead to Essay, and Essay.svelte is still empty. Cause, then effect: the next snippets fill Essay in.

#### 5.3 · `src/lib/marks.js` → `MARKS` · split a sentence into text and marks

📍 Find `✏️ STEP 5 · MARKS` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of MARKS`.

tokens() walks through a paragraph and returns a list like [{ t: 'text', s: 'She was twenty-two.' }, { t: 'mark', letters: ['V'], note: '' }, …] The Essay component then draws each piece. Regular expressions (the /…/ patterns) find the codes.

```js
export const MEANING = {
  V: 'verified: a page says it',
  U: 'unverified: a tree or an inference',
  F: 'fiction: invented',
}

// a mark's head: an optional label and a comma ("Reportage, "), then its letters ("V" or "U/V")
const HEAD = /^(?:[A-Za-z][A-Za-z ]*,\s*)?([VUF](?:\/[VUF])*)(?=$|:|,|\s+follows)/

/** The letters a bracket names, in order, without repeats ([] if it is not a mark). */
function lettersOf(inside) {
  const head = inside.match(HEAD)
  if (!head) return []
  const out = []
  for (const l of head[1].split('/')) if (!out.includes(l)) out.push(l)
  // "[V: age from p.3; U: the month]" names a second letter after a semicolon
  for (const m of inside.matchAll(/;\s*([VUF](?:\/[VUF])*):/g)) for (const l of m[1].split('/')) if (!out.includes(l)) out.push(l)
  return out
}

/**
 * Split one paragraph into tokens.
 * @param {string} para
 * @returns {object[]}
 */
export function tokens(para) {
  const out = []
  let fiction = false // true inside a "[F follows:]" span, until the paragraph ends
  // split keeps the codes, because the pattern is in (brackets)
  for (const part of para.split(/(\[[^\]]+\]|\*\*[^*]+\*\*|\*[^*]+\*|==[^=]+==|`[^`]+`)/)) {
    if (!part) continue
    if (part.startsWith('[')) {
      const inside = part.slice(1, -1).trim()
      if (inside === 'n') {
        out.push({ t: 'blank' })
        continue
      }
      if (inside.startsWith('?')) {
        out.push({ t: 'verify', note: inside.replace(/^\?\s*/, '') })
        continue
      }
      const letters = lettersOf(inside)
      if (!letters.length) {
        out.push(/^C\d+/.test(inside) ? { t: 'ref', s: inside } : { t: 'note', s: inside })
        continue
      }
      const label = (inside.match(/^([A-Za-z][A-Za-z ]*),\s*[VUF]/) ?? [])[1] ?? ''
      const after = inside.slice(inside.match(HEAD)[0].length)
      const note = (inside.includes(':') ? inside.slice(inside.indexOf(':') + 1) : after.startsWith(',') ? after.slice(1) : '').replace(/`/g, '').trim()
      const opens = /\bfollows\b/.test(inside) || /:\s*$/.test(inside)
      if (fiction && !letters.includes('F')) fiction = false
      out.push({ t: 'mark', letters, note: opens ? '' : note, label, opens })
      if (opens) fiction = letters.includes('F')
      continue
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) out.push({ t: 'text', s: part.slice(2, -2), strong: true, fiction })
    else if (part.startsWith('==') && part.endsWith('==') && part.length > 4) out.push({ t: 'text', s: part.slice(2, -2), lit: true, fiction })
    else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) out.push({ t: 'text', s: part.slice(1, -1), em: true, fiction })
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) out.push({ t: 'text', s: part.slice(1, -1), code: true, fiction })
    else out.push({ t: 'text', s: part, fiction })
  }
  return out
}

/** The tooltip of a mark: its letters' meanings and its note. */
export function markTitle(letters, note = '', label = '') {
  return [label, letters.map((l) => MEANING[l]).join(' · '), note].filter(Boolean).join(' — ')
}
```

> 👀 Before anything uses it, try it in the browser console:
> 
> ```js
> const marks = await import('/src/lib/marks.js')
> marks.tokens('One of them was nineteen. [V] By 1782 [V/U] it was [?]')
> ```
> 
> You get a list: text, a mark with letters `['V']`, text, a mark `['V', 'U']`, text, a `verify`. That list is all Essay needs.

#### 5.4 · `src/components/Mark.svelte` → `MARK1` · a mark's letters and its tooltip

📍 Find `✏️ STEP 5 · MARK1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of MARK1`.

The letters (V, U, F) and the note shown when you hover.

```js
  import { markTitle } from '../lib/marks.js'

  let { letters = ['V'], note = '', label = '' } = $props()
  const title = $derived(markTitle(letters, note, label))
```

#### 5.5 · `src/components/Mark.svelte` → `MARK2` · draw the letters

📍 Find `✏️ STEP 5 · MARK2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of MARK2`.

One small raised letter per mark, with a slash between two.

```svelte
<sup class="mark" {title}>{#each letters as letter, i}{#if i}<span class="slash">/</span>{/if}<span class={letter.toLowerCase()}>{letter}</span>{/each}</sup>
```

#### 5.6 · `src/components/Mark.svelte` → `MARK3` · the mark's look

📍 Find `✏️ STEP 5 · MARK3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of MARK3`.

V in the record's blue, U in grey, F in magenta.

```css
  .mark {
    display: inline-block;
    margin: 0 0.1em 0 0.16em;
    font-family: var(--serif);
    font-style: normal;
    font-weight: 700;
    font-size: 0.6em;
    line-height: 1;
    vertical-align: 0.6em;
    cursor: help;
    white-space: nowrap;
  }
  .v {
    color: var(--mark-v);
  }
  .u {
    color: var(--mark-u);
  }
  .f {
    color: var(--mark-f);
  }
  .slash {
    color: var(--ink-4);
    font-weight: 400;
  }
```

#### 5.7 · `src/components/Essay.svelte` → `ESSAY1` · turn each paragraph into tokens

📍 Find `✏️ STEP 5 · ESSAY1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of ESSAY1`.

Takes one paragraph or a list of them; `size` picks the type size.

```js
  import Mark from './Mark.svelte'
  import { tokens } from '../lib/marks.js'

  // paras: a string or an array of strings · size: 'essay' (the story column), 'cap' (a caption) or 'big'
  // blank: where the numbers still to come ([n]) will come from, for their tooltip
  // onref: what a pointer to a panel ("[C13 exploded view]") does when clicked; a stage passes one in
  let { paras = [], size = 'essay', blank = '', onref = null } = $props()
  const list = $derived((Array.isArray(paras) ? paras : [paras]).filter(Boolean))
```

#### 5.8 · `src/components/Essay.svelte` → `ESSAY2` · draw each token: text, mark, blank, to-verify, note

📍 Find `✏️ STEP 5 · ESSAY2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of ESSAY2`.

`{#each}` loops over the paragraphs, then over each paragraph's tokens; `{#if}` picks how to draw each.

```svelte
{#each list as para}
  <p class="essay {size}">
    {#each tokens(para) as k}
      {#if k.t === 'text'}
        {#if k.strong}<strong class:fiction={k.fiction}>{k.s}</strong>{:else if k.lit}<span class="lit">{k.s}</span>{:else if k.em}<em class:fiction={k.fiction}>{k.s}</em>{:else if k.code}<span class="code">{k.s}</span>{:else if k.fiction}<span class="fiction">{k.s}</span>{:else}{k.s}{/if}
      {:else if k.t === 'mark'}
        {#if k.label}<span class="label">{k.label}</span>{/if}<Mark letters={k.letters} note={k.note} label={k.opens ? 'what follows' : ''} />
      {:else if k.t === 'blank'}
        <span class="blank" title={blank ? `a number still to come (${blank})` : 'a number still to come'}>[n]</span>
      {:else if k.t === 'ref' && onref}
        <button class="ref" onclick={() => onref(k.s)}>[{k.s} →]</button>
      {:else if k.t === 'verify'}
        <span class="verify" title="to verify: {k.note}">?</span>
      {:else}
        <span class="note" title="the drafter’s note">[{k.s}]</span>
      {/if}
    {/each}
  </p>
{/each}
```

> 👀 Save: **the lead is back**, now drawn piece by piece. The `[?]` is a dashed box, but it looks plain until the styles (ESSAY3, CSS3).

#### 5.9 · `src/components/Essay.svelte` → `ESSAY3` · the paragraphs' look

📍 Find `✏️ STEP 5 · ESSAY3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of ESSAY3`.

The marks' colours and the paragraph sizes.

```css
  .essay {
    margin: 0 0 0.8em;
    font-family: var(--serif);
    color: var(--ink);
    text-wrap: pretty;
  }
  .essay:last-child {
    margin-bottom: 0;
  }
  .essay.essay {
    font-size: var(--t-body);
    line-height: 1.5;
  }
  .essay.cap {
    font-size: var(--t-cap);
    line-height: 1.38;
    color: var(--ink-2);
  }
  .essay.big {
    font-size: var(--t-slot);
    line-height: 1.3;
  }
  /* what is invented is set in italic, so it reads as a different voice */
  .fiction {
    font-style: italic;
  }
  .label {
    font-size: 0.72em;
    font-variant: small-caps;
    color: var(--ink-3);
  }
  .code {
    font-size: 0.86em;
    letter-spacing: 0.02em;
    color: var(--ink-3);
  }
  .blank {
    padding: 0 0.15em;
    border: 1px dashed var(--ink-4);
    font-size: 0.8em;
    color: var(--ink-3);
    cursor: help;
  }
  .verify {
    display: inline-grid;
    place-content: center;
    width: 1.05em;
    height: 1.15em;
    margin: 0 0.15em;
    border: 1px dashed var(--ink-3);
    font-size: 0.75em;
    line-height: 1;
    color: var(--ink-3);
    vertical-align: 0.15em;
    cursor: help;
  }
  .note {
    font-size: 0.82em;
    color: var(--ink-3);
  }
  .ref {
    font-size: 0.82em;
    color: var(--ink-2);
    border-bottom: 1px solid var(--line);
  }
  .ref:hover {
    color: var(--ink);
  }
```

#### 5.10 · `src/app.css` → `CSS3` · small shared text styles

📍 Find `✏️ STEP 5 · CSS3` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of CSS3`.

A few looks used by many components: a caption, a small-capitals label, a margin note, and the lemon highlighter (==like this== in the data).

```css
/* a caption, under its thing */
.her-mark .cap {
  font-size: var(--t-cap);
  line-height: 1.3;
  color: var(--ink-2);
  text-wrap: pretty;
}
/* small capitals: a label over a thing */
.her-mark .kicker {
  font-size: var(--t-chip);
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-3);
}
/* where the data is messy: a note in the margin, in italics */
.her-mark .margin {
  font-size: var(--t-cap);
  font-style: italic;
  line-height: 1.32;
  color: var(--ink-2);
}
/* lit: lemon, like a highlighter pen, under the lower half of the words */
.her-mark .lit {
  background: linear-gradient(transparent 52%, var(--look) 52%, var(--look) 92%, transparent 92%);
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  color: var(--ink);
}
```

### See it

In `Essay.svelte`, under your ESSAY1 code, add:

```js
$inspect(list)
```

On the start screen the console shows the lead's paragraphs, the input. To see the output too, add `$inspect(list.map(tokens))`: one list of pieces per paragraph.

### Break it on purpose

In `lib/marks.js`, find `head[1].split('/')` and change `'/'` to `'-'`. Save, and run the console test again (reload first).

**Predict:** `[V/U]` is no longer split into two letters. You get `letters: ['V/U']`, one letter that isn't a letter, so Mark can't colour it.

**Simpler break:** in Mark.svelte's style (MARK3), change the V colour to `lime`. Every V in the story turns lime, because there's one Mark component, used everywhere. Undo both.

### Save and look

The start screen again, but the `[?]` in the lead is now a small dashed box with a **?**. Hover it for the note.

![What it looks like after step 5](tutorial-images/step-05.jpg)

### If it breaks

- **`does not provide an export named 'tokens'`** — Essay (ESSAY1) is in before marks.js (MARKS). Paste MARKS.
- **The lead shows twice** — STARTM2 wasn't deleted.

---

<a id="step-6"></a>
## Step 6 · Screens, the address bar, the keyboard

### Why this part exists

So far there is one screen. The story has fifteen: start, ring, cast, and twelve stages. Something has to **remember which screen you're on**, **change it** when a button is clicked, **keep the address bar in step** (so a link or a reload lands on the same stage), and answer the **← → and Esc** keys. That's Story's job from now on.

It needs three things:

1. **`lib/router.js`** (pure): the order of the screens, and how `#s3` ↔ `'S3'`.
2. **`ui`, a `$state` object in Story**: `ui.screen` is the one source of truth. Change it, and the screen changes.
3. **`go(screen)`**, a function that changes `ui.screen`. It's handed to everything through the **context**, and to Start as **callback props**. That's why the buttons start working now.

The ring, the cast and the stages are **placeholders** (plain lists) until steps 10, 12 and 14. That way you can click through the whole story already, and see the chain working before the screens are pretty.

### How it connects

```
Start  ──onbegin()──▶ Story.go('cast')  ──▶  ui.screen = 'cast'
                                               │  (it's $state, so…)
                                               ├─▶ {#key ui.screen}: the old screen fades out, the new one in
                                               └─▶ $effect: location.hash = '#cast'
browser back button / typed address  ──hashchange──▶  screenFromHash() ──▶ ui.screen
keyboard → ←  ──onKey──▶  go(nextScreen(…))
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 6.1 · `src/lib/router.js` → `ROUTER` · screens, hashes and the order of things

📍 Find `✏️ STEP 6 · ROUTER` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of ROUTER`.

A screen is 'start', 'ring', 'cast' or a stage id like 'S0'. The address bar's #hash (#s0, #cast …) remembers it, so a reload or a shared link opens the same screen.

```js
const FIXED = ['start', 'ring', 'cast']

/** Is this screen a stage of her life (S0 … SX)? */
export const isStage = (screen) => !FIXED.includes(screen)

/**
 * The order the arrow keys walk through: start, the ring, the cast, then every stage.
 * @param {string[]} stageIds ['S0', 'S1', …]
 */
export const screenOrder = (stageIds) => [...FIXED, ...stageIds]

/**
 * '#s0' → 'S0', '#cast' → 'cast'; anything unknown → 'start'.
 * @param {string} hash location.hash
 * @param {string[]} stageIds
 */
export function screenFromHash(hash, stageIds) {
  const key = hash.replace(/^#/, '').toLowerCase()
  if (FIXED.includes(key)) return key
  const id = key.toUpperCase()
  return stageIds.includes(id) ? id : 'start'
}

/** 'S0' → '#s0' */
export const hashFromScreen = (screen) => '#' + screen.toLowerCase()

/** The screen after this one (or the same one at the end). */
export function nextScreen(screen, order) {
  const i = order.indexOf(screen)
  return order[Math.min(i + 1, order.length - 1)]
}

/** The screen before this one (or the start). */
export function prevScreen(screen, order) {
  const i = order.indexOf(screen)
  return order[Math.max(i - 1, 0)]
}
```

> 👀 Try it before anything uses it:
> 
> ```js
> const router = await import('/src/lib/router.js')
> router.screenFromHash('#s3', ['S0', 'S3'])   // 'S3'
> router.screenFromHash('#banana', ['S0'])     // 'start': anything unknown goes to the start
> router.hashFromScreen('S3')                  // '#s3'
> ```

#### 6.2 · `src/Story.svelte` → `STORY2` · which screen are we on, and how to move

📍 Find `✏️ STEP 6 · STORY2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY2`.

`ui` is $state: when one of its values changes, everything that shows it redraws. go() changes the screen. setContext() hands these helpers to every component below, so a quote deep inside a panel can open the viewer without passing props down 6 levels.

```js
  import { setContext } from 'svelte'
  import { isStage, screenOrder, screenFromHash, hashFromScreen, nextScreen, prevScreen } from './lib/router.js'

  const stageIds = $derived(data.stages.map((s) => s.id))
  const order = $derived(screenOrder(stageIds))

  // the screen to open on: the one in the address (#s3), or the start
  const firstScreen = () => screenFromHash(location.hash, stageIds)

  // everything about what is on screen right now, in one reactive object
  const ui = $state({
    screen: firstScreen(), // 'start', 'ring', 'cast' or 'S0' …
    view: null, // a page, crop or picture enlarged in the viewer
    dossier: null, // the id of the person whose dossier is open
    about: false, // is About · method · sources open?
    focus: null, // a person clicked to light what they touch: { kind: 'person', id }
  })
  let saved = $state(null) // the stage you were on last time (step 7 fills this in)

  function go(screen) {
    ui.screen = screen
    ui.focus = null
    ui.view = null
    ui.dossier = null
    ui.about = false
  }
  const openView = (view) => (ui.view = view)
  const openDossier = (id) => (ui.dossier = id)
  const openAbout = () => (ui.about = true)
  const toggleFocus = (kind, id) => {
    const same = ui.focus && ui.focus.kind === kind && ui.focus.id === id
    ui.focus = same ? null : { kind, id }
  }
  const stageById = (id) => data.stages.find((s) => s.id === id)

  // the toolbox every component can ask for with getContext('herMark')
  // (data and base are "getters": reading herMark.data runs the little function and returns the prop)
  const herMark = {
    get data() { return data },
    get base() { return base },
    ui, go, openView, openDossier, openAbout, toggleFocus, stageById,
    asset: (path) => assetUrl(base, path),
  }
  setContext('herMark', herMark)

  // the stage on screen (or null), and the one after it, for the "next" arrow
  const stage = $derived(isStage(ui.screen) ? stageById(ui.screen) : null)
  const nextStage = $derived(stage ? stageById(nextScreen(stage.id, order)) : null)

  // keep the address bar's #hash in step with the screen, so a reload stays put
  $effect(() => {
    const hash = hashFromScreen(ui.screen)
    if (location.hash !== hash) history.replaceState(null, '', hash)
  })
  // …and follow the hash when it changes from outside (the back button, a pasted link)
  $effect(() => {
    const onHash = () => go(screenFromHash(location.hash, stageIds))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash) // tidy up when the app goes
  })

  // the keyboard: ← → walk through the screens, Esc closes things
  let root // the app's box on the page (bind:this below fills it in)
  function onKey(event) {
    // on a Webflow page, only listen while the reader is pointing at, or inside, the app
    if (!root || !(root.matches(':hover') || root.contains(document.activeElement))) return
    if (event.key === 'Escape') {
      if (ui.view) ui.view = null
      else if (ui.dossier) ui.dossier = null
      else if (ui.about) ui.about = false
      else if (ui.focus) ui.focus = null
      else if (isStage(ui.screen)) go('ring')
      else go('start')
      return
    }
    if (ui.view || ui.dossier || ui.about) return // an overlay is open: arrows belong to it
    if (event.target.closest?.('input, textarea')) return // typing in the search box
    if (event.key === 'ArrowRight') go(nextScreen(ui.screen, order))
    if (event.key === 'ArrowLeft') go(prevScreen(ui.screen, order))
  }
```

#### 🗑 Delete the placeholder `STORYM1` in `src/Story.svelte`

Find `✏️ STEP 4 · STORYM1` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 4: everything between `⬇ paste here ⬇` and `✏️ end of STORYM1`. *Why:* For now, the only screen. In step 6 you delete this line: the screens block replaces it.

#### 6.3 · `src/Story.svelte` → `STORYM2` · the screens, one at a time

📍 Find `✏️ STEP 6 · STORYM2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM2`.

svelte:window listens to keys on the whole page. bind:this gives us the box itself. `{#key ui.screen}` rebuilds what is inside whenever the screen changes, so each one fades in.

```svelte
<svelte:window onkeydown={onKey} />
<div class="story" bind:this={root}>
  {#key ui.screen}
    {#if ui.screen === 'start'}
      <Start start={data.start} {herX} {saved} onbegin={() => go('cast')} onring={() => go('ring')} onabout={openAbout} oncontinue={() => go(saved.id)} />
    {/if}
```

> 👀 **STORYM2, M3, M4, M5, M9 and M13 go in together.** STORYM2 opens a `<div>` and a `{#key}` that only close in M9 and M13, so the file won't compile until all six are in. If you save in between, the red error is expected.

#### 6.4 · `src/Story.svelte` → `STORYM3` · placeholder: the ring, as a plain list

📍 Find `✏️ STEP 6 · STORYM3` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM3`. *(A placeholder: you delete it again in step 10.)*

A placeholder, so you can already click through every stage. Step 10 replaces it.

```svelte
    {#if ui.screen === 'ring'}
      <section class="screen placeholder">
        <h2>The ring <small>(a list, for now)</small></h2>
        {#each data.stages as s}<button onclick={() => go(s.id)}>{s.id} · {s.name} · {s.years}</button>{/each}
        <button onclick={() => go('cast')}>the cast →</button>
      </section>
    {/if}
```

#### 6.5 · `src/Story.svelte` → `STORYM4` · placeholder: the cast

📍 Find `✏️ STEP 6 · STORYM4` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM4`. *(A placeholder: you delete it again in step 12.)*

A placeholder cast: just the names, so the 'begin' button has somewhere to go.

```svelte
    {#if ui.screen === 'cast'}
      <section class="screen placeholder">
        <h2>The cast <small>(names only, for now)</small></h2>
        {#each data.castRow as id}<p>{data.cast[id].name} · {data.cast[id].relation}</p>{/each}
        <button onclick={() => go('S0')}>begin: S0 →</button>
      </section>
    {/if}
```

#### 6.6 · `src/Story.svelte` → `STORYM5` · placeholder: a stage

📍 Find `✏️ STEP 6 · STORYM5` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM5`. *(A placeholder: you delete it again in step 14.)*

A placeholder stage: its name and one line, with buttons back and on.

```svelte
    {#if stage}
      <section class="screen placeholder">
        <h2>{stage.id} · {stage.name} <small>{stage.years}</small></h2>
        <p class="slot">{stage.slot}</p>
        <button onclick={() => go('ring')}>← the ring</button>
        {#if nextStage && nextStage.id !== stage.id}<button onclick={() => go(nextStage.id)}>next: {nextStage.name} →</button>{/if}
      </section>
    {/if}
```

#### 6.7 · `src/Story.svelte` → `STORYM9` · close the screens block

📍 Find `✏️ STEP 6 · STORYM9` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM9`.

The closing tags of `{#key}` and of the box opened above.

```svelte
  {/key}
```

#### 6.8 · `src/Story.svelte` → `STORYM13` · the end of the box

📍 Find `✏️ STEP 6 · STORYM13` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM13`.

Closes the `<div class="story">` opened in STORYM2.

```svelte
</div>
```

> 👀 Now save. Click through: begin → the cast list → a stage → → → …

#### 6.9 · `src/Story.svelte` → `STORYS1` · the story's box

📍 Find `✏️ STEP 6 · STORYS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STORYS1`.

The story's box fills the app's box exactly; every screen sits inside it.

```css
  .story {
    position: absolute;
    inset: 0;
  }
```

#### 6.10 · `src/Story.svelte` → `STORYS2` · the placeholders' look

📍 Find `✏️ STEP 6 · STORYS2` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STORYS2`. *(A placeholder: you delete it again in step 14.)*

Plain styles for the placeholder screens (deleted along with them).

```css
  .placeholder {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 40px 48px;
    overflow: auto;
  }
  .placeholder small {
    font-family: var(--serif);
    font-weight: 400;
    font-size: var(--t-cap);
    color: var(--ink-3);
  }
  .placeholder button {
    border-bottom: 1px solid var(--line);
  }
  .placeholder .slot {
    max-width: 40em;
    font-size: var(--t-slot);
  }
```

#### 6.11 · `src/app.css` → `CSS4` · screens come and go

📍 Find `✏️ STEP 6 · CSS4` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of CSS4`.

Every screen fills the whole box. The fade-in is CSS: an animation that runs once when a screen appears. People who ask for less motion get none (last rule).

```css
.her-mark .screen {
  position: absolute;
  inset: 0;
  animation: her-mark-in 420ms ease-out both;
}
@keyframes her-mark-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .her-mark *,
  .her-mark *::before,
  .her-mark *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### See it

In `Story.svelte`, under your STORY2 code, add:

```js
$inspect(ui)
```

Click around. Every click logs the new `ui`: `screen: 'cast'`, `screen: 'S0'`… That one object is what the whole app is drawing from.

Then type `#s7` at the end of the address and press Enter. The `hashchange` listener sets `ui.screen` to `'S7'`, and `$inspect` logs it. The page follows the address, and the address follows the page.

### Break it on purpose

1. In STORYM2, delete `{#key ui.screen}`, and the `{/key}` in STORYM9 (delete only one of them and Svelte refuses: *Unexpected block closing tag*). Save. Go from S0 to S1 with →. **Predict:** the text changes, but nothing fades in. Without `{#key}`, Svelte keeps the same placeholder `<section>` and only swaps its words, so its CSS fade-in (in CSS4) never runs again. `{#key}` is what throws the old screen away and builds a new one. (Start → cast still fades: those are two different `{#if}`s.) Undo.
2. In `go()`, comment out the line that sets `ui.screen`. **Predict:** every button does nothing, and the address doesn't change: `go` is the only door to `ui.screen`. Undo.

### Save and look

Click **→ begin**: *The cast (names only, for now)*. Click **begin: S0 →**: a placeholder stage. Press → (with the pointer over the page): the next stage. The address bar shows `#s0`, `#s1`… Reload: you stay on the same stage. Esc: back to the ring list.

![What it looks like after step 6](tutorial-images/step-06.jpg)

### If it breaks

- **A red error after STORYM2** — expected until M9 and M13 are in.
- **The keys do nothing** — the app only listens while the pointer is over it, or after you've clicked in it (so the arrows don't hijack your Webflow page's scrolling).

---

<a id="step-7"></a>
## Step 7 · Remember where she stopped reading: localStorage

### Why this part exists

Close the tab mid-story and come back: the start screen should offer to take you back. That needs memory that survives a reload. Variables don't (`$state` starts fresh every load); **localStorage** does: a small notebook per website in the browser, strings only.

`storage.js` wraps it in two pure functions (JSON in and out, and no crash if a browser blocks it). Story uses them: it reads once when it starts, and an `$effect` writes every time you open a stage. The start screen already has a *continue* button waiting for a `saved` prop (step 4); this step finally hands it one.

### How it connects

```
ui.screen = 'S3'  ──$effect──▶  saveJSON(localStorage, 'her-mark:last-stage', 'S3')   ──▶ the browser's notebook
                         └──▶  saved = stageById('S3')  ──prop──▶  <Start {saved} />  → "continue where you left off"
next visit:  loadJSON(localStorage, 'her-mark:last-stage', null)  ──▶  saved
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 7.1 · `src/lib/storage.js` → `STORE` · remember where the reader was

📍 Find `✏️ STEP 7 · STORE` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of STORE`.

loadJSON reads a saved value (or gives back a fallback); saveJSON writes one. Both are wrapped in try/catch: some browsers block storage inside embeds, and then we simply carry on without it instead of crashing.

```js
/**
 * @param {Storage} storage usually window.localStorage
 * @param {string} key
 * @param {any} fallback what to return when nothing is saved
 */
export function loadJSON(storage, key, fallback) {
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

/** @returns {boolean} true if it was saved */
export function saveJSON(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
```

> 👀 Try it in the console:
> 
> ```js
> const store = await import('/src/lib/storage.js')
> store.saveJSON(localStorage, 'test', { hello: 'Susannah' })
> localStorage.getItem('test')                  // '{"hello":"Susannah"}' : a string
> store.loadJSON(localStorage, 'test', null)    // { hello: 'Susannah' } : back to an object
> ```

#### 7.2 · `src/Story.svelte` → `STORY3` · remember the last stage between visits

📍 Find `✏️ STEP 7 · STORY3` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY3`.

Read what was saved last time (once). Then every time you open a stage, save it, and remember it for the start screen's "continue" button.

```js
  import { loadJSON, saveJSON } from './lib/storage.js'

  saved = stageById(loadJSON(localStorage, 'her-mark:last-stage', null)) ?? null
  $effect(() => {
    if (!isStage(ui.screen)) return
    saveJSON(localStorage, 'her-mark:last-stage', ui.screen)
    saved = stageById(ui.screen)
  })
```

### See it

DevTools → **Application** → Local Storage → `http://localhost:3000`. Open a stage: the key `her-mark:last-stage` appears with `"S3"`. Open another: it changes as you watch.

### Break it on purpose

In the console:

```js
localStorage.setItem('her-mark:last-stage', '"S99"')
```

Reload. **Predict:** there's no stage S99, so `stageById` finds nothing, `saved` is `null`, and there's no continue button. No crash, because the code checks. Then `localStorage.setItem('her-mark:last-stage', 'not json')` and reload: `loadJSON`'s `try` catches the bad JSON and hands back the fallback. Open a stage to put a good value back.

### Save and look

Open S3, press Esc twice (back to the start): **continue where you left off: S3 · The Battles house →**. Close the tab, open http://localhost:3000 again: still there.

![What it looks like after step 7](tutorial-images/step-07.jpg)

---

<a id="step-8"></a>
## Step 8 · The ring, as maths

### Why this part exists

The ring screen (step 10), the cast's half-ring (12) and every stage's turning ring (14) all draw the same thing: her life as a clock face, 1764 at one o'clock, running clockwise to 1851 at eleven. Before drawing, you need maths: **what angle is 1782?**, **where on the screen is that angle, 400 units out?**, **what's the outline of one coloured slice?** That's `ring.js`. It's pure numbers in, numbers or SVG path text out, so you can test it in the console before anything uses it.

### How it connects

```
year ──angleOf()──▶ degrees ──point(angle, radius)──▶ [x, y] ──sector()/textArc()──▶ "M … A … Z" (SVG path text)
                                                                     └── used by Ring.svelte (step 9)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 8.1 · `src/lib/ring.js` → `RING` · years to angles, angles to SVG paths

📍 Find `✏️ STEP 8 · RING` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of RING`.

angleOf turns a year into an angle on the clock face. point turns an angle and a radius into x, y. sector draws one coloured segment (a slice of a doughnut). textArc draws the invisible curved line a stage's name sits on.

```js
export const FIRST_YEAR = 1764
export const LAST_YEAR = 1851
export const START_ANGLE = 35 // degrees clockwise from twelve o'clock, where 1764 sits
export const END_ANGLE = 325 // where 1851 sits; the 70° between is the gap at the top
// the two stages in the gap at the top
export const GAP = { SA: [-31, -3], SX: [3, 31] }
// every radius of the ring, in the drawing's own units (the SVG is 1280 × 1280, centred on 0, 0)
export const R = {
  outer: 456, // her life's band, outside edge
  inner: 398, // her life's band, inside edge
  label: 427, // where each stage's name runs
  scale: 370, // the thin line with the decades on it
  eraOuter: 340, // the country's eras, outside edge
  eraInner: 288, // the country's eras, inside edge
  eraLabel: 314, // where the eras' names run
  markText: 262, // her marks' labels, inside the eras
}

// the ring's colours dark enough to need white text on top of them
export const DARK = new Set(['cobalt', 'octagon', 'hedge', 'ink', 'band'])

/** A year (1782.4 is fine) → its angle in degrees. */
export const angleOf = (year) => START_ANGLE + ((year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR)) * (END_ANGLE - START_ANGLE)

/** A stage → [start angle, end angle]. */
export const arcOf = (stage) => (stage.gap ? GAP[stage.id] : [angleOf(stage.y0), angleOf(stage.y1)])

/** An angle (0 = twelve o'clock, clockwise) and a radius → [x, y]. */
export function point(angle, radius) {
  const rad = ((angle - 90) * Math.PI) / 180
  return [radius * Math.cos(rad), radius * Math.sin(rad)]
}

const f = (n) => n.toFixed(1)

/** One band segment between two radii and two angles, as an SVG path. */
export function sector(r0, r1, a0, a1) {
  const [x0, y0] = point(a0, r1)
  const [x1, y1] = point(a1, r1)
  const [x2, y2] = point(a1, r0)
  const [x3, y3] = point(a0, r0)
  const large = a1 - a0 > 180 ? 1 : 0
  return `M${f(x0)} ${f(y0)} A${r1} ${r1} 0 ${large} 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${r0} ${r0} 0 ${large} 0 ${f(x3)} ${f(y3)} Z`
}

/** True if this angle is on the lower half of the circle (text there must run the other way). */
export const isLow = (angle) => {
  const a = ((angle % 360) + 360) % 360
  return a > 90 && a < 270
}

/** A curved line for text to sit on; on the lower half it runs backwards so the text stays upright. */
export function textArc(r, a0, a1) {
  const low = isLow((a0 + a1) / 2)
  const [x0, y0] = point(low ? a1 : a0, r)
  const [x1, y1] = point(low ? a0 : a1, r)
  return `M${f(x0)} ${f(y0)} A${r} ${r} 0 0 ${low ? 0 : 1} ${f(x1)} ${f(y1)}`
}

/** How long an arc is, in drawing units (so we know how big its text can be). */
export const arcLength = (r, a0, a1) => ((a1 - a0) * Math.PI * r) / 180

/**
 * The biggest font size a line of text can have and still fit along an arc.
 * The 0.56 is roughly how wide one letter of Bodoni is, as a share of its size.
 */
export const fitFont = (text, length, max) => Math.min(max, (length - 16) / (text.length * 0.56))
```

### See it

```js
const ring = await import('/src/lib/ring.js')
ring.angleOf(1764)        // 35  : one o'clock (0 is twelve, clockwise)
ring.angleOf(1851)        // 325 : eleven o'clock
ring.angleOf(1782)        // 95  : just past three
ring.point(90, 100)       // [100, 0] : three o'clock, 100 units out (y grows downwards on screens)
ring.sector(ring.R.inner, ring.R.outer, 95, 120)   // 'M454.3 39.7 A456 …' : one slice, as SVG path text (radii first, then angles)
```

Paste a `sector(…)` result into an SVG to see it: in the console, `document.body.innerHTML += '<svg viewBox="-640 -640 1280 1280" width="300"><path fill="red" d="PASTE HERE"/></svg>'`, then scroll to the bottom of the page.

### Break it on purpose

In `ring.js`, change `START_ANGLE` from 35 to 0. Run `ring.angleOf(1764)` again (re-import, or reload first): 0. In step 10 that would start her life at twelve o'clock, inside the gap. Undo.

### Save and look

Nothing new on screen: this is a tool for step 9.

---

<a id="step-9"></a>
## Step 9 · The ring component

### Why this part exists

Now the maths becomes a picture. `Ring.svelte` takes the stages, the eras, the marks and the acts as props, works out every slice, label and tick in its `<script>` (as plain data, using ring.js), and its HTML just draws that data as SVG.

It's one component for three places, so its props decide which:

- `current`: one stage strong, the rest faded (on a stage screen)
- `lit`: a list of stages to light (the cast)
- `onpick`: a callback, "a slice was clicked", which Story will make into `go(id)`
- `bind:hovered`: the slice under the pointer, passed back up to the parent

### How it connects

```
(step 10) RingScreen ──props: stages, eras, marks, acts, onpick──▶ Ring.svelte
                                                          │  $derived: segments = stages.map(s → { path: sector(…), label arc: textArc(…) })
                                                          └─ <svg> {#each segments} <path d={s.path}/> …
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 9.1 · `src/components/Ring.svelte` → `RINGC1` · the ring's settings, and its pieces worked out with ring.js

📍 Find `✏️ STEP 9 · RINGC1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of RINGC1`.

$derived values recalculate by themselves when what they read changes. We prepare every segment, label and tick as plain data first; the markup below just draws it.

```js
  import { R, DARK, angleOf, arcOf, point, sector, textArc, arcLength, fitFont, isLow, START_ANGLE, END_ANGLE } from '../lib/ring.js'

  let {
    stages, // every stage, from story.json
    eras = [], // the country's eras (inside)
    marks = [], // her life's marks: born, father dies …
    acts = [], // the pension acts
    current = null, // the stage to show at full strength (others fade), or null
    lit = null, // a list of stage ids to keep lit (the cast uses this), or null for all
    labels = true, // write the stages' names on the band?
    centre = null, // a picture for the middle (her X)
    onpick = () => {}, // called with a stage id when a segment is clicked
    hovered = $bindable(null), // the stage under the pointer; the parent can read it
    turn = 0, // degrees to turn the whole ring clockwise (a stage turns its segment to face its text)
  } = $props()

  // one entry per stage: its angles, its path, and where and how big its name goes
  const segments = $derived(
    stages.map((s) => {
      const [a0, a1] = arcOf(s)
      return { ...s, a0, a1, d: sector(R.inner, R.outer, a0, a1), dark: DARK.has(s.colour), layout: nameLayout(s, a0, a1) }
    }),
  )

  // Fit a stage's name on its band: one line if it fits big enough, else two lines,
  // else (S0 is only two years wide) round the outside of the ring.
  function nameLayout(s, a0, a1) {
    if (s.id === 'S8') return { lines: [{ text: 'X', d: textArc(R.label, a0, a1) }], size: 34 } // her X
    const one = s.ringLabel.join(' ')
    const size1 = fitFont(one, arcLength(R.label, a0, a1), 30)
    if (size1 >= 17 || s.ringLabel.length === 1) {
      if (size1 >= 13) return { lines: [{ text: one, d: textArc(R.label, a0, a1) }], size: size1 }
      const mid = (a0 + a1) / 2
      const half = ((one.length * 0.56 * 20) / 2 / (R.outer + 18)) * (180 / Math.PI) + 2
      return { lines: [{ text: one, d: textArc(R.outer + 18, mid - half, mid + half) }], size: 20, outside: true }
    }
    // two lines, the first further out on the upper half, nearer the centre on the lower half
    const [first, second] = s.ringLabel
    const size2 = Math.min(fitFont(first, arcLength(R.label + 12, a0, a1), 24), fitFont(second, arcLength(R.label - 12, a0, a1), 24))
    const gap = size2 * 0.55
    const low = isLow((a0 + a1) / 2)
    const rFirst = low ? R.label - gap : R.label + gap
    const rSecond = low ? R.label + gap : R.label - gap
    return { lines: [{ text: first, d: textArc(rFirst, a0, a1) }, { text: second, d: textArc(rSecond, a0, a1) }], size: size2 }
  }

  // the eras: each cut where her stages change, and painted in the colour of her stage then
  const lifeStages = $derived(stages.filter((s) => !s.gap))
  const stageAt = (year) => lifeStages.find((s) => year >= s.y0 && year < s.y1) ?? lifeStages[lifeStages.length - 1]
  const eraPieces = $derived(
    eras.flatMap((e) => {
      const cuts = [e.from, ...lifeStages.map((s) => s.y0).filter((y) => y > e.from && y < e.to), e.to]
      return cuts.slice(0, -1).map((y, i) => ({ colour: stageAt(y).colour, d: sector(R.eraInner, R.eraOuter, angleOf(y), angleOf(cuts[i + 1])) }))
    }),
  )
  const eraLabels = $derived(
    eras.map((e) => {
      const a0 = angleOf(e.from)
      const a1 = angleOf(e.to)
      return { ...e, d: textArc(R.eraLabel, a0, a1), size: Math.min(19, fitFont(e.name, arcLength(R.eraLabel, a0, a1), 19)), dark: DARK.has(stageAt((e.from + e.to) / 2).colour) }
    }),
  )

  const decades = [1770, 1780, 1790, 1800, 1810, 1820, 1830, 1840, 1850].map((y) => ({ y, a: angleOf(y) }))
  // the decades' line: from 1764 clockwise the long way round to 1851 (large-arc flag 1, sweep 1)
  const [sx0, sy0] = point(START_ANGLE, R.scale)
  const [sx1, sy1] = point(END_ANGLE, R.scale)
  const scaleArc = `M${sx0} ${sy0} A${R.scale} ${R.scale} 0 1 1 ${sx1} ${sy1}`

  // a label that runs along a radius, turned so it is never upside down
  const radial = (a) => (a > 180 ? { rotate: a + 90, anchor: 'start' } : { rotate: a - 90, anchor: 'end' })

  const isDim = (id) => (current ? id !== current : lit ? !lit.includes(id) : false)
```

#### 9.2 · `src/components/Ring.svelte` → `RINGC2` · draw the ring

📍 Find `✏️ STEP 9 · RINGC2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of RINGC2`.

One SVG, 1280 units wide with (0, 0) in the middle. Each segment is a `<path>` you can click. `<textPath>` bends a stage's name along the invisible arc we made for it.

```svelte
<svg class="ring" viewBox="-640 -640 1280 1280" role="group" aria-label="Her life as a ring: click a stage to open it">
  <g transform="rotate({turn})">
  <defs>
    {#each segments as s}
      {#each s.layout.lines as line, i}<path id="ring-{s.id}-{i}" d={line.d} />{/each}
    {/each}
    {#each eraLabels as e, i}<path id="era-{i}" d={e.d} />{/each}
  </defs>

  <!-- the country, inside -->
  <g class="eras">
    {#each eraPieces as p}<path d={p.d} fill="var(--ring-{p.colour})" opacity="0.55" />{/each}
    {#each eraLabels as e, i}
      <text class="era" class:dark={e.dark} font-size={e.size}><textPath href="#era-{i}" startOffset="50%">{e.name}</textPath></text>
    {/each}
  </g>

  <!-- the decades, on one thin line -->
  <path class="scale" d={scaleArc} />
  {#each decades as t}
    {@const [x0, y0] = point(t.a, R.scale - 6)}
    {@const [x1, y1] = point(t.a, R.scale + 6)}
    {@const [tx, ty] = point(t.a, R.scale - 20)}
    <line class="tick" x1={x0} y1={y0} x2={x1} y2={y1} />
    <text class="decade" x={tx} y={ty} transform="rotate({t.a > 90 && t.a < 270 ? t.a + 180 : t.a} {tx} {ty})">{t.y}</text>
  {/each}

  <!-- the pension acts: small ticks just outside the scale -->
  {#each acts as act}
    {@const a = angleOf(act.y)}
    {@const [x0, y0] = point(a, R.scale + 6)}
    {@const [x1, y1] = point(a, R.inner - 4)}
    <line class="act" x1={x0} y1={y0} x2={x1} y2={y1}><title>{act.text}</title></line>
  {/each}

  <!-- her marks: born, father dies … her X -->
  {#each marks as m}
    {@const a = angleOf(m.y)}
    {@const [x0, y0] = point(a, R.eraInner)}
    {@const [x1, y1] = point(a, R.eraInner - 14)}
    {@const [tx, ty] = point(a, R.markText)}
    {@const r = radial(a)}
    <line class="markline" class:her={m.her} x1={x0} y1={y0} x2={x1} y2={y1} />
    <text class="marktext" class:her={m.her} x={tx} y={ty} text-anchor={r.anchor} dominant-baseline="middle" transform="rotate({r.rotate} {tx} {ty})"><title>{m.text}</title>{m.short ?? m.text}</text>
  {/each}

  <!-- her life, outside: one segment a stage -->
  {#each segments as s}
    <g
      class="segment"
      class:dim={isDim(s.id)}
      class:current={current === s.id}
      role="button"
      tabindex="0"
      aria-label="{s.id} · {s.name} · {s.years}"
      onclick={() => onpick(s.id)}
      onkeydown={(e) => e.key === 'Enter' && onpick(s.id)}
      onpointerenter={() => (hovered = s.id)}
      onpointerleave={() => (hovered = null)}
    >
      <path d={s.d} fill="var(--ring-{s.colour})" />
      {#if labels}
        {#each s.layout.lines as line, i}
          <text class="name" class:dark={s.dark && !s.layout.outside} font-size={line.text === 'X' ? 34 : s.layout.size}><textPath href="#ring-{s.id}-{i}" startOffset="50%">{line.text}</textPath></text>
        {/each}
      {/if}
      <title>{s.id} · {s.name} · {s.years}</title>
    </g>
  {/each}

  <!-- the middle: her X on a lemon square -->
  {#if centre}
    <rect class="centre" x="-62" y="-62" width="124" height="124" />
    <image href={centre} x="-54" y="-36" width="108" height="72" />
  {/if}
  </g>
</svg>
```

#### 9.3 · `src/components/Ring.svelte` → `RINGC3` · the ring's look

📍 Find `✏️ STEP 9 · RINGC3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of RINGC3`.

Segments, names, eras and marks: fonts, strokes, and the faded look of the other stages.

```css
  .ring {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    font-family: var(--display);
  }
  .segment {
    cursor: pointer;
    transition: opacity 0.3s;
    outline: none;
  }
  .segment path {
    stroke: var(--paper);
    stroke-width: 3;
    transition: transform 0.25s;
  }
  .segment:hover path,
  .segment:focus-visible path {
    stroke: var(--ink);
  }
  .segment.dim {
    opacity: 0.28;
  }
  .segment.current path {
    stroke: var(--ink);
    stroke-width: 4;
  }
  .name {
    font-weight: 800;
    fill: var(--ink);
    text-anchor: middle;
    dominant-baseline: middle;
    letter-spacing: 0.02em;
    pointer-events: none;
  }
  .name.dark {
    fill: var(--paper-hi);
  }
  .era {
    font-family: var(--serif);
    font-style: italic;
    fill: var(--ink);
    text-anchor: middle;
    dominant-baseline: middle;
  }
  .era.dark {
    fill: var(--paper-hi);
  }
  .scale {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .tick {
    stroke: var(--ink);
    stroke-width: 1.6;
  }
  .decade {
    font-size: 15px;
    font-weight: 700;
    fill: var(--ink);
    text-anchor: middle;
    dominant-baseline: middle;
  }
  .act {
    stroke: var(--ink-3);
    stroke-width: 1.2;
    stroke-dasharray: 3 3;
  }
  .markline {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .marktext {
    font-family: var(--serif);
    font-size: 15px;
    fill: var(--ink-2);
  }
  .markline.her {
    stroke: var(--look);
    stroke-width: 7;
  }
  .marktext.her {
    fill: var(--ink);
    font-weight: 700;
  }
  .centre {
    fill: var(--look);
  }
```

### See it

Nothing uses Ring yet, so make a **temporary test**. In `Story.svelte`:

1. At the end of your STORY2 code, add `import Ring from './components/Ring.svelte'`.
2. Inside the STORYM3 placeholder (the ring list), at the top, add:

```svelte
<div style="width: 500px"><Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} onpick={(id) => console.log('picked', id)} /></div>
```

Open `#ring`: the ring. Click a slice: `picked S3` in the console. That's the callback prop: Ring doesn't know what "picking" should do, it just calls what it was given. **Delete both test lines** before step 10.

In `Ring.svelte`, `$inspect(segments)` shows the data the SVG is drawn from: one object per stage, with its path text in `d` and its label's layout in `layout`.

### Break it on purpose

In your test line, add `current="S3"`. Predict: everything but S3 fades. Then try `lit={['S0', 'S8']}`. Same component, different props, different picture.

### Save and look

With the temporary test: the ring on the placeholder ring screen. Without it: no change yet. The real ring screen is step 10.

### If it breaks

- **`Ring is not defined`** — the test's import line is missing.
- **Labels missing** — RINGC3 (styles) or the `<defs>` part of RINGC2.

---

<a id="step-10"></a>
## Step 10 · The ring screen

### Why this part exists

The placeholder ring screen was a list. Now it becomes the real thing: the ring in the middle, a picture for each stage around it, and a side column that says which stage you're pointing at. `RingScreen` is the **container**: it gets data from the context, passes it to Ring, and listens back. Ring sends `onpick` (go to that stage) and `hovered` (show its name on the side).

### How it connects

```
Story  {#if ui.screen === 'ring'} <RingScreen />
          │ getContext('herMark') → data, go, asset
          ├─ <Ring … onpick={go} bind:hovered />        ← Ring writes `hovered`; RingScreen reads it
          ├─ pictures, placed with point(mid angle, 575) as % of the box
          └─ side column: {#if shown} the hovered stage's id, years, name…
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 🗑 Delete the placeholder `STORYM3` in `src/Story.svelte`

Find `✏️ STEP 6 · STORYM3` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 6: everything between `⬇ paste here ⬇` and `✏️ end of STORYM3`. *Why:* A placeholder, so you can already click through every stage. Step 10 replaces it.

#### 10.1 · `src/Story.svelte` → `STORY4` · the ring screen

📍 Find `✏️ STEP 10 · STORY4` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY4`.

Bring in the ring screen component, so the markup below can use `<RingScreen />`.

```js
  import RingScreen from './components/RingScreen.svelte'
```

#### 10.2 · `src/Story.svelte` → `STORYM6` · the ring screen

📍 Find `✏️ STEP 10 · STORYM6` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM6`.

The real ring screen, shown when ui.screen is 'ring'.

```svelte
    {#if ui.screen === 'ring'}<RingScreen />{/if}
```

> 👀 Save: the ring screen is **empty**. Story now draws RingScreen, but RingScreen.svelte is still blank. The next snippets fill it.

#### 10.3 · `src/components/RingScreen.svelte` → `RINGS1` · what the ring screen needs

📍 Find `✏️ STEP 10 · RINGS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of RINGS1`.

getContext('herMark') hands us the toolbox Story.svelte set up: the data, go(), asset() …

```js
  import { getContext } from 'svelte'
  import Ring from './Ring.svelte'
  import { arcOf, point } from '../lib/ring.js'

  const { data, go, openAbout, asset } = getContext('herMark')
  const { archive } = data

  let hovered = $state(null) // the stage id under the pointer (the Ring fills this in)
  const shown = $derived(hovered ? data.stages.find((s) => s.id === hovered) : null)

  // the six pictures round the ring: where each goes (beside its stage), and what it shows
  const pictures = data.ring.pictures.map((p) => {
    const stage = data.stages.find((s) => s.id === p.stage)
    const [a0, a1] = arcOf(stage)
    const [x, y] = point((a0 + a1) / 2, 575) // just outside the ring, at the stage's middle
    const plate = p.plate ? archive.plates[p.plate] : null
    const page = p.page ? archive.pages[p.page] : null
    return {
      stage,
      left: ((x + 640) / 1280) * 100, // as a percentage of the ring's box
      top: ((y + 640) / 1280) * 100,
      src: asset(plate ? plate.src : page.thumb),
      label: plate ? plate.label : p.label,
      credit: plate ? `${plate.credit} · ${plate.license}` : p.credit,
    }
  })
  // the painted key: one swatch per stage of her life, with its first year
  const keyStages = data.stages.filter((s) => !s.gap)
```

#### 10.4 · `src/components/RingScreen.svelte` → `RINGS2` · draw the ring screen

📍 Find `✏️ STEP 10 · RINGS2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of RINGS2`.

The ring in the middle, pictures round it, and the side column with the key.

```svelte
<section class="screen ringscreen">
  <div class="ringbox">
    <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} centre={asset(archive.herX.src)} onpick={go} bind:hovered />
    {#each pictures as p}
      <button class="pic" style:left="{p.left}%" style:top="{p.top}%" onclick={() => go(p.stage.id)} title="{p.label} · {p.credit}">
        <img src={p.src} alt={p.label} loading="lazy" />
      </button>
    {/each}
  </div>

  <aside class="side">
    <p class="kicker">Her Mark · the ring</p>
    <div class="shown">
      {#if shown}
        <p class="kicker">{shown.id} · {shown.years ?? ''}</p>
        <h2>{shown.name}</h2>
        <p class="slot">{shown.slot}</p>
      {:else}
        <h2>Her life, as a ring.</h2>
        <p class="slot">Point at a stage to read its first line; click it to open it.</p>
      {/if}
    </div>

    <div class="key">
      <p class="kicker">{data.ring.keyTitle}</p>
      <div class="swatches">
        {#each keyStages as s}
          <button class="swatch" onclick={() => go(s.id)} title="{s.id} · {s.name}">
            <span style:background="var(--ring-{s.colour})"></span>{s.y0}
          </button>
        {/each}
      </div>
      <p class="cap"><i>{data.ring.keyNote}</i></p>
    </div>

    <button class="angel" onclick={openAbout} title={data.ring.angel.caption}>
      <img src={asset(data.ring.angel.src)} alt={data.ring.angel.alt} />
      <span class="cap">{data.ring.angel.caption}</span>
    </button>

    <nav class="nav">
      <button onclick={() => go('start')}>← the start</button>
      <button onclick={() => go('cast')}>the cast →</button>
    </nav>
  </aside>
</section>
```

#### 10.5 · `src/components/RingScreen.svelte` → `RINGS3` · the ring screen's layout

📍 Find `✏️ STEP 10 · RINGS3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of RINGS3`.

A grid with two columns: the ring as a square as tall as the screen, and the side column.

```css
  .ringscreen {
    display: grid;
    grid-template-columns: auto minmax(260px, 1fr);
    align-items: center;
    gap: 2vw;
    padding: 2vh 3vw;
  }
  .ringbox {
    position: relative;
    height: 96vh;
    aspect-ratio: 1;
    max-width: 62vw;
  }
  .pic {
    position: absolute;
    width: 13%;
    aspect-ratio: 1.15;
    transform: translate(-50%, -50%);
    border-radius: 6px;
    overflow: hidden;
    box-shadow: 0 0 0 1px var(--line);
  }
  .pic img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: grayscale(1) sepia(0.15) contrast(1.05);
    mix-blend-mode: multiply;
    transition: filter 0.3s;
  }
  .pic:hover img {
    filter: none;
  }
  .side {
    display: flex;
    flex-direction: column;
    gap: 2.4vh;
    max-width: 30em;
  }
  .shown {
    min-height: 9em;
  }
  .shown h2 {
    font-size: var(--t-num);
    margin: 4px 0 8px;
  }
  .slot {
    font-size: var(--t-body);
    color: var(--ink-2);
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 8px 0;
  }
  .swatch {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    font-size: var(--t-chip);
  }
  .swatch span {
    width: 32px;
    height: 30px;
    border-radius: 2px 2px 40% 40%; /* a painted dab with a wet edge */
  }
  .angel {
    display: flex;
    align-items: flex-end;
    gap: 12px;
  }
  .angel img {
    height: 22vh;
    width: auto;
    mix-blend-mode: multiply;
  }
  .nav {
    display: flex;
    gap: 24px;
    font-family: var(--display);
    font-weight: 800;
  }
  .nav button {
    border-bottom: 1px solid var(--line);
  }
  @media (max-width: 760px) {
    .ringscreen {
      grid-template-columns: 1fr;
      overflow-y: auto;
      align-items: start;
    }
    .ringbox {
      height: auto;
      width: 100%;
      max-width: none;
    }
    .pic {
      display: none;
    }
  }
```

### See it

In `RingScreen.svelte`, under RINGS1's code: `$inspect(hovered)`. Move the pointer around the ring: `S0`, `S1`, `null` (between slices)… `bind:hovered` means Ring writes that variable and RingScreen reads it. Data going up, the one place in this app where it does.

### Break it on purpose

In RINGS1, change `let hovered = $state(null)` to `let hovered = null` (no `$state`). Save, point at slices. **Predict:** the terminal warns *`hovered` is updated, but is not declared with `$state(...)`*, and the side column never changes. Ring still writes the variable, but nobody is watching it, so nothing redraws. That's the whole point of `$state`. Undo.

### Save and look

**or click a stage of her life on the ring** (or Esc from a stage) opens the ring: the ring, pictures around it, the key on the right. Point at a slice: its name on the side. Click: that stage.

![What it looks like after step 10](tutorial-images/step-10.jpg)

### If it breaks

- **The list and the ring both show** — STORYM3 (the placeholder) wasn't deleted.

---

<a id="step-11"></a>
## Step 11 · Signs and name tags

### Why this part exists

People appear everywhere: the cast, every stage's top bar, the dossiers, the maps. Each person has **one sign** (a button for James Bates, a roof for John Battles, an X for her) and **one tag** (sign + name), so you can find them at a glance on any screen. `Glyph` draws a sign by name; `Tag` looks the person up in `data.cast` and draws their sign and name. Clicking a tag will **light** that person everywhere (step 28 uses that). For now it calls `toggleFocus` from the context, which Story already has.

### How it connects

```
<Tag id="mary" />  ──getContext──▶ data.cast.mary = { name, glyph: 'roof', feel … }
        └─ <Glyph name="roof" />  ──▶ an SVG drawn in currentColor (the text's colour)
        └─ onclick ──▶ toggleFocus('person', 'mary') ──▶ ui.focus (in Story)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 11.1 · `src/components/Glyph.svelte` → `GLYPH1` · which glyph, how big

📍 Find `✏️ STEP 11 · GLYPH1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of GLYPH1`.

Which sign to draw and how big. Each person has one sign, used everywhere.

```js
  let { name = 'blank', size = 24, title = null } = $props()
  // keep the line about the same thickness at every size
  const strokeWidth = $derived(((size <= 32 ? 1.75 : size <= 96 ? 2.3 : 3.2) * 24) / size)
  // the seal's scalloped edge, worked out once
  const scallop = (() => {
    let d = ''
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2
      const r = i % 2 ? 6.4 : 7.6
      d += `${i ? 'L' : 'M'}${(12 + r * Math.cos(a)).toFixed(2)} ${(10.4 + r * Math.sin(a)).toFixed(2)}`
    }
    return d + 'Z'
  })()
  const SOLDIER = 'M7.6 21 V12.6 C7.6 10.6 9.4 9.4 12 9.4 C14.6 9.4 16.4 10.6 16.4 12.6 V21 Z'
```

#### 11.2 · `src/components/Glyph.svelte` → `GLYPH2` · draw it: one {#if} branch per glyph

📍 Find `✏️ STEP 11 · GLYPH2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of GLYPH2`.

Every sign is a few SVG lines in a 24 × 24 box; one `{#if}` branch draws each.

```svelte
<svg class="glyph" width={size} height={size} viewBox="0 0 24 24" style:--sw={strokeWidth} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'}>
  {#if name === 'x'}
    <path d="M5.4 5.2 C9.2 9.1 13.9 14.1 18.7 18.9" />
    <path d="M18.5 5.6 C14.8 9.5 10 14.6 5.3 18.5" />
  {:else if name === 'xcircle'}
    <circle cx="12" cy="12" r="9.6" />
    <path d="M8.3 8.3 L15.7 15.7 M15.7 8.3 L8.3 15.7" />
  {:else if name === 'button'}
    <circle cx="12" cy="12" r="9.6" />
    <circle cx="12" cy="12" r="7.1" class="thin" />
    <text x="12" y="14.5" class="t small">No</text>
  {:else if name === 'door'}
    <path d="M7.6 20.6 V10.2 A4.4 4.4 0 0 1 16.4 10.2 V20.6" />
    <path d="M4.4 20.6 H19.6" />
    <circle cx="14.3" cy="15.2" r="0.75" class="dot" />
  {:else if name === 'roof'}
    <path d="M2.6 13.4 L12 4.6 L21.4 13.4" />
    <path d="M15.8 8.2 V4.6 H18.4 V10.6" />
    <path d="M5.4 11 V19.6 M18.6 11 V19.6" class="thin" />
  {:else if name === 'cartridge'}
    <path d="M9 9.6 H15 V20.6 H9 Z" />
    <path d="M9 9.6 C9.7 7.7 10.9 6.6 12 3.8 C13.1 6.6 14.3 7.7 15 9.6" />
    <path d="M9 13.2 H15 M10.6 7.4 L13.4 6.6" class="thin" />
  {:else if name === 'tally'}
    <path d="M5.6 4.6 V19.4 M9.9 4.6 V19.4 M14.1 4.6 V19.4 M18.4 4.6 V19.4" />
  {:else if name === 'coin'}
    <circle cx="12" cy="12" r="9.6" />
    <circle cx="12" cy="12" r="6.8" class="thin" />
    <text x="12" y="15.1" class="t">$</text>
  {:else if name === 'seal'}
    <path d={scallop} />
    <circle cx="12" cy="10.4" r="3.4" class="thin" />
    <path d="M9.6 17 L8.2 21.8 L10.4 20.7 L11.4 22 M14.4 17 L15.8 21.8 L13.6 20.7 L12.6 22" />
  {:else if name === 'corner'}
    <path d="M5.8 3 H14.2 L19.2 8 V21 H5.8 Z" />
    <path d="M14.2 3 V8 H19.2" />
  {:else if name === 'letter'}
    <rect x="3" y="6" width="18" height="12.6" />
    <path d="M3 6 L12 13.2 L21 6" />
    <path d="M3 18.6 L9.7 11.5 M21 18.6 L14.3 11.5" class="thin" />
  {:else if name === 'date'}
    <rect x="4" y="5.6" width="16" height="15" />
    <path d="M4 9.6 H20 M8.2 3.4 V7.2 M15.8 3.4 V7.2" />
    <text x="12" y="18.1" class="t small">17</text>
  {:else if name === 'flag'}
    <path d="M6.2 2.8 V21.2" />
    <path d="M6.2 4 H18.4 L15.4 7.6 L18.4 11.2 H6.2" />
  {:else if name === 'half'}
    <circle cx="12" cy="5.6" r="2.6" />
    <path d={SOLDIER} />
    <path d="M12 3 A2.6 2.6 0 0 1 12 8.2 Z M12 9.4 C14.6 9.4 16.4 10.6 16.4 12.6 V21 H12 Z" class="filled" />
  {:else if name === 'act'}
    <path d="M6 3 H18 V21 H6 Z" />
    <text x="12" y="16" class="t">§</text>
  {:else if name === 'stone'}
    <path d="M6.4 21 V9.6 A5.6 5.6 0 0 1 17.6 9.6 V21" />
    <path d="M3.8 21 H20.2" />
    <path d="M9.4 11.4 H14.6 M9.4 14.6 H14.6" class="thin" />
  {:else if name === 'ocr'}
    <path d="M4 8.4 V4 H8.4 M15.6 4 H20 V8.4 M20 15.6 V20 H15.6 M8.4 20 H4 V15.6" />
    <path d="M2.6 12 H21.4" />
  {:else if name === 'pages'}
    <path d="M9.2 3 H20 V15.8" class="thin" />
    <path d="M6.6 5.6 H17.4 V18.4" class="thin" />
    <rect x="4" y="8.2" width="10.8" height="12.8" />
  {:else if name === 'bubble'}
    <path d="M3.6 4.6 H20.4 V15.4 H11 L6.6 19.6 V15.4 H3.6 Z" />
    <text x="12" y="12.9" class="t small">he?</text>
  {:else if name === 'book'}
    <path d="M12 6.6 C9.4 5 6.4 4.6 3.4 5 V18.6 C6.4 18.2 9.4 18.6 12 20.2 C14.6 18.6 17.6 18.2 20.6 18.6 V5 C17.6 4.6 14.6 5 12 6.6 Z" />
    <path d="M12 6.6 V20.2" class="thin" />
  {:else}
    <rect x="4.5" y="4.5" width="15" height="15" class="blank" />
  {/if}
</svg>
```

#### 11.3 · `src/components/Glyph.svelte` → `GLYPH3` · the glyph's line

📍 Find `✏️ STEP 11 · GLYPH3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of GLYPH3`.

Signs are drawn in currentColor, so they take the colour of the text around them.

```css
  .glyph {
    display: block;
    flex: none;
    overflow: visible;
    fill: none;
    stroke: currentColor;
    stroke-width: var(--sw);
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .thin {
    stroke-width: calc(var(--sw) * 0.6);
  }
  .dot,
  .filled {
    fill: currentColor;
  }
  .blank {
    stroke-dasharray: 2 2;
  }
  .t {
    fill: currentColor;
    stroke: none;
    font-family: var(--display);
    font-weight: 800;
    font-size: 9px;
    text-anchor: middle;
  }
  .t.small {
    font-size: 6.4px;
  }
```

#### 11.4 · `src/components/Tag.svelte` → `TAG1` · who, and how big

📍 Find `✏️ STEP 11 · TAG1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of TAG1`.

The tag looks the person up in data.cast. `size` is 's' (in a panel) or 'm' (a heading).

```js
  import { getContext } from 'svelte'
  import Glyph from './Glyph.svelte'

  let { id, size = 's', label = null, dates = false } = $props()
  const { data, ui, toggleFocus } = getContext('herMark')
  const person = $derived(data.cast[id] ?? { name: id, glyph: 'blank' })
  const lit = $derived(ui.focus?.kind === 'person' && ui.focus.id === id)
```

#### 11.5 · `src/components/Tag.svelte` → `TAG2` · draw the tag

📍 Find `✏️ STEP 11 · TAG2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of TAG2`.

A button: the sign in a little box, then the name. Clicking it lights that person everywhere.

```svelte
<button class="tag {size}" class:her={person.her} class:lit onclick={() => toggleFocus('person', id)} title="{person.name}{person.line ? ': ' + person.line : ''}">
  <span class="g"><Glyph name={person.glyph} size={size === 'm' ? 22 : 18} /></span>
  <span class="n">
    {label ?? person.name}{#if person.verify}<span class="verify" title="to verify">?</span>{/if}
    {#if dates && person.dates}<small>{person.dates}</small>{/if}
  </span>
</button>
```

#### 11.6 · `src/components/Tag.svelte` → `TAG3` · the tag's look

📍 Find `✏️ STEP 11 · TAG3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of TAG3`.

The tag's border, her tag in red, and the lemon highlight when lit.

```css
  .tag {
    display: inline-flex;
    align-items: stretch;
    border: 1px solid var(--ink-3);
    background: var(--paper-hi);
    color: var(--ink);
    font-size: var(--t-label);
    line-height: 1.15;
    vertical-align: middle;
    transition: background 0.2s;
  }
  .tag:hover {
    background: var(--paper-lo);
  }
  .g {
    display: grid;
    place-content: center;
    padding: 0 6px;
    border-right: 1px solid var(--ink-3);
  }
  .n {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 3px 8px;
  }
  .s .n {
    white-space: nowrap; /* a small tag stays on one line */
  }
  .m {
    font-size: var(--t-body);
  }
  .m .n {
    padding: 5px 10px;
  }
  small {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .her {
    color: var(--her);
    border-color: var(--her);
  }
  .her .g {
    border-color: var(--her);
  }
  .lit {
    background: var(--look);
  }
  .verify {
    display: inline-block;
    margin-left: 4px;
    padding: 0 3px;
    border: 1px dashed var(--ink-3);
    font-size: 0.75em;
    color: var(--ink-3);
  }
```

### See it

A temporary test again. In `Story.svelte`, add `import Tag from './components/Tag.svelte'` at the end of STORY2, and inside the cast placeholder (STORYM4) add:

```svelte
<p><Tag id="susannah" /> <Tag id="mary" /> <Tag id="james" /></p>
```

and `$inspect(ui.focus)` under STORY2. Click a tag: `{ kind: 'person', id: 'mary' }`. Click again: `null` (toggle). Delete the test lines before step 12.

### Break it on purpose

Give a tag an id that doesn't exist: `<Tag id="nobody" />`. **Predict:** no crash. Tag falls back to the id itself and a blank sign (`data.cast[id] ?? { name: id, glyph: 'blank' }`). The `??` is doing that.

### Save and look

No change on screen without the temporary test. With it: three tags on the cast placeholder.

---

<a id="step-12"></a>
## Step 12 · The cast

### Why this part exists

The cast is the reader's introduction to the people before the story starts: in order of appearance, each with their sign, their colour, what they were to her, and the stages they're in. It's also the **first place the ring is used as a chart**: point at a person and the ring lights their stages, which shows across her whole life who was there when.

### How it connects

```
Story  <Cast />
  └─ Cast: getContext → data.castRow (the order), data.cast (each person)
       ├─ pointedAt ($state) ◀── onpointerenter / onpointerleave on each card
       ├─ litStages = $derived(the stages of pointedAt)  ──prop──▶ <Ring lit={litStages} />
       └─ {#each cards} <Tag dates/> · rule in their colour · relation · stage buttons (go) · open ↗ (step 18)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 🗑 Delete the placeholder `STORYM4` in `src/Story.svelte`

Find `✏️ STEP 6 · STORYM4` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 6: everything between `⬇ paste here ⬇` and `✏️ end of STORYM4`. *Why:* A placeholder cast: just the names, so the 'begin' button has somewhere to go.

#### 12.1 · `src/Story.svelte` → `STORY5` · the cast screen

📍 Find `✏️ STEP 12 · STORY5` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY5`.

Bring in the cast screen component.

```js
  import Cast from './components/Cast.svelte'
```

#### 12.2 · `src/Story.svelte` → `STORYM7` · the cast screen

📍 Find `✏️ STEP 12 · STORYM7` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM7`.

The real cast screen, shown when ui.screen is 'cast'.

```svelte
    {#if ui.screen === 'cast'}<Cast />{/if}
```

> 👀 Save: begin → an **empty** cast. The plug is in; Cast.svelte is still blank.

#### 12.3 · `src/components/Cast.svelte` → `CAST1` · the cast's data, and which card is pointed at

📍 Find `✏️ STEP 12 · CAST1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of CAST1`.

The context (getContext) hands us the data and the go/open helpers; pointedAt remembers the card under the pointer.

```js
  import { getContext } from 'svelte'
  import Ring from './Ring.svelte'
  import Tag from './Tag.svelte'

  const { data, ui, go, openDossier } = getContext('herMark')
  let pointedAt = $state(null) // the person whose card the pointer is on

  // the ring lights the stages of the person pointed at, or of the person clicked (lit)
  const litPerson = $derived(pointedAt ?? (ui.focus?.kind === 'person' ? ui.focus.id : null))
  const litStages = $derived(litPerson ? (data.cast[litPerson]?.stages ?? []) : null)

  const cards = data.castRow.map((id) => ({ id, ...data.cast[id] }))
  const firstStage = data.stages[0] // the button at the end of the row begins the story here
```

#### 12.4 · `src/components/Cast.svelte` → `CASTM1` · the head of the cast screen

📍 Find `✏️ STEP 12 · CASTM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CASTM1`.

The title bar: THE CAST, a line under it, and the way back to the ring.

```svelte
<section class="screen cast">
  <header class="head">
    <h2>THE CAST</h2>
    <p class="sub">in order of appearance · a name lights the stages they are in</p>
    <button class="back" onclick={() => go('ring')}>← the ring</button>
  </header>
```

> 👀 Save: the title bar appears (THE CAST … ← the ring), unstyled.

#### 12.5 · `src/components/Cast.svelte` → `CASTM3` · the half-ring and the row of cards

📍 Find `✏️ STEP 12 · CASTM3` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CASTM3`.

The ring is drawn huge and pushed half off the left edge, so only her early years show. onpointerenter/leave set pointedAt; the ring reads it through litStages. class:faint dims every other card while someone is lit.

```svelte
  <div class="ring">
    <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} lit={litStages} onpick={go} />
  </div>
  <ol class="row">
    {#each cards as c, i}
      <li style:--i={i} class:faint={litPerson && litPerson !== c.id} onpointerenter={() => (pointedAt = c.id)} onpointerleave={() => (pointedAt = null)}>
        <Tag id={c.id} size="m" label={c.full ?? c.name} dates />
        <span class="rule" class:none={!c.feel} style:background={c.feel ? `var(--${c.feel})` : null}></span>
        <p class="rel">{c.relation}</p>
        {#if c.id in data.castLines}
          {#if data.castLines[c.id]}<p class="line">{data.castLines[c.id]}</p>{:else}<p class="aw" title="Aubrey writes this line (castLines in data/story.json)">[AW]</p>{/if}
        {/if}
        <p class="stages">
          {#each c.stages as s}<button onclick={() => go(s)}>{s}</button>{/each}
        </p>
        {#if data.people[c.dossier ?? c.id]}<button class="open" onclick={() => openDossier(c.dossier ?? c.id)}>open ↗</button>{/if}
      </li>
    {/each}
    <li class="go" style:--i={cards.length}>
      <button class="next" onclick={() => go(firstStage.id)}>
        <span class="arrow">→</span>
        <span><small>begin · {firstStage.id} · {firstStage.years}</small>{firstStage.name}</span>
      </button>
    </li>
  </ol>
</section>
```

> 👀 Save: the half-ring and every card, but piled up. CASTS1 gives them their layout.

#### 12.6 · `src/components/Cast.svelte` → `CASTS1` · the cast screen's layout

📍 Find `✏️ STEP 12 · CASTS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of CASTS1`.

Layout: the ring huge and half off-screen, the cards in a row that scrolls sideways.

```css
  /* --ring is the ring's width; --edge is where its outer band reaches (456 of 1280 units, half-way across) */
  .cast {
    --ring: min(108vh, 90vw);
    --edge: calc(var(--ring) * 0.36 + 2vw);
    display: flex;
    flex-direction: column;
    gap: 2vh;
    padding: 3vh 3vw 0 var(--edge);
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: baseline;
    gap: 22px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--line);
  }
  .head h2 {
    font-size: var(--t-brand);
    font-weight: 900;
    letter-spacing: 0.06em;
    white-space: nowrap;
  }
  .sub {
    font-style: italic;
    color: var(--ink-3);
  }
  .back {
    margin-left: auto;
    font-family: var(--display);
    font-weight: 800;
    white-space: nowrap;
    border-bottom: 1px solid var(--line);
  }
  .ring {
    position: absolute;
    width: var(--ring);
    aspect-ratio: 1;
    left: calc(var(--ring) / -2);
    top: calc(50% - var(--ring) / 2);
  }
  .row {
    flex: 1;
    min-height: 0;
    list-style: none;
    margin: 0;
    padding: 4vh 0 3vh;
    display: flex;
    align-items: flex-start;
    gap: clamp(16px, 2vw, 32px);
    overflow-x: auto;
  }
  .row > li {
    flex: none;
    width: clamp(176px, 19vw, 280px);
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 9px;
    transition: opacity 0.3s;
    animation: spill 0.5s ease-out both;
    animation-delay: calc(var(--i) * 80ms); /* --i is set on each card: 0, 1, 2 … */
  }
  @keyframes spill {
    from {
      opacity: 0;
      transform: translateX(-40px);
    }
  }
  .row > li.faint {
    opacity: 0.18;
  }
  .rule {
    width: 100px;
    height: 6px;
  }
  .rule.none {
    height: 2px;
    background: var(--context);
  }
  .rel,
  .line {
    font-style: italic;
    line-height: 1.16;
    color: var(--ink-2);
  }
  .aw {
    align-self: stretch;
    padding: 10px;
    border: 2px dashed var(--ink-4);
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--ink-3);
  }
  .stages {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
  }
  .stages button {
    font-size: var(--t-label);
    font-weight: 700;
    letter-spacing: 0.06em;
    color: var(--ink-3);
  }
  .stages button:hover {
    color: var(--her);
  }
  .open {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
    border-bottom: 1px solid var(--line);
  }
  .next {
    display: flex;
    align-items: center;
    gap: 14px;
    text-align: left;
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-head-s);
    line-height: 1.05;
  }
  .next .arrow {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: var(--ink);
    color: var(--paper);
    font-size: 30px;
  }
  .next small {
    display: block;
    font-family: var(--serif);
    font-weight: 600;
    font-size: var(--t-label);
    letter-spacing: 0.08em;
    color: var(--ink-3);
  }
  @media (max-width: 760px) {
    .cast {
      --ring: 92vw;
      padding: 3vh 4vw;
      overflow-y: auto;
    }
    .head {
      flex-wrap: wrap;
    }
    .ring {
      position: relative;
      left: auto;
      top: auto;
      flex: none;
    }
    .row {
      flex-direction: column;
      overflow: visible;
    }
    .row > li {
      width: 100%;
    }
  }
```

### See it

Under CAST1's code, add `$inspect(pointedAt, litStages)`. Move across the cards: the person's id, then their stages, e.g. `mary` `['S2', 'S3', …]`. `litStages` is `$derived`: you never set it, it recalculates itself from `pointedAt`.

### Break it on purpose

In CAST1, take the `$derived(…)` off `litStages`: `const litStages = litPerson ? (data.cast[litPerson]?.stages ?? []) : null`. **Predict:** the terminal warns *This reference only captures the initial value of `litPerson`*. It's worked out once, when nobody is pointed at, and never again, so the ring never lights. The cards still fade, because they use `litPerson`, which is still `$derived`. Undo.

### Save and look

**→ begin** opens THE CAST: the half-ring on the left, cards in a row. Point at *Mary Battles*: her stages light on the ring, and the other cards fade.

![What it looks like after step 12](tutorial-images/step-12.jpg)

### If it breaks

- **Tags still showing from step 11's test** — remove the test lines from Story.

---

<a id="step-13"></a>
## Step 13 · Find anyone: a form with validation

### Why this part exists

The files spell everyone differently: Susanah, Susannah, Susan; Arannah, Aranah; Atkin for Allen. A reader who has seen a name on a scan needs to find who it is. That's a form: **a text box, a button, a check that what was typed makes sense (validation), and results**.

The thinking goes in `search.js` (pure: a string in, a message or a list out). Cast only wires the form to it. That split is the brief's "modules" requirement in miniature.

### How it connects

```
<form onsubmit={search}>  <input bind:value={query}>
search(event):  event.preventDefault()          ← stop the browser reloading the page (its old default)
                error = validateQuery(query)     ← lib/search.js: '' if fine, else a sentence
                results = findPeople(query, data.cast, data.people)   ← every name and spelling
markup: {#if error} red message {/if} · {#each results} <Tag/> "the spelling" · where · open ↗
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 13.1 · `src/lib/search.js` → `SEARCH` · check the search box, then search every spelling

📍 Find `✏️ STEP 13 · SEARCH` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of SEARCH`.

validateQuery returns an error message ('' means "fine"). findPeople lowers the case, strips accents and punctuation from both sides, then looks for the typed letters inside every name and every spelling the dossiers keep.

```js
/**
 * @param {string} query what was typed
 * @returns {string} an error message, or '' if the query is fine
 */
export function validateQuery(query) {
  const text = query.trim()
  if (!text) return 'Type a name first.'
  if (text.length < 2) return 'At least two letters, please.'
  if (!/^[A-Za-z .’'-]+$/.test(text)) return 'Letters only — try “Susanah” or “Spear”.'
  return ''
}

/** 'Susanah  Battles!' → 'susanah battles' */
export function normalise(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // accents off
    .replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Everyone whose name, or any spelling of it in the files, contains the query.
 * @param {string} query
 * @param {object} cast    data.cast (everyone in the story)
 * @param {object} people  data.people (the dossiers, with their spellings)
 * @returns {{ id: string, name: string, matched: string, where: string }[]}
 */
export function findPeople(query, cast, people) {
  const q = normalise(query)
  const results = []
  for (const [id, person] of Object.entries(cast)) {
    const dossier = people[person.dossier ?? id]
    const spellings = [
      { text: person.name, where: 'their name here' },
      { text: person.full ?? '', where: 'their full name' },
      ...(dossier?.spellings ?? []),
    ]
    const hit = spellings.find((s) => s.text && normalise(s.text).includes(q))
    if (hit) results.push({ id, name: person.name, matched: hit.text, where: hit.where ?? '' })
  }
  return results
}
```

> 👀 Test it first:
> 
> ```js
> const search = await import('/src/lib/search.js')
> search.validateQuery('x')       // 'At least two letters, please.'
> search.validateQuery('a1')      // 'Letters only — try “Susanah” or “Spear”.'
> search.validateQuery('Atkin')   // '' : empty means fine
> ```

#### 13.2 · `src/components/Cast.svelte` → `CAST2` · the search box: its value, its error, its results

📍 Find `✏️ STEP 13 · CAST2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of CAST2`.

bind:value (below) keeps `query` and the text box in step both ways. search() runs on submit: preventDefault stops the browser reloading the page (class 6), then we validate, then search, and the page shows whichever we got.

```js
  import { validateQuery, findPeople } from '../lib/search.js'

  let query = $state('')
  let error = $state('')
  let results = $state(null) // null: nothing searched yet · []: searched, nobody found

  function search(event) {
    event.preventDefault()
    error = validateQuery(query)
    results = error ? null : findPeople(query, data.cast, data.people)
  }
```

#### 13.3 · `src/components/Cast.svelte` → `CASTM2` · the search form

📍 Find `✏️ STEP 13 · CASTM2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CASTM2`.

novalidate: we show our own messages instead of the browser's. role="alert" makes screen readers announce the error as soon as it appears.

```svelte
  <form class="search" onsubmit={search} novalidate>
    <label for="find">Find anyone, by any spelling the files use</label>
    <div class="field">
      <input id="find" type="search" bind:value={query} placeholder="Susanah, Arunah, Atkin…" autocomplete="off" />
      <button type="submit">find</button>
    </div>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    {#if results}
      {#if results.length}
        <ul class="results">
          {#each results as r}
            <li>
              <Tag id={r.id} />
              <span class="found">“{r.matched}”{#if r.where} · {r.where}{/if}</span>
              {#if data.people[data.cast[r.id].dossier ?? r.id]}<button class="open" onclick={() => openDossier(data.cast[r.id].dossier ?? r.id)}>open ↗</button>{/if}
            </li>
          {/each}
        </ul>
      {:else}
        <p class="none">No one by that spelling in her files.</p>
      {/if}
    {/if}
  </form>
```

#### 13.4 · `src/components/Cast.svelte` → `CASTS2` · the search form's look

📍 Find `✏️ STEP 13 · CASTS2` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of CASTS2`.

The search form's look: label, box, button, error in red.

```css
  .search {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 46em;
  }
  label {
    font-size: var(--t-label);
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .field {
    display: flex;
    gap: 8px;
  }
  input {
    flex: 1;
    max-width: 22em;
    padding: 6px 10px;
    border: 1px solid var(--ink-3);
    background: var(--paper-hi);
    font: inherit;
    color: var(--ink);
  }
  .field button {
    padding: 6px 14px;
    background: var(--ink);
    color: var(--paper);
    font-family: var(--display);
    font-weight: 800;
  }
  .error {
    color: var(--her);
    font-size: var(--t-cap);
  }
  .results {
    list-style: none;
    padding: 0;
    margin: 4px 0 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .results li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: var(--t-cap);
  }
  .found {
    color: var(--ink-2);
  }
  .none {
    font-style: italic;
    color: var(--ink-3);
  }
```

### See it

Add `$inspect(query)` under CAST2. Type in the box: every keystroke logs. That's `bind:value`: the box writes `query` as you type. Add `$inspect(results)` too, and press find.

### Break it on purpose

In `search()`, delete `event.preventDefault()`. Type Atkin, press find. **Predict:** the page reloads (the console clears, and the address gets a `?`): that's what an HTML form does by default, sending itself to the server. `preventDefault()` is what stops it. Undo.

### Save and look

Type **Atkin**, press find: Samuel Allen — “Sam- uel Atkin” · p. 13. Type **x**: a red message saying why not.

![What it looks like after step 13](tutorial-images/step-13.jpg)

---

<a id="step-14"></a>
## Step 14 · A stage of her life

### Why this part exists

This is the screen the reader spends most time on, the frame every stage lives in. From left to right, it has to:

1. **Show where in her life you are**: the ring, huge, half off the left edge, **turned** so this stage faces the text, with a thin line (the tether) from the slice to the stage's big line.
2. **Say what the stage is**: a top bar with its id, years, name and people.
3. **Tell it**: a story column (which runs on into more columns if it's long), its fiction if it has one, and its margin note.
4. **Scroll sideways**, because the panels (step 15) sit to the right, with the mouse wheel turned into sideways scrolling.
5. **Go on**: a round button to the next stage, and the key along the bottom.

Two things need the real page, not just data, so they use `bind:this` (the real element) and measure it after Svelte has drawn: **how many columns the story needs**, and **where the tether ends**.

### How it connects

```
Story  <Stage {stage} next={…} />
  └─ Stage
      ├─ turn = $derived(90 - the stage's middle angle) ──▶ <Ring current={stage.id} {turn} />
      ├─ bind:clientWidth/Height ──▶ width, height ──▶ ringSize, colWidth …  ──style:──▶ CSS variables
      ├─ $effect: after drawing (tick) → fitColumns() (storyEl.scrollWidth) · measureTether() (getBoundingClientRect)
      ├─ $effect: track.addEventListener('wheel', …, { passive: false })  → returns the clean-up
      └─ markup: <section> ring · top bar · track[ story column · (panels: step 15) · next button ] · tether · key </section>
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 🗑 Delete the placeholder `STORYM5` in `src/Story.svelte`

Find `✏️ STEP 6 · STORYM5` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 6: everything between `⬇ paste here ⬇` and `✏️ end of STORYM5`. *Why:* A placeholder stage: its name and one line, with buttons back and on.

#### 🗑 Delete the placeholder `STORYS2` in `src/Story.svelte`

Find `✏️ STEP 6 · STORYS2` inside `<style>` at the bottom. Delete what you pasted there in step 6: everything between `⬇ paste here ⬇` and `✏️ end of STORYS2`. *Why:* Plain styles for the placeholder screens (deleted along with them).

#### 14.1 · `src/Story.svelte` → `STORY6` · the stage screen

📍 Find `✏️ STEP 14 · STORY6` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY6`.

Bring in the stage component: one component draws all twelve stages.

```js
  import Stage from './components/Stage.svelte'
```

#### 14.2 · `src/Story.svelte` → `STORYM8` · a stage of her life

📍 Find `✏️ STEP 14 · STORYM8` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM8`.

The real stage. `next` is the stage after it (or nothing, on the last one).

```svelte
    {#if stage}<Stage {stage} next={nextStage && nextStage.id !== stage.id ? nextStage : null} />{/if}
```

> 👀 Save: open S3 → a blank stage. Plugged in, still empty.

#### 14.3 · `src/components/Stage.svelte` → `STAGE1` · the stage, and the ring turned to face it

📍 Find `✏️ STEP 14 · STAGE1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE1`.

The parent (Story) hands us `stage` and `next`. Everything else comes from the context. turn: the ring is drawn with 1764 at one o'clock; we spin it so this stage's middle sits at three o'clock, right where the text starts.

```js
  import { getContext, tick } from 'svelte'
  import Ring from './Ring.svelte'
  import Tag from './Tag.svelte'
  import Essay from './Essay.svelte'
  import Mark from './Mark.svelte'
  import { arcOf, DARK } from '../lib/ring.js'

  let { stage, next = null } = $props()
  const { data, go, openAbout } = getContext('herMark')

  const turn = $derived(90 - (arcOf(stage)[0] + arcOf(stage)[1]) / 2)
  const feelName = $derived(data.feels[stage.feel] ?? stage.feel)
  const darkChip = $derived(DARK.has(stage.colour)) // white text on the stage's swatch?
  const isCaps = (text) => text === text.toUpperCase() // DADDY gets wider letter-spacing than Her X
```

#### 14.4 · `src/components/Stage.svelte` → `STAGE2` · the 'or' button: a fiction's second passage

📍 Find `✏️ STEP 14 · STAGE2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE2`.

Only S5 has a second passage (stage.alt). One word, "or", swaps which one you read.

```js
  let showAlt = $state(false)
  const fiction = $derived(showAlt && stage.alt ? stage.alt : stage.fiction)
```

#### 14.5 · `src/components/Stage.svelte` → `STAGE3` · measure the screen: ring size, story columns, the tether

📍 Find `✏️ STEP 14 · STAGE3` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE3`.

bind:clientWidth/clientHeight (in the markup) keep width and height up to date. (The first column also re-measures the tether when its slide-in animation ends.) bind:this gives us the real DOM element, so we can ask it where it is (getBoundingClientRect) and how wide its content really is (scrollWidth).

```js
  let screenEl = $state() // the whole stage screen
  let track = $state() // the sideways-scrolling row
  let storyEl = $state() // the story column
  let slotEl = $state() // the stage's one big line
  let width = $state(0)
  let height = $state(0)
  let trackHeight = $state(0) // the track's height: panels and pictures size themselves from it
  let columns = $state(1) // a long story runs on into a second (third …) column
  let tether = $state(null) // { x1, y1, x2, y2 } or null when the line is hidden

  const phone = $derived(width > 0 && width <= 760)
  const ringSize = $derived(Math.min(height * 1.7, width * 1.05)) // the ring, zoomed in
  const ringEdge = $derived(ringSize * 0.356) // where its outer band reaches, from the left
  const colWidth = $derived(Math.round(phone ? width - 40 : width * 0.38))
  // --th in the CSS: the room inside the track (its padding is 15px top and bottom)
  const roomHeight = $derived(phone ? Math.round(height * 0.7) : trackHeight - 30)
  const GAP = 40 // between story columns

  // Let the story flow, see how wide it really is, then make room for that many columns.
  function fitColumns() {
    if (!storyEl || phone) return
    columns = Math.max(1, Math.round((storyEl.scrollWidth + GAP) / (colWidth + GAP)))
  }
  // The tether: from the ring's edge (half-way down) to the start of the big line.
  function measureTether() {
    if (!slotEl || !screenEl || phone) return (tether = null)
    const box = screenEl.getBoundingClientRect()
    const slot = slotEl.getBoundingClientRect()
    const x2 = slot.left - box.left - 10
    if (x2 < ringEdge + 4) return (tether = null) // scrolled away under the ring: hide it
    tether = { x1: ringEdge, y1: height / 2, x2, y2: slot.top - box.top + 22 }
  }
  // Re-measure whenever the window size or the passage changes, and once the fonts have arrived
  // (a different font is a different width).
  $effect(() => {
    width, height, showAlt // reading them here makes the effect re-run when they change
    columns = 1
    tick().then(() => {
      fitColumns()
      measureTether()
    })
    document.fonts?.ready.then(() => {
      fitColumns()
      measureTether()
    })
  })
```

#### 14.6 · `src/components/Stage.svelte` → `STAGE4` · the mouse wheel scrolls the track sideways

📍 Find `✏️ STEP 14 · STAGE4` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE4`.

We add the listener by hand because it must be `passive: false` to be allowed to call preventDefault() (stop the page scrolling down). The function we return removes it again.

```js
  $effect(() => {
    if (!track || phone) return
    function onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      // a panel with its own scrollbar (a long list) keeps the wheel while it can still move
      for (let el = event.target; el && el !== track; el = el.parentElement) {
        const scrollsItself = el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)
        if (scrollsItself && (event.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return
      }
      track.scrollLeft += event.deltaY
      event.preventDefault()
    }
    track.addEventListener('wheel', onWheel, { passive: false })
    return () => track.removeEventListener('wheel', onWheel)
  })
```

#### 14.7 · `src/components/Stage.svelte` → `STAGE5` · a pointer in the story ([C13 exploded view →]) scrolls to its panel

📍 Find `✏️ STEP 14 · STAGE5` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE5`.

A pointer like [C13 exploded view →] in the story scrolls the track to the panel it names.

```js
  function toPanel(ref) {
    const target = /^C13/.test(ref) && track?.querySelector('#panel-house')
    if (target) track.scrollTo({ left: target.offsetLeft - 24, behavior: 'smooth' })
  }
```

#### 14.8 · `src/components/Stage.svelte` → `STAGEM1` · the stage screen, its ring and its head

📍 Find `✏️ STEP 14 · STAGEM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM1`.

style:--x etc. hand numbers worked out in JavaScript to the CSS below.

```svelte
<section
  class="screen stage"
  class:romance={stage.mood === 'romance'}
  bind:this={screenEl}
  bind:clientWidth={width}
  bind:clientHeight={height}
  style:--feel="var(--{stage.feel})"
  style:--ring-size="{ringSize}px"
  style:--x="{phone ? 20 : Math.round(ringEdge + 26)}px"
  style:--col="{colWidth}px"
  style:--th="{roomHeight}px"
  style:--n={columns}
  style:--gap="{GAP}px"
  aria-label="{stage.id} · {stage.name}"
>
  {#if !phone}
    <div class="ring">
      <Ring stages={data.stages} eras={data.eras} marks={data.marks} acts={data.acts} current={stage.id} {turn} onpick={go} />
    </div>
  {/if}

  <header class="bar">
    <p class="code"><span class="swatch" class:dark={darkChip} style:background="var(--ring-{stage.colour})">{stage.id}</span>{stage.years}</p>
    <h2>{stage.name}</h2>
    <div class="tags">
      {#each stage.people as id}<Tag {id} />{/each}
    </div>
    <button class="back" onclick={() => go('ring')} title="Back to the ring (Esc)">← the ring</button>
  </header>
```

> 👀 **STAGEM1, M2, M3, M7 and M9 go in together**: M1 opens the `<section>` and M9 closes it. Errors in between are expected.

#### 14.9 · `src/components/Stage.svelte` → `STAGEM2` · the track begins: the story column

📍 Find `✏️ STEP 14 · STAGEM2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM2`.

The track: a row you scroll sideways. First in it, the story column.

```svelte
  <div class="track" bind:this={track} bind:clientHeight={trackHeight} onscroll={measureTether}>
    <div class="first" onanimationend={measureTether}>
      {#if stage.brand}<p class="brand" class:caps={isCaps(stage.brand)}>{stage.brand}</p>{/if}
      <div class="slotline">
        {#if stage.slot}<p class="slot" bind:this={slotEl}>{stage.slot}</p>{/if}
      </div>
      <div class="story" bind:this={storyEl}>
        {#if stage.lines}
          <ol class="lines">
            {#each stage.lines as [word, line]}<li><b>{word}</b><Essay paras={line} size="cap" /></li>{/each}
          </ol>
        {/if}
        <Essay paras={stage.story} onref={toPanel} blank={stage.blank ?? ''} />
        {#if fiction}
          <div class="fiction">
            <p class="fhead">
              <Mark letters={['F']} note={fiction.note ?? 'the whole of what follows is invented'} />
              <Essay paras={fiction.head} size="cap" />
              {#if stage.alt}<button class="or" class:on={showAlt} onclick={() => (showAlt = !showAlt)} title={showAlt ? 'the first passage' : 'the other passage'}>or</button>{/if}
            </p>
            <Essay paras={fiction.body} />
            <p class="fend"><Mark letters={['F']} note={fiction.end ?? 'the end of the fiction'} /></p>
          </div>
        {/if}
        {#if stage.margin}<p class="margin edge">{stage.margin}</p>{/if}
      </div>
    </div>
```

#### 14.10 · `src/components/Stage.svelte` → `STAGEM3` · a placeholder where the panels will go

📍 Find `✏️ STEP 14 · STAGEM3` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM3`. *(A placeholder: you delete it again in step 15.)*

Until step 15 there are no panels yet: this note sits where they'll go.

```svelte
    <p class="soon">(this stage’s panels arrive in step 15)</p>
```

#### 14.11 · `src/components/Stage.svelte` → `STAGEM7` · the button on, the tether, and the key along the foot

📍 Find `✏️ STEP 14 · STAGEM7` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM7`.

The button to the next stage, the tether line, and the key along the bottom.

```svelte
    <div class="on">
      {#if next}
        <button class="next" onclick={() => go(next.id)} title="On: {next.id} · {next.name} (→)">
          <span class="circle">→</span>
          <span class="label"><small>next · {next.id} · {next.years}</small>{next.name}</span>
        </button>
      {:else}
        <button class="next" onclick={() => go('ring')} title="Back to the ring (Esc)">
          <span class="circle">○</span>
          <span class="label"><small>the end of the ring</small>back to the ring</span>
        </button>
      {/if}
    </div>
  </div>

  {#if tether}
    <svg class="tether" aria-hidden="true">
      <line x1={tether.x1} y1={tether.y1} x2={tether.x2} y2={tether.y2} />
      <circle cx={tether.x1} cy={tether.y1} r="3" />
    </svg>
  {/if}

  <footer class="key">
    <p>
      {#each data.key.marks as [letter, meaning]}<span class="item"><b class={letter.toLowerCase()}>{letter}</b> {meaning}</span>{/each}
    </p>
    <p>
      <span class="item"><i class="sw her"></i>her</span>
      {#if stage.feel !== 'her'}<span class="item"><i class="sw feel"></i>{feelName}</span>{/if}
      <span class="item"><i class="sw lit"></i>{data.key.lit}</span>
      <span class="item"><i class="vf">?</i>{data.key.verify}</span>
    </p>
    <p class="help">
      ← → to go on ·
```

#### 14.12 · `src/components/Stage.svelte` → `STAGEM9` · the end of the key

📍 Find `✏️ STEP 14 · STAGEM9` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM9`.

The end of the key, and the closing tags.

```svelte
      <button onclick={openAbout}>how this was made</button>
    </p>
  </footer>
</section>
```

> 👀 Save: everything is there, unstyled and stacked. The three style snippets put it in place.

#### 14.13 · `src/components/Stage.svelte` → `STAGES1` · the stage's layout: ring, head, track, key

📍 Find `✏️ STEP 14 · STAGES1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STAGES1`.

Where everything sits: the ring, the bar on top, the track, the key at the bottom.

```css
  .stage {
    --pad: clamp(20px, 4vw, 64px);
  }
  .ring {
    position: absolute;
    width: var(--ring-size);
    aspect-ratio: 1;
    left: calc(var(--ring-size) / -2);
    top: calc(50% - var(--ring-size) / 2);
  }
  .bar {
    position: absolute;
    left: var(--x);
    right: 0;
    top: 0;
    height: var(--bar);
    display: flex;
    align-items: center;
    gap: clamp(12px, 2vw, 32px);
    padding-right: var(--pad);
    border-bottom: 1.5px solid var(--line);
  }
  .code {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }
  .swatch {
    padding: 2px 7px 1px;
    color: var(--ink);
    letter-spacing: 0.08em;
  }
  .swatch.dark {
    color: var(--paper);
  }
  h2 {
    font-size: var(--t-head);
    font-weight: 800;
    line-height: 1;
    white-space: nowrap;
  }
  .romance h2,
  .romance .brand {
    font-style: italic;
  }
  .tags {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 28px 4px 2px;
    overflow-x: auto;
    scrollbar-width: none;
    mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
  }
  .tags > :global(*) {
    flex: none; /* tags keep their size; the row scrolls instead */
  }
  .back {
    flex: none;
    font-size: var(--t-label);
    font-weight: 600;
    border-bottom: 2px solid var(--line);
  }
  .track {
    position: absolute;
    left: var(--x);
    right: 0;
    top: var(--bar);
    bottom: var(--foot);
    display: flex;
    align-items: flex-start;
    gap: clamp(26px, 3.4vw, 60px);
    padding: 15px var(--pad) 15px 0;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scrollbar-width: thin;
  }
  /* everything in the track slides out of the ring, one after another */
  .track > :global(*) {
    animation: spill 0.56s ease-out both;
  }
  .track > :global(:nth-child(2)) { animation-delay: 0.18s; }
  .track > :global(:nth-child(3)) { animation-delay: 0.36s; }
  .track > :global(:nth-child(n + 4)) { animation-delay: 0.54s; }
  @keyframes spill {
    from {
      opacity: 0;
      transform: translateX(-56px);
    }
  }
  .soon {
    align-self: center;
    font-style: italic;
    color: var(--ink-3);
  }
  .tether {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .tether line {
    stroke: var(--ink);
    stroke-width: 1;
  }
  .tether circle {
    fill: var(--ink);
  }
```

#### 14.14 · `src/components/Stage.svelte` → `STAGES2` · the story column: big word, rule, big line, story, fiction

📍 Find `✏️ STEP 14 · STAGES2` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STAGES2`.

The story column: the big word, the rule in the stage's colour, the big line, columns of story.

```css
  .first {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: clamp(10px, 2vh, 22px);
    height: var(--th);
  }
  .brand {
    width: var(--col);
    font-family: var(--display);
    font-size: var(--t-brand);
    font-weight: 900;
    line-height: 1;
  }
  .brand.caps {
    letter-spacing: 0.06em;
  }
  .slotline {
    width: var(--col);
    border-top: 6px solid var(--feel);
    padding-top: 10px;
  }
  .slot {
    font-size: var(--t-slot);
    line-height: 1.2;
    color: var(--ink);
    text-wrap: pretty;
  }
  /* the story: --n columns of --col each, filled one after the other */
  .story {
    flex: 1;
    min-height: 0;
    width: calc(var(--n) * var(--col) + (var(--n) - 1) * var(--gap));
    column-count: var(--n);
    column-gap: var(--gap);
    column-fill: auto;
  }
  .fiction {
    margin-top: 0.4em;
    padding-left: 16px;
    border-left: 3px solid var(--feel);
  }
  .fhead {
    margin-bottom: 0.6em;
  }
  .fhead :global(.essay) {
    display: inline;
  }
  .or {
    margin-left: 0.5em;
    padding: 0 0.15em;
    font-style: italic;
    font-size: var(--t-body);
    line-height: 1;
    border-bottom: 2px solid var(--feel);
  }
  .or:hover,
  .or.on {
    background: var(--look);
  }
  .fend {
    margin: -0.4em 0 0.8em;
  }
  .lines {
    list-style: none;
    padding: 0;
    margin: 0 0 0.8em;
    display: flex;
    flex-direction: column;
    gap: 0.7em;
  }
  .lines li {
    display: grid;
    grid-template-columns: minmax(5.5em, auto) 1fr;
    gap: 0.9em;
    align-items: baseline;
    break-inside: avoid;
  }
  .lines b {
    font-family: var(--display);
    font-weight: 800;
    font-size: calc(var(--t-cap) * 1.25);
    line-height: 1.1;
  }
  .margin.edge {
    margin-top: 0.2em;
    padding-left: 12px;
    border-left: 2px solid var(--line);
    break-inside: avoid;
  }
```

#### 14.15 · `src/components/Stage.svelte` → `STAGES3` · the button on, and the key

📍 Find `✏️ STEP 14 · STAGES3` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STAGES3`.

The round button on, and the key's little swatches.

```css
  .on {
    flex: none;
    align-self: center;
    padding-right: 4vw;
  }
  .next {
    display: flex;
    align-items: center;
    gap: 18px;
    text-align: left;
  }
  .circle {
    display: grid;
    place-items: center;
    width: max(56px, calc(112 * var(--k)));
    height: max(56px, calc(112 * var(--k)));
    border-radius: 50%;
    background: var(--ink);
    color: var(--paper);
    font-size: max(26px, calc(52 * var(--k)));
    transition: transform 0.25s;
  }
  .next:hover .circle {
    transform: translateX(5px);
  }
  .label {
    font-family: var(--display);
    font-size: max(17px, calc(30 * var(--k)));
    font-weight: 800;
    line-height: 1.04;
    white-space: nowrap;
  }
  .label small {
    display: block;
    margin-bottom: 4px;
    font-family: var(--serif);
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.14em;
    color: var(--ink-3);
  }
  .key {
    position: absolute;
    left: var(--x);
    right: 0;
    bottom: 0;
    height: var(--foot);
    display: flex;
    align-items: center;
    gap: clamp(14px, 2vw, 34px);
    padding-right: var(--pad);
    border-top: 1.5px solid var(--line);
    font-size: var(--t-chip);
    white-space: nowrap;
    overflow: hidden;
  }
  .item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .item + .item {
    margin-left: 14px;
  }
  .key b.v { color: var(--mark-v); }
  .key b.u { color: var(--mark-u); }
  .key b.f { color: var(--mark-f); }
  .sw {
    display: inline-block;
    width: 1.5em;
    height: 0.5em;
  }
  .sw.her { background: var(--her); }
  .sw.feel { background: var(--feel); }
  .sw.lit {
    height: 0.7em;
    background: var(--look);
  }
  .vf {
    display: inline-grid;
    place-items: center;
    width: 1.35em;
    height: 1.35em;
    border: 1.5px dashed var(--ink-4);
    font-style: normal;
  }
  .help {
    margin-left: auto;
    color: var(--ink-3);
  }
  .help button {
    font-weight: 600;
    color: var(--ink);
    border-bottom: 1px solid var(--line);
  }
  /* on a phone: no ring, everything in one column you scroll down */
  @media (max-width: 760px) {
    .bar {
      position: static;
      flex-wrap: wrap;
      height: auto;
      padding: 12px 20px;
    }
    .track {
      position: static;
      flex-direction: column;
      overflow: visible;
      padding: 15px 20px 60px;
    }
    .stage {
      overflow-y: auto;
    }
    .first,
    .story {
      height: auto;
      width: 100%;
    }
    .brand,
    .slotline {
      width: 100%;
    }
    .key {
      display: none;
    }
  }
```

### See it

Under STAGE3's code:

```js
$inspect(width, height, columns)
$inspect(tether)
```

Resize the window: `width` and `height` change, then `columns` (the story re-fits), then the tether's end. Scroll the track sideways: `tether` changes, then becomes `null` when the line would go under the ring. Each value depends on the one before it: cause, then effect, as you watch.

### Break it on purpose

1. In STAGE4, change `{ passive: false }` to `{ passive: true }`. Use the mouse wheel on the track. **Predict:** the track still scrolls sideways (the line that moves it still runs), but the console complains, something like *Unable to preventDefault inside passive event listener*. Browsers only let a listener stop the page scrolling if it says so up front. Here the app fills the window so you won't see the page move, but on your Webflow page the whole page would scroll down at the same time as the track scrolls sideways. Undo.
2. In STAGE3, put `//` in front of every `fitColumns()` call (there are two). Open S8, which has a long story. **Predict:** `columns` stays 1, so the box stays one column wide while the text still flows on, and the extra columns spill out over whatever comes next. Measuring is what makes room. Undo.

### Save and look

Open S3: the ring turned so S3's slice faces the text, outlined; a thin line from it to the big line; the story in two columns; the key along the bottom. The wheel scrolls sideways. *(this stage’s panels arrive in step 15)* sits after the story.

![What it looks like after step 14](tutorial-images/step-14.jpg)

### If it breaks

- **Errors after STAGEM1** — expected until M9 is in.
- **The story overlaps the ring** — STAGES1 missing.

---

<a id="step-15"></a>
## Step 15 · Panels: fetched when you open a stage, drawn from blocks

### Why this part exists

Each stage has 5–15 panels: pictures, transcriptions, notes, charts. Two decisions hold up the rest of the build:

- **Lazy loading.** All the panels together are big. So each stage's panels are a separate file (`data/stages/s3.json`), fetched only when you open that stage. The start screen stays fast.
- **Blocks.** A panel is a list of **blocks**, each with a `type`: `{ type: 'note', text: … }`, `{ type: 'pics', items: … }`. One component, `Blocks.svelte`, looks at each type and picks how to draw it. A `row` block holds more blocks, so Blocks draws its children with… Blocks. That's **recursion**: a component using itself.

From now on, almost every step is "teach Blocks a new type".

### How it connects

```
Stage  panels = loadStagePanels(base, 'S3')   ← lib/loadStory.js: fetch data/stages/s3.json → .panels
  └─ {#await panels} loading… {:then list} {#each list as panel} <Panel {panel}/> {/await}
       └─ Panel: paper, head, <Blocks blocks={panel.blocks}/>, margin
            └─ Blocks: {#each blocks} {#if type === 'note'} … {:else if type === 'row'} <Blocks …/> (itself!) …
                                                {:else} [type: drawn in a later step] {/if}
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 15.1 · `src/lib/loadStory.js` → `LOAD2` · load one stage's panels, only when it is opened

📍 Find `✏️ STEP 15 · LOAD2` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of LOAD2`.

Each stage has its own file (data/stages/s0.json …). We only fetch it when you open that stage — "lazy loading" — so the start screen appears fast.

```js
/**
 * Fetch the panels of one stage.
 * @param {string} base
 * @param {string} stageId e.g. 'S0'
 * @returns {Promise<object[]>}
 */
export async function loadStagePanels(base, stageId) {
  const file = await fetchJson(assetUrl(base, `data/stages/${stageId.toLowerCase()}.json`))
  return file.panels
}
```

> 👀 Try it:
> 
> ```js
> const load = await import('/src/lib/loadStory.js')
> const panels = await load.loadStagePanels('/', 'S0')
> panels.length          // how many panels S0 has
> panels[0]              // the first: its head, its blocks
> ```

#### 🗑 Delete the placeholder `STAGEM3` in `src/components/Stage.svelte`

Find `✏️ STEP 14 · STAGEM3` in the markup (the HTML, under `</script>`). Delete what you pasted there in step 14: everything between `⬇ paste here ⬇` and `✏️ end of STAGEM3`. *Why:* Until step 15 there are no panels yet: this note sits where they'll go.

#### 15.2 · `src/components/Stage.svelte` → `STAGE6` · fetch this stage's panels (a Promise; the markup waits for it)

📍 Find `✏️ STEP 15 · STAGE6` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE6`.

loadStagePanels starts downloading data/stages/sN.json the moment the stage opens. We don't await it here: `{#await}` in the markup shows "loading…" until it arrives.

```js
  import Panel from './Panel.svelte'
  import { loadStagePanels } from '../lib/loadStory.js'

  const { base } = getContext('herMark')
  const panels = $derived(loadStagePanels(base, stage.id))
```

#### 15.3 · `src/components/Stage.svelte` → `STAGEM4` · the stage's panels, loaded when you open it

📍 Find `✏️ STEP 15 · STAGEM4` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM4`.

`{#await}`: 'loading' while the stage's file downloads, then one Panel per panel in it.

```svelte
    {#await panels}
      <p class="soon">loading the panels…</p>
    {:then list}
      {#each list as panel}<Panel {panel} />{/each}
    {:catch error}
      <p class="soon">The panels didn’t load: {error.message}</p>
    {/await}
```

> 👀 Save, open S0: a flash of *loading the panels…*, then nothing visible (Panel.svelte is empty).

#### 15.4 · `src/components/Panel.svelte` → `PANEL1` · a panel's data

📍 Find `✏️ STEP 15 · PANEL1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of PANEL1`.

panel is one object from data/stages/sN.json: { head, blocks, drop, width, kind, margin, people … }

```js
  import Blocks from './Blocks.svelte'
  import Essay from './Essay.svelte'

  let { panel } = $props()
```

#### 15.5 · `src/components/Panel.svelte` → `PANEL2` · lit or dim: nothing yet

📍 Find `✏️ STEP 15 · PANEL2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of PANEL2`. *(A placeholder: you delete it again in step 28.)*

For now no panel is lit or dimmed. Step 28 replaces this line.

```js
  const light = '' // in step 28 this becomes 'lit-up' or 'dimmed' when you click a person's tag
```

#### 15.6 · `src/components/Panel.svelte` → `PANELM1` · draw the panel

📍 Find `✏️ STEP 15 · PANELM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of PANELM1`.

id="panel-house" lets the story's [C13 exploded view →] pointer find this panel.

```svelte
<section
  class="panel {panel.kind ?? ''} {panel.width ?? ''} {light}"
  id={panel.id ? `panel-${panel.id}` : null}
  style:--drop={panel.drop ?? 0}
  aria-label={panel.head}
>
  {#if panel.head}<h3>{panel.head}</h3>{/if}
  <div class="body"><Blocks blocks={panel.blocks} /></div>
  {#if panel.margin}<aside class="margin"><Essay paras={panel.margin} size="cap" /></aside>{/if}
</section>
```

> 👀 Save: each panel's head appears, unstyled, with nothing inside (Blocks.svelte is still blank). PANELS1 makes them papers; Blocks fills them.

#### 15.7 · `src/components/Panel.svelte` → `PANELS1` · the panel's look

📍 Find `✏️ STEP 15 · PANELS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of PANELS1`.

A panel is a sheet of paper: lighter background, a rule in the stage's colour, a soft shadow.

```css
  .panel {
    position: relative;
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-self: flex-start;
    margin-top: calc(var(--drop) * var(--th)); /* hang it lower down the track */
    max-height: calc(var(--th) * (1 - var(--drop)));
    padding: 14px 20px 18px;
    background: var(--paper-hi);
    border-top: 5px solid var(--feel);
    box-shadow:
      0 0 0 1px var(--line),
      0 10px 24px -18px rgba(21, 19, 15, 0.35);
    transition: opacity 0.35s;
  }
  /* three widths a panel can ask for (most just fit their content) */
  .narrow { width: max(260px, calc(400 * var(--k))); }
  .medium { width: max(320px, calc(560 * var(--k))); }
  .wide { width: max(420px, calc(820 * var(--k))); }
  h3 {
    flex: none;
    font-family: var(--display);
    font-size: var(--t-head);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.01em;
    text-wrap: balance;
  }
  .her h3 {
    color: var(--her);
  }
  :global(.romance) h3 {
    font-style: italic;
  }
  .body {
    position: relative;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  /* a paragraph in a panel stays a comfortable line length, however wide the panel gets */
  .body :global(.essay) {
    max-width: 34em;
  }
  .margin {
    flex: none;
    max-width: 34em;
    padding-left: 12px;
    border-left: 2px solid var(--line);
  }
  /* a panel with no paper: a picture standing on the ground */
  .bare {
    background: none;
    box-shadow: none;
    padding-left: 0;
    padding-right: 0;
  }
  /* lit-up and dimmed come from step 28: a highlighter stroke under the head, or faded right back */
  .dimmed {
    opacity: 0.18;
  }
  .lit-up h3 {
    text-decoration: underline;
    text-decoration-color: var(--look);
    text-decoration-thickness: 0.36em;
    text-underline-offset: -0.24em;
    text-decoration-skip-ink: none;
  }
  @media (max-width: 760px) {
    .panel {
      align-self: stretch;
      width: auto;
      margin-top: 0;
      max-height: none;
      overflow-x: auto;
    }
  }
```

#### 15.8 · `src/components/Blocks.svelte` → `BLOCKS1` · the blocks, and the simple pieces they're drawn with

📍 Find `✏️ STEP 15 · BLOCKS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS1`.

Importing Blocks inside Blocks.svelte is allowed: a row draws its children with Blocks.

```js
  import { getContext } from 'svelte'
  import Blocks from './Blocks.svelte'
  import Essay from './Essay.svelte'
  import Tag from './Tag.svelte'
  import Glyph from './Glyph.svelte'
  import List from './blocks/List.svelte'
  import Pictures from './blocks/Pictures.svelte'

  let { blocks = [] } = $props()
  const { asset } = getContext('herMark')
```

#### 15.9 · `src/components/Blocks.svelte` → `BLOCKSM1` · text-like blocks, rows and stacks, lists and pictures

📍 Find `✏️ STEP 15 · BLOCKSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM1`.

One `{#if}` … `{:else if}` … chain: each block type gets one line (or a few). {...block} hands every key of the block to the component as a prop.

```svelte
{#each blocks as block}
  {#if block.type === 'text'}
    <Essay paras={block.paras} size={block.size} />
  {:else if block.type === 'note'}
    <div class="note {block.style ?? ''}"><Essay paras={block.text} size="cap" /></div>
  {:else if block.type === 'kicker'}
    <p class="kicker">{block.text}</p>
  {:else if block.type === 'subhead'}
    <h4 class="subhead">{block.text}</h4>
  {:else if block.type === 'blank'}
    <p class="blank">{block.text}</p>
  {:else if block.type === 'aw'}
    <p class="aw" title="Aubrey writes this">[AW] {block.label}</p>
  {:else if block.type === 'tagline'}
    <div class="tagline"><Tag id={block.id} size={block.size} label={block.label} />{#if block.text}<Essay paras={block.text} size="cap" />{/if}</div>
  {:else if block.type === 'tags'}
    <div class="tags" class:column={block.column}>{#each block.ids as id}<Tag {id} />{/each}</div>
  {:else if block.type === 'glyph'}
    <span class="glyph" title={block.title}><Glyph name={block.name} size={block.size} /></span>
  {:else if block.type === 'row'}
    <div class="row {block.align ?? 'start'}"><Blocks blocks={block.blocks} /></div>
  {:else if block.type === 'stack'}
    <div class="stack {block.width ?? ''}"><Blocks blocks={block.blocks} /></div>
  {:else if block.type === 'list'}
    <List {...block} />
  {:else if block.type === 'pics'}
    <Pictures {...block} />
  {:else if block.type === 'img'}
    <img class="chart" src={asset(block.src)} alt={block.alt} style:width={block.w ? `${block.w}px` : null} style:height={block.h ? `calc(${block.h} * var(--th))` : null} loading="lazy" />
  {:else if block.type === 'table'}
    <table>
      <thead><tr>{#each block.head as cell}<th>{cell}</th>{/each}</tr></thead>
      <tbody>
        {#each block.rows as row}
          <tr>{#each row as cell, i}{#if i === 0 && block.firstColHead}<th scope="row">{cell}</th>{:else}<td><Essay paras={cell} size="cap" /></td>{/if}{/each}</tr>
        {/each}
      </tbody>
    </table>
```

> 👀 **BLOCKSM1 and BLOCKSM12 go together**: M1 opens the `{#each}` and the `{#if}`, and M12 closes them.

#### 15.10 · `src/components/Blocks.svelte` → `BLOCKSM12` · anything we haven't built yet

📍 Find `✏️ STEP 15 · BLOCKSM12` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM12`.

While you build, types from later steps land here, so nothing vanishes silently.

```svelte
  {:else}
    <p class="todo">[{block.type}: drawn in a later step]</p>
  {/if}
{/each}
```

> 👀 Save: text and notes appear; every type not built yet shows as *[quote: drawn in a later step]*; lists and pictures are blank (their components are empty).

#### 15.11 · `src/components/Blocks.svelte` → `BLOCKSS1` · the simple blocks' look

📍 Find `✏️ STEP 15 · BLOCKSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSS1`.

Looks for the simple blocks: notes in their styles, rows and stacks, tables, the to-do box.

```css
  .note {
    color: var(--ink-2);
  }
  .note.src,
  .note.dim {
    color: var(--ink-3);
  }
  .note.src :global(.essay) {
    font-size: var(--t-chip);
    letter-spacing: 0.02em;
  }
  .note.margin {
    padding-left: 12px;
    border-left: 2px solid var(--line);
    font-style: italic;
  }
  .note.lead :global(.essay) {
    font-family: var(--display);
    font-size: var(--t-head-s);
    font-weight: 800;
    line-height: 1.1;
    color: var(--ink);
  }
  .note.bold :global(.essay) {
    font-weight: 700;
    color: var(--ink);
  }
  .note.flag {
    padding: 6px 10px;
    border: 2px solid var(--her);
    color: var(--her);
    font-weight: 600;
  }
  .subhead {
    margin-top: 0.6em;
    font-family: var(--display);
    font-size: var(--t-head-s);
    font-weight: 800;
  }
  .blank {
    font-family: var(--display);
    font-size: var(--t-num);
    font-weight: 900;
    line-height: 1;
  }
  .aw {
    padding: 10px;
    border: 2px dashed var(--ink-4);
    text-align: center;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--ink-3);
  }
  .tagline {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px 10px;
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .tags.column {
    flex-direction: column;
    align-items: flex-start;
  }
  .glyph {
    display: block;
    color: var(--ink);
  }
  .row {
    display: flex;
    gap: clamp(12px, 1.6vw, 26px);
  }
  .row.center { align-items: center; }
  .row.end { align-items: flex-end; }
  .row.start { align-items: flex-start; }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .stack.narrow { width: max(200px, calc(300 * var(--k))); }
  .stack.medium { width: max(260px, calc(440 * var(--k))); }
  .stack.wide { width: max(320px, calc(640 * var(--k))); }
  .chart {
    display: block;
    max-width: 100%;
    object-fit: contain;
    object-position: left top;
  }
  table {
    border-collapse: collapse;
    font-size: var(--t-cap);
  }
  th,
  td {
    padding: 5px 12px 5px 0;
    border-bottom: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
  }
  thead th {
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  th[scope='row'] {
    font-weight: 600;
    color: var(--ink-2);
  }
  td :global(.essay) {
    margin: 0;
  }
  .frame {
    max-width: 100%;
    border: 0;
    filter: grayscale(0.3);
  }
  .todo {
    padding: 8px 10px;
    border: 1px dashed var(--ink-4);
    font-size: var(--t-chip);
    font-style: italic;
    color: var(--ink-3);
  }
```

#### 15.12 · `src/components/blocks/List.svelte` → `LIST1` · a list's items and its style

📍 Find `✏️ STEP 15 · LIST1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of LIST1`.

Every item is an object; most keys are optional, so the markup checks before drawing each.

```js
  import { getContext } from 'svelte'
  import Essay from '../Essay.svelte'
  import Tag from '../Tag.svelte'
  import Glyph from '../Glyph.svelte'

  let { items = [], style = 'rows' } = $props()
  const { ui, toggleFocus } = getContext('herMark')
  const litEvent = $derived(ui.focus?.kind === 'event' ? ui.focus.id : null)
```

#### 15.13 · `src/components/blocks/List.svelte` → `LISTM1` · draw the list

📍 Find `✏️ STEP 15 · LISTM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of LISTM1`.

style:padding-left makes the stairs: item i moves i × 26px to the right.

```svelte
<ol class="list {style}">
  {#each items as item, i}
    <li
      class:her={item.her}
      class:big={item.big}
      class:end={item.end}
      class:picked={item.event && item.event === litEvent}
      style:padding-left={style === 'stairs' ? `${i * 26}px` : null}
      style:--tone={item.tone ? `var(--${item.tone})` : null}
    >
      {#if item.glyph}<span class="icon"><Glyph name={item.glyph} size={22} /></span>{/if}
      {#if item.days}<span class="icon days">{item.days}</span>{/if}
      {#if item.arrow}<span class="arrow">→ <Essay paras={item.arrow} size="cap" /></span>{/if}
      {#if item.k}
        {#if item.event}
          <button class="k" onclick={() => toggleFocus('event', item.event)}>{item.k}</button>
        {:else}
          <b class="k">{item.k}</b>
        {/if}
      {/if}
      {#if item.tag && style !== 'stairs'}<Tag id={item.tag} label={item.tagLabel} />{/if}
      {#if item.t}
        {#if item.url}
          <a class="t" href={item.url} target="_blank" rel="noopener">{item.t} ↗</a>
        {:else}
          <span class="t"><Essay paras={item.t} size="cap" /></span>
        {/if}
      {/if}
      {#if item.s}<small>{item.s}</small>{/if}
      {#if item.url && !item.t}<a href={item.url} target="_blank" rel="noopener">↗</a>{/if}
      {#if item.tag && style === 'stairs'}
        <span class="who"><Tag id={item.tag} />{#if item.tagNote}<small>{item.tagNote}</small>{/if}</span>
      {/if}
    </li>
  {/each}
</ol>
```

> 👀 Save: lists appear.

#### 15.14 · `src/components/blocks/List.svelte` → `LISTS1` · the list styles

📍 Find `✏️ STEP 15 · LISTS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of LISTS1`.

One look per list style: rows, dates, stairs, icons, fees, chain, inline, days, line, lines, people.

```css
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--t-cap);
  }
  li {
    display: flex;
    align-items: baseline;
    gap: 10px;
  }
  li :global(.essay) {
    display: inline;
    margin: 0;
  }
  .k {
    flex: none;
    font-weight: 700;
    text-align: left;
  }
  button.k:hover {
    color: var(--her);
  }
  small {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  a {
    color: inherit;
    border-bottom: 1px solid var(--line);
  }
  .icon {
    flex: none;
    align-self: center;
    display: grid;
    place-items: center;
    width: 30px;
  }
  .days {
    font-family: var(--display);
    font-weight: 900;
    font-size: var(--t-head-s);
  }
  .picked .k,
  .picked .t {
    background: var(--look); /* the date you clicked, highlighted */
  }

  /* rows: key | text | note, ruled */
  .rows li {
    flex-wrap: wrap;
    padding-bottom: 5px;
    border-bottom: 1px solid var(--line);
  }
  .rows .k {
    min-width: 7em;
  }
  /* dates: the year big, in its colour */
  .dates .k {
    min-width: 3.2em;
    font-family: var(--display);
    font-weight: 900;
    font-size: var(--t-head-s);
    color: var(--tone, var(--ink));
  }
  .dates .big .k {
    font-size: var(--t-num);
  }
  /* stairs: each act a step up and to the right */
  .stairs {
    gap: 0;
  }
  .stairs li {
    align-items: center;
    height: 44px;
    border-left: 1px solid var(--line);
    border-bottom: 1px solid var(--ink);
  }
  .stairs .k {
    padding-left: 6px;
    font-family: var(--display);
    font-weight: 800;
  }
  .stairs .t {
    white-space: nowrap;
    color: var(--ink-2);
  }
  .who {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    padding-right: 6px;
  }
  /* icons: a glyph, then a line */
  .icons li {
    align-items: center;
  }
  /* fees: who was paid */
  .fees .k {
    min-width: 2.6em;
    font-family: var(--display);
    font-weight: 900;
  }
  .fees .her {
    color: var(--her);
  }
  /* chain: a tag, then "knew" → a tag, then "his son" → a tag */
  .chain {
    gap: 8px;
  }
  .chain li {
    align-items: center;
  }
  .chain .k {
    font-weight: 400;
    font-style: italic;
    color: var(--ink-3);
  }
  /* inline: one line, dotted */
  .inline {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: var(--t-chip);
  }
  /* days: the weekday and date, then the line */
  .days li {
    flex-direction: column;
    gap: 2px;
  }
  .days .k {
    font-family: var(--display);
    font-weight: 800;
  }
  /* line: a line of descent, each generation an arrow on */
  .line {
    max-width: 40em;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px 10px;
    font-size: var(--t-chip);
    line-height: 1.35;
    color: var(--ink-2);
  }
  .line li {
    display: inline-flex;
  }
  .arrow {
    white-space: nowrap;
    color: var(--ink);
  }
  .line .end .t {
    font-weight: 600;
    color: var(--ink);
  }
  /* lines: plain lines, a little apart */
  .lines {
    gap: 0.6em;
    max-width: 40em;
  }
  /* people: a glyph, then a bold name and their line */
  .people li {
    align-items: flex-start;
  }
  .people .her :global(strong) {
    color: var(--her);
  }
```

#### 15.15 · `src/components/blocks/Pictures.svelte` → `PICS1` · look each picture up in the archive's plates

📍 Find `✏️ STEP 15 · PICS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of PICS1`.

A plate is { src, w, h, label, credit, license, alt }. If an item gives no width, we work it out from the picture's own shape: width = height × (w ÷ h).

```js
  import { getContext } from 'svelte'

  let { items = [], caption = null, column = false } = $props()
  const { data, asset, openView } = getContext('herMark')

  const pictures = $derived(
    items
      .filter((item) => data.archive.plates[item.id]) // skip any picture that isn't in the archive
      .map((item) => {
        const plate = data.archive.plates[item.id]
        const width = item.round ? item.h : (item.w ?? (item.h * plate.w) / plate.h)
        return { ...item, plate, width }
      }),
  )
```

#### 15.16 · `src/components/blocks/Pictures.svelte` → `PICSM1` · draw the pictures

📍 Find `✏️ STEP 15 · PICSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of PICSM1`.

calc(0.3 * var(--th)) = 30% of the track's height.

```svelte
<div class="pictures" class:column>
  {#each pictures as p}
    <button
      class="pic"
      class:round={p.round}
      class:doc={p.doc}
      style:width="calc({p.width} * var(--th))"
      style:height="calc({p.h} * var(--th))"
      onclick={() => openView({ plate: p.id })}
      title="{p.plate.label} · {p.plate.credit} · {p.plate.license}"
    >
      <img src={asset(p.plate.src)} alt={p.plate.alt ?? p.plate.label} loading="lazy" />
      {#if !p.round}
        <span class="credit">
          {#if p.n}<b>pl. {p.n}</b>{/if}
          <span>{p.plate.label}</span>
          <span class="dim">{p.plate.credit} · {p.plate.license}</span>
        </span>
        <span class="view">view</span>
      {/if}
    </button>
  {/each}
</div>
{#if caption}<p class="cap">{caption}</p>{/if}
```

> 👀 Save: pictures appear.

#### 15.17 · `src/components/blocks/Pictures.svelte` → `PICSS1` · the pictures' look: grey, feathered, credit on hover

📍 Find `✏️ STEP 15 · PICSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of PICSS1`.

Grey and faded at the edges (mask-image); the credit slides in when you hover.

```css
  .pictures {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .pictures.column {
    flex-direction: column;
  }
  .pic {
    position: relative;
    display: block;
    flex: none;
    overflow: hidden;
    cursor: zoom-in;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: grayscale(1) sepia(0.16) contrast(1.06);
    mix-blend-mode: multiply;
    /* the edges fade into the paper */
    mask-image: radial-gradient(ellipse 66% 64% at 50% 50%, #000 52%, transparent 100%);
    transition: filter 0.3s;
  }
  .pic:hover img {
    filter: grayscale(1) contrast(1.14);
  }
  .credit {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 24px 10px 8px;
    background: linear-gradient(transparent, rgba(239, 235, 227, 0.92) 30%);
    font-size: var(--t-chip);
    line-height: 1.2;
    text-align: left;
    opacity: 0;
    transition: opacity 0.2s;
  }
  .credit b {
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .dim {
    color: var(--ink-3);
  }
  .pic:hover .credit,
  .pic:focus-visible .credit {
    opacity: 1;
  }
  .view {
    position: absolute;
    right: 6px;
    top: 6px;
    padding: 0 6px;
    border: 1.5px solid var(--line);
    background: rgba(239, 235, 227, 0.72);
    font-size: var(--t-chip);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    line-height: 24px;
    transition: opacity 0.2s;
  }
  .pic:hover .view {
    opacity: 0;
  }
  /* round: a medallion with a thin ink ring */
  .round {
    border-radius: 50%;
    box-shadow: 0 0 0 2px var(--ink);
  }
  .round img {
    mask-image: none;
  }
  /* a scan or a clipping: shown whole, never feathered, so no handwriting is lost */
  .doc img {
    object-fit: contain;
    mask-image: none;
    filter: grayscale(1) contrast(1.04);
  }
```

### See it

Under STAGE6's code: `$inspect(panels)`. Open S0: a Promise, pending, then resolved. And DevTools → Network: open S0, see `s0.json` load; open S1, see `s1.json`. Each only when needed. Go back to S0: it's asked for again (a new Stage makes a new Promise), and the browser may answer from its cache (status 304).

In `Blocks.svelte` add `$inspect(blocks.map((b) => b.type))`: every list of block types as it's drawn, including the inner lists of rows (that's the recursion, visible).

### Break it on purpose

Rename `public/data/stages/s0.json` to `s0x.json`. Open S0. **Predict:** S0 says *The panels didn’t load*, with the HTML-instead-of-JSON message from step 4 (Vite answers with `index.html` again), but S1 still works, because each stage has its own file and its own `{#await}`. One stage breaks; the rest of the story doesn't. Rename it back.

### Save and look

Open S0 and scroll right: panels hanging at different heights, with pictures, transcriptions and notes, and some *[quote: drawn in a later step]* boxes.

![What it looks like after step 15](tutorial-images/step-15.jpg)

### If it breaks

- **`Blocks is not defined` inside Blocks** — the `import Blocks from './Blocks.svelte'` line in BLOCKS1.

---

<a id="step-16"></a>
## Step 16 · The archive: quotes, handwriting, scans

### Why this part exists

The panels' *[quote: drawn in a later step]* boxes are the archive itself: quotations with the line of handwriting under them, whole pages with the lines that matter lit in lemon, the old soldiers of 1837, page references, the newspaper, the coins, thumbnails of every page, the readings that disagree, every date a computer found.

They're thirteen small components, all following one pattern: **look something up in `data.archive` by its key, draw it, and open the Viewer when it's clicked** (the Viewer itself is step 17: until then a click sets `ui.view`, and nothing shows it).

Plug them all into Blocks first: the *[… later step]* boxes vanish (the components are empty). Then fill each one, and watch its blocks appear.

### How it connects

```
Blocks {:else if type === 'quote'} <Quote {...block} />     ← {...block}: every key of the block becomes a prop
  Quote: data.archive.crops[crop] → the handwriting · data.archive.pages[page] → <PageChip page=…/>
         onclick → openView({ crop, page, text, who })  ──▶ ui.view  (drawn in step 17)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 16.1 · `src/components/Blocks.svelte` → `BLOCKS2` · the archive's pieces: quotations, handwriting, scans

📍 Find `✏️ STEP 16 · BLOCKS2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS2`.

Import the components that draw quotations, handwriting, scans and the other archive pieces.

```js
  import Quote from './blocks/Quote.svelte'
  import Ink from './blocks/Ink.svelte'
  import PageScan from './blocks/PageScan.svelte'
  import PageChip from './blocks/PageChip.svelte'
  import Stats from './blocks/Stats.svelte'
  import Witness from './blocks/Witness.svelte'
  import Scene from './blocks/Scene.svelte'
  import Readings from './blocks/Readings.svelte'
  import Cards from './blocks/Cards.svelte'
  import Credits from './blocks/Credits.svelte'
  import Entities from './blocks/Entities.svelte'
  import PageGrid from './blocks/PageGrid.svelte'
  import Coins from './blocks/Coins.svelte'
```

#### 16.2 · `src/components/Blocks.svelte` → `BLOCKSM2` · the archive's pieces

📍 Find `✏️ STEP 16 · BLOCKSM2` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM2`.

One line per archive block type: if the type matches, draw that component with the block's data.

```svelte
  {:else if block.type === 'quote'}
    <Quote {...block} />
  {:else if block.type === 'ink'}
    <Ink {...block} />
  {:else if block.type === 'page'}
    <PageScan {...block} />
  {:else if block.type === 'ref'}
    <PageChip {...block} />
  {:else if block.type === 'stats'}
    <Stats {...block} />
  {:else if block.type === 'witness'}
    <Witness {...block} />
  {:else if block.type === 'scene'}
    <Scene {...block} />
  {:else if block.type === 'readings'}
    <Readings {...block} />
  {:else if block.type === 'cards'}
    <Cards {...block} />
  {:else if block.type === 'credits'}
    <Credits {...block} />
  {:else if block.type === 'entities'}
    <Entities {...block} />
  {:else if block.type === 'pagegrid'}
    <PageGrid {...block} />
  {:else if block.type === 'coins'}
    <Coins {...block} />
```

> 👀 Save: the *[quote…]*, *[ink…]* etc. boxes **disappear**: Blocks now hands them to the components, which are still empty. Now fill them one by one.

#### 16.3 · `src/components/blocks/PageChip.svelte` → `CHIP1` · which file and page

📍 Find `✏️ STEP 16 · CHIP1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of CHIP1`.

archive.pages['53915702-p05'] → { file: 'bates', n: 5, series: 'W.17245', … } archive.files.bates → { series, label, glyph: 'button' }

```js
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'

  let { page = null, url = null, text = '' } = $props()
  const { data, openView } = getContext('herMark')
  const scan = $derived(page ? data.archive.pages[page] : null)
  const file = $derived(scan ? data.archive.files[scan.file] : null)
  const full = $derived(file ? `${file.series} p. ${scan.n} · ${file.label}` : 'the page at the National Archives')
```

#### 16.4 · `src/components/blocks/PageChip.svelte` → `CHIPM1` · the chip, and (as a block) its line

📍 Find `✏️ STEP 16 · CHIPM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CHIPM1`.

A `{#snippet}` draws the chip once; the block version adds its line and opens the page.

```svelte
{#snippet chip()}
  {#if file}
    <span class="chip" title={full}><Glyph name={file.glyph} size={20} /><span>{scan.n}</span></span>
  {:else if url}
    <span class="chip ext" title={full}>↗</span>
  {/if}
{/snippet}

{#if text}
  {#if scan}
    <button class="ref" onclick={() => openView({ page })} title="Open the page">{@render chip()}<span class="t">{text}</span></button>
  {:else if url}
    <a class="ref" href={url} target="_blank" rel="noopener">{@render chip()}<span class="t">{text}</span></a>
  {:else}
    <p class="ref"><span class="t">{text}</span></p>
  {/if}
{:else}
  {@render chip()}
{/if}
```

#### 16.5 · `src/components/blocks/PageChip.svelte` → `CHIPS1` · the chip's look

📍 Find `✏️ STEP 16 · CHIPS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of CHIPS1`.

A small bordered box.

```css
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 28px;
    padding: 0 7px 0 5px;
    border: 1.5px solid var(--line);
    color: var(--ink-2);
    font-size: var(--t-chip);
    font-style: normal;
    line-height: 1;
    vertical-align: 2px;
    white-space: nowrap;
  }
  .ext {
    padding: 0 7px;
  }
  .ref {
    display: flex;
    align-items: center;
    gap: 8px;
    text-align: left;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .ref:hover .t {
    color: var(--ink);
  }
```

#### 16.6 · `src/components/blocks/Quote.svelte` → `QUOTE1` · the quotation's crop, page and speaker

📍 Find `✏️ STEP 16 · QUOTE1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of QUOTE1`.

A crop (archive.crops) is one line of handwriting cut out of a page, with the page it came from. If there's no crop but there is a page, we show the page small beside the words instead.

```js
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'
  import PageChip from './PageChip.svelte'

  let { text, who = '', by = null, crop = null, page = null, url = null, verify = false, her = false, inline = false, scan = !inline, go: goTo = null, goLabel = null } = $props()
  const { data, asset, openView, go, stageById } = getContext('herMark')

  const cropImg = $derived(crop ? data.archive.crops[crop] : null)
  const pageKey = $derived(page ?? cropImg?.page ?? null)
  const pageScan = $derived(pageKey ? data.archive.pages[pageKey] : null)
  const speaker = $derived(by ? data.cast[by] : null)
```

#### 16.7 · `src/components/blocks/Quote.svelte` → `QUOTEM1` · draw it: a button if there's a page to open, a link if it's elsewhere

📍 Find `✏️ STEP 16 · QUOTEM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of QUOTEM1`.

The words, the handwriting under them, then who said it and the page. The whole thing opens the page.

```svelte
{#snippet body()}
  <span class="q">“{text}”</span>
  {#if scan && cropImg}<img class="ink" src={asset(cropImg.src)} alt={cropImg.alt} style:aspect-ratio="{cropImg.w} / {cropImg.h}" loading="lazy" />{/if}
  {#if who || speaker || pageScan || url || verify}
    <span class="meta">
      {#if speaker || who}<span class="who">{#if speaker}<Glyph name={speaker.glyph} size={22} />{/if}{#if who}<span>{who}</span>{/if}</span>{/if}
      {#if pageScan}<PageChip page={pageKey} />{:else if url}<PageChip {url} />{/if}
      {#if verify}<span class="vf" title="from the brief, not yet checked against the page">?</span>{/if}
    </span>
  {/if}
{/snippet}

<div class="quote" class:her class:inline>
  {#if pageScan}
    <button class="box" class:paged={scan && !cropImg} onclick={() => openView({ crop, page: pageKey, text, who })} title="Open the page">
      {#if scan && !cropImg}
        <img class="pg" src={asset(pageScan.thumb)} alt={pageScan.alt} style:aspect-ratio="{pageScan.w} / {pageScan.h}" loading="lazy" />
        <span class="txt">{@render body()}</span>
      {:else}
        {@render body()}
      {/if}
    </button>
  {:else if url}
    <a class="box" href={url} target="_blank" rel="noopener">{@render body()}</a>
  {:else}
    <span class="box">{@render body()}</span>
  {/if}
  {#if goTo}<button class="go" onclick={() => go(goTo)}>{goTo} · {stageById(goTo)?.name ?? goLabel} →</button>{/if}
</div>
```

> 👀 Save, open S0: the quotations appear (plain until QUOTES1).

#### 16.8 · `src/components/blocks/Quote.svelte` → `QUOTES1` · the quotation's look

📍 Find `✏️ STEP 16 · QUOTES1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of QUOTES1`.

Italic words; her words in her red.

```css
  .quote {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: 100%;
  }
  .box {
    display: block;
    width: 100%;
    text-align: left;
    color: var(--ink);
    text-decoration: none;
  }
  .q {
    display: block;
    font-style: italic;
    font-size: var(--t-body);
    line-height: 1.24;
  }
  .her .q {
    color: var(--her);
  }
  button.box:hover .q,
  a.box:hover .q {
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-underline-offset: 5px;
  }
  /* the line itself, ink on the paper, under its words */
  .ink {
    display: block;
    width: 100%;
    height: auto;
    margin-top: 8px;
    mix-blend-mode: multiply;
  }
  .paged {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .pg {
    flex: none;
    width: 96px;
    height: auto;
    filter: grayscale(1) contrast(1.05);
    mix-blend-mode: multiply;
    outline: 1px solid var(--line);
  }
  .txt {
    flex: 1;
    min-width: 0;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin-top: 6px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .who {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .vf {
    display: inline-grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border: 1.5px dashed var(--ink-4);
    font-style: normal;
  }
  /* inline: the source runs on after the words instead of under them */
  .inline .q,
  .inline .meta {
    display: inline;
  }
  .inline .meta {
    margin-left: 10px;
  }
  .inline .who {
    vertical-align: -4px;
  }
  .go {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
    border-bottom: 1px solid var(--line);
  }
```

#### 16.9 · `src/components/blocks/Ink.svelte` → `INK1` · the crop and its size

📍 Find `✏️ STEP 16 · INK1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of INK1`.

w is in pixels; h is a fraction of the track's height. Give one; the other follows the shape.

```js
  import { getContext } from 'svelte'

  let { crop, w = null, h = null, her = false, caption = null, page = null, label = null } = $props()
  const { data, asset, openView } = getContext('herMark')
  const ink = $derived(data.archive.crops[crop])
```

#### 16.10 · `src/components/blocks/Ink.svelte` → `INKM1` · draw the ink

📍 Find `✏️ STEP 16 · INKM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of INKM1`.

mix-blend-mode: multiply (in the CSS) lets our paper colour show through the scan's white.

```svelte
{#if ink}
  <figure class="ink">
    <button
      class="crop"
      style:width={w ? `${w}px` : `calc(${h} * var(--th) * ${ink.w / ink.h})`}
      style:aspect-ratio="{ink.w} / {ink.h}"
      onclick={() => openView({ crop, page: page ?? ink.page })}
      aria-label={label ?? ink.alt}
      title="Open the page"
    >
      <img src={asset(ink.src)} alt="" loading="lazy" />
    </button>
    {#if caption}<figcaption class:her>{caption}</figcaption>{/if}
  </figure>
{/if}
```

#### 16.11 · `src/components/blocks/Ink.svelte` → `INKS1` · the ink's look

📍 Find `✏️ STEP 16 · INKS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of INKS1`.

multiply blends the scan's white into our paper, so only the ink shows.

```css
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .crop {
    position: relative;
    display: block;
    max-width: 100%;
    cursor: zoom-in;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    mix-blend-mode: multiply;
  }
  figcaption {
    font-size: var(--t-chip);
    font-style: italic;
    color: var(--ink-3);
  }
  figcaption.her {
    color: var(--her);
  }
```

#### 16.12 · `src/components/blocks/PageScan.svelte` → `SCAN1` · the page, its paper, and its lit lines

📍 Find `✏️ STEP 16 · SCAN1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of SCAN1`.

Some pages have a cleaned-up "paper" version (the background evened out); we prefer it. A lit box is [left, top, right, bottom], each 0–1 of the page, so it fits at any size. text and who aren't shown here: they go to the Viewer, which prints them under the page.

```js
  import { getContext } from 'svelte'

  let { page, h = 0.9, crop = null, text = '', who = '' } = $props()
  const { data, asset, openView } = getContext('herMark')
  const scan = $derived(data.archive.pages[page])
  const boxes = $derived(data.archive.lit[page] ?? [])
  const ratio = $derived(scan?.paper ? scan.paper.w / scan.paper.h : scan ? scan.w / scan.h : 0.7)
```

#### 16.13 · `src/components/blocks/PageScan.svelte` → `SCANM1` · draw the page

📍 Find `✏️ STEP 16 · SCANM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of SCANM1`.

The page at its true shape (aspect-ratio), the lit lines laid over it, its reference in the corner.

```svelte
{#if scan}
  <figure class="scan">
    <button
      class="page"
      style:height="calc({h} * var(--th))"
      style:aspect-ratio={ratio}
      onclick={() => openView({ page, crop, text, who })}
      aria-label="{scan.series} p. {scan.n}, {scan.title}: open the page"
      title="Open the page"
    >
      <img src={asset(scan.paper?.src ?? scan.src)} alt={scan.alt} loading="lazy" />
      {#each boxes as [x0, y0, x1, y1]}
        <span class="lit" style:left="{x0 * 100}%" style:top="{y0 * 100}%" style:width="{(x1 - x0) * 100}%" style:height="{(y1 - y0) * 100}%"></span>
      {/each}
      <span class="ref">{scan.series} · p. {scan.n}</span>
    </button>
  </figure>
{/if}
```

> 👀 Save, open S7: whole pages appear (the lemon highlights come with SCANS1).

#### 16.14 · `src/components/blocks/PageScan.svelte` → `SCANS1` · the page's look

📍 Find `✏️ STEP 16 · SCANS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of SCANS1`.

The highlighter: lemon boxes, blended under the ink.

```css
  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 100%;
  }
  .page {
    position: relative;
    display: block;
    max-width: 100%;
    cursor: zoom-in;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    filter: grayscale(1) contrast(1.04);
    mix-blend-mode: multiply;
    box-shadow: 0 0 0 1px var(--line);
  }
  .page:hover img {
    filter: grayscale(1) contrast(1.14);
  }
  /* the highlighter: lemon, under the ink */
  .lit {
    position: absolute;
    background: var(--look);
    mix-blend-mode: multiply;
    opacity: 0.62;
    pointer-events: none;
  }
  .ref {
    position: absolute;
    right: 6px;
    bottom: 6px;
    padding: 0 6px;
    background: rgba(239, 235, 227, 0.86);
    font-size: var(--t-chip);
    line-height: 1.5;
    color: var(--ink-2);
  }
```

#### 16.15 · `src/components/blocks/Stats.svelte` → `STATS1` · the numbers

📍 Find `✏️ STEP 16 · STATS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STATS1`.

items: a big number, what it counts, and (sometimes) the same number in handwriting.

```js
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'

  let { items = [] } = $props()
  const { data, asset, openView } = getContext('herMark')
```

#### 16.16 · `src/components/blocks/Stats.svelte` → `STATSM1` · draw the numbers

📍 Find `✏️ STEP 16 · STATSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STATSM1`.

One column per number.

```svelte
<div class="stats">
  {#each items as item}
    {@const ink = item.crop ? data.archive.crops[item.crop] : null}
    <div class="stat" class:her={item.her} title={item.title}>
      <span class="n">{item.n}</span>
      <span class="label">
        {#each item.glyphs ?? [] as g}<Glyph name={g} size={18} />{/each}
        {item.label}
      </span>
      {#if ink}
        <button class="ink" onclick={() => openView({ crop: item.crop, page: ink.page })} title="Open the page">
          <img src={asset(ink.src)} alt={ink.alt} style:aspect-ratio="{ink.w} / {ink.h}" loading="lazy" />
        </button>
      {/if}
    </div>
  {/each}
</div>
```

#### 16.17 · `src/components/blocks/Stats.svelte` → `STATSS1` · the numbers' look

📍 Find `✏️ STEP 16 · STATSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STATSS1`.

Big Bodoni numbers; hers in red.

```css
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 14px 28px;
  }
  .stat {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .n {
    font-family: var(--display);
    font-size: var(--t-num);
    font-weight: 900;
    line-height: 0.95;
  }
  .her .n {
    color: var(--her);
  }
  .label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .ink img {
    display: block;
    width: 110px;
    height: auto;
    mix-blend-mode: multiply;
  }
```

#### 16.18 · `src/components/blocks/Witness.svelte` → `WIT1` · one witness

📍 Find `✏️ STEP 16 · WIT1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of WIT1`.

One old soldier of 1837: his tag, his age, his words, his page.

```js
  import Tag from '../Tag.svelte'
  import Essay from '../Essay.svelte'
  import Ink from './Ink.svelte'
  import PageChip from './PageChip.svelte'

  let { id, age, what = '', text, crop = null, page = null, url = null, ref = '', small = false, drop = 0 } = $props()
```

#### 16.19 · `src/components/blocks/Witness.svelte` → `WITM1` · draw the card

📍 Find `✏️ STEP 16 · WITM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of WITM1`.

==camp colour man== in the text is drawn lit by Essay (marks.js knows the == == sign).

```svelte
<article class="witness" class:small style:--drop={drop}>
  <p class="who"><Tag {id} />{#if what}<span class="what">{what}</span>{/if}</p>
  <p class="age">{age}</p>
  <Essay paras={text} size="cap" />
  {#if crop}<Ink {crop} w={small ? 200 : 300} />{/if}
  <p class="src">{#if page}<PageChip {page} />{:else if url}<PageChip {url} />{/if}<span>{ref}</span></p>
</article>
```

> 👀 Save, open S2: *Three men.* (Witness uses Ink, so the handwriting only shows once INK1–INKS1 are in, which they are.)

#### 16.20 · `src/components/blocks/Witness.svelte` → `WITS1` · the card's look

📍 Find `✏️ STEP 16 · WITS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of WITS1`.

A small sheet of paper of its own, hanging lower if `drop` says so.

```css
  .witness {
    flex: none;
    width: max(240px, calc(400 * var(--k)));
    max-height: calc(var(--th) - 60px);
    overflow-y: auto;
    margin-top: calc(var(--drop) * var(--th));
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 18px 16px;
    background: var(--paper-hi);
    border-top: 5px solid var(--feel);
    box-shadow:
      0 0 0 1px var(--line),
      0 10px 24px -18px rgba(21, 19, 15, 0.35);
    scrollbar-width: thin;
  }
  .small {
    width: max(160px, calc(250 * var(--k)));
  }
  .who {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .what {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .age {
    font-family: var(--display);
    font-size: var(--t-num);
    font-weight: 800;
    line-height: 0.95;
  }
  .small .age {
    font-size: calc(var(--t-num) * 0.7);
  }
  .src {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
```

#### 16.21 · `src/components/blocks/Scene.svelte` → `SCENE1` · which scene, and two helpers for drawing

📍 Find `✏️ STEP 16 · SCENE1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of SCENE1`.

range(5) → [0, 1, 2, 3, 4]: handy for drawing many lines with `{#each}`.

```js
  let { kind = 'newspaper', title = '', sub = '' } = $props()

  const range = (n) => Array.from({ length: n }, (_, i) => i)
  const LINE_LENGTHS = [68, 64, 70, 61, 67, 69, 55, 66, 70, 63, 42, 68, 65, 70, 58] // ragged columns of type
  const tableEdge = (x) => 168 + 64 * Math.sqrt(Math.max(0, 1 - ((x - 200) / 172) ** 2)) // the table top's front edge
```

#### 16.22 · `src/components/blocks/Scene.svelte` → `SCENEM1` · the drawing

📍 Find `✏️ STEP 16 · SCENEM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of SCENEM1`.

An SVG line drawing: the newspaper or the justice's table.

```svelte
<figure class="scene {kind}">
  <svg viewBox="0 0 400 280" role="img" aria-label="Line drawing, a placeholder: {kind === 'newspaper' ? `a newspaper page, ${sub}` : title}">
    <g class="d">
      <path class="corners" d="M2 22 V2 H22 M378 2 H398 V22 M398 258 V278 H378 M22 278 H2 V258" />
      {#if kind === 'newspaper'}
        <g transform="rotate(-2.5 200 140)">
          <rect class="fillbg" x="78" y="16" width="244" height="248" />
          <path class="thin" d="M90 34 H310 M90 37 H310" />
          <text x="200" y="56" class="mast">{title}</text>
          <text x="200" y="68" class="dateline">{sub}</text>
          <path class="thin" d="M90 73 H310 M90 75.5 H310" />
          <path class="thin" d="M164 82 V256 M238 82 V256" />
          {#each [[90, 70], [170, 64], [244, 66]] as [x0, w], c}
            {#each range(34) as r}
              {@const y = 84 + r * 5.1}
              {#if !(c === 0 && y < 126)}
                <line class="type" x1={x0} x2={x0 + Math.min(w, LINE_LENGTHS[(r * 7 + c * 3) % LINE_LENGTHS.length])} y1={y} y2={y} />
              {/if}
            {/each}
          {/each}
          <path class="thin" d="M96 112 H156 L150 119 H102 Z" />
          <path class="thin" d="M110 112 V86 M126 112 V82 M142 112 V88" />
          <path class="thin" d="M104 92 Q110 96 116 92 V104 Q110 108 104 104 Z M119 88 Q126 92 133 88 V104 Q126 108 119 104 Z M136 94 Q142 98 148 94 V106 Q142 110 136 106 Z" />
          <path class="faint" d="M92 123 q6 -2 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
        </g>
      {:else if kind === 'table'}
        <path class="fillbg" d="M28 168 V182 A172 64 0 0 0 372 182 V168" />
        {#each range(34) as i}
          {@const x = 36 + i * 10}
          <line class="faint" x1={x} x2={x} y1={tableEdge(x)} y2={tableEdge(x) + 13} />
        {/each}
        <ellipse class="fillbg" cx="200" cy="168" rx="172" ry="64" />
        <ellipse class="thin" cx="200" cy="168" rx="161" ry="56" />
        <g transform="rotate(-9 166 168)">
          <rect class="fillbg" x="124" y="140" width="84" height="58" />
          {#each range(6) as i}<line class="faint" x1="132" x2={i === 5 ? 166 : 200} y1={150 + i * 6.5} y2={150 + i * 6.5} />{/each}
          <path class="x" d="M182 184 l10 9 M192 184 l-10 9" />
        </g>
        <path class="fillbg" d="M254 146 V160 C254 168 286 168 286 160 V146" />
        <ellipse class="fillbg" cx="270" cy="146" rx="16" ry="5.5" />
        <ellipse class="fill" cx="270" cy="146" rx="6" ry="2.2" />
        <path class="fillbg" d="M296 116 C306 96 322 78 338 64 C330 86 318 104 304 120 Z" />
        {#each range(6) as i}<line class="faint" x1={298 + i * 6.4} y1={114 - i * 8.6} x2={305 + i * 5.2} y2={119 - i * 9.4} />{/each}
        <path d="M271 145 C291 118 314 90 338 64" />
        {#each [16, 26, 38] as r, i}<circle class="thin" cx="108" cy="86" {r} style:opacity={0.5 - i * 0.15} />{/each}
        <path class="fillbg" d="M84 150 V154 C84 160 132 160 132 154 V150" />
        <ellipse class="fillbg" cx="108" cy="150" rx="24" ry="7" />
        <path d="M132 152 C142 150 144 160 134 160" />
        <rect class="fillbg" x="100" y="102" width="16" height="48" />
        <path d="M108 102 V96" />
        <path class="fill" d="M108 74 C114 84 115 90 108 96 C101 90 102 84 108 74 Z" />
      {/if}
    </g>
  </svg>
</figure>
```

#### 16.23 · `src/components/blocks/Scene.svelte` → `SCENES1` · pen strokes: thick, thin, faint, filled

📍 Find `✏️ STEP 16 · SCENES1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of SCENES1`.

Thick, thin and faint pen strokes, like an engraving.

```css
  .scene {
    margin: 0;
    color: var(--ink);
  }
  .newspaper {
    width: min(18em, 26vw);
  }
  .table {
    width: min(14em, 20vw);
  }
  svg {
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .d {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.15;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .thin {
    stroke-width: 0.7;
  }
  .faint {
    stroke-width: 0.6;
    opacity: 0.45;
  }
  .fillbg {
    fill: var(--paper-hi);
  }
  .fill {
    fill: currentColor;
    stroke: none;
  }
  .type {
    stroke-width: 1.6;
    opacity: 0.3;
  }
  .x {
    stroke-width: 1.8;
  }
  .corners {
    stroke-width: 0.8;
    opacity: 0.5;
  }
  text {
    fill: currentColor;
    stroke: none;
    font-family: var(--display);
    font-weight: 800;
    text-anchor: middle;
  }
  .mast {
    font-size: 16px;
    letter-spacing: 0.12em;
  }
  .dateline {
    font-family: var(--serif);
    font-size: 11px;
    font-style: italic;
  }
```

#### 16.24 · `src/components/blocks/Readings.svelte` → `READ1` · groups of readings

📍 Find `✏️ STEP 16 · READ1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of READ1`.

groups: a question, then every answer the archive gives with its source.

```js
  import Essay from '../Essay.svelte'

  let { groups = [] } = $props()
```

#### 16.25 · `src/components/blocks/Readings.svelte` → `READM1` · draw them

📍 Find `✏️ STEP 16 · READM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of READM1`.

One small table per question.

```svelte
{#each groups as group}
  <div class="group">
    <p class="title">{group.title}</p>
    {#each group.rows as [reading, source]}
      <p class="row"><span>{reading}</span><span class="src"><Essay paras={source} size="cap" /></span></p>
    {/each}
  </div>
{/each}
```

#### 16.26 · `src/components/blocks/Readings.svelte` → `READS1` · their look

📍 Find `✏️ STEP 16 · READS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of READS1`.

Two columns: the reading, then where it comes from.

```css
  .group {
    margin-bottom: 14px;
  }
  .title {
    margin-bottom: 6px;
    font-size: var(--t-cap);
    font-weight: 600;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(120px, 36%) 1fr;
    gap: 20px;
    font-size: var(--t-label);
    line-height: 1.35;
  }
  .src {
    color: var(--ink-3);
  }
  .src :global(.essay) {
    margin: 0;
  }
```

#### 16.27 · `src/components/blocks/Cards.svelte` → `CARDS1` · the cards

📍 Find `✏️ STEP 16 · CARDS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of CARDS1`.

items: one card each — a picture (or none), a date, a file name, what changed, why it was dropped.

```js
  import { getContext } from 'svelte'

  let { items = [] } = $props()
  const { asset } = getContext('herMark')
```

#### 16.28 · `src/components/blocks/Cards.svelte` → `CARDSM1` · draw them

📍 Find `✏️ STEP 16 · CARDSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CARDSM1`.

A card with no picture gets a little drawn ring instead (an SVG of two circles).

```svelte
<ol class="cards">
  {#each items as card}
    <li>
      {#if card.img}
        <img src={asset(card.img)} alt="{card.sub}, {card.title}" loading="lazy" />
      {:else}
        <svg class="none" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38" /><circle cx="50" cy="50" r="26" /><path d="M50 12 V4 M50 88 V96" /></svg>
      {/if}
      <p class="d">{card.title}</p>
      <p class="f">{card.sub}</p>
      <p>{card.text}</p>
      {#if card.note}<p class="w"><span>{card.note[0]}</span> {card.note[1]}</p>{/if}
    </li>
  {/each}
</ol>
```

#### 16.29 · `src/components/blocks/Cards.svelte` → `CARDSS1` · their look

📍 Find `✏️ STEP 16 · CARDSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of CARDSS1`.

Cards in a row that scrolls sideways.

```css
  .cards {
    display: flex;
    gap: 22px;
    margin: 0;
    padding: 0 0 8px;
    list-style: none;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  li {
    flex: none;
    width: max(200px, calc(300 * var(--k)));
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  img,
  .none {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: contain;
    background: var(--paper);
    box-shadow: 0 0 0 1px var(--line);
  }
  .none {
    fill: none;
    stroke: var(--ink-4);
    stroke-width: 1.2;
  }
  p {
    font-size: var(--t-chip);
    line-height: 1.3;
  }
  .d {
    font-weight: 600;
    letter-spacing: 0.06em;
  }
  .f {
    font-style: italic;
    color: var(--ink-3);
  }
  .w span {
    font-size: 0.86em;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
```

#### 16.30 · `src/components/blocks/Credits.svelte` → `CRED1` · the plates to credit

📍 Find `✏️ STEP 16 · CRED1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of CRED1`.

Look each picture up by its id in the archive's plates.

```js
  import { getContext } from 'svelte'

  let { ids = [] } = $props()
  const { data, asset, openView } = getContext('herMark')
  const plates = $derived(ids.filter((id) => data.archive.plates[id]).map((id) => ({ id, ...data.archive.plates[id] })))
```

#### 16.31 · `src/components/blocks/Credits.svelte` → `CREDM1` · draw the list

📍 Find `✏️ STEP 16 · CREDM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CREDM1`.

One row per picture: small, its label, its credit and licence.

```svelte
<ul class="credits">
  {#each plates as plate}
    <li>
      <button onclick={() => openView({ plate: plate.id })} title="See it big"><img src={asset(plate.src)} alt={plate.alt ?? plate.label} loading="lazy" /></button>
      <span>{plate.label}{#if plate.shows} <i class="s">— shows {plate.shows}</i>{/if}</span>
      <span class="s">{plate.credit} · {#if plate.url}<a href={plate.url} target="_blank" rel="noopener">{plate.license} ↗</a>{:else}{plate.license}{/if}</span>
    </li>
  {/each}
</ul>
```

#### 16.32 · `src/components/blocks/Credits.svelte` → `CREDS1` · its look

📍 Find `✏️ STEP 16 · CREDS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of CREDS1`.

A three-column grid per row.

```css
  .credits {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: grid;
    grid-template-columns: 92px 1fr minmax(120px, 36%);
    align-items: center;
    gap: 14px;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
    font-size: var(--t-label);
  }
  img {
    display: block;
    width: 92px;
    height: 70px;
    object-fit: cover;
    filter: grayscale(1);
    mix-blend-mode: multiply;
  }
  .s {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  a {
    color: inherit;
    border-bottom: 1px solid var(--line);
  }
```

#### 16.33 · `src/components/blocks/Entities.svelte` → `ENT1` · counts, groups, and the scan's superscripts

📍 Find `✏️ STEP 16 · ENT1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of ENT1`.

The scans' text writes "Octo`<sup>`r`</sup>`": parts() splits that into [text, isSuperscript] pairs so we can draw a real `<sup>` without trusting raw HTML (`{@html}` is risky).

```js
  import { getContext } from 'svelte'
  import PageChip from './PageChip.svelte'

  let { counts = [], groups = [] } = $props()
  const { openView } = getContext('herMark')

  const parts = (text) => text.split(/(<sup>.*?<\/sup>)/).filter(Boolean).map((p) => (p.startsWith('<sup>') ? [p.slice(5, -6), true] : [p, false]))
  const KIND = { calendar_date: 'a date', temporal_event: 'a temporal event', named_event: 'a named event' }
```

#### 16.34 · `src/components/blocks/Entities.svelte` → `ENTM1` · draw the counts and the scrolling list

📍 Find `✏️ STEP 16 · ENTM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of ENTM1`.

tabindex="0" lets a keyboard user focus the list and scroll it with the arrow keys.

```svelte
<div class="entities">
  <p class="counts">{#each counts as [n, label]}<span><b>{n}</b> {label}</span>{/each}</p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="list" tabindex="0" role="region" aria-label="Every dated entity in her two files, by file and page">
    {#each groups as group}
      <section>
        {#if group.page}
          <button class="pg" onclick={() => openView({ page: group.page })} title="Open the page"><PageChip page={group.page} /></button>
        {:else}
          <a class="pg" href={group.url} target="_blank" rel="noopener" title="{group.series} p. {group.n} at the National Archives">{group.series} p. {group.n} ↗</a>
        {/if}
        <ul>
          {#each group.items as [kind, text]}
            <li class={kind} title={KIND[kind]}>{#each parts(text) as [piece, sup]}{#if sup}<sup>{piece}</sup>{:else}{piece}{/if}{/each}</li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
  <p class="key"><span>a date</span><span class="temporal_event">a temporal event</span><span class="named_event">a named event</span></p>
</div>
```

#### 16.35 · `src/components/blocks/Entities.svelte` → `ENTS1` · its look

📍 Find `✏️ STEP 16 · ENTS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of ENTS1`.

The list scrolls inside the panel; events italic, named events in small capitals.

```css
  .entities {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .counts,
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    font-size: var(--t-chip);
    color: var(--ink-2);
  }
  .counts b {
    font-family: var(--display);
    font-weight: 800;
    font-size: 1.25em;
    color: var(--ink);
  }
  .list {
    flex: 1;
    min-height: 0;
    max-height: calc(var(--th) * 0.7);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding-right: 6px;
    border-top: 1.5px solid var(--line);
    border-bottom: 1.5px solid var(--line);
    scrollbar-width: thin;
  }
  section {
    display: grid;
    grid-template-columns: 6.4em 1fr;
    gap: 8px;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
  }
  .pg {
    align-self: start;
    font-size: var(--t-chip);
    color: var(--ink-3);
    text-align: left;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    font-size: var(--t-cap);
    line-height: 1.3;
  }
  .temporal_event {
    font-style: italic;
  }
  .named_event {
    font-variant-caps: all-small-caps;
    letter-spacing: 0.04em;
  }
  sup {
    font-size: 0.66em;
    line-height: 0;
  }
```

#### 16.36 · `src/components/blocks/PageGrid.svelte` → `GRID1` · the pages

📍 Find `✏️ STEP 16 · GRID1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of GRID1`.

The page keys → the pages themselves, from the archive.

```js
  import { getContext } from 'svelte'

  let { pages = [], remote = [], hers = [], labels = true } = $props()
  const { data, asset, openView } = getContext('herMark')
  const scans = $derived(pages.map((key) => data.archive.pages[key]).filter(Boolean))
```

#### 16.37 · `src/components/blocks/PageGrid.svelte` → `GRIDM1` · draw the grid

📍 Find `✏️ STEP 16 · GRIDM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of GRIDM1`.

A thumbnail per page we hold (hers edged in red), a dashed ↗ box per page kept elsewhere.

```svelte
<div class="grid">
  {#each scans as scan}
    <button class="pg" class:her={hers.includes(scan.key)} onclick={() => openView({ page: scan.key })} title="{scan.series} p. {scan.n}: {scan.title}">
      <img src={asset(scan.thumb)} alt="" loading="lazy" />
      {#if labels}<span>{scan.n}</span>{/if}
    </button>
  {/each}
  {#each remote as r}
    <a class="pg" href={r.url} target="_blank" rel="noopener" title={r.title}>
      <span class="away">↗</span>
      {#if labels}<span>{r.n}</span>{/if}
    </a>
  {/each}
</div>
```

#### 16.38 · `src/components/blocks/PageGrid.svelte` → `GRIDS1` · its look

📍 Find `✏️ STEP 16 · GRIDS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of GRIDS1`.

Thumbnails sized from the track's height.

```css
  .grid {
    --tw: clamp(26px, calc(0.064 * var(--th)), 46px); /* one thumbnail's width */
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .pg {
    width: var(--tw);
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: var(--t-chip);
    line-height: 1.1;
    color: var(--ink-3);
    text-align: center;
  }
  img,
  .away {
    display: block;
    width: 100%;
    height: calc(var(--tw) * 1.38);
    object-fit: cover;
    filter: grayscale(1) contrast(1.05);
    mix-blend-mode: multiply;
    outline: 1px solid var(--line);
  }
  .her img {
    outline: 3px solid var(--her);
  }
  .her span {
    color: var(--her);
  }
  .away {
    display: grid;
    place-items: center;
    outline: none;
    border: 1.5px dashed var(--ink-4);
  }
```

#### 16.39 · `src/components/blocks/Coins.svelte` → `COINS1` · the coins

📍 Find `✏️ STEP 16 · COINS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of COINS1`.

Array.from({ length: n }, (_, i) => i) makes [0, 1, … n-1]: one entry per coin.

```js
  import PageChip from './PageChip.svelte'

  let { total, parts = [], n = 14, value = 40, title = '', lastTitle = '', dates = [], fig = '', page = null } = $props()
  const coins = $derived(Array.from({ length: n }, (_, i) => i))
```

#### 16.40 · `src/components/blocks/Coins.svelte` → `COINSM1` · draw the sum, the coins, the dates

📍 Find `✏️ STEP 16 · COINSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of COINSM1`.

The total, then one coin per $40 (the last one outlined), then the dates under them.

```svelte
<div class="coins">
  <p class="sum">
    <b class="total">{total}</b>
    <span>{#each parts as [amount, what], i}{#if i} + {/if}<b>{amount}</b> <i>{what}</i>{/each}</span>
  </p>
  <div class="row" role="img" aria-label="{n} coins of ${value}: {n - 1} of arrears and one, outlined, the allowance">
    {#each coins as i}
      {@const last = i === n - 1}
      <span class="coin" class:last title={last ? lastTitle : title.replace('{i}', i + 1)}>{#if last}{value}{/if}</span>
    {/each}
  </div>
  <div class="dates">
    {#each dates as [date, what]}<span><b>{date}</b><i>{what}</i></span>{/each}
  </div>
  <p class="fig"><span class="k">fig.</span> <i>{fig}</i>{#if page}<PageChip {page} />{/if}</p>
</div>
```

#### 16.41 · `src/components/blocks/Coins.svelte` → `COINSS1` · the coins' look

📍 Find `✏️ STEP 16 · COINSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of COINSS1`.

A coin is a circle with an inner ring of paper.

```css
  .coins {
    width: min(560px, 100%);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .sum {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 14px;
    font-size: var(--t-cap);
    color: var(--ink-2);
  }
  .sum b {
    font-family: var(--display);
    font-weight: 800;
    color: var(--ink);
  }
  .total {
    font-size: var(--t-num);
    line-height: 1;
  }
  .row {
    display: flex;
    gap: 3px;
  }
  /* a coin: struck in ink, a ring of paper inside its rim */
  .coin {
    flex: 1;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--ink);
    box-shadow:
      inset 0 0 0 2px var(--ink),
      inset 0 0 0 3.2px var(--paper-hi);
    font-size: 11px;
    cursor: help;
  }
  .coin.last {
    background: none;
    box-shadow: inset 0 0 0 1.6px var(--ink);
  }
  .dates {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  .dates span {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dates span:nth-child(2) {
    align-items: center;
    text-align: center;
  }
  .dates span:last-child {
    align-items: flex-end;
    text-align: right;
  }
  .dates b {
    font-style: italic;
    font-weight: 500;
    font-size: var(--t-cap);
  }
  .dates i {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .fig {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    font-size: var(--t-chip);
    color: var(--ink-2);
  }
  .k {
    font-size: 0.8em;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
```

### See it

In `Quote.svelte`, under QUOTE1: `$inspect(text, cropImg, pageScan)`. Open S0: one log per quotation. You can see which have handwriting (`cropImg`) and which only have a page. Click a quotation: if you kept `$inspect(ui)` in Story from step 6, it logs `ui.view` set: the click works, there's just nothing drawing it yet.

### Break it on purpose

In `Ink.svelte`'s style (INKS1), delete `mix-blend-mode: multiply`. **Predict:** every line of handwriting sits in a paler rectangle. The scans are cream paper; *multiply* lets your page colour show through their white. Undo.

### Save and look

Open S2: *Three men.*, three old soldiers, their age big, their words with the important line lit. Open S7: two crosses, the deposition with lit lines, $560 as coins, *Her file.* as thumbnails.

![What it looks like after step 16](tutorial-images/step-16.jpg)

---

<a id="step-17"></a>
## Step 17 · The Viewer: a page, a line, a picture, big

### Why this part exists

Since step 16, clicking a quotation or a scan sets `ui.view` and nothing answers. Now something does. Everything that opens on top of the story (the Viewer, a Dossier, About) needs the same things: a backdrop, a close button, Esc (Story already has it), and the keyboard focus moving inside it so a screen reader knows. So first a **shell**, `Overlay.svelte`, then the Viewer inside it. `{@render children()}` is how a shell draws whatever its parent put between its tags, like a function that takes a chunk of HTML as an argument.

### How it connects

```
Quote ──openView({crop, page, text})──▶ Story: ui.view = {…}  ──{#if ui.view}──▶ <Viewer />
  Viewer: reads ui.view → which of 3 things to show → <Overlay label onclose layer={50}> …content… </Overlay>
  Overlay: backdrop · close button (focused) · {@render children()}  ← the content Viewer gave it
  close / Esc ──▶ ui.view = null ──▶ the {#if} removes the Viewer
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 17.1 · `src/Story.svelte` → `STORY7` · the viewer

📍 Find `✏️ STEP 17 · STORY7` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY7`.

Bring in the Viewer overlay (a page or picture, big).

```js
  import Viewer from './components/overlays/Viewer.svelte'
```

#### 17.2 · `src/Story.svelte` → `STORYM10` · the viewer, on top

📍 Find `✏️ STEP 17 · STORYM10` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM10`.

`{#if ui.view}` — the viewer only exists while something is open in it.

```svelte
  {#if ui.view}<Viewer />{/if}
```

#### 17.3 · `src/components/overlays/Overlay.svelte` → `OVER1` · the shell's props, and focus on open

📍 Find `✏️ STEP 17 · OVER1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of OVER1`.

children is what the parent wrote between `<Overlay>` and `</Overlay>` (a "snippet"). side: true slides in from the right as a narrower sheet (About uses it). layer: the z-index, so the Viewer (50) sits on top of a Dossier (40) it was opened from.

```js
  import { fade, fly } from 'svelte/transition'

  let { label, onclose, side = false, layer = 40, children } = $props()
  let closeButton = $state()
  $effect(() => closeButton?.focus()) // runs once the button exists: focus moves into the dialog
```

#### 17.4 · `src/components/overlays/Overlay.svelte` → `OVERM1` · draw the shell

📍 Find `✏️ STEP 17 · OVERM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of OVERM1`.

in:fade fades it in (we skip fading out: the content is already gone by then). role="dialog" + aria-modal tell screen readers what it is.

```svelte
<div class="overlay" class:side style:z-index={layer} role="dialog" aria-modal="true" aria-label={label} in:fade={{ duration: 180 }}>
  <button class="backdrop" aria-label="Close" tabindex="-1" onclick={onclose}></button>
  <div class="sheet" in:fly={{ x: side ? 160 : 0, y: side ? 0 : 16, duration: 300 }}>
    <button class="close" bind:this={closeButton} onclick={onclose}>close · esc</button>
    {@render children()}
  </div>
</div>
```

#### 17.5 · `src/components/overlays/Overlay.svelte` → `OVERS1` · the shell's look

📍 Find `✏️ STEP 17 · OVERS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of OVERS1`.

The backdrop covers the story; the sheet sits inside it; About slides in from the right.

```css
  .overlay {
    position: absolute;
    inset: 0;
  }
  .backdrop {
    position: absolute;
    inset: 0;
    background: rgba(239, 235, 227, 0.985);
    cursor: default;
  }
  .side .backdrop {
    background: rgba(239, 235, 227, 0.7);
  }
  .sheet {
    position: absolute;
    inset: max(60px, 9vh) max(20px, 7vw) max(30px, 6vh);
    border-top: 1.5px solid var(--ink);
    padding-top: max(20px, 3vh);
  }
  .side .sheet {
    inset: 0 0 0 auto;
    width: min(100%, max(560px, calc(1180 * var(--k))));
    display: flex;
    flex-direction: column;
    padding: 0;
    border-top: 0;
    background: var(--paper-hi);
    border-left: 1.5px solid var(--line);
    box-shadow: -18px 0 40px -30px rgba(21, 19, 15, 0.5);
  }
  .close {
    position: absolute;
    right: 0;
    top: -40px;
    z-index: 2;
    font-size: var(--t-label);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-2);
  }
  .side .close {
    top: max(18px, calc(36 * var(--k)));
    right: max(20px, calc(64 * var(--k)));
  }
  .close:hover {
    color: var(--ink);
  }
```

#### 17.6 · `src/components/overlays/Viewer.svelte` → `VIEW1` · what to show, and the zoom

📍 Find `✏️ STEP 17 · VIEW1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of VIEW1`.

`mode` is local state: the same viewer flips between the line and its whole page.

```js
  import { getContext } from 'svelte'
  import Overlay from './Overlay.svelte'

  const { data, ui, asset } = getContext('herMark')
  const view = $derived(ui.view)
  const ink = $derived(view.crop ? data.archive.crops[view.crop] : null)
  const pageKey = $derived(view.page ?? ink?.page ?? null)
  const scan = $derived(pageKey ? data.archive.pages[pageKey] : null)
  const plate = $derived(view.plate ? data.archive.plates[view.plate] : null)

  let mode = $state(ui.view?.crop ? 'line' : 'page')
  let zoom = $state(false)
  let origin = $state('50% 50%') // where the zoom is centred: where the pointer is

  function aim(event) {
    const box = event.currentTarget.getBoundingClientRect()
    origin = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`
  }
  const close = () => (ui.view = null)
```

#### 17.7 · `src/components/overlays/Viewer.svelte` → `VIEWM1` · the three views

📍 Find `✏️ STEP 17 · VIEWM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of VIEWM1`.

Three cases with `{#if}`: a picture, a line of handwriting, or a whole page you can zoom.

```svelte
<Overlay label="Viewer" onclose={close} layer={50}>
  <div class="viewer">
    {#if plate}
      <div class="big"><img class="plate" src={asset(plate.src)} alt={plate.alt ?? plate.label} /></div>
      <aside>
        <p class="k">a found picture</p>
        <p class="t">{plate.label}</p>
        {#if plate.shows}<p>The picture shows {plate.shows}.</p>{/if}
        <p class="dim">{plate.credit}</p>
        {#if plate.url}<p><a href={plate.url} target="_blank" rel="noopener">{plate.license} · the source ↗</a></p>{:else}<p class="dim">{plate.license}</p>{/if}
      </aside>
    {:else if mode === 'line' && ink}
      <div class="big line">
        <div class="pool" aria-hidden="true"></div>
        <img class="ink" src={asset(ink.src)} alt={ink.alt} style:aspect-ratio="{ink.w} / {ink.h}" />
        {#if view.text}<p class="qt">“{view.text}”</p>{/if}
        {#if view.who}<p class="dim">{view.who}</p>{/if}
        <p class="alt">{ink.alt}</p>
      </div>
      <aside>
        <p class="k">the line, on its page</p>
        {#if scan}
          <button class="thumb" onclick={() => (mode = 'page')} aria-label="Open the whole page"><img src={asset(scan.thumb)} alt="" /></button>
          <p class="t">{scan.series} · page {scan.n}</p>
          <p>{scan.title}</p>
          <p class="dim">{scan.fileLabel}; National Archives, NAID {scan.naid}</p>
          <p class="acts">
            <button class="btn" onclick={() => (mode = 'page')}>The whole page</button>
            <a class="btn" href={scan.url} target="_blank" rel="noopener">National Archives ↗</a>
          </p>
        {/if}
      </aside>
    {:else if scan}
      <button
        class="big page"
        class:zoom
        aria-label={zoom ? 'Zoom out' : 'Zoom in'}
        onclick={(event) => {
          aim(event)
          zoom = !zoom
        }}
        onpointermove={(event) => zoom && aim(event)}
      >
        <img src={asset(scan.full ?? scan.src)} alt={scan.alt} style:transform-origin={origin} />
      </button>
      <aside>
        <p class="k">{scan.series} · page {scan.n}</p>
        <p class="t">{scan.title}</p>
        <p>{scan.fileLabel}</p>
        <p class="dim">National Archives, NAID {scan.naid}</p>
        {#if view.text}<p class="qt small">“{view.text}”</p>{/if}
        <p class="acts">
          {#if ink}<button class="btn" onclick={() => (mode = 'line')}>Back to the line</button>{/if}
          <a class="btn" href={scan.url} target="_blank" rel="noopener">National Archives ↗</a>
        </p>
        <p class="dim">Click the page to zoom; move to look around.</p>
      </aside>
    {/if}
  </div>
</Overlay>
```

#### 17.8 · `src/components/overlays/Viewer.svelte` → `VIEWS1` · the viewer's look

📍 Find `✏️ STEP 17 · VIEWS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of VIEWS1`.

Two columns: the big thing, and what it is.

```css
  .viewer {
    height: 100%;
    display: grid;
    grid-template-columns: 1fr minmax(240px, 30%);
    gap: clamp(20px, 3vw, 56px);
  }
  .big {
    position: relative;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 22px;
  }
  .plate {
    max-width: 100%;
    max-height: 100%;
    filter: grayscale(1);
  }
  .pool {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse 52% 40% at 50% 44%, rgba(21, 19, 15, 0.16), rgba(21, 19, 15, 0.04) 55%, transparent 76%);
    pointer-events: none;
  }
  .ink {
    position: relative;
    width: 100%;
    max-width: 1080px;
    max-height: 40%;
    object-fit: contain;
    mix-blend-mode: multiply;
  }
  .qt {
    position: relative;
    max-width: 960px;
    font-size: max(22px, calc(46 * var(--k)));
    font-style: italic;
    line-height: 1.25;
    text-align: center;
  }
  .qt.small {
    font-size: var(--t-cap);
    text-align: left;
  }
  .alt {
    position: relative;
    max-width: 900px;
    font-size: var(--t-label);
    color: var(--ink-3);
    text-align: center;
  }
  aside {
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    font-size: var(--t-label);
    line-height: 1.3;
  }
  .k {
    font-size: var(--t-chip);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .t {
    font-size: max(22px, calc(40 * var(--k)));
    line-height: 1.1;
  }
  .dim {
    color: var(--ink-3);
  }
  .thumb {
    width: min(100%, 380px);
    cursor: zoom-in;
  }
  .thumb img {
    display: block;
    width: 100%;
    filter: grayscale(1) contrast(1.05);
    mix-blend-mode: multiply;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .btn {
    display: inline-block;
    padding: 8px 16px;
    border: 1.5px solid var(--ink-2);
    font-size: var(--t-chip);
    color: var(--ink);
    text-decoration: none;
  }
  .btn:hover {
    background: var(--ink);
    color: var(--paper);
  }
  .page {
    overflow: hidden;
    cursor: zoom-in;
  }
  .page img {
    height: 100%;
    width: auto;
    max-width: 100%;
    object-fit: contain;
    filter: grayscale(1) contrast(1.05);
    mix-blend-mode: multiply;
    transition: transform 0.35s;
  }
  .page.zoom {
    cursor: zoom-out;
  }
  .page.zoom img {
    transform: scale(2.2);
  }
  @media (max-width: 760px) {
    .viewer {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr auto;
    }
  }
```

### See it

Under VIEW1: `$inspect(view, mode, zoom)`. Click a quotation: `mode: 'line'`. Click *The whole page*: `'page'`. Click the page: `zoom: true`. Each click changes one `$state`, and the HTML follows.

### Break it on purpose

In OVERM1, remove `{@render children()}`. **Predict:** the Viewer opens as an empty sheet with only *close · esc*: the shell is drawn, but it no longer draws what it was given. Undo.

### Save and look

On S0, click *A purpose of Marriage…*: the line of handwriting, big. *The whole page*: the page; click to zoom, move to look around. Esc closes.

![What it looks like after step 17](tutorial-images/step-17.jpg)

---

<a id="step-18"></a>
## Step 18 · A person, opened: the dossier

### Why this part exists

The **open ↗** links (cast, search results) have been setting `ui.dossier` since step 12. Now it opens: everything the files say about one person, with the words that say it. It reuses the Overlay shell, so it's short. A relation that names another person opens their dossier: `openDossier` calls into the same `ui`.

### How it connects

```
open ↗ ──openDossier('mary')──▶ ui.dossier = 'mary' ──▶ <Dossier/>: data.cast.mary + data.people[dossier] → 4 columns
  a relation's name ──openDossier(other)──▶ swaps to them · a page ──openView──▶ the Viewer, on top (layer 50)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 18.1 · `src/Story.svelte` → `STORY8` · the dossier

📍 Find `✏️ STEP 18 · STORY8` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY8`.

Bring in the Dossier overlay (one person, opened).

```js
  import Dossier from './components/overlays/Dossier.svelte'
```

#### 18.2 · `src/Story.svelte` → `STORYM11` · the dossier, on top

📍 Find `✏️ STEP 18 · STORYM11` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM11`.

The dossier, while a person is open.

```svelte
  {#if ui.dossier}<Dossier />{/if}
```

#### 18.3 · `src/components/overlays/Dossier.svelte` → `DOSS1` · the person and their file

📍 Find `✏️ STEP 18 · DOSS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of DOSS1`.

ui.dossier is a cast id ('mary'). data.cast has their tag; data.people has the evidence.

```js
  import { getContext } from 'svelte'
  import Overlay from './Overlay.svelte'
  import Glyph from '../Glyph.svelte'

  const { data, ui, asset, openView, openDossier } = getContext('herMark')
  const person = $derived(data.cast[ui.dossier] ?? null)
  const file = $derived(person?.dossier ? data.people[person.dossier] : null)

  const SOURCE = { page: 'in the handwriting', ocr: 'the machine’s reading', mark: 'a mark, not a spelling', memorial: 'the memorial', print: 'a printed history' }
  const CERTAINTY = { stated: 'stated', inferred: 'inferred', research: 'outside the file' }
  const nameOf = (id) => data.cast[id]?.name ?? data.people[id]?.name ?? id
  const close = () => (ui.dossier = null)
```

#### 18.4 · `src/components/overlays/Dossier.svelte` → `DOSSM1` · four columns: who, spellings, relations, pages

📍 Find `✏️ STEP 18 · DOSSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of DOSSM1`.

Four columns: their sign and line; spellings; relations with the words that state them; pages.

```svelte
{#if person}
  <Overlay label="{person.name}, opened" onclose={close}>
    <div class="dossier">
      <div class="who">
        <div class="plate" class:her={person.her}><Glyph name={person.glyph} size={200} /></div>
        <p class="name" class:her={person.her}>{person.name}</p>
        <p class="line">{person.line}</p>
        {#if file?.role}<p class="role">{file.role}</p>{/if}
        {#if person.verify}<p class="vf">from the brief · to verify</p>{/if}
      </div>

      <section>
        <h4>Spellings{#if file} · {file.spellings.length}{/if}</h4>
        {#if file?.spellings.length}
          <ul class="spellings">
            {#each file.spellings as spelling}
              <li><span class="sp" class:mark={spelling.src === 'mark'}>{spelling.text}</span><span class="src">{SOURCE[spelling.src]} · {spelling.where}</span></li>
            {/each}
          </ul>
        {:else}
          <p class="none">The files never write this name down, or this bundle has no spelling table for it.</p>
        {/if}
      </section>

      <section>
        <h4>Relations{#if file} · {file.relations.length}{/if}</h4>
        {#if file?.relations.length}
          <ul class="relations">
            {#each file.relations as r}
              {@const page = r.page ? data.archive.pages[r.page] : null}
              <li class={r.c}>
                <p class="spo">
                  {#if data.cast[r.s]}<button class="link" onclick={() => openDossier(r.s)}>{nameOf(r.s)}</button>{:else}<span>{nameOf(r.s)}</span>{/if}
                  <span class="p">{r.p}</span>
                  {#if data.cast[r.o]}<button class="link" onclick={() => openDossier(r.o)}>{nameOf(r.o)}</button>{:else}<span>{nameOf(r.o)}</span>{/if}
                </p>
                <p class="ev">
                  <span class="q">“{r.ev}”</span>
                  <span class="m">
                    <span>{CERTAINTY[r.c]}</span>
                    {#if page}
                      <button class="pg" onclick={() => openView({ page: r.page, text: r.ev })}>{page.series} p. {page.n} ↗</button>
                    {:else if r.url}
                      <a class="pg" href={r.url} target="_blank" rel="noopener">source ↗</a>
                    {/if}
                  </span>
                </p>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="none">No relation table for this person in the bundle yet.</p>
        {/if}
      </section>

      <section>
        <h4>Pages{#if file} · {file.pages.length}{/if}</h4>
        <div class="pages">
          {#each file?.pages ?? [] as key}
            {@const page = data.archive.pages[key]}
            {#if page}
              <button class="thumb" onclick={() => openView({ page: key })}>
                <img src={asset(page.thumb)} alt="" />
                <span>{page.series} p. {page.n}</span>
              </button>
            {/if}
          {/each}
          {#each file?.remote ?? [] as r}
            <a class="thumb" href={r.url} target="_blank" rel="noopener"><span class="blank"></span><span>{r.title} ↗</span></a>
          {/each}
        </div>
      </section>
    </div>
  </Overlay>
{/if}
```

#### 18.5 · `src/components/overlays/Dossier.svelte` → `DOSSS1` · the dossier's look

📍 Find `✏️ STEP 18 · DOSSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of DOSSS1`.

The four columns; on a phone, one.

```css
  .dossier {
    height: 100%;
    display: grid;
    grid-template-columns: minmax(180px, 0.9fr) minmax(200px, 1.1fr) minmax(260px, 2fr) minmax(160px, 0.9fr);
    gap: clamp(18px, 2.4vw, 44px);
  }
  section,
  .who {
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
  }
  .plate {
    display: grid;
    place-items: center;
    width: 100%;
    aspect-ratio: 1;
    border: 1px solid var(--ink-2);
    background: radial-gradient(ellipse 60% 60% at 50% 50%, rgba(21, 19, 15, 0.12), transparent 75%);
  }
  .plate :global(svg) {
    width: 66%;
    height: 66%;
  }
  .plate.her {
    border-color: var(--her);
    color: var(--her);
  }
  .name {
    margin: 22px 0 8px;
    font-size: max(24px, calc(46 * var(--k)));
    font-weight: 500;
    line-height: 1.05;
  }
  .her {
    color: var(--her);
  }
  .line,
  .role {
    margin-bottom: 12px;
    font-size: var(--t-label);
    line-height: 1.3;
    color: var(--ink-2);
  }
  .role {
    color: var(--ink-3);
  }
  .vf {
    display: inline-block;
    padding: 2px 6px;
    border: 1px dashed var(--ink-4);
    font-size: var(--t-chip);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  h4 {
    margin-bottom: 16px;
    font-size: var(--t-chip);
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    padding: 8px 0;
    border-top: 1px solid var(--line);
  }
  .spellings li {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .sp {
    align-self: flex-start;
    padding: 4px 12px;
    border: 1.5px solid var(--ink-2);
    font-size: max(18px, calc(30 * var(--k)));
  }
  .sp.mark {
    color: var(--her);
    border-color: var(--her);
  }
  .src,
  .m {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .spo {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: baseline;
    margin-bottom: 6px;
    font-size: var(--t-label);
  }
  .link {
    border-bottom: 1px solid var(--line);
  }
  .p {
    font-style: italic;
    color: var(--ink-3);
  }
  .ev {
    font-size: var(--t-chip);
    line-height: 1.35;
    color: var(--ink-2);
  }
  .q {
    font-style: italic;
  }
  .inferred .q,
  .research .q {
    color: var(--ink-3);
  }
  .m {
    display: inline-flex;
    gap: 10px;
    margin-left: 10px;
  }
  .pg {
    color: var(--ink);
  }
  .pages {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .thumb {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--t-chip);
    color: var(--ink-2);
    text-align: left;
  }
  .thumb img,
  .blank {
    width: 100%;
    aspect-ratio: 0.68;
    object-fit: cover;
    filter: grayscale(1) contrast(1.05);
    mix-blend-mode: multiply;
  }
  .blank {
    border: 1px dashed var(--ink-4);
  }
  .none {
    font-size: var(--t-label);
    line-height: 1.5;
    color: var(--ink-3);
  }
  @media (max-width: 760px) {
    .dossier {
      grid-template-columns: 1fr;
      overflow-y: auto;
    }
    .plate {
      width: 140px;
    }
  }
```

### See it

Under DOSS1: `$inspect(person, file)`. Open Susannah's dossier: the cast entry (her tag's data) and the file (spellings, relations, pages). Two sources joined by the `dossier` key.

### Break it on purpose

On the cast screen, type `document.querySelector('.open').click()` in the console: it clicks the first **open ↗** for you, the same as your mouse would. Then, with the dossier open, click a page: the Viewer opens **on top**. In `Viewer.svelte`'s markup, change `layer={50}` to `layer={30}`. **Predict:** the Viewer opens *behind* the dossier (z-index 30 under 40). Undo.

### Save and look

Cast → **open ↗** under Susannah: her X; *Spellings*; *Relations* with the words that state them; *Pages*.

![What it looks like after step 18](tutorial-images/step-18.jpg)

---

<a id="step-19"></a>
## Step 19 · About · method · sources

### Why this part exists

The start screen's **About · method · sources ↗** has called `openAbout` since step 6. Its words are long (every method, source and credit), and most readers never open it, so it's fetched **only on the first click** (lazy loading again). The Promise is kept, so a second click doesn't fetch again. It's drawn with the same Blocks as the panels.

### How it connects

```
About ↗ ──openAbout()──▶ ui.about = true ──▶ <About/>
  About: herMark.aboutSheet ??= loadAbout(base)   ← ??= : only if not already there
         {#await herMark.aboutSheet} … {:then sheet} {#each sheet.sections} <Blocks blocks={section.blocks}/>
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 19.1 · `src/lib/loadStory.js` → `LOAD3` · load the About sheet when it opens

📍 Find `✏️ STEP 19 · LOAD3` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of LOAD3`.

The same idea for "About · method · sources": its file is only fetched on the first click.

```js
/**
 * Fetch the About · method · sources sheet.
 * @param {string} base
 */
export function loadAbout(base) {
  return fetchJson(assetUrl(base, 'data/process.json'))
}
```

#### 19.2 · `src/Story.svelte` → `STORY9` · About · method · sources

📍 Find `✏️ STEP 19 · STORY9` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STORY9`.

Bring in the About sheet.

```js
  import About from './components/overlays/About.svelte'
```

#### 19.3 · `src/Story.svelte` → `STORYM12` · About · method · sources, on top

📍 Find `✏️ STEP 19 · STORYM12` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STORYM12`.

The About sheet, while it's open.

```svelte
  {#if ui.about}<About />{/if}
```

#### 19.4 · `src/components/overlays/About.svelte` → `ABOUT1` · load the sheet (once) and close it

📍 Find `✏️ STEP 19 · ABOUT1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of ABOUT1`.

We keep the Promise in the context (herMark.aboutSheet), so opening it a second time doesn't download it again: the same Promise just hands back the same answer.

```js
  import { getContext } from 'svelte'
  import Overlay from './Overlay.svelte'
  import Blocks from '../Blocks.svelte'
  import { loadAbout } from '../../lib/loadStory.js'

  const herMark = getContext('herMark')
  herMark.aboutSheet ??= loadAbout(herMark.base) // ??= : only if it isn’t there yet
  const close = () => (herMark.ui.about = false)
```

#### 19.5 · `src/components/overlays/About.svelte` → `ABOUTM1` · the sheet: wait for the file, then draw its sections with Blocks

📍 Find `✏️ STEP 19 · ABOUTM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of ABOUTM1`.

The About sheet re-uses Blocks: lists, tables, quotes, bars — the same pieces as the panels.

```svelte
<Overlay label="About · method · sources" onclose={close} side>
  {#await herMark.aboutSheet}
    <header><p class="kicker">About · method · sources</p><h2>loading…</h2></header>
  {:then sheet}
    <header>
      <p class="kicker">{sheet.kicker}</p>
      <h2>{sheet.title}</h2>
    </header>
    <div class="scroll">
      {#each sheet.sections as section}
        <section>
          {#if section.head}<h3>{section.head}</h3>{/if}
          <Blocks blocks={section.blocks} />
        </section>
      {/each}
    </div>
  {:catch error}
    <header><h2>The sheet didn’t load</h2><p>{error.message}</p></header>
  {/await}
</Overlay>
```

#### 19.6 · `src/components/overlays/About.svelte` → `ABOUTS1` · the sheet's look

📍 Find `✏️ STEP 19 · ABOUTS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of ABOUTS1`.

The sheet's head, its scrolling body, and its section titles.

```css
  header {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: max(18px, calc(36 * var(--k))) max(20px, calc(64 * var(--k))) 14px;
    border-bottom: 1.5px solid var(--line);
  }
  h2 {
    font-size: var(--t-head);
    font-weight: 800;
  }
  .scroll {
    --th: 70vh; /* pictures in the sheet size themselves from this, like on a stage */
    flex: 1;
    overflow-y: auto;
    padding: 0 max(20px, calc(64 * var(--k))) max(60px, calc(120 * var(--k)));
    color: var(--ink-2);
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: max(20px, calc(36 * var(--k))) 0 14px;
    border-bottom: 1.5px solid var(--line);
  }
  h3 {
    margin-bottom: 6px;
    font-family: var(--serif);
    font-size: var(--t-label);
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  section :global(.subhead) {
    margin: 14px 0 0;
    font-family: var(--serif);
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
```

### See it

DevTools → Network, filter `process`. Load the start screen: no `process.json`. Click About: it loads. Close, open again: no new request. That's the `??=`.

### Break it on purpose

In ABOUT1, change `??=` to `=`. Open About, close it, open it again. **Predict:** `process.json` loads every time. Same result on screen, wasted work underneath. Undo.

### Save and look

Start → **About · method · sources ↗**: the sheet slides in from the right. A few sections show *[bars: drawn in a later step]*.

![What it looks like after step 19](tutorial-images/step-19.jpg)

---

<a id="step-20"></a>
## Step 20 · D3, and the first chart: bars

### Why this part exists

From here on, the *[bars: drawn in a later step]* boxes become charts. A bar chart is simple until you need a **scale** (turning a value like 13.3% into a length in pixels), **nice axis ticks** (0%, 5%, 10%, 15%, instead of 0%, 4.4%, 8.9%…) and **number formats**. That's what D3 is for, and the only reason this project uses it. All of the project's D3 goes through one module, `lib/scales.js`, so you can point to exactly where the library is used, and why.

**First, in the terminal** (stop the dev server with Ctrl+C):

```bash
npm install d3
npm run dev
```

### How it connects

```
Blocks {:else if type === 'bars'} <Bars {...block}/>
  Bars: top = the biggest value · x = linear([0, top], [0, plotWidth])   ← lib/scales.js → d3.scaleLinear
        {#each rows} <rect width={x(value)}/> · {#each x.ticks(4)} axis labels, formatted by percent()
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 20.1 · `src/lib/scales.js` → `SCALES1` · scales and number formats

📍 Find `✏️ STEP 20 · SCALES1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of SCALES1`.

scaleLinear().domain([0, 17]).range([0, 300]) makes a function: 0 → 0px, 17 → 300px, 8.5 → 150px. .ticks(4) asks D3 for about four tidy values to label an axis with (0, 5, 10, 15).

```js
import { scaleLinear, max, format } from 'd3'

/**
 * A straight-line scale: data values in `domain` → screen positions in `range`.
 * @param {[number, number]} domain e.g. [1775, 1783]
 * @param {[number, number]} range e.g. [8, 548] (pixels)
 */
export function linear(domain, range) {
  return scaleLinear().domain(domain).range(range)
}

/** The biggest value in a list (D3's max skips missing values). */
export const biggest = (values) => max(values) ?? 0

/** 0.133 → "13%" */
export const percent = format('.0%')

/** 8734 → "8,734" */
export const withCommas = format(',')
```

> 👀 Test it:
> 
> ```js
> const s = await import('/src/lib/scales.js')
> const x = s.linear([0, 10], [0, 500])   // 0–10 in the data → 0–500 pixels
> x(5)               // 250
> x(10)              // 500
> x.ticks(4)         // [0, 2, 4, 6, 8, 10] : D3 picks tidy values near the 4 you asked for
> s.percent(0.133)   // '13%'
> ```
> 
> `x` is a function you made, and it's also an object with methods (`.ticks`, `.domain`). JavaScript functions can be both.

#### 20.2 · `src/components/Blocks.svelte` → `BLOCKS3` · charts: bars

📍 Find `✏️ STEP 20 · BLOCKS3` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS3`.

Import the bar chart.

```js
  import Bars from './charts/Bars.svelte'
```

#### 20.3 · `src/components/Blocks.svelte` → `BLOCKSM3` · bars

📍 Find `✏️ STEP 20 · BLOCKSM3` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM3`.

Bars: the block's keys (rows, max, percent…) become the chart's props.

```svelte
  {:else if block.type === 'bars'}
    <Bars {...block} />
```

> 👀 Save: the *[bars…]* boxes vanish (Bars is empty).

#### 20.4 · `src/components/charts/Bars.svelte` → `BARS1` · the scale: from the biggest value to the plot's width

📍 Find `✏️ STEP 20 · BARS1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BARS1`.

x is a D3 scale: x(0) is the left of the plot, x(top) the right. We draw every bar with it.

```js
  import Essay from '../Essay.svelte'
  import { linear, biggest, percent as asPercent } from '../../lib/scales.js'

  let { rows = [], title = '', max = null, percent = false, labelWidth = 110, rightWidth = 100, w = 420, series = null, diverging = false, unit = '' } = $props()

  const counted = $derived(rows.some((r) => r.text)) // the About sheet's style
  const plotWidth = $derived(w - labelWidth - rightWidth - 12)
  const top = $derived(max ?? biggest(rows.flatMap((r) => (series ? series.map(([key]) => r.values[key]) : [Math.abs(r.value)]))))
  const x = $derived(linear([0, top], [0, plotWidth]))

  // heights: grouped rows hold one thin bar per series
  const BAR = 10
  const rowHeight = $derived(series ? series.length * (BAR + 2) + 10 : diverging ? 26 : unit ? 26 : 15)
  const axis = $derived(percent || !!series) // an axis with ticks under the bars
  const height = $derived(rows.length * rowHeight + (axis ? 30 : 4) + (title ? 18 : 0) + (series ? 22 : 0))
  const ticks = $derived(axis ? x.ticks(4) : [])
  const COLOURS = { scribble: 'var(--ring-scribble)', pencil: 'var(--ink-3)', lemon: 'var(--ring-lemon)' }
```

#### 20.5 · `src/components/charts/Bars.svelte` → `BARSM1` · draw the bars

📍 Find `✏️ STEP 20 · BARSM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BARSM1`.

Two shapes of chart: HTML bars with text under them, or one SVG.

```svelte
{#if counted}
  <div class="counted">
    {#each rows as r}
      <div>
        <span class="bar" style:width="{(r.value / top) * 100}%" style:background={COLOURS[r.colour] ?? 'var(--ink)'}></span>
        <Essay paras={r.text} size="cap" />
      </div>
    {/each}
  </div>
{:else}
  <svg class="bars" width={w} {height} viewBox="0 0 {w} {height}" role="img" aria-label={title || 'a bar chart'}>
    {#if series}
      <g class="legend">
        {#each series as [key, label, tone], i}
          <rect x={labelWidth + i * 130} y="2" width="10" height="10" style:fill="var(--{tone})" />
          <text x={labelWidth + i * 130 + 14} y="11">{label}</text>
        {/each}
      </g>
    {/if}
    <g transform="translate({labelWidth + 6}, {series ? 22 : 2})">
      {#each ticks as t}
        <line class="grid" x1={x(t)} x2={x(t)} y1="0" y2={rows.length * rowHeight} />
        <text class="tick" x={x(t)} y={rows.length * rowHeight + 14}>{percent ? asPercent(t) : t}</text>
      {/each}
      {#each rows as r, i}
        {@const y = i * rowHeight}
        <g class:her={r.hers} class:positive={diverging && r.value > 0}>
          <title>{r.title ?? `${r.label}: ${r.right ?? r.value}`}</title>
          {#if labelWidth}<text class="label" x="-6" y={y + (series ? rowHeight / 2 : rowHeight / 2 + 4)}>{r.label}</text>{/if}
          {#if series}
            {#each series as [key, , tone], j}
              <rect x="0" y={y + j * (BAR + 2)} width={Math.max(2, x(r.values[key]))} height={BAR} style:fill="var(--{tone})" />
              <text class="value" x={x(r.values[key]) + 4} y={y + j * (BAR + 2) + 9}>{r.values[key].toFixed(1)}</text>
            {/each}
          {:else}
            <rect class="bar" x="0" y={y + (rowHeight - BAR) / 2 - 1} width={Math.max(3, x(Math.abs(r.value)))} height={diverging || unit ? 12 : BAR} style:opacity={r.opacity ?? 1} />
            {#if r.right}<text class="right" x={unit ? plotWidth + rightWidth : x(Math.abs(r.value)) + 6} y={y + rowHeight / 2 + 4} text-anchor={unit ? 'end' : 'start'}>{r.right}</text>{/if}
          {/if}
        </g>
      {/each}
    </g>
    {#if title}<text class="title" x={labelWidth + 6} y={height - 2}>{title}</text>{/if}
  </svg>
{/if}
```

#### 20.6 · `src/components/charts/Bars.svelte` → `BARSS1` · the bars' look

📍 Find `✏️ STEP 20 · BARSS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of BARSS1`.

Ink bars; hers red; VADER's one happy word dashed.

```css
  .bars {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
    font-size: 12px;
  }
  .bar {
    fill: var(--ink);
  }
  .her .bar,
  .her .label {
    fill: var(--her);
  }
  /* VADER's only glad word: a dashed outline instead of ink */
  .positive .bar {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  text {
    fill: var(--ink-2);
  }
  .label {
    text-anchor: end;
    font-style: italic;
  }
  .right,
  .value,
  .tick,
  .title {
    fill: var(--ink-3);
    font-size: 11px;
  }
  .tick {
    text-anchor: middle;
  }
  .grid {
    stroke: var(--line);
  }
  .counted {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .counted .bar {
    display: block;
    height: 14px;
  }
```

### See it

Under BARS1: `$inspect(top, plotWidth, ticks)`. Open S3 → *How normal was it.*: the biggest value, the room for bars, the tick values D3 chose.

### Break it on purpose

In BARS1, change `linear([0, top], [0, plotWidth])` to `linear([0, top], [0, plotWidth / 2])`. **Predict:** every bar and every tick is squeezed into the left half: the scale is the only thing that decides lengths. Undo.

### Save and look

S3 → *How normal was it.*: bars by state, Massachusetts and Vermont in red, a % axis. S3 → *per 1,000 files*: three bars per row in three colours.

![What it looks like after step 20](tutorial-images/step-20.jpg)

### If it breaks

- **`Failed to resolve import "d3"`** — `npm install d3`, then restart `npm run dev`.

---

<a id="step-21"></a>
## Step 21 · Timelines

### Why this part exists

Seven of the story's charts run along the years: his war, *Where was Daddy?*, the two husbands, her children, the Vermont files, seventy years with her mother, the Spears. One `Timeline` draws all seven, choosing parts by which props it gets (rows, points, markers, events, ages). It needs dates as **numbers** to put on a scale, so first `dates.js` turns `"1782-05-15"` into 1782.37.

### How it connects

```
dates.js  toYear('1782-05-15') → 1782.37
Timeline: x = linear([from, to], [LEFT, w - RIGHT])  → every date: x(toYear(date))
          top → rows → points → baseline (the axis) → events → ages → legend   (y grows as each part is placed)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 21.1 · `src/lib/dates.js` → `DATES1` · dates to fractional years, and back to words

📍 Find `✏️ STEP 21 · DATES1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of DATES1`.

new Date('1782-05-15T12:00:00Z') is a JavaScript Date. Date.UTC(year, 0, 1) is New Year's Day (months count from 0!). Subtracting two dates gives milliseconds between them.

```js
const DAY = 24 * 60 * 60 * 1000
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** "1782-05-15" or 1782.37 → 1782.37. Numbers pass straight through. */
export function toYear(date) {
  if (typeof date === 'number') return date
  const [y, m = 1, d = 1] = date.split('-').map(Number)
  const start = Date.UTC(y, 0, 1)
  const length = Date.UTC(y + 1, 0, 1) - start
  return y + (Date.UTC(y, m - 1, d) - start) / length
}

/** "1845-03-17" → a Date at noon, UTC (noon keeps it on the right day in every time zone). */
export const toDate = (iso) => new Date(`${iso}T12:00:00Z`)

/** "1845-03-17" → "Monday" */
export const weekday = (iso) => WEEKDAYS[toDate(iso).getUTCDay()]

/** "1845-03-17" → "17 March 1845" */
export function longDate(iso) {
  const d = toDate(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** Whole years between two ISO dates: someone born on `born` was this old on `on`. */
export function ageOn(born, on) {
  const a = toDate(born)
  const b = toDate(on)
  let age = b.getUTCFullYear() - a.getUTCFullYear()
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) age -= 1
  return age
}

/** Days between two ISO dates. */
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY)
```

> 👀 Test it:
> 
> ```js
> const d = await import('/src/lib/dates.js')
> d.toYear('1782-05-15')    // 1782.367… : May is about 37% through the year
> d.weekday('1845-03-17')   // 'Monday' : the day she made her X
> d.ageOn('1766-01-01', '1782-05-15')   // 16 : how old someone born on 1 January 1766 was that day
> ```

#### 21.2 · `src/components/Blocks.svelte` → `BLOCKS4` · charts: timelines

📍 Find `✏️ STEP 21 · BLOCKS4` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS4`.

Import the timeline chart.

```js
  import Timeline from './charts/Timeline.svelte'
```

#### 21.3 · `src/components/Blocks.svelte` → `BLOCKSM4` · timelines

📍 Find `✏️ STEP 21 · BLOCKSM4` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM4`.

Timelines.

```svelte
  {:else if block.type === 'timeline'}
    <Timeline {...block} />
```

#### 21.4 · `src/components/charts/Timeline.svelte` → `TL1` · the scale, and where each part goes

📍 Find `✏️ STEP 21 · TL1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of TL1`.

Dates can come as "1782-05-15" or 1782.37; toYear() turns both into a number for the scale.

```js
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'
  import { linear } from '../../lib/scales.js'
  import { toYear } from '../../lib/dates.js'

  let { from, to, ticks = [], w = 560, axis = true, rows = [], points = [], markers = [], events = [], ages = null, span = null, legend = [], below = '', end = '', stack = false, aria = '' } = $props()
  const { toggleFocus } = getContext('herMark')

  const LEFT = 8
  const RIGHT = $derived(end ? 120 : 14)
  const x = $derived(linear([from, to], [LEFT, w - RIGHT]))

  // rows: those with a `lane` share a line (home | war | gone); the rest get one line each
  const lanes = $derived(rows.map((r, i) => r.lane ?? i))
  const laneCount = $derived(rows.length ? Math.max(...lanes) + 1 : 0)
  const hasLaneLabels = $derived(rows.some((r) => r.lane !== undefined))
  const tall = $derived(rows.some((r) => r.glyph)) // rows with a sign: name above the bar, dates below
  const ROW = $derived(tall ? 48 : 22)

  // stacked points: count how many fall in each year, and give each its height in the stack
  const DOT = 9
  const stacked = $derived.by(() => {
    const seen = {}
    return points.map((p) => {
      const year = Math.floor(toYear(p.at))
      seen[year] = (seen[year] ?? 0) + 1
      return { ...p, year, level: seen[year] - 1 }
    })
  })
  const stackHeight = $derived(stack && points.length ? (Math.max(...stacked.map((p) => p.level)) + 1) * DOT + 6 : 0)

  // the vertical positions, top to bottom
  const top = $derived(8 + (hasLaneLabels ? 16 : 0) + (span ? 22 : 0) + (markers.length ? 16 : 0))
  const rowsBottom = $derived(top + laneCount * ROW)
  const pointsTop = $derived(rowsBottom + (points.length && !stack ? 22 : 0))
  const baseline = $derived(stack ? rowsBottom + stackHeight : pointsTop + (points.length ? 22 : 0)) // the axis
  const eventsBottom = $derived(baseline + (events.length ? 3 * 16 + 8 : 0))
  const agesY = $derived(eventsBottom + (axis && ticks.length ? 30 : 10))
  const ageItems = $derived(ages ? (ages.fromPoints ? points.filter((p) => p.sub).map((p) => ({ at: p.at, label: p.sub })) : ages.items) : [])
  const height = $derived(agesY + (ages ? (ages.label ? 44 : 30) : 0) + (legend.length ? 22 : 0))
```

#### 21.5 · `src/components/charts/Timeline.svelte` → `TLM1` · draw it, part by part

📍 Find `✏️ STEP 21 · TLM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of TLM1`.

Grid and axis, then each part: span, markers, rows, points, events, ages, legend.

```svelte
<figure class="timeline">
  <svg width={w} {height} viewBox="0 0 {w} {height}" role="img" aria-label={aria}>
    <!-- the grid and the axis -->
    {#each ticks as t}<line class="grid" x1={x(t)} x2={x(t)} y1={top - 4} y2={baseline} />{/each}
    {#if axis !== false}<line class="axis" x1={LEFT} x2={w - RIGHT} y1={baseline} y2={baseline} />{/if}
    {#if axis !== false}{#each ticks as t}<text class="year" x={x(t)} y={eventsBottom + 16}>{t}</text>{/each}{/if}

    <!-- a bracket over the top -->
    {#if span}
      <path class="span" d="M{x(span.from)} 20 V12 H{x(span.to)} V20" />
      <text class="small" x={x(span.from)} y="8">{span.startLabel}</text>
      <text class="small" x={x(span.to)} y="8" text-anchor="end">{span.endLabel}</text>
    {/if}

    <!-- markers: an upright line and its label -->
    {#each markers as m}
      <g class:her={m.her}>
        <line class="marker" x1={x(m.at)} x2={x(m.at)} y1={top - 10} y2={baseline} />
        <text class="small" x={x(m.at) + 4} y={top - 4}>{m.label}</text>
      </g>
    {/each}

    <!-- rows: bars from one date to another -->
    {#each rows as r, i}
      {@const a = x(toYear(r.from))}
      {@const b = x(toYear(r.to))}
      {@const y = top + lanes[i] * ROW + (tall ? 22 : 0)}
      <g class="row tone-{r.tone ?? 'ink'}">
        {#if r.title}<title>{r.title}</title>{/if}
        {#if r.kind === 'line'}
          <line class="gone" x1={a} x2={b} y1={y + 6} y2={y + 6} />
        {:else}
          <rect x={a} y={y} width={Math.max(4, b - a)} height={tall ? 8 : 12} />
        {/if}
        {#if tall}
          <foreignObject x={LEFT} y={y - 22} width="20" height="20"><Glyph name={r.glyph} size={16} /></foreignObject>
          <text x={LEFT + 22} y={y - 8}>{r.label}</text>
        {:else if hasLaneLabels}
          <text x={a + 3} y={y - 5}>{r.label}</text>
        {:else if r.label}
          {@const fits = b + 8 + r.label.length * 6.4 < w}
          <text x={fits ? b + 6 : a - 6} y={y + 10} text-anchor={fits ? 'start' : 'end'}>{r.label}</text>
        {/if}
        {#if r.startLabel}<text class="small" x={a} y={y + 22}>{r.startLabel}</text>{/if}
        {#if r.endLabel}<text class="small" x={b} y={y + 22} text-anchor="end">{r.endLabel}</text>{/if}
      </g>
    {/each}

    <!-- points: on a line with names above, or stacked into a histogram -->
    {#if stack}
      {#each stacked as p}
        {@const cx = x(p.year + 0.5)}
        {@const cy = baseline - 6 - p.level * DOT}
        <g class="dot tone-{p.tone ?? 'ink'}" class:her={p.hers}>
          <title>{p.title}</title>
          {#if p.shape === 'square'}<rect x={cx - 3.5} y={cy - 3.5} width="7" height="7" />{:else}<circle {cx} {cy} r="3.6" />{/if}
        </g>
      {/each}
    {:else}
      {#each points as p, i}
        {@const cx = x(toYear(p.at))}
        <g class="dot" class:hollow={p.dated === false}>
          <title>{p.title}</title>
          <line class="stem" x1={cx} x2={cx} y1={pointsTop + 4} y2={baseline} />
          <circle {cx} cy={pointsTop + 4} r="5" />
          <text class="name" x={cx} y={pointsTop - 6 - (i % 2) * 12}>{p.label}</text>
        </g>
      {/each}
    {/if}

    <!-- events: ticks under the row, labels on three staggered lines so they don’t collide -->
    {#each events as e, i}
      {@const ex = x(toYear(e.at))}
      <g class="event" role="button" tabindex="-1" onclick={() => e.event && toggleFocus('event', e.event)} onkeydown={() => {}}>
        <line x1={ex} x2={ex} y1={baseline - 14} y2={baseline + 6 + (i % 3) * 16} />
        <text class="small" x={ex + 3} y={baseline + 16 + (i % 3) * 16}>{e.label}</text>
      </g>
    {/each}

    {#if end}<text class="end" x={w - RIGHT + 8} y={top + 10}>{end}</text>{/if}

    <!-- her age, under the axis, in her red -->
    {#if ages}
      {#each ageItems as a}
        {@const ax = x(toYear(a.at))}
        <line class="age-tick" x1={ax} x2={ax} y1={agesY - 6} y2={agesY + 2} />
        <text class="age" x={ax} y={agesY + 16}>{a.label}</text>
      {/each}
      {#if ages.label}<text class="small her-label" x={LEFT} y={agesY + 32}>{ages.label}</text>{/if}
    {/if}

    {#if legend.length}
      <g class="legend" transform="translate({LEFT}, {height - 6})">
        {#each legend as [kind, label], i}
          <g transform="translate({i * 104}, 0)" class="tone-{kind}" class:her={kind === 'her'}>
            {#if kind === 'square'}<rect x="0" y="-8" width="7" height="7" />{:else if kind === 'hollow'}<circle class="hollow-c" cx="4" cy="-4" r="3.6" />{:else}<circle cx="4" cy="-4" r="3.6" />{/if}
            <text class="small" x="12" y="0">{label}</text>
          </g>
        {/each}
      </g>
    {/if}
  </svg>
  {#if below}<figcaption>{below}</figcaption>{/if}
</figure>
```

#### 21.6 · `src/components/charts/Timeline.svelte` → `TLS1` · the timeline's look

📍 Find `✏️ STEP 21 · TLS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of TLS1`.

Each tone (loss, home, love…) gives its colour to the bars and dots.

```css
  figure {
    margin: 0;
    max-width: 100%;
    overflow-x: auto;
  }
  svg {
    display: block;
    overflow: visible;
    font-size: 12px;
  }
  text {
    fill: var(--ink-2);
  }
  .small {
    font-size: 11px;
    fill: var(--ink-3);
  }
  .grid {
    stroke: var(--record);
    stroke-width: 0.5;
    opacity: 0.45;
  }
  .axis {
    stroke: var(--ink);
  }
  .year {
    font-size: 11px;
    text-anchor: middle;
    fill: var(--ink-3);
  }
  .span {
    fill: none;
    stroke: var(--ink);
  }
  .marker {
    stroke: var(--ink);
    stroke-dasharray: 3 2;
  }
  .her .marker {
    stroke: var(--her);
  }
  .her text,
  .her-label {
    fill: var(--her);
  }
  /* the tones: each row and dot takes its feeling's colour */
  .tone-ink rect,
  .tone-ink circle { fill: var(--ink); }
  .tone-loss rect { fill: var(--loss); }
  .tone-home rect { fill: var(--home); }
  .tone-love rect { fill: var(--love); }
  .tone-her rect { fill: var(--her); }
  .tone-record rect { fill: var(--record); }
  .tone-context rect,
  .tone-context circle { fill: var(--context); }
  .dot.her rect,
  .dot.her circle,
  .legend .her circle { fill: var(--her); }
  .gone {
    stroke: var(--ink);
    stroke-dasharray: 2 3;
  }
  .dot circle {
    fill: var(--ink);
  }
  .dot.hollow circle,
  .hollow-c {
    fill: var(--paper-hi);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .stem {
    stroke: var(--line);
  }
  .name {
    font-size: 11px;
    text-anchor: middle;
    font-style: italic;
  }
  .event {
    cursor: pointer;
  }
  .event line {
    stroke: var(--ink);
  }
  .event:hover text {
    fill: var(--ink);
  }
  .end {
    font-style: italic;
  }
  .age-tick {
    stroke: var(--her);
  }
  .age {
    fill: var(--her);
    text-anchor: middle;
    font-family: var(--display);
    font-weight: 800;
  }
  figcaption {
    margin-top: 4px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
```

### See it

Under TL1: `$inspect(top, rowsBottom, baseline, height)`. Open S2 → *His war, her age.*: each number is where the next part starts. That's how the layout stacks downwards.

### Break it on purpose

In TL1, swap `[from, to]` to `[to, from]` inside `linear(…)`. **Predict:** time runs right to left on every timeline, because the scale is the only place that knows which way is forward. Undo.

### Save and look

S2 → *His war, her age.*: bars along 1775–1783, her age in red under the axis. S5 → *Eight children.*

![What it looks like after step 21](tutorial-images/step-21.jpg)

---

<a id="step-22"></a>
## Step 22 · Squares and the households

### Why this part exists

Some numbers are better **counted with your eyes** than read off an axis: the newspaper pages fetched per day, eight fathers with no names kept, every file naming 17 March 1845. That's `Squares`. And the households (who lived under which roof, period by period, and the two broken families flowing into one house) are drawn as **ribbons**. D3's `line()` turns points into an SVG path, and `curveBumpX` makes each step a smooth S.

### How it connects

```
Squares: rows | columns | big → one <span>/<a> per item, pointedAt ($state) → the caption
Matrix:  spot(person, period) → [x, y] in their house's band → line().curve(curveBumpX)(points) → path text
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 22.1 · `src/components/Blocks.svelte` → `BLOCKS5` · charts: squares and the households matrix

📍 Find `✏️ STEP 22 · BLOCKS5` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS5`.

Import the squares chart and the households ribbons.

```js
  import Squares from './charts/Squares.svelte'
  import Matrix from './charts/Matrix.svelte'
```

#### 22.2 · `src/components/Blocks.svelte` → `BLOCKSM5` · squares and matrix

📍 Find `✏️ STEP 22 · BLOCKSM5` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM5`.

Squares and the matrix.

```svelte
  {:else if block.type === 'squares'}
    <Squares {...block} />
  {:else if block.type === 'matrix'}
    <Matrix {...block} />
```

#### 22.3 · `src/components/charts/Squares.svelte` → `SQ1` · which layout, and what the pointer is on

📍 Find `✏️ STEP 22 · SQ1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of SQ1`.

rows, columns or one big row; pointedAt is the square under the pointer.

```js
  import { getContext } from 'svelte'

  let { rows = null, columns = null, big = false, hint = '', aria = '' } = $props()
  const { openView } = getContext('herMark')
  let pointedAt = $state('') // the title of the square under the pointer

  const tallest = $derived(columns ? Math.max(...columns.map((c) => c.items.length)) : 0)
```

#### 22.4 · `src/components/charts/Squares.svelte` → `SQM1` · draw the squares

📍 Find `✏️ STEP 22 · SQM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of SQM1`.

A square that links somewhere is an `<a>`; hers opens the page in the Viewer; a blank is just a box.

```svelte
{#snippet square(item)}
  {#if item.page}
    <button class="sq her" title={item.title} aria-label={item.title} onclick={() => openView({ page: item.page })} onpointerenter={() => (pointedAt = item.title)} onpointerleave={() => (pointedAt = '')}></button>
  {:else if item.url}
    <a class="sq" class:her={item.hers} href={item.url} target="_blank" rel="noopener" title={item.title} aria-label={item.title} onpointerenter={() => (pointedAt = item.title)} onpointerleave={() => (pointedAt = '')}></a>
  {:else}
    <span class="sq" class:blank={item.blank} role="img" aria-label={item.title} title={item.title} onpointerenter={() => (pointedAt = item.title)} onpointerleave={() => (pointedAt = '')}></span>
  {/if}
{/snippet}

<figure class="squares" class:big aria-label={aria || null}>
  {#if columns}
    <div class="columns" style:--tallest={tallest}>
      {#each columns as column, i}
        <div class="column">
          <div class="stack">{#each column.items as item}{@render square(item)}{/each}</div>
          <span class="label" class:first={i === 0}>{column.label}</span>
        </div>
      {/each}
    </div>
  {:else}
    <ol class="rows">
      {#each rows as row}
        <li class:here={row.here} title={row.title}>
          {#if row.label}<span class="date">{row.label}</span>{/if}
          <span class="line">{#each row.items as item}{@render square(item)}{/each}</span>
          {#if row.text}<span class="paper">{row.text}</span>{/if}
        </li>
      {/each}
    </ol>
  {/if}
  {#if columns || hint}<figcaption>{pointedAt || hint}</figcaption>{/if}
</figure>
```

#### 22.5 · `src/components/charts/Squares.svelte` → `SQS1` · the squares' look

📍 Find `✏️ STEP 22 · SQS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of SQS1`.

Little squares: links in blue, hers red, blanks dashed.

```css
  figure {
    margin: 0;
    --cell: 14px;
  }
  .big {
    --cell: 30px;
  }
  .sq {
    display: block;
    flex: none;
    width: var(--cell);
    height: var(--cell);
    background: var(--ring-scribble);
  }
  .here .sq,
  a.sq,
  button.sq {
    background: var(--record);
  }
  a.sq:hover {
    background: var(--ink);
  }
  .sq.her {
    background: var(--her);
  }
  .sq.blank {
    background: none;
    border: 1.5px dashed var(--ink-3);
  }
  .rows {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    font-size: 11.5px;
    line-height: 1.25;
    color: var(--ink-3);
  }
  .rows li {
    display: grid;
    grid-template-columns: 6.5em auto 1fr;
    align-items: center;
    gap: 8px;
  }
  .rows li.here {
    color: var(--ink);
  }
  .big .rows li {
    grid-template-columns: auto;
  }
  .line {
    display: flex;
    gap: 3px;
  }
  .big .line {
    flex-wrap: wrap;
    gap: 8px;
  }
  .paper {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-style: italic;
  }
  .columns {
    display: flex;
    align-items: flex-end;
    gap: 8px;
  }
  .column {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .stack {
    display: flex;
    flex-direction: column-reverse;
    gap: 3px;
    --cell: 18px;
  }
  .label {
    font-size: 11px;
    color: var(--ink-3);
  }
  .label.first {
    color: var(--her);
    font-weight: 700;
  }
  figcaption {
    min-height: 2.6em;
    max-width: 30em;
    margin-top: 8px;
    font-size: var(--t-chip);
    line-height: 1.3;
    color: var(--ink-3);
  }
```

#### 22.6 · `src/components/charts/Matrix.svelte` → `MX1` · bands, columns, and a ribbon per person

📍 Find `✏️ STEP 22 · MX1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of MX1`.

d3's line() turns a list of [x, y] points into an SVG path; .curve(curveBumpX) makes each step a smooth S instead of a sharp corner.

```js
  import { getContext } from 'svelte'
  import { line, curveBumpX } from 'd3'

  let { cols = [], values = [], tones = {}, rows = [], aria = '', w = 520, h = 250 } = $props()
  const { data, toggleFocus } = getContext('herMark')

  const LEFT = 96
  const RIGHT = 70
  const TOP = 14
  const BOTTOM = 30
  const colX = (i) => LEFT + (i / (cols.length - 1)) * (w - LEFT - RIGHT)
  const band = $derived((h - TOP - BOTTOM) / values.length)
  const bandY = (i) => TOP + i * band + band / 2

  // where a person sits in period i: in their house's band, side by side with housemates
  function spot(row, i) {
    const house = row.cells[i].value
    const mates = rows.filter((r) => r.cells[i].value === house)
    const k = mates.indexOf(row)
    return [colX(i), bandY(values.indexOf(house)) + (k - (mates.length - 1) / 2) * 9]
  }
  const ribbon = line().curve(curveBumpX)
  const people = $derived(
    rows.map((row) => {
      const points = row.cells.map((_, i) => spot(row, i))
      return { ...row, d: ribbon(points), end: points.at(-1), colour: `var(--${data.cast[row.id]?.feel ?? 'context'})` }
    }),
  )
```

#### 22.7 · `src/components/charts/Matrix.svelte` → `MXM1` · draw the bands, the periods and the ribbons

📍 Find `✏️ STEP 22 · MXM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of MXM1`.

Dashed lines for the houses, upright lines for the periods, a coloured ribbon per person.

```svelte
<svg class="matrix" width={w} height={h} viewBox="0 0 {w} {h}" role="img" aria-label={aria}>
  {#each values as house, i}
    <line class="band" x1={LEFT - 8} x2={w - RIGHT + 8} y1={bandY(i)} y2={bandY(i)} />
    <text class="house" x={LEFT - 14} y={bandY(i) + 4} style:fill={tones[house] && tones[house] !== 'none' ? `var(--${tones[house]})` : null}>{house}</text>
  {/each}
  {#each cols as period, i}
    <line class="col" x1={colX(i)} x2={colX(i)} y1={TOP} y2={h - BOTTOM + 4} />
    <text class="period" x={colX(i)} y={h - BOTTOM + 20}>{period}</text>
  {/each}
  {#each people as p}
    <g class="person" class:her={p.hers} style:--c={p.colour} role="button" tabindex="-1" onclick={() => toggleFocus('person', p.id)} onkeydown={() => {}}>
      <title>{p.cells.map((c) => c.title).join('\n')}</title>
      <path d={p.d} />
      <text x={p.end[0] + 10} y={p.end[1] + 4}>{p.label}</text>
    </g>
  {/each}
</svg>
```

#### 22.8 · `src/components/charts/Matrix.svelte` → `MXS1` · the ribbons' look

📍 Find `✏️ STEP 22 · MXS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of MXS1`.

Ribbons in each person's colour; hers thicker.

```css
  .matrix {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
    font-size: 12px;
  }
  .band {
    stroke: var(--record);
    stroke-width: 0.5;
    stroke-dasharray: 2 3;
  }
  .col {
    stroke: var(--record);
    stroke-width: 0.6;
    opacity: 0.5;
  }
  .house {
    fill: var(--ink);
    text-anchor: end;
  }
  .period {
    fill: var(--record);
    text-anchor: middle;
  }
  .person {
    cursor: pointer;
  }
  .person path {
    fill: none;
    stroke: var(--c);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .person.her path {
    stroke-width: 6;
  }
  .person:hover path {
    stroke-width: 7;
  }
  .person text {
    fill: var(--ink);
  }
  .person.her text {
    font-weight: 700;
  }
```

### See it

Under MX1: `$inspect(people.map((p) => p.d))`. S3 → *Two broken households, one roof.*: one long `M … C …` path text per person. D3 wrote those; the SVG just draws them.

### Break it on purpose

In MX1, import `curveStep` next to `curveBumpX` and use `.curve(curveStep)`. **Predict:** the ribbons become right-angled steps. Same points, a different rule for joining them. Undo.

### Save and look

S3 → *Two broken households, one roof.*: five coloured ribbons flowing between houses. S2 → *Every page fetched.*: rows of blue squares.

![What it looks like after step 22](tutorial-images/step-22.jpg)

---

<a id="step-23"></a>
## Step 23 · Rings of files, and the round statements

### Why this part exists

Two round charts. **RingChart**: every file sworn on the same day as hers, one dot each, hers red at twelve o'clock; a ring because none comes first. **Statement**: a sentence written around a circle with the thing in its middle (*THIS IS A BUTTON*, her words underneath). Its centre can be **any block**, so Statement uses Blocks, which uses Statement: recursion again.

### How it connects

```
RingChart: dot i → angle i/n × 360° − 90° → [cos, sin] × radius
Statement: <textPath> along an arc over the top (top) and under the bottom (bottom lines) · core → <Blocks blocks={[core]}/>
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 23.1 · `src/components/Blocks.svelte` → `BLOCKS6` · charts: rings, and the two-line statements

📍 Find `✏️ STEP 23 · BLOCKS6` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS6`.

Import the ring of dots and the round statement.

```js
  import RingChart from './charts/RingChart.svelte'
  import Statement from './charts/Statement.svelte'
```

#### 23.2 · `src/components/Blocks.svelte` → `BLOCKSM6` · rings and statements

📍 Find `✏️ STEP 23 · BLOCKSM6` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM6`.

Rings and statements.

```svelte
  {:else if block.type === 'ring'}
    <RingChart {...block} />
  {:else if block.type === 'statement'}
    <Statement {...block} />
```

#### 23.3 · `src/components/charts/RingChart.svelte` → `RC1` · place each dot round the circle

📍 Find `✏️ STEP 23 · RC1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of RC1`.

Dot i of n sits at angle i/n × 360°. cos and sin turn an angle into x and y.

```js
  import { getContext } from 'svelte'

  let { items = [], center = '', sub = '', size = 180 } = $props()
  const { openView } = getContext('herMark')

  const DOT = 6
  const middle = $derived(size / 2)
  const radius = $derived(size / 2 - DOT - 2)
  const ordered = $derived([...items.filter((t) => t.hers), ...items.filter((t) => !t.hers)]) // hers first = at the top
  const place = (i) => {
    const angle = ((i / ordered.length) * 360 - 90) * (Math.PI / 180) // -90°: start at twelve o'clock
    return [middle + radius * Math.cos(angle), middle + radius * Math.sin(angle)]
  }
```

#### 23.4 · `src/components/charts/RingChart.svelte` → `RCM1` · draw the circle

📍 Find `✏️ STEP 23 · RCM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of RCM1`.

A dot per file round a circle; a link for files at the Archives; the count in the middle.

```svelte
<div class="ring" style:width="{size}px" style:height="{size}px">
  <svg width={size} height={size} viewBox="0 0 {size} {size}" role="group" aria-label="{items.length} files{center ? ': ' + center : ''}">
    {#each ordered as item, i}
      {@const [x, y] = place(i)}
      {#if item.url}
        <a href={item.url} target="_blank" rel="noopener" aria-label={item.name}><title>{item.name}</title><circle cx={x} cy={y} r={DOT} /></a>
      {:else}
        <g role="button" tabindex="-1" aria-label={item.name} onclick={() => item.page && openView({ page: item.page })} onkeydown={() => {}}>
          <title>{item.name}</title><circle class:her={item.hers} cx={x} cy={y} r={DOT} />
        </g>
      {/if}
    {/each}
  </svg>
  {#if center}<p class="centre"><b style:font-size="{Math.round(size * 0.3)}px">{center}</b>{#if sub}<span>{sub}</span>{/if}</p>{/if}
</div>
```

#### 23.5 · `src/components/charts/RingChart.svelte` → `RCS1` · the circle's look

📍 Find `✏️ STEP 23 · RCS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of RCS1`.

Dots in the record's blue, hers red; they grow when you point at them.

```css
  .ring {
    position: relative;
    flex: none;
  }
  svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
  circle {
    fill: var(--record);
    cursor: pointer;
    transition: r 0.15s;
  }
  circle:hover {
    r: 8px;
  }
  circle.her {
    fill: var(--her);
  }
  .centre {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  b {
    font-family: var(--display);
    font-weight: 900;
    line-height: 0.9;
  }
  span {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
```

#### 23.6 · `src/components/charts/Statement.svelte` → `ST1` · the circle's sizes, and how big the words can be

📍 Find `✏️ STEP 23 · ST1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of ST1`.

The words run along invisible arcs (`<textPath>`). We guess how big they can be from how many letters there are and how long the arc is: about 0.72 × the font size per capital.

```js
  import { getContext } from 'svelte'
  import Blocks from '../Blocks.svelte'

  let { top = '', bottom = [], bottomHer = false, bottomTone = null, bottomCrop = null, core = null } = $props()
  const { data, openView } = getContext('herMark')
  const id = $props.id() // a unique id for this statement's arcs (two statements on a page mustn't clash)

  const C = 280 // the drawing is 560 × 560, centre (280, 280)
  const R = { core: 132, word: 154, wordB: 186, orbit: 238, outer: 272 }
  const lines = $derived(Array.isArray(bottom) ? bottom : [bottom])
  const arc = (r, degrees) => (r * degrees * Math.PI) / 180
  const fit = (text, length, max) => Math.max(18, Math.min(max, length / (text.length * 0.72)))
  const topSize = $derived(fit(top, arc(R.word, 166), 40))
  const bottomSize = $derived(Math.min(...lines.map((l, i) => fit(l, arc(R.wordB + i * 34, 140), lines.length > 1 ? 30 : 40))))
  const lineRadius = (i) => R.wordB + i * Math.round(bottomSize * 1.3)
  const crop = $derived(bottomCrop ? data.archive.crops[bottomCrop] : null)
```

#### 23.7 · `src/components/charts/Statement.svelte` → `STM1` · the words round the circle, the thing in the middle

📍 Find `✏️ STEP 23 · STM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STM1`.

The top arc runs left→right over the top (sweep 1); the bottom ones run left→right under it (sweep 0).

```svelte
<div class="statement">
  <div class="halo" aria-hidden="true"></div>
  <svg viewBox="0 0 {2 * C} {2 * C}">
    <defs>
      <path id="{id}-top" d="M{C - R.word} {C} A{R.word} {R.word} 0 0 1 {C + R.word} {C}" />
      {#each lines as _, i}<path id="{id}-bottom-{i}" d="M{C - lineRadius(i)} {C} A{lineRadius(i)} {lineRadius(i)} 0 0 0 {C + lineRadius(i)} {C}" />{/each}
    </defs>
    <circle class="guide" cx={C} cy={C} r={R.word - 14} />
    <circle class="guide dotted" cx={C} cy={C} r={R.orbit} />
    <circle class="guide" cx={C} cy={C} r={R.outer} />
    {#if top}<text class="words" style:font-size="{topSize}px"><textPath href="#{id}-top" startOffset="50%" text-anchor="middle">{top}</textPath></text>{/if}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <g class="bottom" class:her={bottomHer} class:link={crop} style:--tone={bottomTone ? `var(--${bottomTone})` : null} onclick={() => crop && openView({ crop: bottomCrop, page: crop.page })}>
      {#if crop}<title>Open the page</title>{/if}
      {#each lines as l, i}<text class="words" style:font-size="{bottomSize}px"><textPath href="#{id}-bottom-{i}" startOffset="50%" text-anchor="middle">{l}</textPath></text>{/each}
    </g>
  </svg>
  {#if core}<div class="core"><Blocks blocks={[core]} /></div>{/if}
</div>
```

#### 23.8 · `src/components/charts/Statement.svelte` → `STS1` · the statement's look

📍 Find `✏️ STEP 23 · STS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STS1`.

The circle's size, the soft halo in the stage's colour, and the words in capitals.

```css
  .statement {
    position: relative;
    flex: none;
    width: min(560px, calc(0.8 * var(--th)));
    aspect-ratio: 1;
  }
  svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
  /* a soft light behind it, in the stage's feeling */
  .halo {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: radial-gradient(circle, color-mix(in srgb, var(--feel) 15%, transparent) 0%, color-mix(in srgb, var(--feel) 6%, transparent) 40%, transparent 68%);
  }
  .guide {
    fill: none;
    stroke: var(--line);
  }
  .dotted {
    stroke-dasharray: 1 6;
    stroke-width: 1.4;
    stroke-linecap: round;
  }
  .words {
    fill: var(--ink);
    font-family: var(--display);
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .bottom .words {
    fill: var(--tone, var(--ink));
  }
  .bottom.her .words {
    fill: var(--her);
  }
  .link {
    cursor: zoom-in;
  }
  .link:hover .words {
    text-decoration: underline;
  }
  /* the centre: a circle 264/560 of the whole, in the middle */
  .core {
    position: absolute;
    inset: calc((280 - 132) / 560 * 100%);
    display: grid;
    place-items: center;
    border-radius: 50%;
  }
  .core > :global(*) {
    max-width: 100%;
  }
```

### See it

Under RC1: `$inspect(ordered.map((_, i) => place(i).map(Math.round)))`. S7 → *The same day.*: the first point is straight up (x = the middle, y small): hers.

### Break it on purpose

In RC1, remove the `- 90` in `place`. **Predict:** the circle turns a quarter: hers moves to three o'clock, because 0° is pointing right on screens. Undo.

### Save and look

S2: *THIS IS A BUTTON* around the button, her words in red underneath. S7 → *The same day.*: 35 dots, hers red at the top.

![What it looks like after step 23](tutorial-images/step-23.jpg)

---

<a id="step-24"></a>
## Step 24 · Diagrams, the claim's flow, the stone

### Why this part exists

The family drawings (the ring that closes, with the chord of 1788 drawing itself and a heart beating where it closes; the diamond; the room; the house plan), how a claim moved through eight hands, and the stone on Braintree Hill. The chord is drawn by a CSS trick: a dash as long as the line, slid from hidden to shown.

### How it connects

```
Diagram: nodes (placed x, y) + links (from, to) → byId lookup → <line>s, then signs on top
  the chord: pathLength="1" + stroke-dasharray: 1 + animate stroke-dashoffset 1 → 0
Flow: CSS grid, 4 rows, filled column by column (grid-auto-flow: column)
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 24.1 · `src/components/Blocks.svelte` → `BLOCKS7` · charts: diagrams, the claim's flow, the stone

📍 Find `✏️ STEP 24 · BLOCKS7` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS7`.

Import the diagrams, the claim's flow and the drawn stone.

```js
  import Diagram from './charts/Diagram.svelte'
  import Flow from './charts/Flow.svelte'
  import Stone from './charts/Stone.svelte'
```

#### 24.2 · `src/components/Blocks.svelte` → `BLOCKSM7` · diagrams, flow, stone

📍 Find `✏️ STEP 24 · BLOCKSM7` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM7`.

Diagrams, the flow, the stone.

```svelte
  {:else if block.type === 'diagram'}
    <Diagram {...block} />
  {:else if block.type === 'flow'}
    <Flow {...block} />
  {:else if block.type === 'stone'}
    <Stone {...block} />
```

#### 24.3 · `src/components/charts/Diagram.svelte` → `DG1` · nodes, links, and the plan's units

📍 Find `✏️ STEP 24 · DG1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of DG1`.

The nodes and links are already placed (x, y) in the data, in the drawing's own units (box). We look each link's two ends up by id, so a line knows where to start and stop.

```js
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'

  let { nodes = [], links = [], box = [0, 0, 264, 264], w = 264, units = null, height = 0, blueprint = false, circle = null, heart = null, labels = [], bracket = null, aria = '' } = $props()
  const { data, toggleFocus } = getContext('herMark')

  const byId = $derived(Object.fromEntries(nodes.map((n) => [n.id, n])))
  const ends = (link) => [byId[link.from], byId[link.to]]
  // a married couple's double line: two lines, 3 units either side of the real one
  function doubled(a, b) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy) || 1
    const [ox, oy] = [(-dy / length) * 3, (dx / length) * 3]
    return [
      [a.x + ox, a.y + oy, b.x + ox, b.y + oy],
      [a.x - ox, a.y - oy, b.x - ox, b.y - oy],
    ]
  }
  const HEART = 'M0 9 C-11.7 0 -13.6 -9.7 -6.8 -11.2 C-3.1 -12 -0.8 -9.4 0 -7 C0.8 -9.4 3.1 -12 6.8 -11.2 C13.6 -9.7 11.7 0 0 9 Z'
  const pick = (id) => data.cast[id] && toggleFocus('person', id)

  // the floor plan: one unit = this many pixels
  const scale = $derived(units ? w / units : 1)
```

#### 24.4 · `src/components/charts/Diagram.svelte` → `DGM1` · draw the plan, or the people and their lines

📍 Find `✏️ STEP 24 · DGM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of DGM1`.

Two kinds: a floor plan (units) or people and lines (nodes and links).

```svelte
{#if units}
  <svg class="plan" class:blueprint width={w} height={height * scale} viewBox="0 0 {w} {height * scale}" role="img" aria-label={aria}>
    {#each nodes as room}
      <g class:her={room.hers}>
        <title>{room.title}</title>
        <rect x={room.x * scale} y={room.y * scale} width={room.w * scale} height={room.h * scale} />
        <text class="room" x={room.x * scale + 6} y={room.y * scale + 14}>{room.label}</text>
        {#if room.sub}<text class="who" x={(room.x + room.w / 2) * scale} y={(room.y + room.h / 2) * scale + 9}>{room.sub}</text>{/if}
      </g>
    {/each}
  </svg>
{:else}
  <svg class="diagram" width={w} viewBox={box.join(' ')} role="group" aria-label={aria}>
    {#if circle}<circle class="guide" cx={circle[0]} cy={circle[1]} r={circle[2]} />{/if}
    {#if bracket}<path class="bracket" d="M{bracket[0]} {bracket[2] - 8} V{bracket[2]} H{bracket[1]} V{bracket[2] - 8}" />{/if}

    {#each links as link}
      {@const [a, b] = ends(link)}
      {#if a && b}
        <g class="link {link.kind}" class:love={link.tone === 'love'} class:draw={link.draw}>
          {#if link.kind === 'married' && !link.draw}
            {#each doubled(a, b) as [x1, y1, x2, y2]}<line {x1} {y1} {x2} {y2} />{/each}
          {:else}
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} pathLength="1" />
          {/if}
          {#if link.label}<text class="year" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 8}>{link.label}</text>{/if}
        </g>
      {/if}
    {/each}

    {#if heart}<g transform="translate({heart[0]}, {heart[1]})"><path class="heart" d={HEART} /></g>{/if}

    {#each nodes as node}
      <g class="node" class:her={node.hers} class:text={node.text} role="button" tabindex="-1" onclick={() => pick(node.id)} onkeydown={() => {}}>
        <title>{node.title ?? data.cast[node.id]?.name ?? node.label}</title>
        {#if node.text}
          <text class="name" x={node.x} y={node.y + 5}>{node.label}</text>
        {:else}
          {@const size = node.size ?? 40}
          {#if node.square}
            <rect class="square" x={node.x - size / 2} y={node.y - size / 2} width={size} height={size} />
          {:else}
            <circle cx={node.x} cy={node.y} r={size / 2} />
          {/if}
          {#if node.glyph}<foreignObject x={node.x - size * 0.33} y={node.y - size * 0.33} width={size * 0.66} height={size * 0.66}><Glyph name={node.glyph} size={size * 0.66} /></foreignObject>{/if}
          {#if node.label}<text class="name" x={node.x} y={node.below ? node.y + size / 2 + 18 : node.y - size / 2 - 8}>{node.label}</text>{/if}
        {/if}
      </g>
    {/each}

    {#each labels as l}<text class="note" class:her={l.hers} x={l.x} y={l.y}>{l.text}</text>{/each}
  </svg>
{/if}
```

#### 24.5 · `src/components/charts/Diagram.svelte` → `DGS1` · the diagram's look, and the chord being drawn

📍 Find `✏️ STEP 24 · DGS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of DGS1`.

The lines, the circles, the heart that beats, and the plan in blueprint blue.

```css
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .guide {
    fill: none;
    stroke: var(--line);
    stroke-dasharray: 2 4;
  }
  .link line {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .link.dashed line {
    stroke-dasharray: 4 4;
  }
  .link.love line {
    stroke: var(--love);
    stroke-width: 5;
    stroke-linecap: round;
  }
  /* the chord draws itself: its dash is as long as the line, and slides from hidden to shown */
  .link.draw line {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: draw 1.5s ease-in-out 0.9s forwards;
  }
  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }
  .year {
    font-family: var(--display);
    font-size: 16px;
    font-weight: 800;
    text-anchor: middle;
    fill: var(--ink);
  }
  .love .year {
    fill: var(--love);
  }
  .heart {
    fill: var(--love);
    opacity: 0;
    transform-box: fill-box;
    transform-origin: center;
    animation:
      appear 0.6s ease-out 2.4s forwards,
      beat 2.8s ease-in-out 3s infinite;
  }
  @keyframes appear {
    to {
      opacity: 1;
    }
  }
  @keyframes beat {
    0%, 48%, 100% { transform: scale(1); }
    12% { transform: scale(1.3); }
    24% { transform: scale(1); }
    36% { transform: scale(1.16); }
  }
  @media (prefers-reduced-motion: reduce) {
    .link.draw line,
    .heart {
      animation: none;
      stroke-dashoffset: 0;
      opacity: 1;
    }
  }
  .node {
    cursor: pointer;
  }
  .node circle {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 2;
  }
  .node.her circle {
    stroke: var(--her);
    stroke-width: 2.6;
  }
  .square {
    fill: var(--ring-lemon);
  }
  .name {
    font-family: var(--serif);
    font-size: 16px;
    font-weight: 600;
    text-anchor: middle;
    fill: var(--ink);
  }
  .her .name,
  .note.her {
    fill: var(--her);
  }
  .note {
    font-size: 13px;
    font-style: italic;
    text-anchor: middle;
    fill: var(--ink-3);
  }
  .bracket {
    fill: none;
    stroke: var(--her);
    stroke-width: 3;
  }
  .node.her :global(svg) {
    color: var(--her);
  }
  /* the floor plan, in blueprint blue */
  .plan rect {
    fill: none;
    stroke: var(--record);
    stroke-width: 1.5;
  }
  .plan .her rect {
    stroke: var(--her);
    stroke-width: 3.5;
  }
  .room {
    font-size: 11px;
    fill: var(--record);
  }
  .who {
    font-size: 13px;
    text-anchor: middle;
    fill: var(--ink);
  }
  .her .who {
    font-weight: 700;
  }
```

#### 24.6 · `src/components/charts/Flow.svelte` → `FLOW1` · the steps and the money

📍 Find `✏️ STEP 24 · FLOW1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of FLOW1`.

lanes: the two rows' names; steps: the paper's eight stops; money: its four.

```js
  let { lanes = ['the paper', 'the money'], steps = [], money = [] } = $props()
```

#### 24.7 · `src/components/charts/Flow.svelte` → `FLOWM1` · two rows: the paper, then the money

📍 Find `✏️ STEP 24 · FLOWM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of FLOWM1`.

An `<ol>` per row; CSS grid lines the steps up in columns.

```svelte
<figure class="flow">
  <p class="lane">{lanes[0]}</p>
  <ol class="steps">
    {#each steps as s, i}
      <li class="actor"><span class="n">{s.step}</span>{s.actor}</li>
      <li class="doc" class:last={i === steps.length - 1} title={s.what}>{s.document}</li>
      <li class="where">{s.where}</li>
      <li class="example">{s.example}</li>
    {/each}
  </ol>
  <p class="lane">{lanes[1]}</p>
  <ol class="money">
    {#each money as [at, what], i}<li class:last={i === money.length - 1}><b>{at}</b><span>{what}</span></li>{/each}
  </ol>
</figure>
```

#### 24.8 · `src/components/charts/Flow.svelte` → `FLOWS1` · the flow's look

📍 Find `✏️ STEP 24 · FLOWS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of FLOWS1`.

Boxes, arrows drawn with ::after, and a phone layout that stacks.

```css
  .flow {
    margin: 0;
    width: max(1100px, calc(1600 * var(--k))); /* wide: eight steps side by side */
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .lane {
    font-size: var(--t-chip);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  /* four rows, filled column by column, so the boxes line up across */
  .steps {
    display: grid;
    grid-template-rows: repeat(4, auto);
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    column-gap: 30px;
    row-gap: 6px;
  }
  .actor {
    align-self: end;
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-size: var(--t-chip);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-2);
    line-height: 1.2;
  }
  .n {
    font-family: var(--display);
    font-weight: 800;
    font-size: calc(var(--t-cap) * 1.15);
    color: var(--ink);
  }
  .doc {
    position: relative;
    padding: 8px 10px;
    border: 1.5px solid var(--ink);
    background: var(--paper-hi);
    font-size: var(--t-label);
    line-height: 1.2;
  }
  .doc:not(.last)::after {
    content: '→';
    position: absolute;
    right: -26px;
    top: 50%;
    translate: 0 -50%;
  }
  .where {
    font-style: italic;
    font-size: var(--t-chip);
    line-height: 1.25;
    color: var(--ink-2);
  }
  .example {
    padding-top: 4px;
    border-top: 1px solid var(--line);
    font-size: var(--t-chip);
    line-height: 1.3;
    color: var(--ink-3);
  }
  .money {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    column-gap: 30px;
    padding-top: 8px;
    border-top: 1.5px dashed var(--ink);
  }
  .money li {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: var(--t-chip);
    line-height: 1.25;
    color: var(--ink-3);
  }
  .money b {
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-cap);
    color: var(--ink);
  }
  .money li:not(.last)::after {
    content: '→';
    position: absolute;
    right: -24px;
    top: 0;
    color: var(--ink);
  }
  @media (max-width: 760px) {
    .flow {
      width: auto;
    }
    .steps {
      grid-template-rows: none;
      grid-auto-flow: row;
      grid-template-columns: minmax(0, 1fr);
    }
    .doc::after,
    .money li::after {
      content: none !important;
    }
    .money {
      grid-template-columns: minmax(0, 1fr);
      row-gap: 8px;
    }
  }
```

#### 24.9 · `src/components/charts/Stone.svelte` → `STONE1` · the two inscriptions

📍 Find `✏️ STEP 24 · STONE1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STONE1`.

Two inscriptions, one under each arch.

```js
  let { stones = [], w = 300 } = $props()
  const centres = [136, 264] // the middle of each arch, in the drawing's units
```

#### 24.10 · `src/components/charts/Stone.svelte` → `STONEM1` · draw the stone

📍 Find `✏️ STEP 24 · STONEM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STONEM1`.

The stone drawn in SVG, then the words carved on it.

```svelte
<figure class="stone" style:width="{w}px">
  <svg viewBox="0 0 400 300" role="img" aria-label="A drawing, not a photograph: one stone with two arches; {stones.map((s) => `${s.name.join(' ')}, ${s.died}, ${s.aged.toLowerCase()}`).join('; ')}">
    <g class="d">
      <path class="corners" d="M2 22 V2 H22 M378 2 H398 V22 M398 278 V298 H378 M22 298 H2 V278" />
      <path class="fillbg" d="M74 270 V120 A62 62 0 0 1 198 120 H202 A62 62 0 0 1 326 120 V270 Z" />
      <path class="thin" d="M84 270 V122 A52 52 0 0 1 188 122 M212 122 A52 52 0 0 1 316 122 V270" />
      <line class="thin" x1="200" x2="200" y1="124" y2="262" />
      <path class="faint" d="M30 270 H370 M48 278 H120 M150 280 H250 M282 278 H352" />
    </g>
    {#each stones as s, i}
      <g class="words" class:her={s.hers}>
        <text x={centres[i]} y="120">{s.name[0]}</text>
        <text x={centres[i]} y="140">{s.name[1]}</text>
        <text class="date" x={centres[i]} y="180">{s.died}</text>
        <text class="age" x={centres[i]} y="226">{s.aged}</text>
      </g>
    {/each}
  </svg>
</figure>
```

#### 24.11 · `src/components/charts/Stone.svelte` → `STONES1` · the stone's look

📍 Find `✏️ STEP 24 · STONES1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STONES1`.

Pen strokes, and her age in red.

```css
  .stone {
    margin: 0;
    max-width: 100%;
    color: var(--ink);
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .d {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.15;
    stroke-linecap: round;
  }
  .thin {
    stroke-width: 0.7;
  }
  .faint {
    stroke-width: 0.6;
    opacity: 0.45;
  }
  .corners {
    stroke-width: 0.8;
    opacity: 0.5;
  }
  .fillbg {
    fill: var(--paper-hi);
  }
  .words text {
    font-family: var(--serif);
    font-size: 15px;
    letter-spacing: 0.06em;
    text-anchor: middle;
    fill: var(--ink);
  }
  .words .date {
    font-size: 12.5px;
    font-style: italic;
    fill: var(--ink-2);
  }
  .words .age {
    font-family: var(--display);
    font-weight: 800;
    font-size: 17px;
  }
  .her .age {
    fill: var(--her);
  }
```

### See it

Under DG1: `$inspect(byId)`. Open S4: the people by id, with their x and y. A link only stores two ids; `byId` is how it finds where to draw.

### Break it on purpose

In DGS1, find `.link.draw line` and delete the word `forwards` from its `animation`. Reload S4. **Predict:** the chord draws itself, then vanishes. When an animation ends, the element goes back to its own style; `forwards` keeps the last frame. Undo. (`pathLength="1"` on the `<line>` is what lets the CSS say `1` for "the whole length", whatever the line's real length is.)

### Save and look

S4: *THIS IS A RING*; after a second the pink chord draws itself and a heart beats. S8 → *How a claim moved.* S9 → *The stone.*

![What it looks like after step 24](tutorial-images/step-24.jpg)

---

<a id="step-25"></a>
## Step 25 · Her testimony on a canvas

### Why this part exists

Her 1845 deposition as a ring of strokes around her mark: one stroke per word; the form's stock sentences faint, the one she volunteered red. That's hundreds of tiny strokes, the kind of drawing a **canvas** is for: pixels painted by code, not hundreds of SVG elements. The catch is that a canvas forgets *what* it drew, so to know which sentence is under the pointer, `sentenceAt()` works it out from the pointer's **angle** around the centre.

### How it connects

```
ticks: every word, in order (null, null between sentences) → angle = i × step
$effect (re-runs when the size or hovered changes): clear → for each tick: moveTo/lineTo/stroke
pointermove → sentenceAt(event): Math.atan2(y, x) → degrees → ticks[index].si → hovered
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 25.1 · `src/components/Blocks.svelte` → `BLOCKS8` · the canvas: her testimony as a ring of words

📍 Find `✏️ STEP 25 · BLOCKS8` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS8`.

Import the canvas word ring.

```js
  import WordRing from './charts/WordRing.svelte'
```

#### 25.2 · `src/components/Blocks.svelte` → `BLOCKSM8` · the word ring

📍 Find `✏️ STEP 25 · BLOCKSM8` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM8`.

The word ring.

```svelte
  {:else if block.type === 'wordring'}
    <WordRing {...block} />
```

#### 25.3 · `src/components/charts/WordRing.svelte` → `WR1` · the words, laid round the circle

📍 Find `✏️ STEP 25 · WR1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of WR1`.

Every word gets a "tick" with its angle. Two empty ticks between sentences leave a gap. On a canvas nothing is an element you can hover — so we work out which sentence the pointer is over from its angle round the centre (Math.atan2).

```js
  import { getContext } from 'svelte'

  let { sentences = [], vader = [], misread = [], crop = 'herMark', page = null } = $props()
  const { data, asset, openView } = getContext('herMark')

  const FIRST_PAGE = '53808624-p12' // the deposition's first page; sentences 9 on are on the next
  const clean = (word) => word.replace(/[^A-Za-z0-9]/g, '')
  const counted = $derived(new Set(vader))
  const misreadings = $derived(new Set(misread))

  const ticks = $derived.by(() => {
    const list = []
    sentences.forEach((sentence, si) => {
      if (si) list.push(null, null) // a breath between sentences
      for (const word of sentence.text.split(/\s+/).map(clean).filter(Boolean)) list.push({ si, word })
    })
    return list
  })
  const step = $derived(360 / ticks.length) // degrees per tick

  let box = $state(0) // the canvas's width in CSS pixels (bind:clientWidth)
  let canvas = $state()
  let hovered = $state(null) // index of the sentence under the pointer
  const shade = (s) => (s.ink ? 1 : 0.2 + 0.8 * s.opacity) // how dark a sentence is drawn
```

#### 25.4 · `src/components/charts/WordRing.svelte` → `WR2` · draw on the canvas whenever its size or the hovered sentence changes

📍 Find `✏️ STEP 25 · WR2` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of WR2`.

A canvas is a grid of pixels. We make it devicePixelRatio times bigger than it looks so it stays sharp on a retina screen, then scale the drawing back down.

```js
  $effect(() => {
    if (!canvas || !box) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = box * ratio
    canvas.height = box * ratio
    const ctx = canvas.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.clearRect(0, 0, box, box)

    const centre = box / 2
    const scale = box / 264 // the drawing was designed 264px wide
    const r0 = 84 * scale // where the strokes start
    const styles = getComputedStyle(canvas)
    const ink = styles.getPropertyValue('--ink').trim() || '#15130f'
    const red = styles.getPropertyValue('--her').trim() || '#a3271b'

    ticks.forEach((tick, i) => {
      if (!tick) return
      const sentence = sentences[tick.si]
      const angle = ((i * step - 90) * Math.PI) / 180
      const length = (6 + Math.min(14, tick.word.length) * 2.4) * scale
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
      let alpha = shade(sentence)
      if (hovered !== null) alpha = hovered === tick.si ? 1 : alpha * 0.4
      ctx.globalAlpha = alpha
      ctx.strokeStyle = ctx.fillStyle = sentence.ink ? red : ink
      ctx.lineWidth = (sentence.ink ? 2.2 : 1.5) * Math.sqrt(scale)
      ctx.setLineDash(misreadings.has(tick.word) ? [2, 2] : [])
      ctx.beginPath()
      ctx.moveTo(centre + r0 * cos, centre + r0 * sin)
      ctx.lineTo(centre + (r0 + length) * cos, centre + (r0 + length) * sin)
      ctx.stroke()
      if (counted.has(tick.word.toLowerCase())) {
        const r = r0 + length + 4.5 * scale
        ctx.beginPath()
        ctx.arc(centre + r * cos, centre + r * sin, 2 * scale, 0, Math.PI * 2)
        ctx.fill()
      }
    })
    ctx.globalAlpha = 1
  })
```

#### 25.5 · `src/components/charts/WordRing.svelte` → `WR3` · which sentence is under the pointer, and what a click opens

📍 Find `✏️ STEP 25 · WR3` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of WR3`.

sentenceAt() turns the pointer's position into an angle, then into a sentence.

```js
  function sentenceAt(event) {
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const distance = Math.hypot(x, y) / (rect.width / 264)
    if (distance < 70 || distance > 150) return null // inside the X or outside the ring
    const degrees = ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360
    return ticks[Math.round(degrees / step)]?.si ?? null
  }
  function open(si) {
    if (si === null) return
    if (sentences[si].ink) openView({ crop: 'diedInTheArmy' })
    else openView({ page: si >= 9 ? page : FIRST_PAGE })
  }
```

#### 25.6 · `src/components/charts/WordRing.svelte` → `WRM1` · the canvas, her X in the middle

📍 Find `✏️ STEP 25 · WRM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of WRM1`.

title= on the canvas: the browser's own tooltip shows the sentence under the pointer.

```svelte
<figure class="wordring" role="group" aria-label="Her testimony, {sentences.length} sentences, as a circle of strokes round her mark">
  <div class="ring" bind:clientWidth={box}>
    <canvas
      bind:this={canvas}
      aria-hidden="true"
      onpointermove={(e) => (hovered = sentenceAt(e))}
      onpointerleave={() => (hovered = null)}
      onclick={(e) => open(sentenceAt(e))}
      style:cursor={hovered === null ? 'default' : 'pointer'}
      title={hovered === null ? null : `“${sentences[hovered].text.replace(/\n/g, ' ')}”${sentences[hovered].share ? ` · ${sentences[hovered].share} other files share it` : ''}`}
    ></canvas>
    <button class="x" onclick={() => openView({ crop, page })} aria-label="Her mark, an X: open the page" style:mask-image="url({asset(data.archive.herX.src)})" style:-webkit-mask-image="url({asset(data.archive.herX.src)})"></button>
  </div>
</figure>
```

#### 25.7 · `src/components/charts/WordRing.svelte` → `WRS1` · the ring's look

📍 Find `✏️ STEP 25 · WRS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of WRS1`.

The canvas fills its box; her X sits in the middle, cut out of her red.

```css
  .wordring {
    margin: 0;
    width: 100%;
  }
  .ring {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .x {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 36%;
    aspect-ratio: 1.5;
    translate: -50% -50%;
    background: var(--her);
    mask-size: contain;
    mask-repeat: no-repeat;
    mask-position: center;
    -webkit-mask-size: contain;
    -webkit-mask-repeat: no-repeat;
    -webkit-mask-position: center;
    cursor: zoom-in;
  }
```

### See it

In WR3's `sentenceAt`, before the last `return`, add `console.log(Math.round(degrees), ticks[Math.round(degrees / step)])`. Move the pointer around the ring on S8: the angle, and the word under it.

### Break it on purpose

1. In WR2, delete `ctx.scale(ratio, ratio)`. **Predict:** on a retina screen (most Macs) the ring shrinks into the top-left quarter of its box. The canvas has twice as many pixels as it looks, and without the scale you draw in those small pixels. (Where `devicePixelRatio` is 1, nothing changes. Type `devicePixelRatio` in the console to see yours.) Undo.
2. Now delete `ctx.clearRect(0, 0, box, box)` and point at the ring. You might expect the strokes to pile up and get darker. They don't: setting `canvas.width` a few lines up already wipes a canvas clean, and `clearRect` is only there to be safe. Guessing wrong and seeing why is the point. Undo.

### Save and look

S8: *THIS IS A TESTIMONY*, the word ring around her red X. Hold the pointer over the strokes: the tooltip reads the sentence.

![What it looks like after step 25](tutorial-images/step-25.jpg)

---

<a id="step-26"></a>
## Step 26 · Maps

### Why this part exists

Every stage ends with a map of where everyone was. There's no map library: a map is a **projection** (latitude and longitude → x and y on a flat sheet) plus the coastline as a line through points. In New England a degree of longitude is narrower than a degree of latitude (by cos of the latitude), so the projector squeezes sideways. `geo.js` also measures distances (the haversine formula), for the miles between places.

### How it connects

```
geo.js: projector(extent, w, h) → (lat, lon) → [x, y] · polyline(points, project) → path · miles(a, b)
Stage: a last Panel whose one block is { type: 'stagemap', stage, …stage.map } → StageMap
StageMap: coast · the South Shore magnified (a 2nd projector) · one dot per person (places.where) · the caption
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 26.1 · `src/lib/geo.js` → `GEO1` · project, draw a line, measure a distance

📍 Find `✏️ STEP 26 · GEO1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of GEO1`.

Pure functions again: numbers in, numbers out. The map components do the drawing.

```js
/** How much narrower a degree of longitude is, at the middle of an extent. */
const squeeze = ({ lat0, lat1 }) => Math.cos((((lat0 + lat1) / 2) * Math.PI) / 180)

/**
 * Make a function (lat, lon) → [x, y] that fits the extent into a w × h box (with `pad` spare).
 * @param {{lat0: number, lat1: number, lon0: number, lon1: number}} extent south, north, west, east
 */
export function projector(extent, w, h, pad = 0) {
  const { lat0, lat1, lon0, lon1 } = extent
  const k = squeeze(extent)
  const scale = Math.min((w - 2 * pad) / ((lon1 - lon0) * k), (h - 2 * pad) / (lat1 - lat0))
  const offsetX = pad + (w - 2 * pad - (lon1 - lon0) * k * scale) / 2
  const offsetY = pad + (h - 2 * pad - (lat1 - lat0) * scale) / 2
  return (lat, lon) => [offsetX + (lon - lon0) * k * scale, offsetY + (lat1 - lat) * scale]
}

/** How wide a sheet of height h has to be for an extent to keep its true shape. */
export const widthFor = (extent, h) => Math.round(((extent.lon1 - extent.lon0) * squeeze(extent) * h) / (extent.lat1 - extent.lat0))

/** A list of [lat, lon] → an SVG path "M x y L x y …" through them. */
export const polyline = (points, project) => points.map(([lat, lon], i) => `${i ? 'L' : 'M'}${project(lat, lon).map((v) => v.toFixed(1)).join(' ')}`).join(' ')

/** Is a point inside an extent? */
export const inside = (extent, lat, lon) => lat != null && lat >= extent.lat0 && lat <= extent.lat1 && lon >= extent.lon0 && lon <= extent.lon1

/** Miles between two places as the crow flies (the "haversine" formula, on a round Earth). */
export function miles(a, b) {
  const EARTH = 3958.8 // the Earth's radius in miles
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH * Math.asin(Math.sqrt(h))
}

/** The same in kilometres. */
export const kilometres = (a, b) => miles(a, b) * 1.609344
```

> 👀 Test it:
> 
> ```js
> const geo = await import('/src/lib/geo.js')
> const grave = { lat: 43.97005, lon: -72.6881 }
> geo.miles(grave, { lat: 42.2165, lon: -70.9 })   // about 151 : Braintree Hill to Weymouth
> const p = geo.projector({ lat0: 41, lat1: 45, lon0: -74, lon1: -70 }, 400, 400)
> p(45, -74)   // [53.7, 0] : the north-west corner. Not x = 0: the squeeze leaves a margin each side
> p(41, -70)   // [346.3, 400] : the south-east corner
> ```

#### 26.2 · `src/components/Blocks.svelte` → `BLOCKS9` · maps inside panels, and each stage's own map

📍 Find `✏️ STEP 26 · BLOCKS9` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS9`.

Import the panel maps and the stage map.

```js
  import MapChart from './charts/MapChart.svelte'
  import StageMap from './charts/StageMap.svelte'
```

#### 26.3 · `src/components/Blocks.svelte` → `BLOCKSM9` · maps

📍 Find `✏️ STEP 26 · BLOCKSM9` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM9`.

Maps: small ones in panels, and each stage's big map.

```svelte
  {:else if block.type === 'map'}
    <MapChart {...block} />
  {:else if block.type === 'stagemap'}
    <StageMap {...block} />
```

#### 26.4 · `src/components/Stage.svelte` → `STAGEM5` · the stage's map

📍 Find `✏️ STEP 26 · STAGEM5` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM5`.

The map is just one more panel; its one block is the stage map, with this stage's options.

```svelte
    <Panel panel={{ id: 'map', head: stage.map.head ?? 'Where', people: stage.people, margin: stage.map.margin, blocks: [{ type: 'stagemap', stage, ...stage.map }] }} />
```

> 👀 Save: every stage gets a *Where* panel at the end, empty until StageMap is filled.

#### 26.5 · `src/components/charts/StageMap.svelte` → `SMAP1` · the sheet, the inset, and where each dot goes

📍 Find `✏️ STEP 26 · SMAP1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of SMAP1`.

Two projectors: `sheet` for the whole map, `magnify` for the South Shore inside the circle. A place inside the South Shore's box is drawn in the circle instead of on the sheet.

```js
  import { getContext } from 'svelte'
  import { projector, widthFor, polyline, inside, miles } from '../../lib/geo.js'

  let { stage, lit = null, path = null, line = null, extent = null, inset = true, trail = null, end = '' } = $props()
  const { data, ui, toggleFocus } = getContext('herMark')
  const { names: NAMES, coast, longIsland, southShore } = data.places

  const E = $derived(extent ?? { lat0: 41.2, lat1: 44.7, lon0: -74.2, lon1: -70.6 })
  const H = 500 // the drawing's height in its own units; CSS sizes it on screen
  const W = $derived(widthFor(E, H))
  const sheet = $derived(projector(E, W, H))

  // the inset: the South Shore of Boston, magnified in a circle in the sheet's empty north-west
  const SHORE = { lat0: 42.08, lat1: 42.48, lon0: -71.29, lon1: -70.8 }
  const insetRadius = $derived(Math.round(W * 0.22))
  const rows = $derived(data.places.where.filter((r) => r.stage === stage.id))
  const isNear = (r) => inset && inside(SHORE, r.lat, r.lon)
  // where the stage has people in the north-west (Vermont), the circle moves to the south-west
  const southWest = $derived(
    inset && rows.some((r) => inside(E, r.lat, r.lon) && !isNear(r) && Math.hypot(sheet(r.lat, r.lon)[0] - (insetRadius + 8), sheet(r.lat, r.lon)[1] - (insetRadius + 30)) < insetRadius + 20),
  )
  const insetCentre = $derived(southWest ? [insetRadius + 8, H - insetRadius - 30] : [insetRadius + 8, insetRadius + 30])
  const magnify = $derived(projector(SHORE, insetRadius * 2 - 16, insetRadius * 2 - 16))
  const inCircle = (lat, lon) => {
    const [x, y] = magnify(lat, lon)
    return [insetCentre[0] - insetRadius + 8 + x, insetCentre[1] - insetRadius + 8 + y]
  }
  const at = (r) => (isNear(r) ? inCircle(r.lat, r.lon) : sheet(r.lat, r.lon))
  const spot = $derived(sheet(42.25, -70.98)) // where the inset is, on the sheet

  const onMap = $derived(rows.filter((r) => inside(E, r.lat, r.lon)))
  const offMap = $derived(rows.filter((r) => !inside(E, r.lat, r.lon)))

  // one mark per person per point; people at the same point sit side by side
  const places = $derived.by(() => {
    const byPoint = new Map()
    for (const r of onMap) {
      const key = `${r.lat},${r.lon}`
      if (!byPoint.has(key)) byPoint.set(key, { key, names: [], r, dots: [] })
      const p = byPoint.get(key)
      if (!p.names.includes(r.place)) p.names.push(r.place)
      for (const id of r.who.length ? r.who : [null]) {
        if (!p.dots.some((d) => d.id === id && d.r.alive === r.alive)) p.dots.push({ id, r, hollow: r.certainty === 'placeholder', dead: r.alive === 'dead' })
      }
    }
    return [...byPoint.values()].map((p) => {
      const place = [...p.names].sort((a, b) => a.length - b.length)[0] // the shortest name first
      const [label, dx, dy, anchor] = NAMES[place] ?? [place, 9, 4, 'start']
      const others = p.names.filter((n) => n !== place).map((n) => (NAMES[n]?.[0] ?? n).replace(label, '').trim().replace(/\n/g, ' ') || n)
      return { ...p, place, lines: [...label.split('\n'), ...others], dx, dy, anchor, lit: !lit || p.names.some((n) => lit.includes(n)) }
    })
  })
  const colourOf = (id) => (id ? `var(--${data.cast[id]?.feel ?? 'context'})` : 'var(--record)')
  const focused = $derived(ui.focus?.kind === 'person' ? ui.focus.id : null)
  const tip = (d) => `${d.id ? `${data.cast[d.id]?.name ?? d.r.person} · ` : ''}${d.r.role} · ${d.r.place}${d.r.from ? ` · ${d.r.from}${d.r.to && d.r.to !== d.r.from ? '–' + d.r.to : ''}` : ''} · ${d.r.certainty}${d.r.evidence ? ' · ' + d.r.evidence : ''}${d.r.source ? ' · ' + d.r.source : ''}`

  // a person's route through the stage, in the table's order
  const route = $derived.by(() => {
    if (!path) return null
    const points = [...(path.from ?? []), ...onMap.filter((r) => r.who.includes(path.who))].map((r) => ({ near: isNear(r), p: at(r) }))
    const near = points.filter((p) => p.near).map((p, i) => `${i ? 'L' : 'M'}${p.p[0].toFixed(1)} ${p.p[1].toFixed(1)}`).join(' ')
    const far = points.filter((p) => !p.near)
    const [bx, by] = sheet(42.25, -71.0)
    const away = far.length ? [`M${bx.toFixed(1)} ${by.toFixed(1)}`, ...far.map((p) => `L${p.p[0].toFixed(1)} ${p.p[1].toFixed(1)}`)].join(' ') : ''
    return { near, away }
  })
  // two places joined, with the miles between them
  const joined = $derived.by(() => {
    if (!line) return null
    const allRows = data.places.where
    const a = rows.find((r) => r.place === line[0] && r.lat != null) ?? allRows.find((r) => r.place === line[0] && r.lat != null)
    const b = rows.find((r) => r.place === line[1] && r.lat != null)
    if (!a || !b) return null
    const project = isNear(a) === isNear(b) ? at : (r) => sheet(r.lat, r.lon)
    return { a: project(a), b: project(b), miles: miles(a, b) }
  })
  const trailPoints = $derived(trail ? trail.map((t) => ({ ...t, p: sheet(t.lat, t.lon) })) : null)
  const format = (v) => Math.abs(v).toFixed(1).replace(/\.0$/, '')
  const uid = $props.id()
```

#### 26.6 · `src/components/charts/StageMap.svelte` → `SMAPM1` · draw the sheet, the inset, the lines, the dots, the caption

📍 Find `✏️ STEP 26 · SMAPM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of SMAPM1`.

Sheet, coast, the magnified circle, lines and routes, then the dots and the caption.

```svelte
<figure class="map">
  <svg viewBox="0 0 {W} {H}" style:aspect-ratio="{W} / {H}" role="group" aria-label="Map of {stage.name}: where everyone was">
    <defs>
      <clipPath id="{uid}-sheet"><rect width={W} height={H} /></clipPath>
      <clipPath id="{uid}-inset"><circle cx={insetCentre[0]} cy={insetCentre[1]} r={insetRadius} /></clipPath>
    </defs>
    <rect class="sheet" width={W} height={H} />
    <g clip-path="url(#{uid}-sheet)">
      <path class="coast" d={polyline(coast, sheet)} />
      <path class="coast" d={polyline(longIsland, sheet)} />
    </g>

    {#if inset}
      {@const dx = spot[0] - insetCentre[0]}
      {@const dy = spot[1] - insetCentre[1]}
      {@const lead = southWest ? [insetCentre[0] + (insetRadius * dx) / Math.hypot(dx, dy), insetCentre[1] + (insetRadius * dy) / Math.hypot(dx, dy)] : [insetCentre[0] + insetRadius * 0.72, insetCentre[1] + insetRadius * 0.7]}
      <circle class="spot" cx={spot[0]} cy={spot[1]} r="9" />
      <line class="lead" x1={spot[0] - 9} y1={spot[1] - 3} x2={lead[0]} y2={lead[1]} />
      <circle class="inset" cx={insetCentre[0]} cy={insetCentre[1]} r={insetRadius} />
      <g clip-path="url(#{uid}-inset)"><path class="coast" d={polyline(southShore, inCircle)} /></g>
      <text class="small" x={insetCentre[0]} y={southWest ? insetCentre[1] - insetRadius - 8 : insetCentre[1] + insetRadius + 16} text-anchor="middle">the South Shore, magnified</text>
      {#if !places.some((p) => isNear(p.r))}<text class="small" x={insetCentre[0]} y={insetCentre[1] + 4} text-anchor="middle">no one here</text>{/if}
    {/if}

    {#if joined}
      <line class="miles" x1={joined.a[0]} y1={joined.a[1]} x2={joined.b[0]} y2={joined.b[1]} />
      <text class="small bold" x={(joined.a[0] + joined.b[0]) / 2 + 6} y={(joined.a[1] + joined.b[1]) / 2 - 6}>{joined.miles.toFixed(0)} mi</text>
    {/if}
    {#if route}
      <path class="route" d={route.near} />
      <path class="route" d={route.away} />
    {/if}
    {#if trailPoints}
      <path class="route" d={trailPoints.map((t, i) => `${i ? 'L' : 'M'}${t.p[0].toFixed(1)} ${t.p[1].toFixed(1)}`).join(' ')} />
      {#each trailPoints as t, i}
        {@const [dx, dy, anchor] = t.at ?? [9, 4, 'start']}
        <circle class="stop" cx={t.p[0]} cy={t.p[1]} r="3.2" />
        <text class="name" x={t.p[0] + dx} y={t.p[1] + dy} text-anchor={anchor}>{t.name}</text>
        {#if end && i === trailPoints.length - 1}<text class="end" x={t.p[0] - 12} y={t.p[1] + 5} text-anchor="end">{end}</text>{/if}
      {/each}
    {/if}

    {#each places as p (p.key)}
      {@const [x, y] = at(p.r)}
      {@const n = p.dots.length}
      {@const tx = p.dx + (p.anchor === 'start' ? ((n - 1) / 2) * 8 : p.anchor === 'end' ? -((n - 1) / 2) * 8 : 0)}
      <g class="place" class:faint={!p.lit} transform="translate({x.toFixed(1)}, {y.toFixed(1)})">
        {#each p.dots as d, i}
          <circle
            class="dot"
            class:her={d.id === 'susannah'}
            class:hollow={d.hollow}
            class:dead={d.dead}
            class:picked={focused && d.id && (d.id === focused || data.cast[focused]?.group?.includes(d.id))}
            cx={(i - (n - 1) / 2) * 8}
            r={d.id === 'susannah' ? 4.6 : 3.6}
            style:--c={colourOf(d.id)}
            role="button"
            tabindex="-1"
            aria-label={tip(d)}
            onclick={() => d.id && toggleFocus('person', d.id)}
            onkeydown={(e) => e.key === 'Enter' && d.id && toggleFocus('person', d.id)}><title>{tip(d)}</title></circle
          >
        {/each}
        <text class="name" x={tx} y={p.dy} text-anchor={p.anchor}>{p.lines[0]}{#each p.lines.slice(1) as more}<tspan x={tx} dy="12">{more}</tspan>{/each}</text>
      </g>
    {/each}
  </svg>
  <figcaption>
    <span class="extent">coastline only · {format(E.lat0)}–{format(E.lat1)} N, {format(E.lon0)}–{format(E.lon1)} W · where_everyone_was.csv, {stage.id}</span>
    {#if offMap.length}
      <span>off the map: {[...new Set(offMap.map((r) => (r.lat == null ? `${r.who.length ? (data.cast[r.who[0]]?.short ?? r.person) : r.role}, no place in any source` : `${r.place} (${r.role})`)))].join(' · ')}</span>
    {/if}
  </figcaption>
</figure>
```

#### 26.7 · `src/components/charts/StageMap.svelte` → `SMAPS1` · the map's look

📍 Find `✏️ STEP 26 · SMAPS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of SMAPS1`.

The coast in blue; dots in each person's colour; a guess hollow, the dead dashed.

```css
  .map {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  svg {
    display: block;
    height: clamp(260px, calc(0.62 * var(--th)), 560px);
    width: auto;
    max-width: 100%;
    overflow: visible;
  }
  .sheet {
    fill: none;
    stroke: var(--line);
  }
  .coast {
    fill: none;
    stroke: var(--record);
    stroke-width: 1.2;
    stroke-linejoin: round;
  }
  .inset {
    fill: var(--paper);
    stroke: var(--record);
  }
  .spot {
    fill: none;
    stroke: var(--record);
    stroke-dasharray: 2 2;
  }
  .lead {
    stroke: var(--record);
    stroke-width: 0.8;
    stroke-dasharray: 2 3;
  }
  .small {
    font-size: 11px;
    fill: var(--record);
  }
  .bold {
    font-weight: 700;
    fill: var(--ink);
  }
  .miles {
    stroke: var(--ink);
    stroke-width: 1.5;
    stroke-dasharray: 5 3;
  }
  .route {
    fill: none;
    stroke: var(--loss);
    stroke-width: 2;
    stroke-dasharray: 5 4;
    stroke-linejoin: round;
  }
  .stop {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .end {
    font-family: var(--display);
    font-weight: 800;
    font-size: 20px;
    fill: var(--ink);
  }
  .place {
    transition: opacity 0.3s;
  }
  .place.faint {
    opacity: 0.38;
  }
  .dot {
    fill: var(--c);
    stroke: var(--ink);
    stroke-width: 0.8;
    cursor: pointer;
  }
  .dot.her {
    fill: var(--her);
    stroke-width: 1.4;
  }
  .dot.hollow {
    fill: var(--paper);
    stroke: var(--c);
    stroke-width: 1.8;
  }
  .dot.dead {
    fill: none;
    stroke: var(--c);
    stroke-width: 1.8;
    stroke-dasharray: 2 1.6;
  }
  .dot.picked {
    stroke: var(--ink);
    stroke-width: 3;
  }
  .name {
    font-size: 11.5px;
    fill: var(--ink);
    paint-order: stroke; /* a paper-coloured halo behind each letter, so names read over lines */
    stroke: var(--paper);
    stroke-width: 3px;
    stroke-linejoin: round;
    pointer-events: none;
  }
  figcaption {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-width: 40em;
    font-size: var(--t-chip);
    line-height: 1.35;
    color: var(--ink-3);
  }
  .extent {
    color: var(--record);
  }
```

#### 26.8 · `src/components/charts/MapChart.svelte` → `MAP1` · the projector, the coast, and the distances

📍 Find `✏️ STEP 26 · MAP1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of MAP1`.

projector() fits the map's extent into the box; miles() measures as the crow flies.

```js
  import { getContext } from 'svelte'
  import Glyph from '../Glyph.svelte'
  import { projector, polyline, miles } from '../../lib/geo.js'

  let { kind = 'plain', extent, w = 340, h = 300, coast = 'coast', points = [], arc = null, legend = [], scaleMiles = 0, aria = '' } = $props()
  const { data } = getContext('herMark')

  const project = $derived(projector(extent, kind === 'towns' ? 110 : w, h, 12)) // towns: a narrow strip, names to the right
  const shore = $derived(coast ? [data.places[coast], coast === 'coast' ? data.places.longIsland : null].filter(Boolean) : [])
  const home = $derived(points.find((p) => p.home))
  // the scale bar: how many pixels make `scaleMiles` miles (a degree of latitude is 69.17 miles)
  const scaleBar = $derived(scaleMiles ? Math.abs(project(44 + scaleMiles / 69.17, -72.7)[1] - project(44, -72.7)[1]) : 0)
  // the arc north: a curve that bows out to the west between its two ends
  const arcPath = $derived.by(() => {
    if (!arc) return ''
    const [[x0, y0], [x1, y1]] = arc.map(([lat, lon]) => project(lat, lon))
    return `M${x0} ${y0} Q${(x0 + x1) / 2 - 60} ${(y0 + y1) / 2} ${x1} ${y1}`
  })
  const uid = $props.id()
```

#### 26.9 · `src/components/charts/MapChart.svelte` → `MAPM1` · draw the coast, the arc or rays, and the points

📍 Find `✏️ STEP 26 · MAPM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of MAPM1`.

The coastline, then the kind's own drawing: an arc, rays to towns, or the captains.

```svelte
<figure class="minimap {kind}">
  <svg width={w} height={h} viewBox="0 0 {w} {h}" role="img" aria-label={aria}>
    <defs><clipPath id="{uid}-clip"><rect width={w} height={h} /></clipPath></defs>
    {#if kind !== 'towns'}<rect class="sheet" width={w} height={h} />{/if}
    <g clip-path="url(#{uid}-clip)">{#each shore as line}<path class="coast" d={polyline(line, project)} />{/each}</g>
    {#if arcPath}<path class="arc" d={arcPath} />{/if}

    {#if kind === 'towns' && home}
      {@const [hx, hy] = project(home.lat, home.lon)}
      {#each points.filter((p) => !p.home) as p}
        {@const [x, y] = project(p.lat, p.lon)}
        <line class="ray" x1={hx} y1={hy} x2={x} y2={y} />
      {/each}
    {/if}

    {#each points as p}
      {@const [x, y] = project(p.lat, p.lon)}
      {@const [dx, dy, anchor] = p.at ?? [9, 4, 'start']}
      <g class="point" class:her={p.hers} transform="translate({x.toFixed(1)}, {y.toFixed(1)})">
        <title>{p.title ?? p.name}</title>
        {#if kind === 'towns'}
          <circle class="backing" r="17" />
          <foreignObject x="-13" y="-13" width="26" height="26"><Glyph name={p.glyph} size={26} /></foreignObject>
          <text class="town" x="24" y="9">{p.name}{#if home && !p.home}<tspan class="mi" dx="10">{Math.round(miles(home, p))} mi</tspan>{/if}</text>
        {:else if kind === 'captains'}
          {#if p.area}<ellipse class="area" rx={w * 0.1} ry={h * 0.07} />{/if}
          {#each p.captains ?? [] as captain, k}
            <circle class="captain" class:guess={p.area} cx={(k - ((p.captains.length - 1) / 2)) * 9} r="4"><title>Capt. {captain}</title></circle>
          {/each}
          {#if p.area}
            <text class="who" y={-h * 0.07 - 6} text-anchor="middle">{p.captains.join(', ')}, {p.name}</text>
          {:else if p.captains?.length > 1}
            <text class="label" x="-18" y="-6" text-anchor="end">{p.name}</text>
            {#each p.captains as captain, k}<text class="who" x="-18" y={8 + k * 14} text-anchor="end">{captain}</text>{/each}
          {:else if p.captains}
            <text class="label" x="9" y="-3">{p.name}</text>
            <text class="who" x="9" y="11">{p.captains[0]}</text>
          {:else}
            <text class="faint" x={dx} y={dy} text-anchor={anchor}>{p.name}</text>
          {/if}
        {:else}
          <circle class="dot" r={p.big ? 5 : 3.5} />
          <text class="label" x={dx} y={dy} text-anchor={anchor}>{p.name}</text>
        {/if}
      </g>
    {/each}

    {#if scaleBar}
      <line class="bar" x1={w - 8 - scaleBar} x2={w - 8} y1={h - 4} y2={h - 4} />
      <text class="mi" x={w - 8} y={h - 12} text-anchor="end">{scaleMiles} miles</text>
    {/if}
  </svg>
  {#if legend.length}
    <p class="key">{#each legend as [k, label]}<span><i class={k}></i>{label}</span>{/each}</p>
  {/if}
</figure>
```

#### 26.10 · `src/components/charts/MapChart.svelte` → `MAPS1` · the small maps' look

📍 Find `✏️ STEP 26 · MAPS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of MAPS1`.

The coast in the record's blue; dots, names and the scale bar.

```css
  .minimap {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .sheet {
    fill: none;
    stroke: var(--line);
  }
  .coast {
    fill: none;
    stroke: var(--record);
    stroke-width: 1.3;
    stroke-linejoin: round;
  }
  .arc {
    fill: none;
    stroke: var(--her);
    stroke-width: 2;
    stroke-dasharray: 5 4;
  }
  .dot,
  .captain {
    fill: var(--ink);
  }
  .her .dot {
    fill: var(--her);
  }
  .captain.guess {
    fill: var(--paper);
    stroke: var(--ink);
    stroke-width: 1.4;
  }
  .area {
    fill: none;
    stroke: var(--ink);
    stroke-dasharray: 3 3;
  }
  text {
    font-size: 11.5px;
    fill: var(--ink);
  }
  .label {
    font-weight: 600;
  }
  .who {
    font-style: italic;
    fill: var(--ink-2);
  }
  .faint {
    font-style: italic;
    fill: var(--ink-3);
  }
  .ray {
    stroke: var(--ink-3);
    stroke-width: 1.5;
    stroke-dasharray: 3 4;
  }
  .backing {
    fill: var(--paper-hi);
  }
  .point.her :global(svg) {
    color: var(--her);
  }
  .town {
    font-size: var(--t-cap);
    font-weight: 600;
  }
  .her .town {
    fill: var(--her);
  }
  .mi {
    font-size: var(--t-chip);
    font-weight: 400;
    font-style: italic;
    fill: var(--ink-2);
  }
  .bar {
    stroke: var(--ink);
    stroke-width: 3;
  }
  .key {
    display: flex;
    gap: 14px;
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .key span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .key i {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--ink);
  }
  .key i.area {
    background: none;
    border: 1.4px dashed var(--ink);
  }
```

### See it

Under SMAP1: `$inspect(onMap, offMap)`. Open S2: the rows of `where_everyone_was.csv` for this stage, split into on the sheet and off it (the off ones are listed in the caption).

### Break it on purpose

In GEO1's `projector`, change `const k = squeeze(extent)` to `const k = 1`. **Predict:** every map is stretched east–west (no squeeze), and the coast of Massachusetts looks fat. Undo.

### Save and look

End of S2: *The marches.*, his route dashed from the South Shore to West Point. S6: the arc north.

![What it looks like after step 26](tutorial-images/step-26.jpg)

---

<a id="step-27"></a>
## Step 27 · The ground under her: three APIs, and the sky

### Why this part exists

Every stage ends with a *memento mori*: the day and the place, and what was there. The **light** that day (sunrise, sunset, the moon) can be worked out with no API: `sky.js` does the astronomy. The **ground** can't: so `ground.js` asks three public services, for that stage's place:

| API | Asked | Answers |
|---|---|---|
| USDA **Soil Data Access** | a SQL query, sent with `POST` | the soil: name, drainage, depth to rock, sand / silt / clay, organic matter, pH |
| **Macrostrat** | `GET …/geologic_units/map?lat=…&lng=…` | the rock under it, and its age |
| **Open-Meteo** | `GET …/v1/elevation?latitude=…&longitude=…` | metres above the sea |

They're asked together with **`Promise.allSettled`**, not `Promise.all`: if one service is down, the other two still fill their lines. And each place is asked **once** (the Promise is kept in a `Map`).

### How it connects

```
Stage  <Memento {stage}/>
  Memento: sunTimes(date, lat), moon(date)          ← sky.js, computed here
           ground = loadGround(lat, lon)            ← ground.js: allSettled([soilAt, rockAt, heightAt])
           {#await ground} asking the ground… {:then g} under her: g.soil … under that: g.rock … g.height m
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 27.1 · `src/lib/sky.js` → `SKY1` · sunrise, sunset and the moon, for a date and a place

📍 Find `✏️ STEP 27 · SKY1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of SKY1`.

The maths looks scary but it's just a recipe: day of the year → where the sun is → how long it's above the horizon. Math.cos and friends work in radians, so we convert degrees first.

```js
import { toDate } from './dates.js'

const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI

/** 371.5 minutes → "06:12" */
export const clock = (minutes) => {
  const m = Math.round(((minutes % 1440) + 1440) % 1440)
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/**
 * When the sun rose and set, in minutes after local mean midnight.
 * @returns {{ sunrise: number, sunset: number, daylight: number } | null} null when the sun never sets or rises
 */
export function sunTimes(iso, lat) {
  const day = toDate(iso)
  const start = Date.UTC(day.getUTCFullYear(), 0, 1)
  const dayOfYear = Math.floor((day - start) / 86400000) + 1
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1) // how far round the year, as an angle
  // the equation of time (minutes the sundial is ahead of the clock), and the sun's declination
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  // the hour angle at sunrise: the sun's centre 0.833° below the horizon (the refraction and its radius)
  const cosH = Math.cos(rad(90.833)) / (Math.cos(rad(lat)) * Math.cos(decl)) - Math.tan(rad(lat)) * Math.tan(decl)
  if (cosH < -1 || cosH > 1) return null
  const H = deg(Math.acos(cosH)) // degrees; the sun turns 1° in 4 minutes
  return { sunrise: 720 - 4 * H - eqTime, sunset: 720 + 4 * H - eqTime, daylight: 8 * H }
}

/** How much of the moon was lit (0–100) and whether it was growing. */
export function moon(iso) {
  const SYNODIC = 29.530588853 // days from new moon to new moon
  const KNOWN_NEW = Date.UTC(2000, 0, 6, 18, 14) // a new moon: 6 January 2000, 18:14 UTC
  const age = ((((toDate(iso) - KNOWN_NEW) / 86400000) % SYNODIC) + SYNODIC) % SYNODIC
  return { lit: Math.round(((1 - Math.cos((2 * Math.PI * age) / SYNODIC)) / 2) * 100), waxing: age < SYNODIC / 2 }
}
```

> 👀 Test it:
> 
> ```js
> const sky = await import('/src/lib/sky.js')
> const day = sky.sunTimes('1845-03-17', 43.962)   // minutes after midnight
> sky.clock(day.sunrise)    // '06:11'
> sky.clock(day.sunset)     // '18:07'
> sky.moon('1845-03-17')
> ```

#### 27.2 · `src/lib/ground.js` → `GROUND1` · ask the three APIs, and keep whatever answers

📍 Find `✏️ STEP 27 · GROUND1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of GROUND1`.

fetch() with method 'POST' sends a body (our SQL) instead of just asking for a URL. Promise.allSettled waits for all three, even if one fails: a failed API leaves its line blank ("—") instead of breaking the whole panel. That's why we don't use Promise.all here.

```js
const SDA = 'https://sdmdataaccess.sc.egov.usda.gov/tabular/post.rest'
const MACROSTRAT = 'https://macrostrat.org/api/v2/geologic_units/map'
const ELEVATION = 'https://api.open-meteo.com/v1/elevation'

async function getJson(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

/** The main soil at a point: its name, drainage, depth to rock, and its top layer's make-up. */
export async function soilAt(lat, lon) {
  const query = `SELECT TOP 1 mu.muname, c.compname, c.drainagecl, c.taxorder, ma.brockdepmin,
      h.sandtotal_r, h.silttotal_r, h.claytotal_r, h.om_r, h.ph1to1h2o_r
    FROM mapunit mu
    INNER JOIN component c ON c.mukey = mu.mukey AND c.majcompflag = 'Yes'
    LEFT JOIN muaggatt ma ON ma.mukey = mu.mukey
    LEFT JOIN chorizon h ON h.cokey = c.cokey AND h.hzdept_r = 0
    WHERE mu.mukey IN (SELECT * FROM SDA_Get_Mukey_from_intersection_with_WktWgs84('point(${lon} ${lat})'))
    ORDER BY c.comppct_r DESC`
  const answer = await getJson(SDA, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, format: 'JSON+COLUMNNAME' }) })
  // the answer is a table: the first row holds the column names, then (sometimes) a row of
  // metadata that starts "ColumnOrdinal=…", then the data
  const [names, ...rows] = answer.Table ?? []
  const row = rows.find((r) => !String(r[0]).startsWith('ColumnOrdinal'))
  if (!names || !row) throw new Error('no soil mapped here')
  return Object.fromEntries(names.map((name, i) => [name, row[i]]))
}

/** The rock under a point: the most detailed geologic unit Macrostrat has. */
export async function rockAt(lat, lon) {
  const answer = await getJson(`${MACROSTRAT}?lat=${lat}&lng=${lon}`)
  const units = answer.success?.data ?? []
  if (!units.length) throw new Error('no rock mapped here')
  return units.find((u) => u.scale === 'large') ?? units[0]
}

/** Metres above the sea. */
export async function heightAt(lat, lon) {
  const answer = await getJson(`${ELEVATION}?latitude=${lat}&longitude=${lon}`)
  return answer.elevation?.[0] ?? null
}

const asked = new Map() // "43.97,-72.69" → the Promise of the answer

/** Ask all three, once per place. Resolves to { soil, rock, height }; a failed one is null. */
export function loadGround(lat, lon) {
  const key = `${lat},${lon}`
  if (!asked.has(key)) {
    const all = Promise.allSettled([soilAt(lat, lon), rockAt(lat, lon), heightAt(lat, lon)]).then(([soil, rock, height]) => ({
      soil: soil.status === 'fulfilled' ? soil.value : null,
      rock: rock.status === 'fulfilled' ? rock.value : null,
      height: height.status === 'fulfilled' ? height.value : null,
    }))
    asked.set(key, all)
  }
  return asked.get(key)
}
```

> 👀 **This is the first time the APIs are called for real**, from your browser:
> 
> ```js
> const ground = await import('/src/lib/ground.js')
> await ground.loadGround(43.97005, -72.6881)   // her grave on Braintree Hill
> ```
> 
> You get `{ soil, rock, height }`. Open `soil`: that's what is under her. If one is `null`, that service didn't answer: DevTools → Network shows why (a red line; a **CORS** error means the service won't answer pages from other websites).

#### 27.3 · `src/components/Stage.svelte` → `STAGE7` · the memento mori panel

📍 Find `✏️ STEP 27 · STAGE7` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE7`.

Import the memento mori panel.

```js
  import Memento from './Memento.svelte'
```

#### 27.4 · `src/components/Stage.svelte` → `STAGEM6` · the memento mori

📍 Find `✏️ STEP 27 · STAGEM6` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM6`.

The memento mori: the last panel of every stage.

```svelte
    <Memento {stage} />
```

#### 27.5 · `src/components/Memento.svelte` → `MEM1` · the day, the light, and the ground (a Promise)

📍 Find `✏️ STEP 27 · MEM1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of MEM1`.

ground is a Promise; `{#await ground}` in the markup fills the lines in when the APIs answer.

```js
  import Essay from './Essay.svelte'
  import { weekday, longDate } from '../lib/dates.js'
  import { sunTimes, moon, clock } from '../lib/sky.js'
  import { loadGround } from '../lib/ground.js'

  let { stage } = $props()
  const m = $derived(stage.memento)

  const dayLine = (iso) => `${weekday(iso)}, ${longDate(iso)}`
  const day = $derived(m.date ? (m.also ? `${dayLine(m.also)} · ${dayLine(m.date)}` : dayLine(m.date)) : m.text || '—')
  const dayMonth = $derived(m.date ? longDate(m.date).replace(/ \d+$/, '') : '[day]') // "17 March"
  const sun = $derived(m.date && m.lat != null ? sunTimes(m.date, m.lat) : null)
  const moonNow = $derived(m.date ? moon(m.date) : null)
  const ground = $derived(m.lat != null ? loadGround(m.lat, m.lon) : null)

  const hoursMinutes = (minutes) => `${Math.floor(minutes / 60)} h ${String(Math.round(minutes % 60)).padStart(2, '0')} m`
  const percent = (v) => (v == null ? '—' : `${Math.round(v)}%`)
  const age = (ma) => (ma == null ? '—' : `${Math.round(ma)}`)
```

#### 27.6 · `src/components/Memento.svelte` → `MEMM1` · eight lines

📍 Find `✏️ STEP 27 · MEMM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of MEMM1`.

`<pre>` keeps the line breaks exactly as typed. The `{#await}` block fills the ground in.

```svelte
<section class="memento" aria-label="Memento mori">
  <h3>Memento mori</h3>
  <pre class="lines"><span class="first">{day} · {m.place}</span>
<span class:faded={m.pre}>HIGH — °C · LOW — °C (± —)          —th coldest {dayMonth} of 1806–1900</span>
<span class:faded={m.pre}>— mm · — cm on the ground            pressure — hPa</span>
<span>{#if sun}sunrise {clock(sun.sunrise)} · sunset {clock(sun.sunset)} · {hoursMinutes(sun.daylight)} daylight, local mean time · moon {moonNow.lit}% {moonNow.waxing ? 'waxing' : 'waning'}{:else}sunrise — · sunset — · — h daylight{m.date ? '' : ' (the record gives no day)'}{/if}</span>
{#if ground}{#await ground}<span class="faded">asking the ground…</span>
{:then g}<span>under her: {#if g.soil}{g.soil.muname}, {(g.soil.drainagecl ?? '—').toLowerCase()}; a spade meets rock at {g.soil.brockdepmin ?? '—'} cm · sand {percent(g.soil.sandtotal_r)} · silt {percent(g.soil.silttotal_r)} · clay {percent(g.soil.claytotal_r)} · {percent(g.soil.om_r)} organic · pH {g.soil.ph1to1h2o_r ?? '—'}{:else}— (no soil survey answered){/if}</span>
<span>under that: {#if g.rock}{g.rock.name}, {(g.rock.lith ?? g.rock.descrip ?? '').toLowerCase()}, {age(g.rock.b_int_age)}–{age(g.rock.t_int_age)} million years{:else}— (no geologic map answered){/if}</span>
<span>the ground stands {g.height == null ? '—' : Math.round(g.height)} m above the sea</span>{/await}{:else}<span>under her: — · under that: — (no place to ask about)</span>{/if}
<span class="source">source: 20CRv3 (to come) · sun and moon: NOAA’s equations, computed · USDA Soil Data Access · Macrostrat · Open-Meteo</span></pre>
  <div class="notes">
    {#if m.pre}<p class="cap">no weather: the reanalysis begins in 1806.</p>{/if}
    {#if m.ground}
      <!-- a note with [blanks] waits for the soil survey; once the API has answered, it's not needed -->
      {#await ground then g}{#if !g?.soil || !m.ground.includes('[')}<Essay paras={m.ground} size="cap" />{/if}{/await}
    {/if}
    {#if m.note}<Essay paras={m.note} size="cap" />{/if}
    {#if m.aw}<p class="aw" title="Aubrey writes this: {m.aw}"><b>[AW]</b> {m.aw}, Aubrey’s</p>{/if}
  </div>
  <p class="honest">the weather is the region’s, not the hill’s · numbers to come</p>
</section>
```

#### 27.7 · `src/components/Memento.svelte` → `MEMS1` · its look

📍 Find `✏️ STEP 27 · MEMS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of MEMS1`.

Typewriter-ish lines; the weather lines fade before 1806.

```css
  .memento {
    flex: none;
    align-self: flex-end;
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: min(720px, 72vw);
    padding: 12px 16px 14px;
    background: var(--paper);
    border-top: 2px solid var(--feel);
  }
  h3 {
    font-size: var(--t-head);
    font-weight: 500;
  }
  .lines {
    margin: 0;
    font-family: var(--serif);
    font-size: var(--t-chip);
    line-height: 1.7;
    white-space: pre-wrap;
  }
  .first {
    font-weight: 700;
  }
  .faded {
    color: var(--ring-scribble);
  }
  .source {
    color: var(--ink-3);
  }
  .notes {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .notes :global(.essay) {
    margin: 0;
  }
  .aw {
    align-self: flex-start;
    padding: 4px 10px;
    border: 1.5px dashed var(--ink-3);
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .aw b {
    color: var(--ink);
    letter-spacing: 0.08em;
  }
  .honest {
    font-size: var(--t-chip);
    color: var(--record);
  }
  @media (max-width: 760px) {
    .memento {
      width: auto;
      align-self: stretch;
    }
  }
```

#### 27.8 · `src/components/Blocks.svelte` → `BLOCKS10` · the sky over Braintree, the day she swore

📍 Find `✏️ STEP 27 · BLOCKS10` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS10`.

Import the 24-hour clock.

```js
  import Clock from './charts/Clock.svelte'
```

#### 27.9 · `src/components/Blocks.svelte` → `BLOCKSM10` · the clock

📍 Find `✏️ STEP 27 · BLOCKSM10` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM10`.

The clock.

```svelte
  {:else if block.type === 'clock'}
    <Clock {...block} />
```

#### 27.10 · `src/components/charts/Clock.svelte` → `CLOCK1` · hours to angles, and the day's light

📍 Find `✏️ STEP 27 · CLOCK1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of CLOCK1`.

sky.js gives sunrise and sunset; angle() turns an hour into a place on the dial (noon at the top).

```js
  import { sunTimes, clock } from '../../lib/sky.js'

  let { date, lat, size = 200 } = $props()
  const PAD = 40 // room for the sunrise and sunset labels
  const cx = $derived(PAD + size / 2)
  const cy = $derived(size / 2)
  const r = $derived(size / 2 - 16)
  const sun = $derived(sunTimes(date, lat))
  const up = $derived(sun.sunrise / 60) // in hours
  const down = $derived(sun.sunset / 60)

  const angle = (hour) => ((hour - 12) / 24) * Math.PI * 2 - Math.PI / 2 // noon at the top
  const point = (hour, radius) => [cx + radius * Math.cos(angle(hour)), cy + radius * Math.sin(angle(hour))]
  function arc(from, to, radius) {
    const [x0, y0] = point(from, radius)
    const [x1, y1] = point(to, radius)
    return `M${x0} ${y0} A${radius} ${radius} 0 ${(to - from) / 24 > 0.5 ? 1 : 0} 1 ${x1} ${y1}`
  }
  const hours = Array.from({ length: 24 }, (_, i) => i)
  const sunUp = $derived(point(up, r + 10)) // where the sunrise label goes
  const sunDown = $derived(point(down, r + 10))
```

#### 27.11 · `src/components/charts/Clock.svelte` → `CLOCKM1` · draw the dial

📍 Find `✏️ STEP 27 · CLOCKM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of CLOCKM1`.

The face, the night dashed, the day bold, 24 ticks, four labels, and the question mark.

```svelte
<svg width={size + 2 * PAD} height={size} viewBox="0 0 {size + 2 * PAD} {size}" role="img" aria-label="A 24-hour dial: daylight from about {clock(sun.sunrise)} to {clock(sun.sunset)}; the hour of the oath is not in the file">
  <title>Daylight on {date}: about {clock(sun.sunrise)} to {clock(sun.sunset)}, local mean time. The file gives no hour.</title>
  <circle class="face" {cx} {cy} {r} />
  <path class="night" d={arc(down, up + 24, r)} />
  <path class="day" d={arc(up, down, r)} />
  {#each hours as h}
    {@const [x0, y0] = point(h, r - 9)}
    {@const [x1, y1] = point(h, r - (h % 6 ? 15 : 24))}
    <line class="tick" x1={x0} y1={y0} x2={x1} y2={y1} />
  {/each}
  {#each [[12, 'noon'], [18, '18'], [0, 'midnight'], [6, '6']] as [h, label]}
    {@const [x, y] = point(h, r - 44)}
    <text class="hour" {x} y={y + 8}>{label}</text>
  {/each}
  <text class="sun" x={sunUp[0] - 6} y={sunUp[1] + 8} text-anchor="end">{clock(sun.sunrise)}</text>
  <text class="sun" x={sunDown[0] + 6} y={sunDown[1] + 8}>{clock(sun.sunset)}</text>
  <text class="q" x={cx} y={cy + size * 0.1} style:font-size="{Math.round(size * 0.24)}px">?</text>
</svg>
```

#### 27.12 · `src/components/charts/Clock.svelte` → `CLOCKS1` · the dial's look

📍 Find `✏️ STEP 27 · CLOCKS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of CLOCKS1`.

The day's arc thick, the night's thin and dashed.

```css
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .face {
    fill: none;
    stroke: var(--line);
  }
  .night {
    fill: none;
    stroke: var(--ink-4);
    stroke-width: 2.5;
    stroke-dasharray: 3 4;
  }
  .day {
    fill: none;
    stroke: var(--ink);
    stroke-width: 8;
  }
  .tick {
    stroke: var(--ink-3);
    stroke-width: 1.4;
  }
  .hour {
    fill: var(--ink-2);
    font-size: 11px;
    text-anchor: middle;
  }
  .sun {
    fill: var(--ink);
    font-size: 11px;
  }
  .q {
    fill: var(--ink);
    font-family: var(--display);
    font-weight: 800;
    text-anchor: middle;
  }
```

### See it

DevTools → Network, filter `post.rest|macrostrat|elevation`. Open S9 and scroll to the end: three requests go out at once. Open S9 again: none (cached). Open a stage set somewhere else: three new ones.

### Break it on purpose

In GROUND1, add an `x` to the end of the `MACROSTRAT` address. Open a stage you haven't opened since reloading. **Predict:** *under that: — (no geologic map answered)*, while the soil and the height still fill in. That's `allSettled`: one failure, not three. Undo.

### Save and look

End of any stage: *Memento mori* — the day, sunrise and sunset, *under her: …* (the soil survey), *under that: …* (the geologic map), the height. S8 → *What time is it?*: the 24-hour dial.

![What it looks like after step 27](tutorial-images/step-27.jpg)

### If it breaks

- **`under her: — (no soil survey answered)`** — see the GROUND1 test: Network shows what the API said.

---

<a id="step-28"></a>
## Step 28 · Light, distance, and a link to share

### Why this part exists

Three last behaviours. Each one finishes something that has been waiting:

- **Light.** Tags have been setting `ui.focus` since step 11, and nothing reacted. Now panels do: the ones that mention that person stay, and the rest fade. `focus.js` decides (pure), and Panel's placeholder `light = ''` (PANEL2) is replaced by the real thing.
- **Distance.** *How far are you from her grave?* uses the **Geolocation API**: the browser asks the reader, and the answer goes through `miles()` from step 26.
- **Copy link.** Story has kept the address up to date since step 6 (`#s3`), so a link to this stage is just `location.href`, copied with the **Clipboard API**.

### How it connects

```
Tag click → ui.focus = { kind: 'person', id } → Panel: lightOf(ui.focus, panel, cast) → 'lit-up' | 'dimmed' | ''
Distance button → getPosition() (a Promise around navigator.geolocation) → {#await} → kilometres(here, grave)
copy link → navigator.clipboard.writeText(location.href) → 'copied ✓' for 2 seconds
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 28.1 · `src/lib/focus.js` → `FOCUS1` · does a panel touch what was clicked?

📍 Find `✏️ STEP 28 · FOCUS1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of FOCUS1`.

A group tag (the Hingham five, the Spears) counts for each of its members, and back.

```js
/** Is a the same person as b, or is one a group the other belongs to? */
export function sameOrGroup(a, b, cast) {
  if (a === b) return true
  return Boolean(cast[a]?.group?.includes(b) || cast[b]?.group?.includes(a))
}

/** Does an item ({ people, events, places }) touch the focus ({ kind, id })? */
export function touches(focus, item, cast) {
  if (!focus) return false
  if (focus.kind === 'person') return (item.people ?? []).some((p) => sameOrGroup(p, focus.id, cast))
  if (focus.kind === 'event') return (item.events ?? []).includes(focus.id)
  if (focus.kind === 'place') return (item.places ?? []).includes(focus.id)
  return false
}

/** The class a panel gets: 'lit-up', 'dimmed', or '' (nothing clicked; a date clicked dims nothing). */
export function lightOf(focus, item, cast) {
  if (!focus) return ''
  if (touches(focus, item, cast)) return 'lit-up'
  return focus.kind === 'person' ? 'dimmed' : ''
}
```

> 👀 Test it:
> 
> ```js
> const f = await import('/src/lib/focus.js')
> f.lightOf({ kind: 'person', id: 'mary' }, { people: ['mary', 'john'] }, {})   // 'lit-up'
> f.lightOf({ kind: 'person', id: 'mary' }, { people: ['james'] }, {})           // 'dimmed'
> f.lightOf(null, { people: ['james'] }, {})                                     // '' : nothing clicked
> ```

#### 🗑 Delete the placeholder `PANEL2` in `src/components/Panel.svelte`

Find `✏️ STEP 15 · PANEL2` in the `<script>` at the top. Delete what you pasted there in step 15: everything between `⬇ paste here ⬇` and `✏️ end of PANEL2`. *Why:* For now no panel is lit or dimmed. Step 28 replaces this line.

#### 28.2 · `src/components/Panel.svelte` → `PANEL3` · lit or dim: does this panel touch the person you clicked?

📍 Find `✏️ STEP 28 · PANEL3` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of PANEL3`.

lightOf() (lib/focus.js) checks the panel's people, events and places against ui.focus.

```js
  import { getContext } from 'svelte'
  import { lightOf } from '../lib/focus.js'

  const { data, ui } = getContext('herMark')
  const light = $derived(lightOf(ui.focus, panel, data.cast))
```

#### 28.3 · `src/lib/geo.js` → `GEO2` · where is the reader? (the Geolocation API, as a Promise)

📍 Find `✏️ STEP 28 · GEO2` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of GEO2`.

navigator.geolocation.getCurrentPosition uses callbacks; we wrap it in a Promise so the component can use `{#await}`. The browser asks the reader's permission first.

```js
/** @returns {Promise<{lat: number, lon: number}>} */
export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('This browser can’t share a location.'))
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
      (error) => reject(new Error(error.code === 1 ? 'You said no — that’s fine.' : 'Your location couldn’t be found.')),
      { timeout: 10000, maximumAge: 600000 },
    )
  })
}
```

> 👀 Test it (the browser will ask you):
> 
> ```js
> const geo = await import('/src/lib/geo.js')
> await geo.getPosition()   // { lat, lon } if you allow, an error if you don't
> ```

#### 28.4 · `src/components/Blocks.svelte` → `BLOCKS11` · how far you are from her grave

📍 Find `✏️ STEP 28 · BLOCKS11` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKS11`.

Import the distance-to-the-grave button.

```js
  import Distance from './blocks/Distance.svelte'
```

#### 28.5 · `src/components/Blocks.svelte` → `BLOCKSM11` · distance to the grave, and the satellite view

📍 Find `✏️ STEP 28 · BLOCKSM11` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of BLOCKSM11`.

The distance button, and the satellite view of the grave (an `<iframe>`: a page inside the page).

```svelte
  {:else if block.type === 'distance'}
    <Distance {...block} />
  {:else if block.type === 'iframe'}
    <iframe class="frame" src={block.src} title={block.title} width={block.w} height={block.h} loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
```

#### 28.6 · `src/components/blocks/Distance.svelte` → `DIST1` · ask where the reader is, only when they click

📍 Find `✏️ STEP 28 · DIST1` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of DIST1`.

`asking` starts as null (no Promise, nothing shown). Clicking stores a Promise in it, and `{#await asking}` shows "finding you…", then the answer, or the error, by itself.

```js
  import { getPosition, miles, kilometres } from '../../lib/geo.js'
  import { withCommas } from '../../lib/scales.js'

  let { lat, lon, to = 'her grave' } = $props()
  let asking = $state(null)
  const ask = () => (asking = getPosition())
```

#### 28.7 · `src/components/blocks/Distance.svelte` → `DISTM1` · the button and the answer

📍 Find `✏️ STEP 28 · DISTM1` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of DISTM1`.

Nothing until you click; then `{#await}` shows finding you…, the answer, or why not.

```svelte
<div class="distance">
  {#if !asking}
    <button onclick={ask}>How far are you from {to}? ↗</button>
    <p class="small">Your browser will ask first. Your location stays on your device.</p>
  {:else}
    {#await asking}
      <p class="small">finding you…</p>
    {:then here}
      <p class="answer">You are <b>{withCommas(Math.round(kilometres(here, { lat, lon })))} km</b> ({withCommas(Math.round(miles(here, { lat, lon })))} miles) from {to}, as the crow flies.</p>
    {:catch error}
      <p class="small">{error.message}</p>
      <button onclick={ask}>Try again</button>
    {/await}
  {/if}
</div>
```

#### 28.8 · `src/components/blocks/Distance.svelte` → `DISTS1` · its look

📍 Find `✏️ STEP 28 · DISTS1` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of DISTS1`.

The button and the answer, the number in her red.

```css
  .distance {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  button {
    padding: 6px 12px;
    border: 1.5px solid var(--ink);
    font-family: var(--display);
    font-weight: 800;
    font-size: var(--t-label);
  }
  button:hover {
    background: var(--ink);
    color: var(--paper);
  }
  .small {
    font-size: var(--t-chip);
    color: var(--ink-3);
  }
  .answer {
    font-size: var(--t-cap);
  }
  b {
    font-family: var(--display);
    font-weight: 800;
    color: var(--her);
  }
```

#### 28.9 · `src/components/Stage.svelte` → `STAGE8` · copy a link to this stage (the Clipboard API)

📍 Find `✏️ STEP 28 · STAGE8` in the `<script>` at the top, and paste between `⬇ paste here ⬇` and `✏️ end of STAGE8`.

location.href already ends in #s3 (Story keeps the hash up to date), so that's the link. navigator.clipboard.writeText returns a Promise; await waits for the copy to finish.

```js
  let copied = $state(false)
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      copied = true
      setTimeout(() => (copied = false), 2000)
    } catch {
      copied = 'failed' // some browsers block the clipboard; the link is still in the address bar
    }
  }
```

#### 28.10 · `src/components/Stage.svelte` → `STAGEM8` · copy a link to this stage

📍 Find `✏️ STEP 28 · STAGEM8` in the markup (the HTML, under `</script>`), and paste between `⬇ paste here ⬇` and `✏️ end of STAGEM8`.

The copy-link button, in the key along the bottom.

```svelte
      <button class="copy" onclick={copyLink} title="Copy a link that opens on this stage">{copied === 'failed' ? 'copy it from the address bar' : copied ? 'copied ✓' : 'copy link'}</button> ·
```

#### 28.11 · `src/components/Stage.svelte` → `STAGES4` · the copy-link button

📍 Find `✏️ STEP 28 · STAGES4` inside `<style>` at the bottom, and paste between `⬇ paste here ⬇` and `✏️ end of STAGES4`.

The copy-link button, quiet like the rest of the key.

```css
  .help .copy {
    font-weight: 400;
    color: var(--ink-3);
  }
```

### See it

Under PANEL3: `$inspect(light)`. On S3, click *Mary Battles* in the top bar: every panel logs `lit-up` or `dimmed`. Click again: `''`.

### Break it on purpose

Click *How far are you from her grave?* and choose **Block**. **Predict:** *You said no — that’s fine.* and a *Try again* button. The Promise was rejected, and `{:catch}` showed the message `getPosition` gave it. (To ask again, reset the permission in the address bar's site settings.)

### Save and look

On S3, click *Mary Battles*: panels about her keep a lemon underline, the others fade. At the end of SX: **How far are you from her grave?** *copy link* in the key: paste it somewhere; it opens on that stage.

![What it looks like after step 28](tutorial-images/step-28.jpg)

### If it breaks

- **Geolocation or clipboard does nothing** — both need `https` or `localhost`, and a click.

---

<a id="step-29"></a>
## Step 29 · One script and one stylesheet, for Webflow

### Why this part exists

Everything so far runs on `npm run dev`: Vite serves each file separately and re-translates the one you save. Webflow can't do that. It can only take **a `<link>` to a stylesheet and a `<script>`**, pasted into a Code Embed. So the last job is to **pack** the app: every `.svelte` and `.js` file into one `her-mark.js`, and every component's `<style>` into one `her-mark.css`. Vite's **library mode** does that, and with fixed names, so the embed's links never have to change.

Nothing in the app changes: `main.js` still finds the `<div data-her-mark>`, reads its `data-base`, and mounts App. That's why you wrote it that way in step 2.

### How it connects

```
vite.config.js  build.lib: entry src/main.js → format iife → dist/her-mark.js + dist/her-mark.css
npm run build    → dist/  (+ a copy of public/: data/, pictures, embed-test.html)
npm run preview  → serves dist/ at http://localhost:4173, like a real website
embed-test.html  <link her-mark.css> <div data-her-mark data-base="/"> <script her-mark.js>   ← what Webflow will get
```

### Build it

Paste in this order. Each snippet says which file, and which ✏️ spot in it.

#### 29.1 · `vite.config.js` → `V1` · pack the app as ONE script and ONE stylesheet for Webflow

📍 Find `✏️ STEP 29 · V1` in the file, and paste between `⬇ paste here ⬇` and `✏️ end of V1`.

Library mode: instead of a website, Vite builds dist/her-mark.js and dist/her-mark.css, with fixed names (no random hashes), so the two links in your Webflow embed never change.

```js
  define: { 'process.env.NODE_ENV': '"production"' }, // some libraries look for this; a browser has no `process`
  build: {
    lib: {
      entry: 'src/main.js', // where the app starts
      name: 'HerMark', // the iife format needs a name
      formats: ['iife'], // a plain <script>: works anywhere, no type="module" needed
      fileName: () => 'her-mark.js', // → dist/her-mark.js
      cssFileName: 'her-mark', // → dist/her-mark.css (every component's styles, in one file)
    },
  },
```

> 👀 Then, in the terminal (stop `npm run dev` first with Ctrl+C):
> 
> ```bash
> npm run build
> npm run preview
> ```
> 
> Open **http://localhost:4173/embed-test.html**: a pretend Webflow page, with the app embedded between two paragraphs. Its heading should stay in Arial and navy, and its own buttons orange: that proves the app's CSS doesn't leak out, and the page's doesn't leak in.
> 
> Then run the checker. It should end with **0 errors and 0 warnings**:
> 
> ```bash
> npm run check
> ```

### See it

Open `dist/her-mark.js` in VS Code. It's about 20 very long lines: your whole app, Svelte and D3 included. Search it (Cmd+F) for `screenFromHash`: not there. Function and variable names are shortened to `e`, `t`, `n` to make the file smaller. Now search for `her-mark:last-stage`: it's there, because text in quotes has to survive. And search for `Susannah`: not there either. The story's words aren't in the code at all; they're in `dist/data/`, fetched when the app runs.

### Break it on purpose

1. In `dist/embed-test.html` (the built copy, which `preview` serves), change `data-base="/"` to `data-base="/nowhere/"`. Reload. **Predict:** the app loads, then says *The story couldn't load: Could not load /nowhere/data/story.json (error 404)*. That's step 4's `{:catch}`, and it's exactly what a wrong `data-base` will look like on Webflow. Run `npm run build` again to put the file back.
2. Comment out the `define: …` line in V1, build, and search `her-mark.js` for `process`. You won't find it: Svelte and D3 don't use it, so here the line changes nothing. It's a safety net for libraries that check `process.env.NODE_ENV` (a Node.js variable that doesn't exist in browsers). Put it back.

### Save and look

At http://localhost:4173/embed-test.html: the navy heading, then the app, then the paragraph under it.

![What it looks like after step 29](tutorial-images/step-29.jpg)

### If it breaks

- **`npm run dev` now shows a blank page?** It shouldn't: `dev` still uses `index.html`. Only `build` changed.
- **404 for her-mark.js** — you opened http://localhost:4173/ instead of /embed-test.html.

---

<a id="step-30"></a>
## Step 30 · Put it on the internet, then in Webflow

### Why this part exists

`dist/` is a folder on your computer. Webflow needs addresses on the internet for `her-mark.js`, `her-mark.css` and `data/`. So: GitHub keeps the code, Vercel builds it and puts `dist/` online, and Webflow's Code Embed points at Vercel. When you change something, you push to GitHub; Vercel rebuilds; Webflow picks up the new files by itself, because their names never change (that's what step 29's fixed names were for).

### How it connects

```
your folder ──git push──▶ GitHub ──Vercel watches──▶ npm run build ──▶ https://her-mark.vercel.app/her-mark.js …
Webflow Code Embed: <link …/her-mark.css> <div data-her-mark data-base="https://her-mark.vercel.app/"> <script …/her-mark.js>
```

### Do it

**1. Put the project on GitHub.** In VS Code: the Source Control icon (left bar) → **Publish to GitHub** → private or public, your choice. (`.gitignore` already keeps `node_modules/` and `dist/` out.)

**2. Host it on Vercel.** Go to [vercel.com](https://vercel.com), sign in with GitHub → **Add New… → Project** → pick the repo. Vercel recognises Vite. Check: **Build Command** `npm run build`, **Output Directory** `dist`. **Deploy**. After a minute you get an address like `https://her-mark.vercel.app`. Test it: `https://her-mark.vercel.app/embed-test.html` should show the app.

**3. Webflow.** On the page where the story goes, add a **Code Embed** element (Add panel → Components → Code Embed) and paste this, with **your** Vercel address in the three places:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=EB+Garamond:ital,wght@0,400..700;1,400..700&display=swap">
<link rel="stylesheet" href="https://her-mark.vercel.app/her-mark.css">
<div data-her-mark data-base="https://her-mark.vercel.app/"></div>
<script src="https://her-mark.vercel.app/her-mark.js" defer></script>
```

- `data-base` is how the app knows where `data/` and the pictures are (step 2's `dataset.base`). **Keep the `/` at the end.**
- `defer` runs the script after the page is read, so the `<div>` exists by then.
- The app is as tall as the browser window (`100svh`). Give the embed its own section so nothing sits on top of it.

**4. Publish.** Scripts don't run in the Webflow Designer, so the embed looks empty there. Publish to your `.webflow.io` staging address and look at the real page.

**Updating later:** change the code, commit, push. Vercel rebuilds in a minute, and Webflow picks it up without republishing, because the file names never change. If you still see the old version, hard-refresh (**Ctrl+Shift+R** / **Cmd+Shift+R**).

### Save and look

Your Webflow page, with the story in it.

### If it breaks

| You see | It's probably |
|---|---|
| Nothing at all | You're looking in the Designer, or it isn't published yet. Open the published page, then the console (F12). |
| `her-mark.js` 404 in the console | A typo in the address, or Vercel's output directory isn't `dist`. |
| The app, but "The story couldn't load" | `data-base` is wrong or is missing its final `/`. |
| Pictures missing | Same: `data-base`. |
| The fonts are Times | The Google Fonts `<link>` (first line) is missing. |
| Your site's fonts or buttons changed | Shouldn't happen (every rule starts with `.her-mark`). If it does, tell me which element. |
| Soil/rock lines say "—" on Webflow but worked on localhost | The API refused your Webflow domain (CORS). Look in the console. The rest of the story works. |

---

## Changing the colours

Everything is in the first block of **`src/app.css`**. Change a value, save, and the browser updates.

| Variable | What it colours |
|---|---|
| `--paper`, `--paper-hi`, `--paper-lo` | the background; panels; the faint inside of things |
| `--ink`, `--ink-2`, `--ink-3`, `--ink-4` | text, from darkest to faintest |
| `--her` | her: her X, her words, her tag, her bars |
| `--loss`, `--love`, `--home`, `--record` | the four feelings (each stage has one: its rule, its swatch, its panels' top line) |
| `--look` | the lemon highlighter (lit lines, lit panels) |
| `--context` | other people, other files |
| `--ring-wash` … `--ring-floor` | the twelve stage colours on the ring |
| `--mark-v`, `--mark-u`, `--mark-f` | the V, U and F marks |
| `--display`, `--serif` | the two fonts (Bodoni Moda for heads, EB Garamond for reading) |
| `--t-chip` … `--t-num` | the type sizes |

To change a single component's look, open the component and edit its `<style>` at the bottom: those styles only touch that component.

## Changing the words

All the words are in `public/data/`. Use VS Code's search across files (**Ctrl+Shift+F** / **Cmd+Shift+F**) to find a sentence, change it, save. The `[AW]` boxes are where your own lines go: search for `castLines` in `story.json`, and fill in the empty strings.

## If something breaks (any step)

1. **Read the red text.** In the terminal and in the browser console (F12). It names a file and a line number.
2. **Compare with the snippet.** Most mistakes are: a snippet pasted in the wrong ✏️ spot, half a snippet, or a snippet pasted twice.
3. **Check every snippet of the step is in.** A step often fills spots in several files, including the `<style>` at the bottom.
4. **Restart the dev server** (Ctrl+C, then `npm run dev`) after installing anything.
5. **`npm run check`** lists every problem in every file at once.

## Bugs fixed on the way (so you can mention them)

- In the prototype, the clock said sunrise 06:05 and sunset 17:55 on 17 March 1845. Worked out properly (NOAA's equations, local mean time at Braintree), it's about **06:11 and 18:07**: 17 March is three days before the equinox, so the day is just under 12 hours. The app now calculates it.
- The memento's ground lines were blanks waiting for a "second GROUND run". The three APIs now fill them for each stage's place.

## The hand-in checklist

- [ ] `npm run build` finishes with no errors; `npm run check` shows 0 errors and 0 warnings
- [ ] Data read asynchronously, with loading and error states (App, Stage, About, Memento)
- [ ] Modules in `src/lib/`: pure, with JSDoc on every exported function
- [ ] One main script wiring them (main.js → App → Story)
- [ ] HTML5 and Web APIs: SVG, canvas, a validated form, localStorage, Clipboard, Geolocation, `data-` attributes
- [ ] Data shown visually: the ring, bars, timelines, squares, ribbons, maps, the canvas ring
- [ ] One library (D3), in its own module, used where core JS isn't enough
- [ ] External APIs: USDA Soil Data Access, Macrostrat, Open-Meteo
- [ ] GitHub repo with a README; built files hosted on Vercel; embed published on Webflow
- [ ] AI usage disclosed (see `docs/` and your AI_USAGE notes)

## Credits

Scans: U.S. National Archives, public domain. OCR: Revolution Crossroads on Hugging Face. Pictures: credited one by one in About → *Pictures and scenes to find*. Fonts: Bodoni Moda and EB Garamond (Google Fonts, SIL Open Font License). D3 (ISC licence). The APIs: USDA NRCS Soil Data Access, Macrostrat (CC-BY 4.0), Open-Meteo (CC-BY 4.0).
