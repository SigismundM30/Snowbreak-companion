import {volume,regalia,bindRoots,bandSurface} from './head-regalia.js';
import {drawCap,releaseCap} from './headgear-cap.js';
import {mount,repair,blueBand,bandArc} from './head-mounts.js';
import {diadem} from './diadem.js';
import {spectacles,smooth} from './heading.js';
// Native accessory cut-outs. All coordinates, including pivots, refer to the
// original 256-unit art, before turning the head. The optional colour and
// backing contour restore only the material hidden under a moving piece.
const R=3;
const {min,max,abs,sin,cos,PI,exp,sqrt}=Math;
const clamp=(x,a=-1,b=1)=>min(b,max(a,x));
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const part=(x,y,kind,path,fill='',back='',strength=1)=>({x,y,kind,path,fill,back,strength});
// Pieces below the cheek also overlap the independently drawn coat.
const long=(...args)=>({...part(...args),long:true});
const styles={
  ...regalia(part),
  qlyfe:[
    part(173,82,'bow','M172 81 Q174 64 188 63 Q199 66 194 78 Q200 84 192 94 Q181 94 172 84Z','dadaf1','M170 74 Q184 78 193 100 L162 102Z'),
    part(174,86,'ribbon','M171 87 L176 83 Q188 92 194 102 Q196 111 183 115 Q187 102 173 91 L177 99 L166 97 Z','e1e3fe cfd0fc','',.88),
    part(161,70,'rose','M132 56 Q135 55 147 57 Q156 45 168 54 Q181 54 182 71 L179 77 L181 83 L174 91 L166 88 Q154 85 149 78 L149 71 L137 70Z','d6d4fa e8e9ff','M135 56 Q158 41 185 77 L180 95 L138 92Z'),
    part(78,79,'rose','M60 83 Q58 65 88 59 Q79 79 71 96 L59 93Z','e1e3fe','M66 97 Q77 57 94 59 L95 89Z')
  ],
  qfenny:[
    part(109,40,'halo','M68 8 H149 V37 H132 L130 39 L117 39 L112 41 L109 44 L94 46 L92 50 H68Z')
  ],
  qchenxing:[
    part(121,75,'bead','M118 75 H124 L125 97 L116 97 Z','e4d6d1'),
    part(84,94,'drop','M81 93 H87 L89 120 Q82 122 75 118 Z','e9dfdc','',.90),
    part(164,94,'drop','M161 93 H166 L172 121 Q166 124 158 121 Z','e6d8d6','',.94),
    long(60,120,'drop','M58 118 L64 120 Q62 137 66 157 H45 V143 L56 123 Z'),
    long(190,120,'drop','M186 119 L193 118 L206 146 V159 H184 Q188 132 186 119 Z')
  ],
  qkatya:[
    part(156,78,'bead','M153 77 H159 L162 93 L150 94 Z','384577 405084','',1.18),
    long(94,151,'drop','M91 150 L97 150 L101 169 L92 171 L89 167 Z','65bce1 bfcaf3','',.85),
    long(167,152,'drop','M164 151 H170 L173 171 H160 Z','549ac6 bbc7ef','',.85)
  ],
  qmarian:[
    part(176,98,'drop','M173 96 H181 L183 120 H171 Z','eea099 d9908d'),
    part(94,54,'curl','M71 17 H138 V38 L113 39 L102 47 L101 57 L85 59 L69 53Z','f9aa9f','M68 71 Q94 46 129 45 L117 69Z'),
    part(157,65,'rose','M135 56 Q141 39 164 43 L197 55 L199 92 L181 101 L167 97 L159 76 L144 75 L134 66 Z','ffc6b5 f9a69e','M129 48 Q164 49 190 97 L173 104 L136 83Z')
  ],
  qacacia:[
    part(99,49,'curl','M76 10 H137 V38 L111 40 L107 51 L96 53 L93 51 H76Z','f6f3ff','M82 62 Q104 44 133 44 L132 67Z'),
    part(180,100,'bead','M176 97 L184 96 L191 124 L179 125 Z','dadbf6 b7bfed','',.83),
    part(169,76,'rose','M121 52 Q132 48 143 55 L159 58 L170 43 L196 63 L192 102 L180 102 L168 96 L157 89 L157 83 L149 82 L148 75 L134 68Z','eeeeff b6bdef','M130 42 Q179 45 186 107 L151 101 L115 65 Z')
  ],
  qmia:[
    part(92,59,'ear','M57 12 H119 V39 Q96 45 77 71 L66 62 H57Z'),
    part(173,59,'ear','M146 12 H211 V65 H194 Q172 42 146 40Z'),
    part(65,92,'ribbon','M50 94 L67 91 L63 112 L49 111 Z','ef8a95','M64 91 L74 91 L74 116 L61 114Z',.67),
    part(196,95,'ribbon','M191 94 L204 95 L215 111 L193 117Z','ec8d91','M181 89 H194 L198 120 L180 120Z',.59),
    part(70,78,'rose','M46 78 Q52 70 63 70 L68 59 L79 60 L82 75 L68 97 L52 98 Z','f3a3a6 e98585','M57 113 Q66 67 86 59 L92 99Z'),
    part(193,78,'rose','M173 75 L184 57 L199 58 L218 72 V93 L198 101 L184 93 L182 86Z','f3a3a6 e98585','M174 56 Q204 85 202 104 L171 109Z')
  ],
  qyao:[
    part(130,76,'bead','M122 76 H137 L140 89 Q130 94 119 89Z','592e2b 663131','',.95),
    part(71,91,'drop','M61 92 L73 91 L75 123 Q67 126 61 122Z','50282b 582f2e','M74 84 Q68 108 71 123 L93 128 L93 82Z',.75),
    part(198,91,'drop','M194 90 L207 92 V125 H194Z','603230 502928','M181 81 L194 83 Q197 107 195 123 L181 125Z',.75),
    part(80,88,'bead','M76 88 L82 86 L82 105 L74 105 Z','603231'),
    part(185,89,'bead','M181 88 H188 L190 106 H180Z','603231'),
    long(85,141,'pendant','M81 141 H89 V159 H81Z','4d2827 683331'),
    long(180,141,'pendant','M175 140 H184 L185 159 H176 Z','4d2827 633433')
  ],
  qtess:[
    part(136,53,'pin','M126 45 Q112 52 122 69 Q133 75 145 67 L145 61 L135 61 L133 53 Z','d96a4f e87756','',.67),
    long(193,115,'drop','M189 116 Q197 113 199 125 L199 151 Q199 156 196 156 L196 164 Q191 168 190 163 L191 149 L190 126 Z','ecd7e3 e7d7e3','',.7),
    part(130,37,'curl','M131 20 L134 12 H161 V31 L144 28 L137 31 L130 39 L127 31Z','e87a62','M114 37 Q129 20 149 31 L149 45Z',.87)
  ],
  qsiris:[
    part(185,89,'drop','M182 87 H190 V115 H181Z','263047 21253d','',.86),
    long(190,90,'ribbon','M189 87 Q197 102 204 116 L214 126 L216 151 H200 L193 131 L191 114Z','232b44 161d34','M184 81 Q201 98 203 114 L195 134 H174Z',.68),
    part(149,88,'pin','M137 96 L140 85 L158 80 L157 89 L151 97Z','32304a 22213a'),
    part(169,64,'tie','M163 66 Q163 59 170 59 L199 73 L201 77 L182 93 L178 88Z','282c49')
  ],
  qeatchel:[
    part(91,65,'ear','M62 39 H88 L106 51 Q86 60 78 75 L64 77 Z'),
    part(172,65,'ear','M157 52 L185 35 H202 V74 H180 Q172 61 157 55Z'),
    part(121,55,'curl','M99 7 H156 V40 L128 41 Q120 45 126 56 Q111 57 104 50 L99 44Z','eeeaff','M100 54 Q127 42 151 47 L147 63Z'),
    part(72,78,'puff','M57 83 L66 74 Q78 68 85 77 Q89 85 81 92 Q78 98 57 97Z','eae8ff','M69 74 L91 72 L92 104 L66 99Z'),
    part(185,78,'puff','M168 82 Q173 69 192 72 L207 77 L209 101 Q181 104 170 96 Z','856da7','M165 74 L197 73 L196 103 L163 105Z'),
    part(98,74,'pin','M88 82 Q90 72 101 65 Q109 63 106 69 L95 85 Q87 87 88 82Z','f4f1ff'),
    part(158,74,'pin','M148 67 Q151 60 158 64 Q165 68 168 80 Q169 86 159 85Z','8d76ad')
  ],
  qenya:[
    part(150,56,'cap','M113 10 H205 V58 L188 59 L176 68 Q145 44 117 49 L113 47Z','de85c6','M117 60 Q148 46 183 71 L173 84 L105 65Z',.65),
    part(175,73,'ribbon','M171 68 L188 60 H221 V128 L201 130 L192 111 L181 102 L177 90 Z','b65896','M161 58 Q183 66 189 90 Q193 107 182 124 L156 116Z',.62),
    part(164,88,'pin','M146 79 L165 73 L168 82 L177 83 L178 94 L172 95 L175 101 L161 105 L156 100 L149 101 L145 92 L152 88Z','e77ad0 ce62ae')
  ],
  cfenny:[
    long(86,139,'bell','M75 144 Q81 133 93 139 Q98 143 96 153 L93 158 L93 176 H78 L79 156 Q74 152 75 141 Z','ebb355','M74 135 Q83 142 101 139 L99 145 L77 143 Z'),
    long(173,139,'bell','M162 145 Q166 134 180 138 Q187 144 182 153 L180 156 L181 176 H167 L166 155 Q161 151 162 141 Z','e6a654','M159 135 Q171 141 186 137 L184 143 L159 145 Z'),
    part(114,48,'horn','M100 21 H120 L122 46 L119 49 Q112 43 104 47 L100 42Z'),
    part(151,48,'horn','M138 20 H164 L156 46 Q149 42 143 49 L140 47 L137 38Z')
  ],
  cchen:[
    part(128,64,'glasses','M94 63 L100 57 Q118 53 125 58 Q129 59 133 57 Q149 54 157 58 L161 61 L161 66 L155 68 Q135 70 131 64 L125 64 Q122 70 101 68 L94 66 Z','d4ccec cfc7e7')
  ],
  ckatya:[
    part(155,53,'pin','M137 37 L151 41 L157 48 L162 48 L166 54 L174 73 L158 58 L151 57 L146 53 Z','414358 30394d','',.44),
    long(91,134,'pendant','M88 133 L94 134 L99 170 L90 170 Z','282938 39384a'),
    long(165,142,'pendant','M161 142 L168 142 L167 170 H158 Z','282938 363846')
  ],
  cfritia:[
    part(106,52,'ear','M90 22 H116 V48 L109 53 L94 49Z'),
    part(152,52,'ear','M140 21 H166 L164 49 L148 53 L139 49Z')
  ],
  ccherno:[
    part(86,84,'bow','M71 81 L85 74 L88 81 L79 102 L69 89 Z','eddadd','M80 78 L96 76 L90 106 L76 100Z'),
    part(180,81,'bow','M177 78 L185 74 L199 82 L194 92 L198 109 L183 114 L178 97 Z','f1dce1','M170 70 L184 77 L191 116 L168 117Z')
  ],
  cmauxir:[
    part(105,57,'ear','M83 24 H118 L117 43 L113 53 Q102 57 91 68 H83Z'),
    part(157,57,'ear','M143 39 L148 23 H184 L176 62 L174 68 Q161 54 145 52 Z'),
    part(129,51,'rosette','M116 51 Q116 45 122 44 Q129 37 136 43 Q143 43 142 51 Q143 55 140 57 Q139 62 132 61 Q120 64 117 57 Z')
  ],
  cbubu:[
    part(126,67,'ear','M92 20 H131 V68 L119 62 L96 62 Z'),
    part(134,67,'ear','M132 20 H167 V62 L146 63 L132 69Z'),
    part(129,75,'bowKnot','M108 70 Q109 64 116 65 L129 71 L141 65 Q153 63 149 79 Q148 86 139 83 L146 91 L139 97 L129 81 L120 98 L110 92 L117 84 Q106 87 108 70 Z'),
    part(91,83,'bun','M70 57 H106 L110 69 Q101 74 96 81 Q88 93 85 108 L81 131 L67 128 L78 108 L70 100Z'),
    part(172,83,'bun','M156 69 L161 58 H194 V106 L187 110 L196 128 L183 132 Q180 112 174 98 Q169 79 156 69 Z'),
    part(82,108,'tassel','M67 108 H84 L80 131 L66 128Z'),
    part(182,108,'tassel','M179 108 H195 L197 129 L183 132Z')
  ],
  cnita:[
    part(128,76,'cap','M67 16 H200 L193 69 L176 80 Q129 108 88 83 L80 70 L70 69Z','d3c8c6 c9babc','M78 91 Q95 37 129 39 Q169 38 184 90 L127 111Z',.90)
  ],
  cmarian:[
    part(170,59,'ribbon','M166 58 L174 58 Q195 65 197 78 L185 91 L176 81 L175 88 L161 86Z','d59678','M154 52 L173 59 L177 90 L153 91Z',.89),
    part(162,53,'rose','M138 31 L162 23 L198 33 L201 75 L186 79 L169 62 L154 61 L140 54Z','d79c7b d08c67','M134 31 Q179 35 183 91 L137 92Z')
  ],
  cyao:[
    part(128,60,'cap','M80 27 H175 L173 50 L174 64 Q163 84 129 72 Q93 83 82 66 Z','67403d 623938','M83 54 Q129 29 165 53 L178 84 L80 84Z',.68),
    part(76,103,'muff','M54 89 L68 89 Q69 85 76 84 Q82 83 82 90 Q85 111 86 121 Q83 129 70 126 H54Z'),
    part(179,103,'muff','M172 90 Q174 80 188 87 H198 V125 L186 126 Q174 131 170 122 Q169 110 172 90 Z'),
    part(128,33,'strap','M65 88 Q65 58 81 50 L85 60 Q77 66 78 85 Q74 83 65 88Z M170 59 L174 50 Q189 63 188 87 Q182 83 177 85 Q177 70 170 59Z')
  ],
  ctess:[
    part(130,45,'curl','M114 21 H159 V41 L141 40 L136 47 L124 47 L120 40 H114Z','c2574c','M113 48 Q129 39 146 45 L146 56 H114Z'),
    part(155,78,'pin','M148 78 L153 75 L154 70 L158 74 L163 73 L161 78 L163 84 L158 82 L152 85 L152 80Z','c85c4e bb4d40','',.8)
  ],
  cyao2:[
    part(160,68,'pin','M151 64 L166 59 Q169 61 166 66 L155 70 Q150 71 151 64Z M154 71 L168 66 Q173 72 167 74 L157 78 Q153 77 154 71Z','634140 684442','',.83)
  ],
  cacacia:[
    part(111,53,'curl','M92 21 H157 V44 L133 43 L125 44 L118 52 L112 57 L104 56 L99 50 L92 48Z','ede0ef','M96 62 Q113 47 151 48 L146 68Z'),
    part(169,80,'pin','M156 80 L166 68 L178 75 L174 90 L164 91 Z','d4cce1 c6bfe1','',.68),
    part(83,82,'bow','M78 79 L85 78 Q72 103 76 114 L76 126 L60 119 L58 84Z','9798b4 a8a4c7','M84 77 Q76 96 71 122 H93 V77Z',.75),
    part(181,81,'bow','M178 78 L188 79 L206 87 L205 111 L188 128 Q185 101 178 78Z','9798b4 b6b2cb','M179 78 Q194 85 197 126 H169 V78Z',.75)
  ],
  cacacia2:[
    part(116,50,'curl','M97 21 H163 V42 L128 43 L121 51 L111 52 L100 49 Z','e8e1ef','M99 60 Q126 45 156 47 L147 64Z'),
    part(91,79,'bead','M90 76 L95 80 L90 95 L82 97 L82 84 Z','d9d0ec','',.81),
    part(159,76,'bead','M154 76 L161 73 L171 90 L163 95 Z','d7ceec','',.81)
  ],
  clyfe2:[
    part(111,50,'curl','M95 21 H158 V42 L132 42 L120 46 L114 55 L104 53 L94 50Z','d1dbf7','M90 64 Q113 46 149 46 L146 71Z'),
    long(184,103,'ribbon','M182 103 L189 104 L206 115 V155 L185 150 L183 132 L179 130 Q188 116 182 103Z','97a7d5 b5bfe9','M158 86 H180 Q191 119 180 133 L182 151 L151 151 Z',.68),
    part(174,78,'rose','M150 61 L160 56 L159 41 L178 47 L200 51 L204 86 L205 100 L192 113 L181 116 L169 112 L171 88 L162 92 L162 81Z','cadcff a6bded','M149 45 Q179 57 189 90 L184 116 L158 114Z')
  ],
  cmarian2:[
    part(121,65,'ear','M67 21 H131 L127 65 L119 67 L106 55 L94 68 L66 68Z','d4a282','M82 80 Q108 50 129 56 L128 88Z'),
    part(140,65,'ear','M132 18 H183 V60 L160 59 L143 67 L136 67Z','cea589','M132 58 Q155 54 166 77 L133 81Z')
  ],
  cenya:[
    part(188,93,'tuft','M185 60 L220 59 L225 135 L192 134 Q193 117 186 107 Q191 94 185 73 Z','8f5a80','M172 71 Q190 84 195 116 L172 123Z',.85)
  ],
  cfenny2:[
    part(70,81,'bead','M66 80 L73 81 L65 108 L61 109 Q60 107 61 101 Q55 98 64 90Z','f6b349','M65 79 Q66 93 61 100 L61 113 L73 111 L75 80Z',.76),
    part(189,80,'bead','M187 81 L194 79 L201 96 Q197 103 191 99 Z','f8ad41','M178 74 L192 79 L195 105 L180 106Z',.8),
    part(81,61,'rose','M57 79 L62 45 L80 31 L94 36 L103 52 L98 64 L93 77 L80 76 L78 83 L67 85Z','ffc862 f5b542','M66 85 Q74 43 105 39 L114 81 L84 90Z'),
    part(178,61,'rose','M158 43 L168 34 L181 35 L207 51 L202 83 L189 83 L176 77 L168 79 L164 65 L156 59 Z','ffcc65 f6bc4e','M147 37 Q178 39 194 83 L168 88 L153 64Z')
  ],
  cacacia3:[
    part(113,51,'curl','M95 21 H151 V41 L127 43 L119 52 L113 55 L103 52 L95 45Z','eee3f9','M93 68 Q112 46 151 48 L147 65Z'),
    part(168,88,'pin','M157 88 L176 79 L184 99 L165 107Z','d6cbe3 cbc1dd','',.81)
  ],
  cfritia2:[
    part(129,47,'bow','M87 23 H171 L168 51 L163 55 Q129 39 94 55 L88 51 Z','f497ad','M91 67 Q120 36 168 61 L144 78Z',.76),
    part(129,70,'glasses','M88 71 L99 65 L104 54 L116 62 L127 62 L129 65 L132 62 L142 62 L153 54 L160 65 L171 71 L162 80 L161 91 L148 85 L134 87 L134 76 L132 73 L125 73 L124 76 L126 87 L110 85 L98 91 L96 80Z','ffc3cc f79ab8','',.79)
  ]
};

