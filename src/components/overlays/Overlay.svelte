<!--
  Overlay.svelte — the shell every overlay shares: a sheet of paper over the story, a backdrop
  you can click to close, a "close · esc" button that takes the keyboard's focus when it opens.
  What goes inside comes from the parent, as {@render children()}.
-->
<script>
  // ✏️ STEP 17 · OVER1 · the shell's props, and focus on open
  //    children is what the parent wrote between <Overlay> and </Overlay> (a "snippet").
  //    side: true slides in from the right as a narrower sheet (About uses it).
  //    layer: the z-index, so the Viewer (50) sits on top of a Dossier (40) it was opened from.
  //    ⬇ paste here ⬇
  // ✏️ end of OVER1
</script>

<!-- ✏️ STEP 17 · OVERM1 · draw the shell -->
<!--    in:fade fades it in (we skip fading out: the content is already gone by then). -->
<!--    role="dialog" + aria-modal tell screen readers what it is. -->
<!--    ⬇ paste here ⬇ -->
<!-- ✏️ end of OVERM1 -->

<style>
  /* ✏️ STEP 17 · OVERS1 · the shell's look */
  /*    The backdrop covers the story; the sheet sits inside it; About slides in from the right. */
  /*    ⬇ paste here ⬇ */
  /* ✏️ end of OVERS1 */
</style>
