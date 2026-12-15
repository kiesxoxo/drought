<script>
  import { slide } from 'svelte/transition';
  import { torrents, filters, selectedTorrents } from '~helpers/stores';
  import LayersIcon from '@lucide/svelte/icons/layers';
  import ActivityIcon from '@lucide/svelte/icons/activity';
  import ArrowDownToLineIcon from '@lucide/svelte/icons/arrow-down-to-line';
  import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
  import CirclePauseIcon from '@lucide/svelte/icons/circle-pause';
  import ScanSearchIcon from '@lucide/svelte/icons/scan-search';
  import SproutIcon from '@lucide/svelte/icons/sprout';
  import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';

  import ChevronsUpIcon from '@lucide/svelte/icons/chevrons-up';
  import EqualIcon from '@lucide/svelte/icons/equal';
  import ChevronsDownIcon from '@lucide/svelte/icons/chevrons-down';
  import TagIcon from '@lucide/svelte/icons/tag';
  import TagsIcon from '@lucide/svelte/icons/tags';
  import GlobeIcon from '@lucide/svelte/icons/globe';
  import Badge from '~components/Badge';

  const STATUS_ICONS = {
    All: LayersIcon,
    Active: ActivityIcon,
    DownloadSmall: ArrowDownToLineIcon,
    Completed: CircleCheckIcon,
    StopIcon: CirclePauseIcon,
    InformationIcon: ScanSearchIcon,
    SeedsIcon: SproutIcon,
    ErrorIcon: TriangleAlertIcon,
  };

  const { labels, trackers, counts } = torrents;

  const limitedLabelsCount = 3;
  const limitedTrackersCount = 4;
  let limitTrackers = $state(true);
  let limitLabels = $state(true);
  // Plain variables on purpose: they only feed the next render's transitions
  // and must not trigger renders themselves
  // svelte-ignore non_reactive_update
  let previousLabelFiltersLength = 0;
  // svelte-ignore non_reactive_update
  let previousTrackerFiltersLength = 0;

  const STATUS_ITEMS = [
    { label: 'Active', value: 'active', iconName: 'Active' },
    { label: 'Downloading', value: 'downloading', iconName: 'DownloadSmall' },
    { label: 'Complete', value: 'complete', iconName: 'Completed' },
    { label: 'Stopped', value: 'stopped', iconName: 'StopIcon' },
    { label: 'Checking', value: 'checking', iconName: 'InformationIcon' },
    { label: 'Seeding', value: 'seeding', iconName: 'SeedsIcon' },
    { label: 'Error', value: 'error', iconName: 'ErrorIcon' },
  ];

  const statusFilters = $derived([
    { label: 'All', value: null, iconName: 'All', count: $counts.total },
    ...STATUS_ITEMS.map((item) => ({
      ...item,
      count: $counts.status[item.value],
    })),
  ]);

  const priorityFilters = $derived([
    { label: 'All', value: null, count: $counts.total, icon: LayersIcon },
    {
      label: 'High',
      value: 1,
      count: $counts.priority[1],
      icon: ChevronsUpIcon,
    },
    { label: 'Normal', value: 0, count: $counts.priority[0], icon: EqualIcon },
    {
      label: 'Low',
      value: -1,
      count: $counts.priority[-1],
      icon: ChevronsDownIcon,
    },
  ]);

  // Keeps the first of each value, so the active filter shows up once
  const uniqueValues = (items) =>
    items
      .filter(Boolean)
      .filter(
        (item, index, list) =>
          list.findIndex((other) => other.value === item.value) === index
      );

  const labelFilters = $derived(
    uniqueValues([
      { label: 'All', value: null, count: $counts.total },
      { label: 'Unlabeled', value: 'unlabeled', count: $counts.unlabeled },
      ...$labels
        .slice(0, limitLabels ? limitedLabelsCount : $labels.length)
        .map((label) => ({
          label,
          value: label,
          count: $counts.labels.get(label),
        })),
      $filters.label && {
        label: $filters.label,
        value: $filters.label,
        count:
          $filters.label === 'unlabeled'
            ? $counts.unlabeled
            : $counts.labels.get($filters.label),
      },
    ])
  );

  const trackerFilters = $derived(
    uniqueValues([
      { label: 'All', value: null, count: $counts.total },
      ...$trackers
        .slice(0, limitTrackers ? limitedTrackersCount : $trackers.length)
        .map((tracker) => ({
          label: tracker,
          value: tracker,
          count: $counts.trackers.get(tracker),
        })),
      $filters.tracker && {
        label: $filters.tracker,
        value: $filters.tracker,
        count: $counts.trackers.get($filters.tracker),
      },
    ])
  );

  const setStatusFilter = (filter) => {
    selectedTorrents.clear();
    $filters.status = filter;
  };

  const setLabelFilter = (filter) => {
    selectedTorrents.clear();
    $filters.label = filter;
  };

  const setTrackerFilter = (filter) => {
    selectedTorrents.clear();
    $filters.tracker = filter;
  };

  const setPriorityFilter = (filter) => {
    selectedTorrents.clear();
    $filters.priority = filter;
  };

  // Remember the lengths after each render, so the next change can stagger
  // its slide transitions
  $effect(() => {
    previousLabelFiltersLength = labelFilters.length;
    previousTrackerFiltersLength = trackerFilters.length;
  });

  const getTransitionConfig = (
    direction,
    previousListLength,
    listLength,
    index
  ) => {
    const totalDuration = 250;
    let duration;
    let delay;

    if (direction === 'in') {
      const items_to_transition = Math.max(1, listLength - previousListLength);
      duration = totalDuration / items_to_transition;
      delay = index * duration - previousListLength * duration;
    } else {
      const items_to_transition = Math.max(1, previousListLength - listLength);
      duration = totalDuration / items_to_transition;
      delay =
        (items_to_transition - 1 - index) * duration + listLength * duration;
    }

    // New labels are inserted in sorted order, not appended, so the delay
    // can come out negative, which makes the browser's animate() throw
    delay = Math.max(0, delay);

    return { delay, duration };
  };
