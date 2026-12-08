<!--
  Distance.svelte — "How far are you from her grave?" One button. The browser asks you whether
  to share your location (the Geolocation API); if you say yes, it says how far, as the crow flies.
  Nothing is sent anywhere: the sum is done here, in the page.
-->
<script>
  // ✏️ STEP 28 · DIST1 · ask where the reader is, only when they click
  //    `asking` starts as null (no Promise, nothing shown). Clicking stores a Promise in it, and
  //    {#await asking} shows "finding you…", then the answer, or the error, by itself.
  //    ⬇ paste here ⬇
  // ✏️ end of DIST1
</script>

<!-- ✏️ STEP 28 · DISTM1 · the button and the answer -->
<!--    Nothing until you click; then {#await} shows finding you…, the answer, or why not. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of DISTM1 -->

<style>
  /* ✏️ STEP 28 · DISTS1 · its look */
  /*    The button and the answer, the number in her red. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of DISTS1 */
</style>
