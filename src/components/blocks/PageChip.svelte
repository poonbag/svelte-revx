<!--
  PageChip.svelte — a page reference drawn as a small chip instead of a catalogue number:
  the glyph of the man the file is named for (a button for James Bates's file, a cartridge for
  Samuel Allen's) and the page number. The full reference is in the tooltip.
  As a block ({ type: 'ref', page, text }) it also writes a line beside the chip and opens the page.
-->
<script>
  // ✏️ STEP 16 · CHIP1 · which file and page
  //    archive.pages['53915702-p05'] → { file: 'bates', n: 5, series: 'W.17245', … }
  //    archive.files.bates → { series, label, glyph: 'button' }
  //    ⬇ paste here ⬇
  // ✏️ end of CHIP1
</script>

<!-- ✏️ STEP 16 · CHIPM1 · the chip, and (as a block) its line -->
<!--    A {#snippet} draws the chip once; the block version adds its line and opens the page. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of CHIPM1 -->

<style>
  /* ✏️ STEP 16 · CHIPS1 · the chip's look */
  /*    A small bordered box. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of CHIPS1 */
</style>