// Crop from the unchanged outfit once. The control hull encloses every curve;
// no readback is needed to discover the bounds of the original artwork.
function geometry(p){
  if(p.mask)return p;
  const X=[],Y=[];
  for(const [,op,values] of p.path.matchAll(/([A-Z])([^A-Z]*)/g)){
    const a=values.match(/\d+/g)||[];
    if(op==='H')X.push(...a);
    else if(op==='V')Y.push(...a);
    else for(let i=0;i<a.length;i+=2){X.push(+a[i]);Y.push(+a[i+1])}
  }
  p.u=min(...X)-1;p.v=min(...Y)-1;
  p.w=max(...X)-p.u+1;p.h=max(...Y)-p.v+1;
  p.mask=new Path2D(p.path);
  if(p.back){
    p.support=new Path2D(p.back);
    p.outside=new Path2D(p.support);p.outside.rect(p.u-2,p.v-2,p.w+4,p.h+4);
  }
  return p;
}
function clearPart(c,p){
  geometry(p);
  if(p.fill){
    const [a,b=a]=p.fill.split(' ');
    const paint=c.createLinearGradient(0,p.v,0,p.v+p.h);
    paint.addColorStop(0,'#'+a);paint.addColorStop(1,'#'+b);
    c.save();
    // source-atop leaves the separate skirt pass and transparent edges clear.
    c.globalCompositeOperation='source-atop';
    if(p.support)c.clip(p.support);
    c.lineWidth=.72;c.strokeStyle=c.fillStyle=paint;c.fill(p.mask);c.stroke(p.mask);
    c.restore();
  }
  if(p.outside||!p.fill){
    c.save();c.globalCompositeOperation='destination-out';
    if(p.outside)c.clip(p.outside,'evenodd');
    c.fillStyle=c.strokeStyle='#000';c.lineWidth=.57;c.fill(p.mask);c.stroke(p.mask);
    c.restore();
  }
}
export function trimHangings(c,id){
  for(const p of styles[id]||[])if(p.long)clearPart(c,p);
}
// The part originally ends at the occluding hairline. Complete the hidden
// ear roots so that a few degrees of tilt cannot open up a transparent seam.
const bases={
  qmia:[
    ['f69ea4','893039','M70 51 L76 78 L120 62 L132 54 Q122 38 105 30 L91 40 Z'],
    ['f69ea4','893039','M156 30 Q139 39 130 55 L165 82 L193 76 L197 46 L171 40 Z']
  ],
  cmauxir:[
    ['f8f4f7','282334','M91 50 L94 74 L133 64 L134 54 Q120 41 107 36 L101 47 Z'],
    ['f8f4f7','282334','M154 36 Q140 42 128 54 L130 65 L172 75 L173 50 L163 45 Z']
  ],
  qeatchel:[
    ['dce4fd','272857','M68 69 Q64 55 78 46 Q101 47 110 64 L94 84 L71 79Z'],
    ['dce4fd','272857','M192 73 Q196 53 190 45 Q177 42 154 55 L149 71 L184 86Z']
  ],
  cfenny:[null,null,['f5b345','763723','M104 41 L108 54 L124 55 L121 47 L111 39Z'],['f5b345','763723','M144 43 L140 54 L155 52 L156 39Z']],
  cfritia2:[['f7a4ba','953851','M97 40 L93 61 L132 68 L166 65 L159 40 L131 45 Z']]
};
function texture(source,parts,index,id){
  const p=geometry(parts[index]);
  const base=bases[id]?.[index];
  const u=p.u-(base?12:0),v=p.v,w=p.w+(base?24:0),h=p.h+(base?17:0);
  const a=document.createElement('canvas');a.width=w*R;a.height=h*R;
  const c=a.getContext('2d');
  c.scale(R,R);c.translate(-u,-v);
  if(id==='cmauxir'&&base){
    // Keep the native mint tips and fade only the inner corner where
    // the rose originally cut into the ear. Complete it behind the ink.
    c.save();c.clip(p.mask);c.drawImage(source,0,0,256,256);c.restore();
    c.globalCompositeOperation='destination-out';
    const blend=c.createLinearGradient(index?151:108,0,index?145:114,0);
    blend.addColorStop(0,'#0000');blend.addColorStop(1,'#000');
    c.fillStyle=blend;c.fillRect(u,v,w,h);
    c.globalCompositeOperation='destination-over';
    const fold=c.createLinearGradient(0,41,0,50);
    fold.addColorStop(0,'#fffdfd');fold.addColorStop(.4,'#fefbfc');
    fold.addColorStop(.57,'#e6dfe9');fold.addColorStop(1,'#d7cfdc');
    const path=new Path2D(base[2]);c.fillStyle=fold;c.strokeStyle='#25202d';c.lineWidth=2;
    c.stroke(path);c.fill(path);
    return {p,index,a,u,v,w,h};
  }
  if(p.kind==='backBow'){
    // Complete only the folds hidden by the lace on the front atlas.
    const dark=id==='rclorina'?'#28212a':'#761725';
    c.strokeStyle=dark;c.fillStyle=id==='rclorina'?'#463f49':'#af2b30';
    c.lineWidth=1.4;
    const wing=new Path2D('M86 44 Q86 37 111 43 Q132 24 138 39 L141 53 Q127 59 114 59 L97 63 L81 74 L72 69 L90 60Z');
    c.fill(wing);c.stroke(wing);c.fillStyle=dark;c.fill(new Path2D('M91 45L112 50 L99 43 L113 46 L130 38 L124 54 L94 57Z'));
  }
  if(p.kind==='trail'&&(id==='rclorina'||id==='cclorina2')){
    c.save();if(p.x<128){c.translate(256,0);c.scale(-1,1)}
    c.fillStyle='#372831';c.strokeStyle='#211825';c.lineWidth=1.3;
    const hang=new Path2D('M171 75 L181 86 L190 136 L178 132Z');c.fill(hang);c.stroke(hang);
    c.fillStyle='#ac282c';c.strokeStyle='#601221';
    const tie=new Path2D('M170 71 L184 86 L185 105 L191 124 L179 121 L171 88 Z');c.fill(tie);c.stroke(tie);c.restore();
  }
  if(base){
    const path=new Path2D(base[2]);c.fillStyle='#'+base[0];c.strokeStyle='#'+base[1];
    c.lineWidth=1.83;c.fill(path);c.stroke(path);
  }
  c.save();c.clip(p.mask);
  c.drawImage(source,0,0,256,256);
  // Adjacent ribbons may share a few pixels near a knot.
  for(let i=index+1;!base&&i<parts.length&&p.kind!=='backBow'&&p.kind!=='trail';i++){
    c.globalCompositeOperation='destination-out';c.fill(geometry(parts[i]).mask);
  }
  c.restore();
  
  if(id==='qeatchel'&&index<2){
    // Close the rim below the original fringe; otherwise a V notch
    // opens between the painted tip and the rear surface at full yaw.
    c.strokeStyle='#24245b';c.lineWidth=2.25;c.lineCap='round';
    c.stroke(new Path2D(index?'M169 48 Q156 52 151 59 L149 70':'M93 48 Q107 53 111 66'));
  }
  return {p,index,a,u,v,w,h};
}

