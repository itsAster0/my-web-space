<script lang="ts">
  let { children } = $props();
</script>

<!-- The index is its own single-column page; posts under /blog keep the sidebar layout. -->
{@render children()}
