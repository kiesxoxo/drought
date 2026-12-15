import { writable } from 'svelte/store';

function createFiltersStore() {
  const initial = {
    search: null,
    status: null,
    label: null,
    tracker: null,
    priority: null,
  };
  const { subscribe, set, update } = writable({ ...initial });

  return {
    clear: () => set({ ...initial }),
    subscribe,
    set,
    update,
  };
}
export const filters = createFiltersStore();
