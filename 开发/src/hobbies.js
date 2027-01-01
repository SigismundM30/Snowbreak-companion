import {outfitsA} from './outfit-a.js';
import {outfitsB} from './outfit-b.js';
import {gearOutfits} from './outfit-gear.js';
import {leadOutfits} from './outfit-c.js';
import {groupLead} from './hobby-leads.js';
import {groupA} from './hobby-a.js';
import {groupB} from './hobby-b.js';

import {clorinaOutfits} from './idle-clorina.js';
import {vidyaOutfits} from './idle-vidya.js';
import {haruOutfits} from './idle-haru.js';
// Keep archive keys unchanged when replacing a receiver.
// Never infer a persona by stripping the outfit prefix (e.g. cnita / rnita).
export const hobbies=Object.freeze({...groupLead,...groupA,...groupB,
  克罗瑞纳:clorinaOutfits.rclorina,薇蒂雅:vidyaOutfits.rvidya,妮塔:vidyaOutfits.rnita,
  晴:haruOutfits.rharu,胧嫣:haruOutfits.rlongyan});
export const variants=['habitOne','habitTwo','habitThree','habitFour'];

// These are complete performances for a skin, never a relabelled set.
export const outfits=Object.freeze({...leadOutfits,...outfitsA,...outfitsB,...gearOutfits,...clorinaOutfits,...vidyaOutfits,...haruOutfits});
export function habitsFor(role,id){
  if(!Object.hasOwn(hobbies,role))return [];
  return Object.hasOwn(outfits,id)?outfits[id]:hobbies[role];
}
