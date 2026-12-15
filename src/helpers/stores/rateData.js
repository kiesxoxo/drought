import { writable } from 'svelte/store';
import { torrents } from '~helpers/stores/torrents';

function createRateData() {
  // Stretch the observed history across the graph while it fills up.
  // Padding with zeros would report idle time before the app was open.
  const dataPoints = 60;
  const { subscribe, update, set } = writable({
    upload: [],
    download: [],
    timestamps: [],
  });

  torrents.totalRate.subscribe(({ upload, download }) => {
    update((history) => ({
      upload: [...history.upload, upload].slice(-dataPoints),
      download: [...history.download, download].slice(-dataPoints),
      timestamps: [...history.timestamps, Date.now()].slice(-dataPoints),
    }));
  });

  return {
    subscribe,
    update,
    set,
  };
}
export const rateData = createRateData();
