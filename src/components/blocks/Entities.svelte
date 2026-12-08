<!--
  Entities.svelte — every date a computer "tagger" found in her two files (205 of them), grouped
  by page, in a list that scrolls. Plain dates upright, events in italic, named events in small
  capitals. The text is the machine's reading of the scan, misreadings and all.
-->
<script>
  // ✏️ STEP 16 · ENT1 · counts, groups, and the scan's superscripts
  //    The scans' text writes "Octo<sup>r</sup>": parts() splits that into [text, isSuperscript]
  //    pairs so we can draw a real <sup> without trusting raw HTML ({@html} is risky).
  //    ⬇ paste here ⬇
  // ✏️ end of ENT1
</script>

<!-- ✏️ STEP 16 · ENTM1 · draw the counts and the scrolling list -->
<!--    tabindex="0" lets a keyboard user focus the list and scroll it with the arrow keys. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of ENTM1 -->

<style>
  /* ✏️ STEP 16 · ENTS1 · its look */
  /*    The list scrolls inside the panel; events italic, named events in small capitals. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of ENTS1 */
</style>
