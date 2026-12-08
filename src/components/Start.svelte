<!--
  Start.svelte — the start screen: the title block and the lead, before the ring.
  It only shows things and reports clicks: the buttons call the functions Story.svelte
  passes in (onbegin, onring …), which is how a child component talks back to its parent.
-->
<script>
  //    start: the words, from story.json · herX: the picture of her X · the on… props are
  //    "callback props": functions the parent passes in, called when a button is clicked.
  //    Each has a default that does nothing (() => {}), so the screen works before they exist.

let { start, herX, saved = null, onbegin = () => {}, onring = () => {}, onabout = () => {}, oncontinue = () => {} } = $props()

import Essay from './Essay.svelte'

</script>

<!-- ✏️ STEP 4 · STARTM1 · the title block -->

    <section class="screen start">
      <div class="mark" style:--x="url({herX})" role="img" aria-label="Her mark: an X"></div>
      <div class="copy">
        <p class="kicker">{start.kicker}</p>
        <h1>{start.title}</h1>
        <p class="sub">{start.subtitle}</p>

<!-- ✏️ end of STARTM1 -->

    <!-- ✏️ STEP 4 · STARTM2 · the lead, as plain text for now  (a placeholder: you delete it again in step 5) -->
    <p class="lead">{start.lead}</p>
    <!-- ✏️ end of STARTM2 -->


    <div class="lead"><Essay paras={start.lead} /></div>


    <!-- ✏️ STEP 4 · STARTM4 · the punch line and the buttons -->
    <p class="punch">{start.punch}</p>
    <div class="begin">
      <button class="arrow" onclick={onbegin} aria-label="Begin">→</button>
      <div>
        <button class="what" onclick={onbegin}><span class="kicker">{start.begin}</span><b>{start.beginWhat}</b></button>
        <button class="or" onclick={onring}>{start.beginOr}</button>
      </div>
    </div>
    <button class="about" onclick={onabout}>{start.about} ↗</button>
    {#if saved}
      <button class="continue" onclick={oncontinue}>continue where you left off: <b>{saved.id} · {saved.name}</b> →</button>
    {/if}
  </div>
</section>

    <!-- ✏️ end of STARTM4 -->

<style>
  /* ✏️ STEP 4 · STARTS1 · the start screen's layout */
  .start {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    align-items: center;
    gap: clamp(20px, 5vw, 80px);
    padding: clamp(24px, 6vh, 80px) clamp(20px, 6vw, 96px);
    overflow-y: auto;
  }
  /* her X, in her red: the picture is used as a stencil (mask) over a red square */
  .mark {
    justify-self: end;
    width: min(100%, 36vw);
    aspect-ratio: 452 / 296;
    background: var(--her);
    -webkit-mask: var(--x) center / contain no-repeat;
    mask: var(--x) center / contain no-repeat;
  }
  .copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: clamp(8px, 1.8vh, 20px);
    max-width: 36em;
  }
  h1 {
    /* min(…vw, …vh): as big as the window's width allows, but never taller than it allows */
    font-size: clamp(46px, min(8vw, 12vh), 128px);
    font-weight: 900;
    letter-spacing: 0.02em;
    line-height: 0.92;
    white-space: nowrap;
  }
  .sub {
    font-style: italic;
    font-size: var(--t-slot);
    line-height: 1.25;
    color: var(--ink);
  }
  .lead,
  .lead :global(.essay) {
    font-size: clamp(17px, min(1.9vw, 3.2vh), 26px);
    line-height: 1.35;
    color: var(--ink-2);
  }
  .punch {
    font-family: var(--display);
    font-weight: 800;
    font-size: clamp(26px, min(3.6vw, 6.2vh), 58px);
    line-height: 1.04;
    color: var(--ink);
  }
  .begin {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .arrow {
    display: grid;
    place-content: center;
    width: clamp(56px, 9vh, 84px);
    height: clamp(56px, 9vh, 84px);
    border: 2px solid var(--ink);
    border-radius: 50%;
    font-size: 34px;
    transition:
      background 0.2s,
      color 0.2s;
  }
  .arrow:hover {
    background: var(--ink);
    color: var(--paper);
  }
  .what {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .what b {
    font-family: var(--display);
    font-weight: 800;
    color: var(--ink);
  }
  .or {
    margin-top: 4px;
    font-style: italic;
    font-size: var(--t-cap);
    color: var(--ink-3);
    text-decoration: underline;
    text-decoration-color: var(--line);
  }
  .about {
    padding: 6px 12px;
    border: 2px solid var(--ink);
    font-family: var(--display);
    font-weight: 800;
    color: var(--ink);
  }
  .about:hover {
    background: var(--paper-hi);
  }
  .continue {
    font-size: var(--t-cap);
    color: var(--ink-3);
  }
  .continue b {
    color: var(--her);
  }
  @media (max-width: 760px) {
    .start {
      grid-template-columns: 1fr;
    }
    .mark {
      justify-self: start;
      width: 46vw;
    }
  }
  /* ✏️ end of STARTS1 */
</style>