</script>

{#snippet filterButton(filter, active, Icon, onselect)}
  <button
    type="button"
    aria-pressed={active}
    onclick={() => onselect(filter.value)}
  >
    <Icon class="icon" /><span class="truncate" title={filter.label}
      >{filter.label}</span
    >
    <Badge>{filter.count || 0}</Badge>
  </button>
{/snippet}

<div class="wrapper">
  <h2>Filter by status</h2>
  <ul>
    {#each statusFilters as filter (filter.label)}
      <li>
        {@render filterButton(
          filter,
          $filters.status === filter.value,
          STATUS_ICONS[filter.iconName],
          setStatusFilter
        )}
      </li>
    {/each}
  </ul>

  <h2>Filter by priority</h2>
  <ul>
    {#each priorityFilters as filter (filter.label)}
      <li>
        {@render filterButton(
          filter,
          $filters.priority === filter.value,
          filter.icon,
          setPriorityFilter
        )}
      </li>
    {/each}
  </ul>

  <h2>Filter by label</h2>
  <ul>
    {#each labelFilters as filter, index (filter.label)}
      <li
        in:slide={getTransitionConfig(
          'in',
          previousLabelFiltersLength,
          labelFilters.length,
          index
        )}
        out:slide={getTransitionConfig(
          'out',
          previousLabelFiltersLength,
          labelFilters.length,
          index
        )}
      >
        {@render filterButton(
          filter,
          $filters.label === filter.value,
          filter.value ? TagIcon : TagsIcon,
          setLabelFilter
        )}
      </li>
    {/each}
    {#if labelFilters.length > limitedLabelsCount}
      <li>
        <button
          type="button"
          class="more"
          aria-expanded={!limitLabels}
          onclick={() => (limitLabels = !limitLabels)}
        >
          {#if limitLabels}Show all...{:else}Hide some...{/if}
        </button>
      </li>
    {/if}
  </ul>

  <h2>Filter by tracker</h2>
  <ul>
    {#each trackerFilters as filter, index (filter.label)}
      <li
        in:slide={getTransitionConfig(
          'in',
          previousTrackerFiltersLength,
          trackerFilters.length,
          index
        )}
        out:slide={getTransitionConfig(
          'out',
          previousTrackerFiltersLength,
          trackerFilters.length,
          index
        )}
      >
        {@render filterButton(
          filter,
          $filters.tracker === filter.value,
          GlobeIcon,
          setTrackerFilter
        )}
      </li>
    {/each}
    {#if trackerFilters.length > limitedTrackersCount}
      <li>
        <button
          type="button"
          class="more"
          aria-expanded={!limitTrackers}
          onclick={() => (limitTrackers = !limitTrackers)}
        >
          {#if limitTrackers}Show all...{:else}Hide some...{/if}
        </button>
      </li>
    {/if}
  </ul>
</div>

<style>
  .wrapper {
    padding: 0 10px;
    color: var(--sidebar-foreground);
  }

  h2 {
    padding: 0 8px;
    margin: 16px 0 6px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.065em;
    text-transform: uppercase;
    color: var(--muted-foreground);
  }

  ul {
    list-style: none;
    margin-bottom: 8px;
  }

  button {
    cursor: pointer;
    display: flex;
    align-items: center;
    width: 100%;
    gap: 10px;
    height: 31px;
    padding: 0 8px;
    border-radius: 7px;
    font-size: 13px;
    font-weight: 450;
    transition:
      background-color 0.15s,
      color 0.15s;
  }

  button:hover {
    background-color: color-mix(
      in oklab,
      var(--sidebar-accent) 60%,
      transparent
    );
    color: var(--foreground);
  }

  button:focus-visible {
    outline: 2px solid var(--ring);
  }

  button[aria-pressed='true'] {
    background-color: var(--sidebar-accent);
    color: var(--sidebar-accent-foreground);
    font-weight: 600;
  }

  button :global(.icon) {
    width: 15px;
    height: 15px;
    color: var(--muted-foreground);
  }

  button[aria-pressed='true'] :global(.icon),
  .more {
    color: var(--primary);
  }

  .more {
    padding-left: 33px;
  }

  button :global(.badge) {
    margin-left: auto;
    flex-shrink: 0;
    font-size: 12px;
    background: transparent;
  }

  button[aria-pressed='true'] :global(.badge) {
    background-color: var(--primary);
    color: var(--primary-foreground);
    font-size: 11px;
  }
</style>
