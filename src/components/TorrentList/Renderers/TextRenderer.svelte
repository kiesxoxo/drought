<script>
  let { value, torrentStatusClass = null, size = 'normal' } = $props();
</script>

<span class:big={size === 'big'} title={value} class={torrentStatusClass}
  >{value}</span
>

<style>
  .big {
    font-size: 14px;
    font-variant-numeric: normal;
  }

  .active.big,
  .selected.big {
    font-weight: 500;
  }
</style>