// Exact damped spring for a piecewise-linear input. The damped and undamped
// frequencies are in radians per second. This stays bounded at 4 fps.
function spring(omega,zeta){
  const fall=omega*zeta,rate=omega*sqrt(1-zeta*zeta);
  let x=0,v=0,last=0;
  return (target,dt,reset)=>{
    if(reset){x=last=target;v=0;return 0}
    const velocity=(target-last)/dt;
    const offset=2*zeta*velocity/omega;
    const a=x-last+offset,b=(v-velocity+fall*a)/rate;
    const damp=exp(-fall*dt),s=sin(rate*dt),c=cos(rate*dt);
    const dx=damp*(a*c+b*s);
    x=target-offset+dx;v=velocity-fall*dx+rate*damp*(b*c-a*s);
    last=target;return clamp(target-x,-1.32,1.32);
  };
}
export function inertia(){
  const hard=spring(28,.72),soft=spring(15,.55);
  let last=-1;
  const frame={};
  return (f,yaw)=>{
    const g=f?.gait,now=f?.t;
    const onset=last<0||now<last||now-last>.35;
    const dt=clamp(f?.travelDt||1/60,1/240,.25);
    const a=clamp(g?.weight||0,0,1),run=clamp(g?.run||0,0,1);
    const rate=(f?.motion==='low'?.18:f?.motion==='medium'?.62:1);
    const active=ease(max(abs(yaw),abs(f?.bodyTurn||0),a)/.37);
    const move=(.54+run*.46)*a;
    const phase=(g?.cycle||0)*2*PI;
    const wind=move*yaw;
    // The roots follow the skull first. Hair tips and suspended ornaments
    // keep their previous heading through acceleration and reversal.
    frame.fast=hard(yaw,dt,onset)*active*rate;
    frame.lag=soft(yaw,dt,onset)*active*rate;
    frame.gust=wind*rate;
    frame.wave=move*rate;
    frame.yaw=yaw;frame.phase=phase;
    frame.lift=move*rate*sin(phase*2-1.70);
    frame.sway=move*rate*sin(phase-.45);
    last=now??max(0,last)+dt;
    return frame;
  };
}

