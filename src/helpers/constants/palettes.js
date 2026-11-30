// Color palettes offered in the settings. The theme tokens for each live in
// styles/app.css (twilight) and styles/palettes.css (the rest); `swatches`
// are the source colors, shown in the picker, and `themeColor` is the
// browser's toolbar color.
export const PALETTES = [
  {
    id: 'twilight',
    label: 'Twilight',
    swatches: ['#4770F0', '#9FDFA8', '#EEB381', '#7FA3A4', '#491268'],
    themeColor: '#4770F0',
  },
  {
    id: 'rosewood',
    label: 'Rosewood',
    swatches: ['#8F6779', '#ADCBBA', '#D4A49C', '#585552', '#5C3028'],
    themeColor: '#8F6779',
  },
  {
    id: 'lagoon',
    label: 'Lagoon',
    swatches: ['#499E99', '#AEA742', '#6F3438', '#DCEFEE', '#102322'],
    themeColor: '#499E99',
  },
];

export const DEFAULT_PALETTE = PALETTES[0].id;
