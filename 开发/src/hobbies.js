import {outfitsA} from './outfit-a.js';
import {outfitsB} from './outfit-b.js';
import {gearOutfits} from './outfit-gear.js';
import {leadOutfits} from './outfit-c.js';
import {groupLead} from './hobby-leads.js';
import {groupA} from './hobby-a.js';
import {groupB} from './hobby-b.js';

// Keys are the Heimdall archive names. The seven receivers have no idle set.
// Never infer a persona by stripping the outfit prefix (e.g. cnita / rnita).
export const hobbies=Object.freeze({...groupLead,...groupA,...groupB});
export const variants=['habitOne','habitTwo','habitThree','habitFour'];

// These are complete performances for a skin, never a relabelled set.
export const outfits=Object.freeze({...leadOutfits,...outfitsA,...outfitsB,...gearOutfits});
export function habitsFor(role,id){
  if(!Object.hasOwn(hobbies,role))return [];
  return Object.hasOwn(outfits,id)?outfits[id]:hobbies[role];
}
