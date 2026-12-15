<script>
  import { UI_COLUMN } from '~helpers/constants/columns';
  import { resizeableTable } from '~helpers/actions';
  import { uiColumns, sorting, tableHeaderConfig } from '~helpers/stores';

  // width overrides the column's stored width (the Name column stretches)
  let { id, width } = $props();

  const columnSizes = uiColumns.sizes;
  const label = $derived(uiColumns.getColumnLabel(id));
  const shortLabels = {
    [UI_COLUMN.DOWNLOAD_SPEED.id]: 'Download',
    [UI_COLUMN.UPLOAD_SPEED.id]: 'Upload',
    [UI_COLUMN.PEERS.id]: 'From peers',
    [UI_COLUMN.SEEDS.id]: 'To peers',
  };

  const handleResize = (newWidth) => {
    const columnIndex = $uiColumns.findIndex((column) => column.id === id);
    const column = { ...$uiColumns[columnIndex], width: newWidth };
    const newColumns = [...$uiColumns];
    newColumns.splice(columnIndex, 1, column);
    uiColumns.set(newColumns);
  };

  const handleClick = () => {
    sorting.updateToColumn(id);
  };
</script>

{#if id}
  <th
    class="header"
    title={label}
    aria-label={label}
    aria-sort={id === $sorting.id
      ? $sorting.direction === 'asc'
        ? 'ascending'
        : 'descending'
      : undefined}
    class:sorting={id === $sorting.id}
    class:asc={$sorting.id === id && $sorting.direction === 'asc'}
    class:desc={$sorting.id === id && $sorting.direction === 'desc'}
    class:wrap={$tableHeaderConfig}
    style="width: {width ?? $columnSizes[id]}px"
    onclick={handleClick}
  >
    {$tableHeaderConfig ? label : (shortLabels[id] ?? label)}
    <span class="handle" use:resizeableTable={handleResize}></span>
  </th>
{/if}

<style>
  .header {
    font-size: 12px;
    white-space: nowrap;
    border-bottom: 1px solid var(--border);
    cursor: pointer;
    flex: 0 0 auto;
    font-weight: 550;
    text-align: left;
    height: 34px;
    background-color: var(--sidebar);
    color: var(--muted-foreground);
    position: sticky;
    top: 0;
    z-index: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    padding: 0 10px;
    transition:
      color 0.15s,
      padding 200ms;
  }

  .header:hover {
    color: var(--foreground);
  }

  .header.sorting {
    color: var(--primary);
    padding: 0 18px 0 10px;
  }

  .header.wrap {
    white-space: normal;
  }

  .header:after {
    border-left: 4px solid transparent;
    border-right: 4px solid transparent;
    border-top: 5px solid;
    content: '';
    margin-top: -3px;
    opacity: 0;
    position: absolute;
    right: 8px;
    top: 50%;
    transition:
      opacity 200ms,
      transform 200ms;
  }

  .header.sorting:after {
    opacity: 1;
  }

  .header.asc:after {
    transform: rotate(180deg);
  }

  .header:first-child {
    padding-left: 16px;
  }

  .handle:hover {
    border-color: var(--ring);
  }

  .handle {
    top: 25%;
    right: 0;
    width: 5px;
    position: absolute;
    cursor: col-resize;
    user-select: none;
    height: 50%;
    border-right: 1px solid var(--border);
  }
</style>
