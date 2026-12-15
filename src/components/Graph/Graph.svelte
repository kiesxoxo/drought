<script>
  import { scaleLinear } from 'd3-scale';
  import { line, area, curveMonotoneX } from 'd3-shape';
  import { max } from 'd3-array';
  import { rateData, session, torrents } from '~helpers/stores';
  import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
  import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
  import Bytes from '~components/Graph/Bytes.svelte';
  import SpeedLimit from '~components/Graph/SpeedLimit.svelte';
  import { relativeTime } from '~helpers/timeHelper';
  import { getSize } from '~helpers/sizeHelper';
  import {
    SESSION_COLUMN_UNITS,
    SESSION_COLUMN_UNITS_SPEED,
  } from '~helpers/constants/columns';

  const width = 240;
  const height = 96;
  const baseline = height - 8;
  const graphTop = 10;
  const totalRateStore = torrents.totalRate;

  let mouseX = $state(0);
  let hovering = $state(false);

  const xScale = $derived(
    scaleLinear()
      .domain([0, $rateData.download.length - 1])
      .range([0, width])
  );

  const yScale = $derived(
    scaleLinear()
      .domain([
        0,
        max($rateData.download, (dataPoint, index) =>
          Math.max(dataPoint, $rateData.upload[index])
        ) || 1,
      ])
      .range([baseline, graphTop])
  );

  const linePath = $derived(
    line()
      .x((dataPoint, index) => xScale(index))
      .y(yScale)
      .curve(curveMonotoneX)
  );

  const areaPath = $derived(
    area()
      .x((dataPoint, index) => xScale(index))
      .y0(baseline)
      .y1(yScale)
      .curve(curveMonotoneX)
  );

  // Speed and dot position at the hovered point, interpolated between samples
  const inspect = (data) => {
    if (!hovering) {
      return { circleTransform: undefined, speed: null, timestamp: null };
    }
    const hoverPoint = Math.min(data.length - 1, xScale.invert(mouseX));
    const upperSpeed = data[Math.ceil(hoverPoint)];
    const lowerSpeed = data[Math.floor(hoverPoint)];
    const speed = lowerSpeed + (upperSpeed - lowerSpeed) * (hoverPoint % 1);

    return {
      circleTransform: `translate(${xScale(hoverPoint)},${yScale(speed)})`,
      speed,
      timestamp: $rateData.timestamps[Math.round(hoverPoint)],
    };
  };

  const uploadPoint = $derived(inspect($rateData.upload));
  const downloadPoint = $derived(inspect($rateData.download));

  const formatSpeed = (speed) =>
    getSize(speed, {
      isSpeed: true,
      perSize: $session[SESSION_COLUMN_UNITS]?.[SESSION_COLUMN_UNITS_SPEED],
    });

  const displayUpload = $derived(
    formatSpeed(uploadPoint.speed ?? $totalRateStore.upload)
  );
  const displayDownload = $derived(
    formatSpeed(downloadPoint.speed ?? $totalRateStore.download)
  );

  const handleMouseMove = (event) => {
    hovering = true;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX = Math.min(
      width,
      Math.max(0, ((event.clientX - rect.left) / rect.width) * width)
    );
  };

  const handleMouseLeave = () => {
    hovering = false;
  };
</script>

<div class="rates">
  <div class="rate rate--download">
    <span class="direction"
      ><ArrowDownIcon class="icon" strokeWidth={2.5} /> Download</span
    >
    <div class="data">
      <div class="speed speed--download">
        {displayDownload.value}
        <span class="speed__size">{displayDownload.size}</span>
      </div>
      <Bytes direction="download" hidden={hovering} />
      <SpeedLimit direction="download" hidden={hovering} />
    </div>
  </div>
  <div class="rate rate--upload">
    <span class="direction"
      ><ArrowUpIcon class="icon" strokeWidth={2.5} /> Upload</span
    >
    <div class="data">
      <div class="speed speed--upload">
        {displayUpload.value}
        <span class="speed__size">{displayUpload.size}</span>
      </div>
      <Bytes direction="upload" hidden={hovering} />
      <SpeedLimit direction="upload" hidden={hovering} />
    </div>
  </div>
  <div class="timestamp" class:hidden={!hovering}>
    {relativeTime(uploadPoint.timestamp)}
  </div>
