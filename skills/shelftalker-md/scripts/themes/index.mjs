// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import kraft from './kraft.mjs';
import chalk from './chalk.mjs';
import market from './market.mjs';
import minimal from './minimal.mjs';
import rustic from './rustic.mjs';

export const THEMES = Object.fromEntries([kraft, chalk, market, minimal, rustic].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'kraft';
