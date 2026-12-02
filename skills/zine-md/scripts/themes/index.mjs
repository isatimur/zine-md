// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import punk from './punk.mjs';
import riso from './riso.mjs';
import comic from './comic.mjs';
import chapbook from './chapbook.mjs';
import field from './field.mjs';

export const THEMES = Object.fromEntries([punk, riso, comic, chapbook, field].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'riso';
