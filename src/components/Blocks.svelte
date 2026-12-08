<!--
  Blocks.svelte — draws a list of blocks. A block is one small thing in a panel: a paragraph,
  a quotation, a picture, a chart … Each has a `type`, and this file picks how to draw it.
  A row or a stack holds more blocks, so this component uses itself (that's "recursion").
-->
<script>
  // ✏️ STEP 15 · BLOCKS1 · the blocks, and the simple pieces they're drawn with
  //    Importing Blocks inside Blocks.svelte is allowed: a row draws its children with Blocks.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS1
  // ✏️ STEP 16 · BLOCKS2 · the archive's pieces: quotations, handwriting, scans
  //    Import the components that draw quotations, handwriting, scans and the other archive pieces.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS2
  // ✏️ STEP 20 · BLOCKS3 · charts: bars
  //    Import the bar chart.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS3
  // ✏️ STEP 21 · BLOCKS4 · charts: timelines
  //    Import the timeline chart.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS4
  // ✏️ STEP 22 · BLOCKS5 · charts: squares and the households matrix
  //    Import the squares chart and the households ribbons.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS5
  // ✏️ STEP 23 · BLOCKS6 · charts: rings, and the two-line statements
  //    Import the ring of dots and the round statement.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS6
  // ✏️ STEP 24 · BLOCKS7 · charts: diagrams, the claim's flow, the stone
  //    Import the diagrams, the claim's flow and the drawn stone.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS7
  // ✏️ STEP 25 · BLOCKS8 · the canvas: her testimony as a ring of words
  //    Import the canvas word ring.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS8
  // ✏️ STEP 26 · BLOCKS9 · maps inside panels, and each stage's own map
  //    Import the panel maps and the stage map.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS9
  // ✏️ STEP 27 · BLOCKS10 · the sky over Braintree, the day she swore
  //    Import the 24-hour clock.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS10
  // ✏️ STEP 28 · BLOCKS11 · how far you are from her grave
  //    Import the distance-to-the-grave button.
  //    ⬇ paste here ⬇
  // ✏️ end of BLOCKS11
</script>

<!-- ✏️ STEP 15 · BLOCKSM1 · text-like blocks, rows and stacks, lists and pictures -->
<!--    One {#if} … {:else if} … chain: each block type gets one line (or a few). -->
<!--    {...block} hands every key of the block to the component as a prop. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of BLOCKSM1 -->
  <!-- ✏️ STEP 16 · BLOCKSM2 · the archive's pieces -->
  <!--    One line per archive block type: if the type matches, draw that component with the block's data. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM2 -->
  <!-- ✏️ STEP 20 · BLOCKSM3 · bars -->
  <!--    Bars: the block's keys (rows, max, percent…) become the chart's props. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM3 -->
  <!-- ✏️ STEP 21 · BLOCKSM4 · timelines -->
  <!--    Timelines. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM4 -->
  <!-- ✏️ STEP 22 · BLOCKSM5 · squares and matrix -->
  <!--    Squares and the matrix. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM5 -->
  <!-- ✏️ STEP 23 · BLOCKSM6 · rings and statements -->
  <!--    Rings and statements. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM6 -->
  <!-- ✏️ STEP 24 · BLOCKSM7 · diagrams, flow, stone -->
  <!--    Diagrams, the flow, the stone. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM7 -->
  <!-- ✏️ STEP 25 · BLOCKSM8 · the word ring -->
  <!--    The word ring. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM8 -->
  <!-- ✏️ STEP 26 · BLOCKSM9 · maps -->
  <!--    Maps: small ones in panels, and each stage's big map. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM9 -->
  <!-- ✏️ STEP 27 · BLOCKSM10 · the clock -->
  <!--    The clock. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM10 -->
  <!-- ✏️ STEP 28 · BLOCKSM11 · distance to the grave, and the satellite view -->
  <!--    The distance button, and the satellite view of the grave (an <iframe>: a page inside the page). -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM11 -->
  <!-- ✏️ STEP 15 · BLOCKSM12 · anything we haven't built yet -->
  <!--    While you build, types from later steps land here, so nothing vanishes silently. -->
  <!--    ⬇ paste here ⬇ -->
  <!-- ✏️ end of BLOCKSM12 -->

<style>
  /* ✏️ STEP 15 · BLOCKSS1 · the simple blocks' look */
  /*    Looks for the simple blocks: notes in their styles, rows and stacks, tables, the to-do box. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of BLOCKSS1 */
</style>
