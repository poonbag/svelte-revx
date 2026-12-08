<!--
  Story.svelte — the story once its data has arrived. It knows which screen you are on
  (the start, the ring, the cast, or a stage of her life), moves between them, and keeps
  the overlays (a page enlarged, a person's dossier, About · method · sources) on top.
-->
<script>
  // ✏️ STEP 4 · STORY1 · receive the data
  //    App.svelte passes in `data` (everything from the data/ folder) and `base`.
  import Start from './components/Start.svelte'
  import { assetUrl } from './lib/loadStory.js'

  let { data, base } = $props()
  const herX = $derived(assetUrl(base, data.archive.herX.src)) // her X, the picture on the start screen

  // ✏️ end of STORY1

  // ✏️ STEP 6 · STORY2 · which screen are we on, and how to move
  //    `ui` is $state: when one of its values changes, everything that shows it redraws.
  //    go() changes the screen. setContext() hands these helpers to every component below,
  //    so a quote deep inside a panel can open the viewer without passing props down 6 levels.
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

  $inspect(ui)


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



  // ✏️ STEP 7 · STORY3 · remember the last stage between visits
  //    Read what was saved last time (once). Then every time you open a stage, save it, and
  //    remember it for the start screen's "continue" button.
   import { loadJSON, saveJSON } from './lib/storage.js'

  saved = stageById(loadJSON(localStorage, 'her-mark:last-stage', null)) ?? null
  $effect(() => {
    if (!isStage(ui.screen)) return
    saveJSON(localStorage, 'her-mark:last-stage', ui.screen)
    saved = stageById(ui.screen)
  })


  // ✏️ STEP 10 · STORY4 · the ring screen
  //    Bring in the ring screen component, so the markup below can use <RingScreen />.
  //    ⬇ paste here ⬇
  // ✏️ end of STORY4
  // ✏️ STEP 12 · STORY5 · the cast screen
  //    Bring in the cast screen component.
  //    ⬇ paste here ⬇
  // ✏️ end of STORY5
  // ✏️ STEP 14 · STORY6 · the stage screen
  //    Bring in the stage component: one component draws all twelve stages.
  //    ⬇ paste here ⬇
  // ✏️ end of STORY6
  // ✏️ STEP 17 · STORY7 · the viewer
  //    Bring in the Viewer overlay (a page or picture, big).
  //    ⬇ paste here ⬇
  // ✏️ end of STORY7
  // ✏️ STEP 18 · STORY8 · the dossier
  //    Bring in the Dossier overlay (one person, opened).
  //    ⬇ paste here ⬇
  // ✏️ end of STORY8
  // ✏️ STEP 19 · STORY9 · About · method · sources
  //    Bring in the About sheet.
  //    ⬇ paste here ⬇
  // ✏️ end of STORY9
</script>


<!-- STEP 6 · STORYM2 · the screens, one at a time -->
<!--    svelte:window listens to keys on the whole page. bind:this gives us the box itself. -->
<!--    {#key ui.screen} rebuilds what is inside whenever the screen changes, so each one fades in. -->
<svelte:window onkeydown={onKey} />
<div class="story" bind:this={root}>
  {#key ui.screen}
    {#if ui.screen === 'start'}
      <Start start={data.start} {herX} {saved} onbegin={() => go('cast')} onring={() => go('ring')} onabout={openAbout} oncontinue={() => go(saved.id)} />
    {/if}

    <!-- ✏️ STEP 6 · STORYM3 · placeholder: the ring, as a plain list  (a placeholder: you delete it again in step 10) -->
    <!--    A placeholder, so you can already click through every stage. Step 10 replaces it. -->
    {#if ui.screen === 'ring'}
      <section class="screen placeholder">
        <h2>The ring <small>(a list, for now)</small></h2>
        {#each data.stages as s}<button onclick={() => go(s.id)}>{s.id} · {s.name} · {s.years}</button>{/each}
        <button onclick={() => go('cast')}>the cast →</button>
      </section>
    {/if}


    <!-- ✏️ STEP 6 · STORYM4 · placeholder: the cast  (a placeholder: you delete it again in step 12) -->
    <!--    A placeholder cast: just the names, so the 'begin' button has somewhere to go. -->
      {#if ui.screen === 'cast'}
      <section class="screen placeholder">
        <h2>The cast <small>(names only, for now)</small></h2>
        {#each data.castRow as id}<p>{data.cast[id].name} · {data.cast[id].relation}</p>{/each}
        <button onclick={() => go('S0')}>begin: S0 →</button>
      </section>
    {/if}


    <!-- ✏️ STEP 6 · STORYM5 · placeholder: a stage  (a placeholder: you delete it again in step 14) -->
    <!--    A placeholder stage: its name and one line, with buttons back and on. -->
    {#if stage}
      <section class="screen placeholder">
        <h2>{stage.id} · {stage.name} <small>{stage.years}</small></h2>
        <p class="slot">{stage.slot}</p>
        <button onclick={() => go('ring')}>← the ring</button>
        {#if nextStage && nextStage.id !== stage.id}<button onclick={() => go(nextStage.id)}>next: {nextStage.name} →</button>{/if}
      </section>
    {/if}


    <!-- ✏️ STEP 10 · STORYM6 · the ring screen -->
    <!--    The real ring screen, shown when ui.screen is 'ring'. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STORYM6 -->
    <!-- ✏️ STEP 12 · STORYM7 · the cast screen -->
    <!--    The real cast screen, shown when ui.screen is 'cast'. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STORYM7 -->
    <!-- ✏️ STEP 14 · STORYM8 · a stage of her life -->
    <!--    The real stage. `next` is the stage after it (or nothing, on the last one). -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STORYM8 -->
    <!-- ✏️ STEP 6 · STORYM9 · close the screens block -->
    <!--    The closing tags of {#key} and of the box opened above. -->
  {/key}

  <!-- ✏️ STEP 17 · STORYM10 · the viewer, on top -->
  <!--    {#if ui.view} — the viewer only exists while something is open in it. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of STORYM10 -->
  <!-- ✏️ STEP 18 · STORYM11 · the dossier, on top -->
  <!--    The dossier, while a person is open. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of STORYM11 -->
  <!-- ✏️ STEP 19 · STORYM12 · About · method · sources, on top -->
  <!--    The About sheet, while it's open. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of STORYM12 -->
<!-- ✏️ STEP 6 · STORYM13 · the end of the box -->
<!--    Closes the <div class="story"> opened in STORYM2. -->
</div>


<style>
  /* ✏️ STEP 6 · STORYS1 · the story's box */
  /*    The story's box fills the app's box exactly; every screen sits inside it. */
  .story {
    position: absolute;
    inset: 0;
  }

  /* ✏️ STEP 6 · STORYS2 · the placeholders' look  (a placeholder: you delete it again in step 14) */
  /*    Plain styles for the placeholder screens (deleted along with them). */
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

</style>
