<script>
  import Graph from '~components/Graph';
  import Filters from '~components/Filters';
  import DiskUsage from '~components/DiskUsage';
  import clickOutside from '~helpers/actions/clickOutside';
  import { panel } from '~helpers/stores';

  const hidePanelOnMobile = () => {
    if (window.outerWidth > 550) return;

    panel.close();
  };
</script>

<div class="panel" use:clickOutside={hidePanelOnMobile}>
  <header
    class="flex h-11 items-center gap-2 border-b px-4 text-sm font-semibold text-sidebar-foreground"
  >
    <!-- images/drought.svg, inlined so it takes the palette's colors -->
    <svg viewBox="0 0 64 64" class="logo size-5" aria-hidden="true">
      <defs>
        <linearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style="stop-color: var(--logo-from)"></stop>
          <stop offset="1" style="stop-color: var(--logo-to)"></stop>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#logo-bg)"></rect>
      <path
        d="M32 9.5C27 16.5 16.5 29 16.5 39.5a15.5 15.5 0 0 0 31 0C47.5 29 37 16.5 32 9.5Z"
        style="fill: var(--logo-drop)"
      ></path>
      <g
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        style="stroke: var(--logo-crack)"
      >
        <path d="M30.5 21.5 35 30.5l-6 7 5.5 8-3 8.5" stroke-width="2.6"></path>
        <path d="m29 37.5-5 2.5m10.5 5.5 4.5 2" stroke-width="2"></path>
      </g>
    </svg>
    Drought
  </header>
  <Graph />
  <Filters />
  <DiskUsage />
</div>

<style>
  .panel {
    flex: 0 0 240px;
    width: 240px;
    border-right: 1px solid var(--color-panel-border);
    background: var(--color-app-background);
    overflow-y: auto;
    height: 100dvh;
    -ms-overflow-style: none; /* IE and Edge */
    scrollbar-width: none; /* Firefox */
  }

  .panel::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 550px) {
    .panel {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 2;
    }
  }
</style>
