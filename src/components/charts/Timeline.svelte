<!--
  Timeline.svelte — every chart in the story that runs along the years, from one component:
  · rows: bars from one date to another (his war segment by segment; home, war, gone)
  · points: dots on the line (her children), or dots stacked into a histogram (stack: true)
  · markers: an upright line at a date ("1813: she left")
  · events: labelled ticks along a row (what happened inside her seventy years)
  · ages: her age under the axis · span: a bracket from one date to another
  The layout runs top to bottom; `y` keeps track of how far down we've drawn.
-->
<script>
  // ✏️ STEP 21 · TL1 · the scale, and where each part goes
  //    Dates can come as "1782-05-15" or 1782.37; toYear() turns both into a number for the scale.
  //    ⬇ paste here ⬇
  // ✏️ end of TL1
</script>

<!-- ✏️ STEP 21 · TLM1 · draw it, part by part -->
<!--    Grid and axis, then each part: span, markers, rows, points, events, ages, legend. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of TLM1 -->

<style>
  /* ✏️ STEP 21 · TLS1 · the timeline's look */
  /*    Each tone (loss, home, love…) gives its colour to the bars and dots. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of TLS1 */
</style>
