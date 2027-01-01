import {pmxRigs} from './pmx-rigs.js';
// Original highlight, hair, lowlight, outline and chin height in the 256-unit rig.
export const looks={
 qlyfe:'f6f1ff ccc8ee 928fc0 413d75 147',
 qfenny:'ffe4a4 f7b46a d47e45 87452f 148',
 qchenxing:'fff7f4 e7d5cf bda198 693735 161',
 qkatya:'738ace 435b99 243d80 1b2a62 161',
 qmarian:'ffd7cb efa19b c06d6d 883f48 148',
 qacacia:'faf8ff c9d3ff 8793de 28266f 149',
 qmia:'ffcfcb f18a89 b7535f 6a2738 148',
 qyao:'ae7265 6b3936 432326 301418 151',
 qtess:'ffcf83 f87c52 bb4c39 75353a 148',
 qsiris:'72728d 45455e 222842 11162e 151',
 qeatchel:'b6a7e5 8276ad 574b89 2b2363 150',
 qenya:'ffb7ee e17bc8 ae4ca8 682256 151',
 cfenny:'ffe191 f5b352 c77228 713b2b 155',
 cchen:'f5f2ff c7bfe3 8d83ae 453c61 146',
 ckatya:'727587 3e4154 252c3f 161c29 144',
 cfritia:'ffd3d5 fe8c9e c34a62 772835 146',
 ccherno:'fffafa f2dbe0 b08c95 412f3a 145',
 cmauxir:'9c8681 584b4c 3c3436 241f29 144',
 cbubu:'fff0ee e6bdbd c26868 543641 155',
 cnita:'faf5f2 dccfca a89393 443642 153',
 cmarian:'f2c6a1 cd8d69 955239 572e25 139',
 cyao:'986661 623d3b 422827 301d22 139',
 ctess:'ef8c81 b74739 8f2b24 541f1e 145',
 cyao2:'936667 674341 41272b 30191f 141',
 cacacia:'faf5ff c7c3e3 948fb7 4d4467 140',
 cacacia2:'faf5ff c7c3e3 948fb7 4d4467 140',
 clyfe2:'e7efff bacdff 718bd4 303b63 138',
 cmarian2:'ffe3c4 c69d87 996e60 573636 144',
 cenya:'ca9aac 946385 623d61 352337 141',
 cfenny2:'ffed96 f9bd4f d58227 8b4919 140',
 cacacia3:'f8f3ff cec4db 9989a9 4e3e60 148',
 cfritia2:'ffd5e3 fe87a9 d24073 802840 148'
};

for(const [id,rig] of Object.entries(pmxRigs))looks[id]=rig.hair;
