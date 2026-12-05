// The five card layouts and the N-up grid for each paper.
//   w, h   the cut size of one card, in mm
//   em     how many text units (em) the card is wide (or, for the strip, tall).
//          The card font size is that side divided by em, so every card keeps its proportions.
// Cards touch each other: one cut along each grid line. Crop marks sit in the margin.

export const MARGIN = 10; // least margin around the grid, in mm; the marks live here
export const MARK_GAP = 2.5; // space between a card corner and the start of its mark
export const MARK_LEN = 3.5; // length of one mark

export const LAYOUTS = {
  talker: { id: 'talker', name: 'Shelf talker', w: 90, h: 120, em: 25, by: 'w', note: 'Tall card with the staff note. For shelf-edge clips and stands.' },
  'tag-l': { id: 'tag-l', name: 'Price tag, large', w: 60, h: 85, em: 22, by: 'w', note: 'Name, maker, size, price and unit price.' },
  'tag-m': { id: 'tag-m', name: 'Price tag, medium', w: 45, h: 60, em: 20, by: 'w', note: 'Name, size, price and one tag.' },
  'tag-s': { id: 'tag-s', name: 'Price tag, small', w: 30, h: 40, em: 18, by: 'w', note: 'Name and price only.' },
  strip: { id: 'strip', name: 'Shelf-edge strip', w: 95, h: 25, em: 7.5, by: 'h', note: 'Landscape strip: name, tag, unit price and price.' },
};
export const LAYOUT_IDS = Object.keys(LAYOUTS);
export const DEFAULT_LAYOUT = 'talker';

/** The font size of a card, in mm. */
export const fontMm = (l) => (l.by === 'h' ? l.h : l.w) / l.em;

/** The grid for a layout on a paper: columns, rows, and the top-left corner, all in mm. */
export function grid(layout, paper) {
  const cols = Math.max(1, Math.floor((paper.w - 2 * MARGIN) / layout.w + 1e-9));
  const rows = Math.max(1, Math.floor((paper.h - 2 * MARGIN) / layout.h + 1e-9));
  return {
    cols,
    rows,
    per: cols * rows,
    x0: (paper.w - cols * layout.w) / 2,
    y0: (paper.h - rows * layout.h) / 2,
  };
}
