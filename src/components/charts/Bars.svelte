<!--
  Bars.svelte — every bar chart in the story, drawn as SVG with a D3 scale:
  · simple bars, one per row (former widows by state, with a % axis)
  · grouped bars: several series per row, each its own colour (per 1,000 files)
  · word weights: VADER's words, the one positive word dashed (diverging: true)
  · faded bars: a bar per sentence, fainter the more files share it (opacity)
  · counted bars with a line of text under each (the About sheet's 1,110 → 1,036 → 89)
-->
<script>
  // ✏️ STEP 20 · BARS1 · the scale: from the biggest value to the plot's width
  //    x is a D3 scale: x(0) is the left of the plot, x(top) the right. We draw every bar with it.
  //    ⬇ paste here ⬇
  // ✏️ end of BARS1
</script>

<!-- ✏️ STEP 20 · BARSM1 · draw the bars -->
<!--    Two shapes of chart: HTML bars with text under them, or one SVG. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of BARSM1 -->

<style>
  /* ✏️ STEP 20 · BARSS1 · the bars' look */
  /*    Ink bars; hers red; VADER's one happy word dashed. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of BARSS1 */
</style>
