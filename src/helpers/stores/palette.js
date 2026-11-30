import config from '~helpers/configHelper';
import { writable } from 'svelte/store';
import { PALETTES, DEFAULT_PALETTE } from '~helpers/constants/palettes';

const LOCAL_STORAGE_KEY = 'palette';

const isKnown = (id) => PALETTES.some((palette) => palette.id === id);

function getConfiguredValue() {
  const stored = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  if (isKnown(stored)) return stored;
  if (isKnown(config.PALETTE)) return config.PALETTE;
  return DEFAULT_PALETTE;
}

// Applied straight away rather than from a component, so the first paint
// already uses the chosen palette
function apply(id) {
  document.documentElement.dataset.palette = id;
  const { themeColor } = PALETTES.find((palette) => palette.id === id);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', themeColor);
}

function createPaletteStore() {
  const initial = getConfiguredValue();
  apply(initial);
  const { subscribe, set } = writable(initial);

  return {
    subscribe,
    set: (id) => {
      if (!isKnown(id)) {
        throw new Error(`Unknown palette: ${id}`);
      }
      window.localStorage.setItem(LOCAL_STORAGE_KEY, id);
      apply(id);
      set(id);
    },
  };
}

export const palette = createPaletteStore();
