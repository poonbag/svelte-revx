<!--
  Stage.svelte — one stage of her life. The ring turns until the stage's segment faces you on
  the left; a hairline (the tether) runs from it to the stage's one big line. Then, left to right:
  the story column, the stage's panels, its map and memento mori, and the button on. The track
  scrolls sideways (the mouse wheel turns it). The key runs along the foot.
-->
<script>
  // ✏️ STEP 14 · STAGE1 · the stage, and the ring turned to face it
  //    The parent (Story) hands us `stage` and `next`. Everything else comes from the context.
  //    turn: the ring is drawn with 1764 at one o'clock; we spin it so this stage's middle sits at
  //    three o'clock, right where the text starts.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE1

  // ✏️ STEP 14 · STAGE2 · the 'or' button: a fiction's second passage
  //    Only S5 has a second passage (stage.alt). One word, "or", swaps which one you read.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE2

  // ✏️ STEP 14 · STAGE3 · measure the screen: ring size, story columns, the tether
  //    bind:clientWidth/clientHeight (in the markup) keep width and height up to date.
  //    (The first column also re-measures the tether when its slide-in animation ends.)
  //    bind:this gives us the real DOM element, so we can ask it where it is (getBoundingClientRect)
  //    and how wide its content really is (scrollWidth).
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE3

  // ✏️ STEP 14 · STAGE4 · the mouse wheel scrolls the track sideways
  //    We add the listener by hand because it must be `passive: false` to be allowed to call
  //    preventDefault() (stop the page scrolling down). The function we return removes it again.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE4

  // ✏️ STEP 14 · STAGE5 · a pointer in the story ([C13 exploded view →]) scrolls to its panel
  //    A pointer like [C13 exploded view →] in the story scrolls the track to the panel it names.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE5

  // ✏️ STEP 15 · STAGE6 · fetch this stage's panels (a Promise; the markup waits for it)
  //    loadStagePanels starts downloading data/stages/sN.json the moment the stage opens.
  //    We don't await it here: {#await} in the markup shows "loading…" until it arrives.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE6

  // ✏️ STEP 27 · STAGE7 · the memento mori panel
  //    Import the memento mori panel.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE7

  // ✏️ STEP 28 · STAGE8 · copy a link to this stage (the Clipboard API)
  //    location.href already ends in #s3 (Story keeps the hash up to date), so that's the link.
  //    navigator.clipboard.writeText returns a Promise; await waits for the copy to finish.
  //    ⬇ paste here ⬇
  // ✏️ end of STAGE8
</script>

<!-- ✏️ STEP 14 · STAGEM1 · the stage screen, its ring and its head -->
<!--    style:--x etc. hand numbers worked out in JavaScript to the CSS below. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of STAGEM1 -->

  <!-- ✏️ STEP 14 · STAGEM2 · the track begins: the story column -->
  <!--    The track: a row you scroll sideways. First in it, the story column. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of STAGEM2 -->

    <!-- ✏️ STEP 14 · STAGEM3 · a placeholder where the panels will go  (a placeholder: you delete it again in step 15) -->
    <!--    Until step 15 there are no panels yet: this note sits where they'll go. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STAGEM3 -->
    <!-- ✏️ STEP 15 · STAGEM4 · the stage's panels, loaded when you open it -->
    <!--    {#await}: 'loading' while the stage's file downloads, then one Panel per panel in it. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STAGEM4 -->
    <!-- ✏️ STEP 26 · STAGEM5 · the stage's map -->
    <!--    The map is just one more panel; its one block is the stage map, with this stage's options. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STAGEM5 -->
    <!-- ✏️ STEP 27 · STAGEM6 · the memento mori -->
    <!--    The memento mori: the last panel of every stage. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STAGEM6 -->

    <!-- ✏️ STEP 14 · STAGEM7 · the button on, the tether, and the key along the foot -->
    <!--    The button to the next stage, the tether line, and the key along the bottom. -->
    <!--    ⬇ paste here ⬇ -->
    <!-- ✏️ end of STAGEM7 -->
      <!-- ✏️ STEP 28 · STAGEM8 · copy a link to this stage -->
      <!--    The copy-link button, in the key along the bottom. -->
      <!--    ⬇ paste here ⬇ -->
      <!-- ✏️ end of STAGEM8 -->
      <!-- ✏️ STEP 14 · STAGEM9 · the end of the key -->
      <!--    The end of the key, and the closing tags. -->
      <!--    ⬇ paste here ⬇ -->
      <!-- ✏️ end of STAGEM9 -->

<style>
  /* ✏️ STEP 14 · STAGES1 · the stage's layout: ring, head, track, key */
  /*    Where everything sits: the ring, the bar on top, the track, the key at the bottom. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of STAGES1 */
  /* ✏️ STEP 14 · STAGES2 · the story column: big word, rule, big line, story, fiction */
  /*    The story column: the big word, the rule in the stage's colour, the big line, columns of story. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of STAGES2 */
  /* ✏️ STEP 14 · STAGES3 · the button on, and the key */
  /*    The round button on, and the key's little swatches. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of STAGES3 */
  /* ✏️ STEP 28 · STAGES4 · the copy-link button */
  /*    The copy-link button, quiet like the rest of the key. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of STAGES4 */
</style>
