<!--
  Pictures.svelte — found pictures (the plates in data/archive.json): grey, their edges falling
  away into the paper. Hover for the credit; click to see one big (the Viewer, step 17).
  Each picture's size is a fraction of the track's height (--th), so it scales with the window.
-->
<script>
  // ✏️ STEP 15 · PICS1 · look each picture up in the archive's plates
  //    A plate is { src, w, h, label, credit, license, alt }. If an item gives no width, we work
  //    it out from the picture's own shape: width = height × (w ÷ h).
  //    ⬇ paste here ⬇
  // ✏️ end of PICS1
</script>

<!-- ✏️ STEP 15 · PICSM1 · draw the pictures -->
<!--    calc(0.3 * var(--th)) = 30% of the track's height. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of PICSM1 -->

<style>
  /* ✏️ STEP 15 · PICSS1 · the pictures' look: grey, feathered, credit on hover */
  /*    Grey and faded at the edges (mask-image); the credit slides in when you hover. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of PICSS1 */
</style>
