<script>
  let { value = 0, connected = 0 } = $props();
</script>

{value}
<em>of</em>
{connected}

<style>
  em {
    font-size: 11px;
    color: var(--muted-foreground);
    font-style: normal;
  }
</style>