// Rebuild the small arcs of scalp normally covered by ears, hats and bows.
// Draw behind the remaining art, so no line is stamped over a visible lock.
const roots={
  qmia:['f9a4ab','863236','M65 91 Q77 55 114 41 Q131 30 150 40 Q188 50 198 91 V101 H65Z'],
  cmauxir:['4c424a','241e27','M89 70 Q104 49 131 50 C159 50 181 59 189 80 Q191 85 192 91 L171 99 H88Z'],
  cbubu:['f8e6e4','282031','M80 132 Q84 65 130 65 Q178 63 185 133 L165 138 H90 Z'],
  qenya:['cc66b2','752350','M109 55 Q142 36 175 53 L191 57 Q193 86 187 118 L165 126 L155 71 L106 63 Z'],
  qeatchel:['e1e5ff','242657','M64 91 Q77 61 110 52 L120 85 L87 93 L65 95Z M153 52 Q183 57 196 77 L198 96 L168 98Z'],
  cfritia:['f99a9f','793c41','M96 58 Q115 42 142 50 L163 61 L94 66Z'],
  cfritia2:['fb98b1','903951','M88 65 Q126 30 167 57 L169 74 H90Z'],
  cmarian2:['e7b692','6b392c','M91 74 Q126 40 163 70 L150 95 H104Z'],
  cyao:['613b3a','3d2827','M71 133 Q61 36 126 32 Q191 31 185 133 L168 135 H81 Z'],
  qyao:['502829','311719','M70 124 L70 108 Q69 95 76 89 L81 132 H71 Z M178 114 L187 89 L194 85 Q200 97 196 124 L188 133 Z'],
  cnita:['dfcfc9','534244','M81 89 Q92 50 128 48 Q162 47 184 84 L141 103 H86 Z'],
  cfenny:['f9e3dc','704835','M69 128 Q67 144 88 143 L95 129Z M164 130 L171 143 Q184 144 188 129Z M102 46 Q112 43 121 49 L124 63 L109 62Z M141 48 Q151 42 157 45 L152 63 L138 58Z'],
  qmarian:['fba89e','914743','M81 67 Q97 48 126 46 L128 73 H85Z'],
  cacacia:['aca9c9','464668','M70 131 Q70 78 91 78 L88 115 L80 130 Z M177 77 Q196 77 198 132 L181 130Z'],
  qsiris:['292c48','151731','M184 80 Q206 97 207 113 L196 118 L195 128 L178 117Z'],
  cenya:['905f83','4e2a43','M175 66 Q193 85 191 107 Q190 113 188 118 H168 L160 64 Z']
};
function scalp(c,id){
  // The antialiased contours outside a cut-out otherwise leave a dark
  // island at the old position when that piece moves away.
  const cut=id==='cmauxir'?'M78 22 H198 V92 H78Z':
    id==='cbubu'?'M55 62 H202 V90 H175 Q157 66 128 68 Q103 68 87 93 H55Z M181 90 H202 V131 L185 132Z M85 87 H60 V125 L79 130Z':
    id==='cyao'?'M55 84 H73 V125 H55 Z M182 84 H200 V125 H182 Z M63 90 Q72 45 88 60 L78 87 Z M178 89 Q179 60 168 59 L174 51 Q188 68 189 88 Z':null;
  if(cut){
    c.save();c.globalCompositeOperation='destination-out';
    if(id==='cmauxir'){
      const fade=c.createLinearGradient(122,56,118,68);
      fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');c.fillStyle=fade;
    }else c.fillStyle='#000';
    c.fill(new Path2D(cut),'nonzero');c.restore();
  }
  const root=roots[id];
  if(root){
    c.save();c.globalCompositeOperation='destination-over';
    const [hair,ink,arc]=root,path=new Path2D(arc);
    c.fillStyle='#'+hair;c.strokeStyle='#'+ink;c.lineWidth=1.8;
    c.fill(path);c.stroke(path);c.restore();
  }
  if(id==='cmauxir'||id==='cbubu'||id==='cyao'){
    c.save();c.globalCompositeOperation='source-atop';
    c.lineWidth=1.18;
    if(id==='cmauxir'){
      c.fillStyle='#493f48';c.fill(new Path2D('M111 53 Q126 50 145 53 L148 61 Q132 63 109 60Z'));
      c.strokeStyle='#281d2b7a';
      c.stroke(new Path2D('M93 68 Q107 54 124 53 M119 53 Q111 55 106 65 M133 54 Q143 54 152 66 M144 54 Q157 57 167 66'));
    }else if(id==='cbubu'){
      const fill=c.createLinearGradient(0,66,0,106);
      fill.addColorStop(0,'#fff3eb');fill.addColorStop(.55,'#f7e4e3');fill.addColorStop(1,'#f7e4e300');
      c.fillStyle=fill;c.fill(new Path2D('M104 71 Q128 62 154 70 Q158 82 150 104 H106 Q102 89 104 71 Z'));
      c.fillStyle='#fffaf4b5';
      c.fill(new Path2D('M112 89 Q115 80 118 83 Q119 87 112 89 M128 87 Q131 80 133 84 Q135 87 128 87 M142 84 Q147 80 146 88 Q143 89 142 84'));
      c.strokeStyle='#a6747c72';
      c.stroke(new Path2D('M83 123 Q88 87 105 77 M177 126 Q175 94 155 77 M166 85 Q178 92 180 115 M89 110 Q91 95 98 90'));
      c.strokeStyle='#a6747c88';
      c.stroke(new Path2D('M95 90 Q99 74 125 68 M109 96 Q109 75 127 68 M119 100 Q117 78 129 68 M133 68 Q146 77 149 102 M140 68 Q161 75 168 92'));
    }else{
      const shade=c.createLinearGradient(0,49,0,86);
      shade.addColorStop(0,'#623a3a');shade.addColorStop(.58,'#653a39');shade.addColorStop(1,'#633c3b00');
      c.fillStyle=shade;
      c.fill(new Path2D('M76 90 L81 71 Q124 26 178 68 L182 89 H76Z'));
      c.strokeStyle='#391e2494';
      c.stroke(new Path2D('M78 123 Q70 84 88 64 M170 65 Q185 88 178 126 M82 83 Q86 71 98 62 M157 55 Q170 67 174 85 M92 72 Q100 51 113 49 M150 49 Q159 56 163 71 M114 49 Q108 52 108 67 M138 48 Q145 56 145 68'));
    }
    c.restore();
  }
  if(id==='cnita'){
    c.save();c.globalCompositeOperation='source-atop';
    c.strokeStyle='#6045479e';c.lineWidth=1.04;
    c.stroke(new Path2D('M79 92 Q88 75 95 72 M163 66 Q177 74 185 88'));
    c.restore();
  }
  if(id==='cfritia2'){
    c.save();c.globalCompositeOperation='source-atop';
    const hair=c.createLinearGradient(0,53,0,94);
    hair.addColorStop(0,'#faa2b6');hair.addColorStop(.44,'#fcacbd');hair.addColorStop(1,'#fa99ae');
    c.fillStyle=c.strokeStyle=hair;c.lineWidth=3.3;
    const lens=styles.cfritia2[1].mask;
    c.fill(lens);c.stroke(lens);
    c.strokeStyle='#bd4d75a9';c.lineWidth=1.11;
    c.stroke(new Path2D('M88 72 Q105 51 124 55 M107 95 Q106 57 125 55 M129 56 Q152 47 170 73 M138 56 Q151 58 150 94'));
    c.strokeStyle='#bd4d7580';
    c.stroke(new Path2D('M113 83 Q116 94 119 96 M126 61 Q129 81 141 88 M158 72 L165 89'));
    c.restore();
  }
  if(id==='cchen'){
    c.save();c.globalCompositeOperation='source-atop';c.clip(styles.cchen[0].mask);
    c.strokeStyle='#726584aa';c.lineWidth=1.12;
    c.stroke(new Path2D('M99 60 Q111 49 128 45 M126 50 Q110 57 108 70 M131 46 Q144 54 149 71 M135 48 Q149 52 159 64'));
    c.strokeStyle='#efeaffb0';c.lineWidth=2.33;
    c.stroke(new Path2D('M105 67 Q110 53 121 52 M139 58 Q143 63 145 68'));
    c.restore();
  }
}
export function headwear(id,source,c,bottom,turn){
  const {column}=turn;
  const parts=styles[id]||[];
  // Retain the uncut, eye-free atlas for the centre of the turn. Some
  // combs have hidden roots, exposed only as the temple comes into view.
  const neutral=document.createElement('canvas');
  neutral.width=c.canvas.width;neutral.height=c.canvas.height;
  neutral.getContext('2d').drawImage(c.canvas,0,0);
  let reveal=1,transition;
  // Ears behind hair, ear jewellery behind the cheek, then the visible
  // ornaments. Each piece belongs to exactly one pass.
  const rear=[],inner=[],outer=[];
  for(let i=0;i<parts.length;i++){
    const p=parts[i];
    const behind=['backBow','foxEar'].includes(p.kind)||p.kind==='horn'||p.kind==='tuft'||(p.kind==='ear'&&id!=='cmarian2'&&id!=='cbubu')||(id==='cfritia2'&&p.kind==='bow');
    const pass=behind?rear:p.kind==='pendant'?inner:outer;
    pass.push(texture(source,parts,i,id));
    if(!p.long)clearPart(c,p);
  }
  scalp(c,id);repair(c,id);bindRoots(c,id);
  if(id==='cmarian'){
    // The wedding lace is an independent back layer. Finish the round
    // contour where the source drawing was hidden under the flower.
    c.save();c.beginPath();c.rect(126,8,99,135);c.clip();
    const edge=new Path2D('M122 31 C157 29 178 61 176 104 Q181 124 166 144 L118 144Z');
    const cut=new Path2D(edge);cut.rect(119,1,135,150);
    c.save();c.clip(cut,'evenodd');c.clearRect(120,1,134,150);c.restore();
    c.clip(edge);
    const col=c.createLinearGradient(147,32,173,113);
    col.addColorStop(0,'#e7af8d');col.addColorStop(.61,'#d58f63');col.addColorStop(1,'#ba7651');
    c.globalCompositeOperation='destination-over';c.fillStyle=col;c.fillRect(119,27,90,118);
    c.globalCompositeOperation='source-over';c.fill(new Path2D('M154 41 Q169 78 168 119 L176 139 H203V32Z'));
    c.strokeStyle='#6a372e';c.lineWidth=2.6;c.stroke(edge);
    c.strokeStyle='#854d3699';c.lineWidth=1.08;c.stroke(new Path2D('M148 45Q168 54 169 115 M159 53Q175 74 172 103'));
    c.restore()
  }
  const band=diadem(c,id,turn);
  // Only two petals are visible behind the fringe in the front art.
  // Complete the side facing the viewer with the suit's other blue rose.
  let bud;
  if(id==='qlyfe'){
    bud=document.createElement('canvas');bud.width=bud.height=34*R;
    const b=bud.getContext('2d');b.scale(R,R);b.translate(-143,-50);
    b.clip(new Path2D('M145 63 Q146 56 153 55 Q156 50 164 53 Q173 52 174 62 Q178 69 171 75 Q165 82 158 81 Q145 79 145 70Z'));
    b.drawImage(source,0,0,256,256);
  }
  const step=inertia();
  let m;
  function draw(c,pic,yaw,f){
    m=step(f,yaw);
    reveal=smooth(abs(yaw)/.21);
    const target=c;
    if(reveal<1){
      if(!transition){
        transition=document.createElement('canvas');
        transition.width=neutral.width;transition.height=neutral.height;
      }
      c=transition.getContext('2d');c.save();c.scale(R,R);
      c.clearRect(0,0,256,transition.height/R);
    }
    band?.behind?.(c,yaw);
    if(id==='cmauxir'&&rear[0].index!==(yaw>0?1:0))rear.reverse();
    if(rear.length)paint(c,rear);
    if(id==='cmarian'&&abs(yaw)>.12){
      c.save();c.translate(turn.center,bottom);c.scale(yaw>0?-1:1,1);
      c.globalAlpha*=smooth((abs(yaw)-.12)/.45);
      const hair=new Path2D('M8 -91C42 -90 61 -65 58 -38Q61 -17 44 6L37 2Q26 12 21 9Q29 3 21 -7L8 -22Z');
      c.fillStyle='#bc7d59';c.strokeStyle='#6b382d';c.lineWidth=1.3;c.fill(hair);c.stroke(hair);c.restore();
    }
    c.drawImage(pic,0,0,256,bottom+1);
    if(id==='cbubu'&&abs(yaw)>.26){
      // The high hairline exposes a short curl below the side of the bow.
      // Fill the silhouette behind the bangs, never paint over the eyes.
      c.save();c.translate(turn.center,0);c.scale((yaw>0?1:-1)*(.72+.28*abs(yaw)),1);
      c.globalCompositeOperation='destination-over';c.globalAlpha*=smooth((abs(yaw)-.26)/.23);
      c.fillStyle='#f3dbdc';c.strokeStyle='#49313c';c.lineWidth=1.4;
      const edge=new Path2D('M20 74 Q53 72 59 108 Q55 113 47 118 H17Z');
      c.fill(edge);c.stroke(edge);c.restore();
    }
    if(reveal<1){
      // Interpolate premultiplied colour in isolation. Source-over for
      // two half-visible layers would leave the scalp 25% transparent.
      c.globalCompositeOperation='destination-in';
      c.fillStyle='#000';c.globalAlpha=reveal;c.fillRect(0,0,256,transition.height/R);
      c.globalCompositeOperation='lighter';c.globalAlpha=1-reveal;
      c.drawImage(neutral,0,0,256,neutral.height/R);c.restore();
      target.drawImage(transition,0,0,256,transition.height/R);
    }
  }
  function paint(c,pass){
    const {yaw,wave,lag,gust,fast,phase}=m;
    for(const {p,index:i,a,u,v,w,h} of pass){
      const {x,y,kind,strength}=p;
      const side=x<turn.axis?-1:1;
      let arc=turn.scalp(x,yaw),rootY=y;
      const t=abs(yaw),r=t*t;
      let fade=1;
      const far=side*yaw>0;
      const rim=id==='qchenxing'||id==='qyao';
      if(rim&&kind!=='pendant')arc=turn.face(x,yaw);
      const width=clamp((column(x+6,yaw)-column(x-6,yaw))/(12*R),.77,1.16);
      const swing=wave*sin(phase-.92-i*.24);
      const bounce=wave*sin(phase*2-2.38-i*.21);
      let angle=0,dx=0,dy=0,sx=width,sy=1;
      if(kind==='cap'){
        drawCap(c,id,yaw,a,u,v,w,h,x,y);
        continue;
      }
      if(kind==='glasses'){
        spectacles(c,id,yaw,a,u,v,w,h,x,y,turn.center);
        continue;
      }
      switch(kind){
        case 'drop':case 'bead':case 'bell':case 'pendant':{
          const size=kind==='bead'?1.32:kind==='bell'?.82:1;
          angle=size*(.198*gust+.32*lag+.125*swing+.061*bounce*side);
          sx=1+(width-1)*.5;sy+=.024*bounce;
          if(kind==='bell'){
            arc=far?x+10*yaw:x+(turn.center-turn.axis)*t-(x-turn.axis)*.56*r-18*yaw;
            dy=1.66*t;
            // The far bell clears the cheek before the eye reaches it.
            fade=1-smooth((side*yaw-.19)/.33);
            c.save();c.globalAlpha*=fade;c.strokeStyle='#7f4b37';c.lineWidth=2.3;
            c.beginPath();c.moveTo(arc,y-1);c.lineTo(arc,y+6);c.stroke();c.restore();
          }
          if(kind==='pendant')angle*=1.23;
          break;
        }
        case 'horn':
          angle=-.26*yaw-.042*gust-.065*lag+.035*swing-.039*side*bounce;
          sy+=.065*bounce;break;
        case 'ear':case 'curl':
          angle=-.103*gust-.21*lag+.087*swing-.081*side*bounce;
          sy+=side*.024*swing+.052*bounce;
          if(kind==='curl')angle*=1.22;
          if(kind==='ear'&&pass===rear){sx=1+(width-1)*.77;angle*=.85}
          break;
        case 'bow':case 'puff':
          angle=.055*gust+.142*lag+.103*swing+side*.095*bounce;
          dx=-.99*fast-.53*swing;dy=.99*bounce;
          sy+=.045*bounce;
          break;
        case 'tuft':case 'ribbon':
          angle=.172*gust+.268*lag+.119*swing+side*.073*bounce;
          sy+=.039*bounce;
          break;
        case 'halo':
          angle=-.083*gust-.152*lag-.07*swing;
          dx=4.8*yaw-3.6*lag-1.74*swing;
          dy=3.1*bounce-2.18*abs(lag)-4.8*abs(yaw)-1.3*wave;sx=1-.13*yaw*yaw;
          break;
        case 'pin':
          arc=turn.face(x,yaw);
          if(far){
            // A flat pin disappears behind the fringe before its flat
            // projection can run past the forehead silhouette.
            arc-=side*9*t;
          }
          sx=1+(far?-.59:-.085)*r;
          fade=1-smooth((side*yaw-.26)/.34);
          break;
      }
      if(kind==='ear'||kind==='horn'){
        const top=id==='cbubu'||id==='cmarian2';
        const depth=top?23:id==='cfenny'?28:id==='cfritia'?20:id==='qeatchel'?7:1;
        const offset=x-turn.axis;
        arc=x+(turn.center-turn.axis)*t+depth*yaw-(top?.54:.62)*offset*r;
        sx=1-(top?.3:far?.43:.19)*r;
        dy+=(far?-1:2)*r;
        if(id==='qmia'){
          dy-=(far?1:9)*r;sy+=(far?.03:.14)*r;sx=1-(far?.39:.08)*r;
          arc+=offset*.018*r;
        }
        if(id==='cfenny'){dy-=1.2*r;sx=1-(far?.48:.09)*r}
        if(id==='cfritia'){dy+=(far?2:-.6)*r;arc-=offset*.17*r;}
        if(id==='cmarian2'){dy+=1.85*r;dx-=.8*yaw;}
      }
      if(kind==='bow'||kind==='ribbon'||kind==='drop'||kind==='bead'||kind==='pendant'||kind==='bell'){
        const edge=abs(x-turn.axis);
        const depth=smooth((edge-12)/21);
        if(kind!=='bell')fade*=1-depth*smooth((side*yaw-.50)/.322);
        sx=1+(far?-.46:-.024)*depth*r;
      }
      if(kind==='tuft'){
        // Enya's ponytail is anchored behind the ear. Rotate it about the
        // back of the skull. The painted tips stay on their original side.
        arc=turn.scalp(x,yaw)-6*t-2*yaw;
        sx=1-.16*r;
        fade=1-smooth((yaw-.45)/.38);
      }
      if(id==='qenya'&&kind==='ribbon'){
        arc=x-18*t+5*yaw;fade=1-smooth((yaw-.31)/.33);angle*=.56;
      }
      if(id==='qfenny'&&kind==='halo'){
        arc=x+14*t+13*yaw;sx=1-.37*r;dy=.74*bounce+.28*lag+5.2*r;dx=-.48*lag;
        angle+=.32*max(0,yaw)-.095*min(0,yaw);
      }
      if(id==='cacacia2'&&kind==='bead'){
        arc=x+13*yaw-(x-127)*.41*r;
        fade=1-smooth((side*yaw-.49)/.39);
        dy=1.4*r;
      }
      if(id==='ccherno'&&kind==='bow'){
        arc=x-12*yaw-(x-128)*.31*r;
        dy+=1.6*r;fade=1-smooth((side*yaw-.16)/.44);
      }
      if(id==='qkatya'&&kind==='bead'){
        arc=turn.face(x,yaw);sx=1-.18*r;fade=1;
      }
      if(id==='ckatya'&&kind==='pin'){
        arc=x+22*yaw-(x-turn.axis)*.16*r;
        rootY=y-1.76*r;
        if(far)fade=1-smooth((t-.29)/.38);
      }
      if(id==='qsiris'&&kind==='pin'){
        arc=x+(turn.center-turn.axis)*t+42*yaw-(x-turn.axis)*.77*r;
      }
      if(kind==='curl'&&id!=='qeatchel'){
        // Keep the root embedded as the apex rolls backward.
        const lift=id==='qtess'?5:id==='qacacia'?8:id==='clyfe2'?5:id==='qmarian'?4:3;
        arc-=yaw*(id==='qtess'?6:9);
        dy+=t*lift;angle-=.16*yaw;
      }
      if(id==='cmarian2'&&kind==='ear'){
        // Both roots sit on the crown. The pink ear becomes edge-on,
        // while the folded ear points forward even in the opposite view.
        arc=x+(turn.center-x)*.82*r+9*yaw;
        dy=1.1*r;dx=0;sx=1-(far?.32:.1)*r;
        angle=.053*swing-.076*lag-.025*gust;
        fade=1;
      }
      if(id==='qmia'&&kind==='ear'){
        arc=x+(turn.center-turn.axis)*t-7*yaw-(x-turn.axis)*.79*r;
        sx=1-(far?.57:.18)*r;angle-=.084*yaw;
        fade=1-smooth((side*yaw-.52)/.42);
        dy-=(far?0:2)*r;
      }
      if(id==='qsiris'&&kind!=='pin'){
        const tilt=.066*gust+.126*lag+.081*swing;
        const root=x-12*yaw-(x-128)*.44*r;
        arc=root;sx=1-(far?.5:.10)*r;
        fade=1-smooth((yaw-.33)/.375);
        if(kind==='tie')angle=tilt;
        else { arc-=24*sin(tilt);dy+=24*(cos(tilt)-1); }
      }
      if(id==='qtess'&&kind==='pin'){
        arc=turn.scalp(x,yaw)-3.7*yaw;sx=width;fade=1;
      }
      if(id==='cfritia2'&&kind==='bow'){
        arc=x+30*yaw;
        sx=1-.41*r;dy+=1.55*r;
      }
      // Profile depth is measured from the head joint, not the frontal
      // texture. The central ornaments sit forward of the ear roots.
      if(id==='cmauxir'){
        if(kind==='ear'){
          arc=x+(turn.center-131)*t-10*yaw-(x-131)*.73*r;
          dy=-6*r;sy+=.15*r;sx=1-(far?.55:.17)*r;angle*=.62;
        }else{
          arc=x+(turn.center-x)*t+30.5*yaw+2.2*r;
          dy=10*r-1.5*yaw;angle=.42*yaw+.018*swing;sx=1-.41*r;
        }
      }
      if(id==='cbubu'){
        if(kind==='ear'){
          arc=x+(turn.center-130)*t+36*yaw-(x-130)*.66*r;
          sx=1-.61*r;dy=6*r;angle=.68*angle-.14*yaw;
        }else if(kind==='bowKnot'){
          arc=x+(turn.center-x)*t+41*yaw;
          dy=7*r;sx=1-.48*r;angle=-.31*yaw+.037*swing+.039*lag;
        }else{
          const joint=side<0?91:172;
          arc=joint+(turn.center-132)*t-17*yaw-(joint-132)*.81*r;
          fade=1-smooth((side*yaw-.09)/.51);
          const tilt=.043*gust+.055*lag+.046*wave*sin(phase-.92-(side<0?3:4)*.24);
          sx=1+.07*r;dy=-.5*r;
          if(kind==='tassel'){
            // Keep the pivot on the rotating gold ring. Only the cloth
            // below it lags the change of direction.
            arc+=(x-joint)*sx*cos(tilt)-25*sin(tilt);
            dy+=(x-joint)*sx*sin(tilt)+25*(cos(tilt)-1);
            angle=tilt+.118*gust+.16*lag+.083*swing+.052*bounce*side;
          }else angle=tilt;
        }
      }
      if(id==='cyao'){
        if(kind==='strap'){
          fade=1-smooth(t/.33);arc=x;sx=1;angle=.009*swing;
        }else{
          arc=x+(turn.center-128)*t+5*yaw-(x-128)*.95*r;
          sx=1+.45*r;sy=1-.05*r;fade=1-smooth((side*yaw-.06)/.52);
          angle=.019*gust+.039*lag+.017*swing;
        }
      }
      if(id==='qeatchel'){
        // The pom hangs below the outer ear. Its attachment follows the
        // ear, with a soft delay only on the loose end. Keep both clips
        // ahead of this plane and the crown curl on the parting.
        const shift=(turn.center-130)*t;
        if(kind==='ear'||kind==='puff'){
          const ear=side<0?91:172;
          const hinge=ear+shift-6*yaw-(ear-130)*.83*r;
          const beat=side<0?0:.31;
          const nod=wave*sin(phase*2-1.07-beat),sway=wave*sin(phase-.79-beat);
          if(kind==='ear'){
            arc=hinge;dy=-(far?3:16)*r+1.51*nod;
            angle=-.106*gust-.173*lag+side*.101*nod+.078*sway;
            sx=1-(far?.57:.37)*r;sy=1+(.18*r+.058*nod);
            fade=1-smooth((side*yaw-.39)/.4);
          }else{
            arc=hinge+(x-ear)*(1-.52*r)+6*yaw;
            rootY=y-5.5*r;
            sx=1-(far?.48:.024)*r;
            fade=1-smooth((side*yaw-.18)/.36);
            angle=.145*gust+.26*lag-.15*sway+.075*side*nod;
            dx=-1.64*fast-1.2*sway-.56*gust;dy=2.42*wave*sin(phase*2-2.21-beat)+.62*nod;
            sy=1+.045*nod;
          }
        }else if(kind==='pin'){
          arc=x+(turn.center-128)*t+33*yaw-(x-128)*.75*r;
          sx=1-(far?.6:.28)*r;rootY=y-1.25*r;fade=1-smooth((side*yaw-.34)/.34);
        }else if(kind==='curl'){
          arc=x+(turn.center-x)*t+19*yaw;
          dy=3*r;angle-=.11*yaw;sx=1-.17*r;
        }
      }
      if(kind==='pin'&&(id==='rclorina'||id==='cclorina2')){
        arc=128+29*(1-.79*r)+32*yaw;rootY=75+3*r;
        sx=1-.33*r;fade=1-smooth((yaw-.2)/.45);
      }
      if(kind==='backBow'){
        arc=116+12*r-28*yaw;rootY=50+7*r;sx=1-.39*r;angle=-.15*yaw+.036*swing+.04*lag;
      }
      if(kind==='foxEar'){
        arc=x-(x-128)*.8*r-6*yaw;rootY=y-(far?2:4)*r;sx=1-(far?.47:.15)*r;sy=1+.07*r;
        angle=.09*yaw+.043*swing-.027*lag;fade=1-smooth((side*yaw-.45)/.47);
      }
      if((kind==='tie'&&(id==='rlongyan'||id==='cfritia3'))||kind==='trail'||kind==='medal'){
        const deep=kind==='medal'?5:kind==='trail'?-10:-17;
        arc=x-(x-128)*.77*r+deep*yaw;
        rootY=y+(kind==='trail'?-1:3)*r;
        fade=1-smooth((side*yaw-.08)/.54);
        sx=1-(far?.46:.1)*r;angle=.067*swing+.097*lag+.074*gust;
      }
      if(kind==='trail'&&(id==='rclorina'||id==='cclorina2')){
        rootY=79-15*r;
        arc=128+(x-128)*(1-.76*r)-10*yaw;
        sx=1+.14*r;angle+=.04*yaw;
      }
      if(kind==='orbit'){
        arc=137-10*r+13*yaw;rootY=y-9*r-1.5*wave+1.2*bounce;
        sx=1-.19*r;angle=-.29*t*t-.08*yaw-.04*lag+.027*swing;
      }
      if(kind==='jewel'||kind==='imperial'||kind==='comb'){
        arc=128+(kind==='jewel'?41:kind==='comb'?21:12)*yaw;
        rootY=y+(kind==='jewel'?1.8:3.65)*r;
        sx=1-(kind==='jewel'?.48:kind==='comb'?.44:.19)*r;
        angle=(kind==='jewel'?-.28:.175)*yaw+.009*swing;
      }
      if(kind==='lace'||kind==='tiara'||kind==='chain'){
        bandSurface(c,kind,yaw,id,a,u,v,w,h);continue;
      }
      const join=mount(id,i,x,yaw);
      if(join){
        arc=join.x;sx=join.scale;fade=join.visible;
        if(kind==='rose'){angle=.055*swing+.041*lag+.029*side*bounce;dx=dy=0;sy=1}
      }
      c.save();
      c.globalAlpha*=fade;
      if(kind==='rosette'&&r>.015){
        c.save();c.globalCompositeOperation='source-atop';c.globalAlpha*=smooth(t/.7);
        c.fillStyle='#23172769';c.beginPath();
        c.ellipse(arc-1.4*yaw,rootY+dy+1.2,12*sx,10,angle,0,2*PI);c.fill();c.restore();
      }
      c.translate(arc+dx*strength,rootY+dy*strength);
      c.rotate(clamp(angle*strength,-.44,.44));
      if(id==='qeatchel'&&kind==='pin')c.rotate(-.48*yaw);
      c.scale(sx,sy);
      if(kind==='bun'&&r>.02){
        c.save();c.globalAlpha*=smooth((t-.14)/.53);
        c.beginPath();c.ellipse(-1*side,-2,12.8,14,0,0,2*PI);
        c.fillStyle='#f7e5e4';c.strokeStyle='#604351';c.lineWidth=1.35;
        c.fill();c.stroke();
        c.strokeStyle='#a5767f9e';c.lineWidth=1.13;
        c.beginPath();c.moveTo(3*side,-15);c.quadraticCurveTo(-13*side,-9,-7*side,10);
        c.moveTo(0,-15);c.quadraticCurveTo(-16*side,-11,-10*side,8);c.stroke();
        c.restore();
      }
      if(id==='cmarian2'&&kind==='ear'){
        // Lift both leaves from the same headband. The inside and
        // outside faces use a shared outline even when seen edge-on.
        const k=smooth(t),d=yaw>0?1:-1;
        const patch=(fill,width=1.4)=>{c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#462234';c.lineWidth=width;c.stroke()};
        const tip=side<0?-8*(1-k)+14*d*k:29*(1-k)+3*d*k;
        const W=side<0?8-2.15*k:9-3.15*k;
        const shade=side*yaw>0?smooth((t-.54)/.44):0;
        const face='rgb('+[230-164*shade,72-29*shade,143-84*shade].join(',')+')';
        if(side<0){
          const elbow=-41*(1-k)+38*d*k;
          c.beginPath();c.moveTo(-W*.64,3);c.quadraticCurveTo(tip-W*1.2,-11,tip-W,-23);
          c.lineTo(tip+W,-23);c.quadraticCurveTo(W*.98,-16,W*.67,1);
          patch(face);
          // The folded tip travels in a single continuous arc. In the
          // overlap interval its depth stays visible as a rounded bend.
          const span=elbow-tip,flip=span/Math.hypot(span,8);
          const rim=tip+W*flip,endY=-4-10*k;
          c.beginPath();c.moveTo(rim,-22);
          c.bezierCurveTo(tip+5*flip,-35,elbow,endY-4,elbow,endY);
          c.quadraticCurveTo(elbow-.58*span,endY+8,tip-W*flip,-21);
          c.quadraticCurveTo(tip,-29,rim,-22);patch('#48313f');
          c.beginPath();c.moveTo(rim,-21);c.quadraticCurveTo(tip,-33,elbow*.85,endY-2);
          c.lineWidth=1.45;c.strokeStyle='#795463';c.stroke();
        }else{
          c.beginPath();c.moveTo(-W*.67,2);
          c.bezierCurveTo(tip-W*2,-21,tip-W,-32,tip,-32);
          c.bezierCurveTo(tip+W,-32,tip+W,-18,W*.55,1);
          patch(face);
          c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(tip-W,-26,tip,-30);c.lineWidth=1.5;c.strokeStyle='#f47db0';c.stroke();
        }
      }else if(!volume(c,id,kind,side,yaw))c.drawImage(a,u-x,v-y,w,h);
      if(bud&&i===3&&yaw>.04){
        c.globalAlpha*=smooth((yaw-.04)/.57);
        c.drawImage(bud,-11,-19,28,28);
      }
      c.restore();
    }
  }
  return {
    draw,
    decorate(c,s){bandArc(c,id,s)},
    inside(c){if(inner.length){c.save();c.globalAlpha*=reveal;paint(c,inner);c.restore()}},
    front(c){c.save();c.globalAlpha*=reveal;if(id==='ckatya')blueBand(c,m.yaw);band?.paint(c,m.yaw);if(outer.length)paint(c,outer);c.restore()},
    dispose(){
      if(transition)transition.width=transition.height=0;neutral.width=neutral.height=0;band?.dispose();if(bud)bud.width=bud.height=0;
      for(const pass of [rear,inner,outer]){
        for(const {a,p} of pass){if(p.kind==='cap')releaseCap(a);a.width=a.height=0}
        pass.length=0;
      }
    }
  };
}
