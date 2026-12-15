<script>
  import Logo from './Logo.svelte';
  import Graph from '~components/Graph';
  import Filters from '~components/Filters';
  import DiskUsage from '~components/DiskUsage';
  import clickOutside from '~helpers/actions/clickOutside';
  import { panel, isMobile } from '~helpers/stores';

  const hidePanelOnMobile = () => {
    if (!$isMobile) return;

    panel.close();
  };
</script>

<div class="panel" use:clickOutside={hidePanelOnMobile}>
  <header
    class="flex h-13 items-center gap-2.5 border-b border-sidebar-border px-4 text-[17px] font-semibold tracking-tight text-foreground"
  >
    <span class="block size-7" aria-hidden="true"><Logo /></span>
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

  @media (max-width: 700px) {
    .panel {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 2;
      box-shadow: 8px 0 24px #10193324;
    }
  }
</style>
