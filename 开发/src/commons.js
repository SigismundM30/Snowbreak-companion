import {sharedA} from './shared-a.js';
import {sharedB} from './shared-b.js';
import {sharedC} from './shared-c.js';
import groups from '../../运行版源码/app/snow-menu/shared-catalog.cjs';
export const programs=Object.freeze(Object.fromEntries([...sharedA,...sharedB,...sharedC].map(r=>[r.key,r])));
export const commonWords=groups.flatMap(g=>g.items.map(r=>r.key==='swingDance'?'dance':r.key))
  .filter(key=>['stretch','dance','cube'].includes(key)||Object.hasOwn(programs,key));
