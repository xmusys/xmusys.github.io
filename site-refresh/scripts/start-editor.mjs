import {mkdir} from 'node:fs/promises';
import {refreshRoot,copyTeamImages} from './legacy-content.mjs';
import path from 'node:path';
await mkdir(path.join(refreshRoot,'assets/images/team'),{recursive:true});
await copyTeamImages(path.join(refreshRoot,'assets/images/team'));
process.env.EDITOR_PORT=process.env.EDITOR_PORT||'4181';
await import('./build_c.mjs');
await import('./editor.mjs');
