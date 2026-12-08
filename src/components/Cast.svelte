<!--
  Cast.svelte — the cast, in order of appearance: a card for each, with their tag, what they
  were to her, a slot for Aubrey's line about them, and the stages they appear in. Point at a
  card and the ring lights their stages. The search box finds anyone by any spelling in the files.
-->
<script>
  // ✏️ STEP 12 · CAST1 · the cast's data, and which card is pointed at
  //    The context (getContext) hands us the data and the go/open helpers; pointedAt remembers the card under the pointer.
  //    ⬇ paste here ⬇
  // ✏️ end of CAST1

  // ✏️ STEP 13 · CAST2 · the search box: its value, its error, its results
  //    bind:value (below) keeps `query` and the text box in step both ways.
  //    search() runs on submit: preventDefault stops the browser reloading the page (class 6),
  //    then we validate, then search, and the page shows whichever we got.
  //    ⬇ paste here ⬇
  // ✏️ end of CAST2
</script>

<!-- ✏️ STEP 12 · CASTM1 · the head of the cast screen -->
<!--    The title bar: THE CAST, a line under it, and the way back to the ring. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of CASTM1 -->

  <!-- ✏️ STEP 13 · CASTM2 · the search form -->
  <!--    novalidate: we show our own messages instead of the browser's. role="alert" makes -->
  <!--    screen readers announce the error as soon as it appears. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of CASTM2 -->

  <!-- ✏️ STEP 12 · CASTM3 · the half-ring and the row of cards -->
  <!--    The ring is drawn huge and pushed half off the left edge, so only her early years show. -->
  <!--    onpointerenter/leave set pointedAt; the ring reads it through litStages. -->
  <!--    class:faint dims every other card while someone is lit. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of CASTM3 -->

<style>
  /* ✏️ STEP 12 · CASTS1 · the cast screen's layout */
  /*    Layout: the ring huge and half off-screen, the cards in a row that scrolls sideways. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of CASTS1 */
  /* ✏️ STEP 13 · CASTS2 · the search form's look */
  /*    The search form's look: label, box, button, error in red. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of CASTS2 */
</style>
