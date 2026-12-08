<!--
  WordRing.svelte — her testimony of 1845 as a ring round her mark, drawn on a <canvas>:
  one stroke per word, in reading order, as long as the word. Sentences that many other files
  share (the form talking) are faint; the one she volunteered — "my father James Bates died in
  the army" — is red. A dot marks the words the sentiment machine counted; dashed strokes are the
  machine's misreadings. Point at a sentence to read it; click to open its page.
-->
<script>
  // ✏️ STEP 25 · WR1 · the words, laid round the circle
  //    Every word gets a "tick" with its angle. Two empty ticks between sentences leave a gap.
  //    On a canvas nothing is an element you can hover — so we work out which sentence the
  //    pointer is over from its angle round the centre (Math.atan2).
  //    ⬇ paste here ⬇
  // ✏️ end of WR1

  // ✏️ STEP 25 · WR2 · draw on the canvas whenever its size or the hovered sentence changes
  //    A canvas is a grid of pixels. We make it devicePixelRatio times bigger than it looks so it
  //    stays sharp on a retina screen, then scale the drawing back down.
  //    ⬇ paste here ⬇
  // ✏️ end of WR2

  // ✏️ STEP 25 · WR3 · which sentence is under the pointer, and what a click opens
  //    sentenceAt() turns the pointer's position into an angle, then into a sentence.
  //    ⬇ paste here ⬇
  // ✏️ end of WR3
</script>

<!-- ✏️ STEP 25 · WRM1 · the canvas, her X in the middle -->
<!--    title= on the canvas: the browser's own tooltip shows the sentence under the pointer. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of WRM1 -->

<style>
  /* ✏️ STEP 25 · WRS1 · the ring's look */
  /*    The canvas fills its box; her X sits in the middle, cut out of her red. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of WRS1 */
</style>