</div>

<svg
  class="graph"
  viewBox="0 0 {width} {height}"
  aria-label="Download and upload speeds"
  onmousemove={handleMouseMove}
  onmouseleave={handleMouseLeave}
>
  <defs>
    <linearGradient id="gradient--upload" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop class="top upload" offset="0%"></stop>
      <stop class="bottom upload" offset="100%"></stop>
    </linearGradient>
    <linearGradient id="gradient--download" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop class="top download" offset="0%"></stop>
      <stop class="bottom download" offset="100%"></stop>
    </linearGradient>
  </defs>
  {#each [0, 1, 2, 3] as tick (tick)}
    {@const y = baseline - ((baseline - graphTop) * tick) / 3}
    <line
      x1="0"
      x2={width}
      y1={y}
      y2={y}
      stroke="var(--sidebar-border)"
      stroke-dasharray="3 4"
    ></line>
  {/each}
  <path
    class="area area--download"
    fill="url(#gradient--download)"
    d={areaPath($rateData.download)}
  ></path>
  <path
    class="area area--upload"
    fill="url(#gradient--upload)"
    d={areaPath($rateData.upload)}
  ></path>
  <path class="line line--download" d={linePath($rateData.download)}></path>
  <path class="line line--upload" d={linePath($rateData.upload)}></path>
  <circle
    r="2.5"
    class="circle circle--download"
    class:circle--active={hovering}
    transform={downloadPoint.circleTransform}
  ></circle>
  <circle
    r="2.5"
    class="circle circle--upload"
    class:circle--active={hovering}
    transform={uploadPoint.circleTransform}
  ></circle>
</svg>

<style>
  .rates {
    position: relative;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    font-size: 12px;
    padding: 16px 16px 4px;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }

  .rate--download {
    color: var(--color-download);
  }

  .rate--upload {
    color: var(--color-upload);
  }

  .direction {
    display: flex;
    align-items: center;
    gap: 4px;
    font-weight: 550;
  }

  .direction :global(.icon) {
    width: 14px;
    height: 14px;
  }

  .data {
    display: grid;
    grid-template:
      'speed speed' auto
      'bytes limit' auto / max-content max-content;
    align-items: center;
    gap: 6px 4px;
    margin-top: 6px;
  }

  .speed {
    grid-area: speed;
    font-size: 21px;
    font-weight: 600;
    letter-spacing: -0.035em;
    white-space: nowrap;
    color: var(--foreground);
  }

  .speed__size {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: normal;
    color: var(--muted-foreground);
  }

  /* Overlaid on the totals so showing it never shifts the layout */
  .timestamp {
    position: absolute;
    bottom: 4px;
    left: 0;
    right: 0;
    z-index: 1;
    pointer-events: none;
    color: var(--color-graph-text);
    text-align: center;
  }

  .timestamp.hidden {
    display: none;
  }

  .graph {
    width: 100%;
    border-bottom: 1px solid var(--sidebar-border);
  }

  stop.download {
    stop-color: var(--color-progress-bar-download);
  }

  stop.upload {
    stop-color: var(--color-progress-bar-upload);
  }

  stop.top {
    stop-opacity: 0.24;
  }

  stop.bottom {
    stop-opacity: 0;
  }

  .line {
    stroke-opacity: 0.9;
    stroke-width: 1.8px;
    fill: transparent;
  }

  .line--upload {
    stroke: var(--color-progress-bar-upload);
  }

  .line--download {
    stroke: var(--color-progress-bar-download);
  }

  .circle--download {
    fill: var(--color-progress-bar-download);
  }

  .circle--upload {
    fill: var(--color-progress-bar-upload);
  }

  .circle {
    transition: opacity 0.2s;
    opacity: 0;
  }

  .circle--active {
    opacity: 1;
  }
</style>
