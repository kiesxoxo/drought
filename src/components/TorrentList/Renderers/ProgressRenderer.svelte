<script>
  import { STATUSES } from '~helpers/constants/statuses';
  import { getTorrentStatus } from '~helpers/torrentStatusHelper';
  import ProgressBar from '../../ProgressBar/ProgressBar.svelte';

  let {
    torrent,
    value,
    torrentStatus,
    torrentStatusClass,
    metadataProgress,
    checkingProgress,
  } = $props();

  const status = $derived(getTorrentStatus(torrent));
  const isChecking = $derived(!STATUSES.includes(torrentStatus) || status.spin);
  const progress = $derived(
    metadataProgress < 1
      ? metadataProgress * 100
      : checkingProgress > 0 && checkingProgress < 1
        ? checkingProgress * 100
        : value * 100
  );
  // Show 99.9% rather than rounding an unfinished torrent up to 100%
  const percent = $derived(
    progress >= 100 ? '100' : String(Math.floor(progress * 10) / 10)
  );
</script>

<div
  class="progress-renderer {torrentStatusClass}"
  class:busy={isChecking}
  title="{status.label} · {percent}%"
  style="--status-tone: {status.tone}"
>
  <status.icon
    class="status-icon {status.spin ? 'animate-spin' : ''}"
    strokeWidth={2.5}
  />
  <ProgressBar progress={progress} />
  <span class="percent">{percent}%</span>
</div>

<style>
  .progress-renderer {
    --progess-color: var(--color-progress-bar-download);
    --background-color: var(--color-progress-bar-download-background);

    align-items: center;
    display: flex;
    gap: 6px;
    width: 100%;
    z-index: 1;
  }

  .progress-renderer :global(.status-icon) {
    flex: 0 0 auto;
    width: 19px;
    height: 19px;
    padding: 3px;
    border-radius: 50%;
    background: color-mix(in oklab, var(--status-tone) 10%, transparent);
    color: var(--status-tone);
  }

  .percent {
    flex: 0 0 39px;
    text-align: right;
    font-size: 12px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: var(--foreground);
  }

  .completed .percent,
  .stopped .percent {
    color: var(--muted-foreground);
  }

  .completed {
    --progess-color: var(--color-progress-bar-upload);
    --background-color: var(--color-progress-bar-upload-background);
  }

  .stopped {
    --progess-color: var(--color-progress-bar-stopped);
    --background-color: var(--color-progress-bar-stopped-background);
  }

  .error {
    --progess-color: var(--color-progress-bar-error);
    --background-color: var(--color-progress-bar-error-background);
  }

  .checking,
  .metadata,
  .busy {
    --progess-color: var(--color-progress-bar-metadata);
    --background-color: var(--color-progress-bar-metadata-background);
  }
</style>
