// Fill only what a moving sleeve uncovers. The sprite already provides the
// rest of the silhouette, including the opposite half of Tess's bridal veil.
// Local x measures distance from the centre seam, y is the original sprite y.
const bodice={
  rnita:'#dca48b',rharu:'#fff8ec',rlongyan:'#392733',cfritia3:'#ffce64',
  qlyfe:'#ffefec',qfenny:'#ffe5d6',qchenxing:'#e1383b',qkatya:'#ffefeb',
  qmarian:'#ffdfd7',qacacia:'#ffeceb',qmia:'#fff9f0',qyao:'#ffecde',qtess:'#ffede5',
  qsiris:'#fbf3fc',qeatchel:'#ffe0db',qenya:'#f7effa',cfenny:'#bc282c',cchen:'#bbb8da',
  cfritia:'#fff3ed',ccherno:'#ffeae0',cmauxir:'#fffafa',cbubu:'#ffebe0',
  cnita:'#ffe7d9',cmarian:'#ffeddf',cyao:'#ffdfce',ctess:'#ffe5d6',cyao2:'#ffdfcd',
  cacacia:'#ffe4d3',cacacia2:'#ffead9',clyfe2:'#ffecdf',cmarian2:'#fff0e6',
  cenya:'#ffe3d2',cfenny2:'#ffe5d2',cacacia3:'#ffefd9',cfritia2:'#ffe1d5'
};
export function paintBehind(base,id,palette,arms,chest,collar){
  // Native shime sprites have much softer contours than the atlas paintings.
  // Rasterise the tiny exposed patches at their own scale on rig creation.
  const paper=document.createElement('canvas');
  const scale=id[0]==='q'?.79:1.6;
  paper.width=paper.height=Math.ceil(256*scale);
  const c=paper.getContext('2d');
  c.scale(scale,scale);c.globalCompositeOperation='destination-over';
  c.lineJoin=c.lineCap='round';
  const [mid,dark,ink]=palette;
  const trace=(d,fill,line=ink,width=1.55)=>{
    const p=new Path2D(d);
    // The context paints from front to back using destination-over.
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
  };
  const detail=(d,line=dark,width=1.22)=>trace(d,null,line,width);
  const patch=(d,fill)=>trace(d,fill,null);
  const shade=(a,b,top,body,bottom)=>{
    const g=c.createLinearGradient(0,a,0,b);
    g.addColorStop(0,top);g.addColorStop(.54,body);g.addColorStop(1,bottom);return g;
  };
  // Restored strands are deliberately local to the two old arm contours.
  // A small expansion covers the soft antialiasing removed with each glove.
  const pads=[new DOMMatrix()];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    pads.push(new DOMMatrix([1,0,0,1,1.68*Math.cos(a),1.68*Math.sin(a)]));
  }
  for(const i of [1,0]){
    const limb=arms[i],s=i?1:-1,side=new Path2D();
    for(const pad of pads)side.addPath(limb.shape,pad);
    base.save();base.clip(side);
    if(id==='qtess'&&!i){
      // When she needs both hands, mirror the exposed right lace, ribbon
      // and hair into the space hidden by the bouquet in the standing pose.
      base.translate(chest*2,0);base.scale(-1,1);base.drawImage(base.canvas,0,0,256,256);
      base.restore();continue;
    }
    c.clearRect(0,0,256,256);c.save();
    c.translate(chest,0);c.scale(s,1);
    const shoulder=limb.shoulder;
    const w=Math.abs(shoulder[0]-chest),h=shoulder[1];
    // Restore the base of the neckline under a rotated shoulder.
    c.save();c.translate(0,h);
    const outline=limb.line||ink;
    if(id==='cbubu')detail('M7 -14 Q13 -8 18 1','#921d32',2.7);
    if(id==='qyao')detail('M6 -11 Q12 -9 16 -2','#b53427',2.6);
    if(id==='qmia')detail('M8 -10 Q15 -8 18 -3','#a52e2c',2.1);
    if(id==='cmarian')detail('M12 -8 Q18 -5 22 1','#c5b5ba',1.65);
    if(id==='qmarian')detail('M5 -13 Q13 -12 19 -5','#ffeaea',2.1);
    if(id==='clyfe2'||id==='cenya'||id==='cyao2'){
      detail('M7 -13 Q12 -9 15 -3','#322131',2.05);
    }
    const offset=Math.max(-2,Math.min(2.5,collar-h));
    c.beginPath();c.moveTo(3,-13+offset);
    c.quadraticCurveTo(w-1,-10+offset,w+.62,0);
    c.quadraticCurveTo(w+1.12,5,w-2.4,11);
    c.lineTo(10,19);c.lineTo(4,11);c.closePath();
    c.strokeStyle=outline;c.lineWidth=1.44;c.stroke();
    c.fillStyle=bodice[id]||'#ffe8da';c.fill();c.restore();

    switch(id){
      case 'rclorina':case 'cclorina2':
        detail('M27 147 Q42 162 33 181',dark,1.2);
        trace('M12 129 H53 Q51 172 39 183 Q29 189 22 183 L12 166Z',shade(140,185,dark,mid,dark));
        break;
      case 'rharu':case 'rlongyan':case 'rnita':case 'cvidya3':{
        const end=id==='rnita'?179:id==='cvidya3'?194:211;
        detail('M26 143 Q51 176 33 '+(end-4),dark,1.3);
        trace('M9 119 H48 Q71 185 37 '+end+' Q24 '+(end-5)+' 10 169Z',shade(143,end,dark,mid,id==='rharu'?'#d6b9af':mid));
        break;
      }
      case 'cclorina3':case 'cclorina4':
        trace('M12 141 L45 147 L54 170 Q38 181 20 161Z',id==='cclorina3'?'#f5f3ff':'#b53c44');
        break;
      case 'qlyfe':
        detail('M18 185 Q26 189 32 201','#fff',2.2);
        detail('M20 188 Q23 196 30 199','#9696d9',1.58);
        trace('M12 174 Q21 181 26 189 L45 211 L42 214 L13 201Z',
          shade(179,205,'#989bdb','#ededff','#e8e9ff'),'#66659e',1.72);
        detail('M17 152 Q29 154 32 163 Q26 167 20 160','#8578b1',1.8);
        trace('M5 141 L34 145 Q44 164 34 171 L36 166 Q27 173 13 169Z','#beb9e5');
        break;
      case 'qfenny':
        c.scale(i?1.11:.94,1);
        detail('M16 187 Q22 190 26 197','#fff3ee',1.83);
        detail('M19 193 Q29 203 35 204','#be8178',1.72);
        trace('M7 176 Q16 179 25 191 L40 208 L10 206Z',
          shade(182,209,'#d99488','#f2d4cd','#e9c6c0'),'#995e57',1.78);
        break;
      case 'qchenxing':
        detail('M9 179 Q15 189 22 206','#ffbb4e',2.1);
        trace('M7 180 Q15 187 21 200 L29 215 L11 212Z','#d62e2f','#932528',1.72);
        c.translate(i?1.6:0,0);
        trace('M29 163 C27 178 29 181 36 187 Q47 194 45 203 L54 205 Q57 175 29 163Z',
          shade(163,198,'#d5bfc3','#fff7f7','#e8d6d1'),'#6f4140',1.7);
        break;
      case 'qkatya':
        detail('M17 189 Q20 198 35 210','#eceeff',2);
        detail('M19 197 Q22 203 28 205','#8dbce7',1.93);
        trace('M10 188 Q18 191 24 198 Q29 208 38 212 L43 219 L11 215Z',
          shade(190,216,'#99baf1','#fbf8ff','#bdcbea'),'#6378b6',1.55);
        detail('M26 156 Q35 168 27 178 Q21 186 29 194','#1e84c0',1.72);
        trace('M15 148 Q34 158 30 172 Q22 181 30 194 Q17 187 21 173 Q24 163 15 156Z',
          shade(152,192,'#3156a9','#38cbe7','#83faff'),'#2d438e',1.73);
        break;
      case 'qmarian':
        detail('M18 183 Q19 190 30 197','#f6e1d4',2);
        trace('M9 176 Q24 181 33 201 L8 206Z','#ecc0bd','#9c5c63',1.5);
        patch('M11 146 Q16 160 27 166 Q43 174 42 189 Q39 173 20 171 L10 160Z','#bb6563');
        patch('M24 157 Q40 162 44 179 Q37 167 27 164Z','#ffc0b4');
        detail('M26 174 C43 186 28 201 48 201','#c47370',1.65);
        patch('M26 173 C39 185 25 199 42 203 Q24 202 24 185Z','#ffafa6');
        trace('M9 139 Q34 139 48 162 Q61 173 54 189 Q50 201 57 195 Q47 211 38 202 Q20 215 9 201Z',
          shade(148,205,'#bb6769','#eca09a','#e7918a'),'#924249',1.85);
        break;
      case 'qacacia':
        c.scale(i?1.16:.93,1);
        detail('M17 186 Q21 194 32 202','#8471ce',1.95);
        detail('M21 186 Q24 194 32 200','#ede9ff',1.75);
        trace('M8 176 Q20 181 26 191 L39 207 L23 208 L9 197Z',
          shade(177,206,'#979dd6','#e5e0fa','#c9c6ed'),'#494695',1.65);
        break;
      case 'qmia':
        detail('M17 179 Q26 191 33 211','#f95341',2.24);
        trace('M13 180 Q20 176 29 194 L40 210 L31 214 L17 191Z','#bd2d2a','#862935',1.75);
        patch('M11 144 Q17 157 35 157 Q25 162 19 160 Q30 165 39 170 Q23 169 12 161Z','#cb5357');
        detail('M19 167 C31 163 38 181 30 185 Q29 180 24 181','#cc5c62',1.82);
        patch('M29 172 C41 182 32 191 46 195 Q25 195 29 172','#ffa59c');
        trace(i?'M8 142 Q36 139 55 165 Q59 181 55 196 Q43 205 10 197Z':
          'M8 142 Q28 140 51 163 Q49 178 41 185 Q38 190 43 192 Q39 200 30 195 Q27 205 10 197Z',
          shade(143,200,'#c74c54','#f48c87','#e57979'),'#862e39',1.8);
        break;
      case 'qyao':
        detail('M14 188 Q20 195 22 207','#f8b647',1.74);
        trace('M11 179 Q17 182 25 211 L12 214Z','#c12426','#79282d',1.6);
        patch('M9 143 Q13 151 34 149 Q27 170 38 180 Q25 177 20 164 L12 161Z','#3d191d');
        detail('M34 158 C25 177 59 185 35 207','#371819',1.82);
        patch('M23 164 C26 178 48 185 29 201 Q40 182 24 177Z','#86473d');
        trace('M4 141 Q41 143 49 174 Q56 191 44 203 Q36 211 48 214 Q26 222 29 206 L15 217Z',
          shade(160,215,'#422121','#5c2e2b','#59302b'),'#30161b',1.7);
        break;
      case 'qtess':
        detail('M15 179 Q27 186 37 204','#ba738a',1.75);
        trace('M13 175 Q24 180 33 195 L44 211 L13 209Z',
          shade(177,207,'#ed95ac','#ffeedc','#e5b7c9'),'#a76376',1.48);
        detail('M17 151 C19 166 45 166 44 186','#de786d',1.88);
        patch('M26 157 C29 161 49 169 48 186 Q42 171 30 168Z','#ffd5ba');
        trace('M4 141 C17 164 63 155 49 195 Q49 183 36 180 Q41 188 36 195 Q34 176 12 173Z',
          shade(153,191,'#aa3d39','#ed877d','#fbaba3'),'#ae504b',1.85);
        detail('M21 160 Q34 177 42 198','#f8f1ff',2);
        trace('M15 142 L46 156 Q55 188 31 207 L11 206Z','#ead7e9','#c690a5',1.45);
        break;
      case 'qsiris':
        detail('M17 182 L21 202','#49587a',1.46);
        trace('M13 176 Q19 177 23 203 L4 204Z','#313042','#171528',1.48);
        // Follow the dark rim all the way round each of the two turquoise
        // tips. The left and right streaks are different in her portrait.
        if(i){
          detail('M23 152 C21 171 37 175 32 185 Q27 191 38 199 Q27 202 23 197','#141e47',2.25);
          detail('M22 166 Q22 186 34 196','#387bb3',1.38);
          patch('M22 162 Q29 182 36 185 Q26 182 22 176Z','#131b42');
          patch('M25 175 Q28 189 32 193 Q27 193 24 189Z','#b5f0ff');
          patch('M15 140 L44 140 L46 208 L16 207Z',shade(160,205,'#196195','#98e8fc','#6babe6'));
        }else{
          detail('M40 165 Q32 185 39 190 Q37 198 33 200 Q25 200 21 193','#16234a',2.04);
          detail('M22 162 Q25 179 20 190','#2c6594',1.7);
          patch('M40 160 Q35 173 34 183 Q35 195 31 197 Q41 195 42 187Z','#203463');
          patch('M30 163 Q26 188 33 195 Q26 191 25 175Z','#b7f3ff');
          patch('M15 141 L47 142 L45 209 L14 207Z',shade(168,205,'#5dd4ed','#91ebfc','#78b8e7'));
        }
        break;
      case 'qeatchel':
        if(i){
          detail('M36 179 Q45 178 58 194','#e1e1ff',1.86);
          patch('M25 191 L34 193 L33 188 Q47 190 49 204Z','#d2d6fc');
          trace('M35 176 C42 174 54 175 62 183 L53 216 L27 215 Q19 212 19 201 Q25 187 35 176Z',
            shade(174,211,'#fffaff','#e9e6fe','#c0cbf8'),'#333268',1.82);
        }
        break;
      case 'qenya':
        detail('M18 147 Q16 169 33 172','#963f7d',1.62);
        trace('M8 145 L43 149 L39 173 Q29 186 14 169Z',
          shade(144,177,'#9d3c8a','#ce58ae','#c858ad'),'#823475',1.78);
        break;
      case 'cchen':
        detail('M18 147 Q21 158 33 156','#786e97',1.65);
        patch('M24 158 Q29 167 36 169 Q29 168 24 161','#dcdcf4');
        trace('M8 139 L42 140 L38 170 Q24 169 20 161 L22 166 Q12 164 8 153Z',
          shade(143,171,dark,mid,'#b5add8'),'#504664',1.56);
        break;
      case 'ckatya':
        detail('M27 151 C22 170 40 194 27 205','#202333',1.66);
        patch('M34 158 C35 179 47 192 38 200 Q42 185 34 170Z','#4d536c');
        trace('M6 139 L43 142 Q53 191 41 204 L35 206 L37 202 L11 202Z',
          shade(140,204,'#232636','#39394d','#30344c'),'#181925',1.72);
        break;
      case 'ccherno':
        if(i){
          detail('M20 145 Q27 157 40 164 Q50 172 44 182','#352e36',1.69);
          patch('M28 154 Q39 170 33 184 Q36 170 27 163','#6b5d63');
          trace('M7 138 L32 143 Q56 161 44 184 Q39 192 33 189 Q39 179 26 178 L5 170Z',
            shade(141,190,'#231d28','#4b4249','#4c4247'),'#251e29',1.65);
        }else{
          detail('M29 156 Q20 170 32 177','#b5a3a6',1.63);
          trace('M5 139 L42 140 Q43 186 26 177 L27 174 Q16 180 9 163Z',
            shade(142,179,'#d8c9d0','#eee2e3','#fbf3ee'),'#3b3039',1.74);
        }
        break;
      case 'cnita':
        detail('M22 164 Q34 180 42 208','#261e22',3.1);
        detail('M22 168 Q33 182 40 212','#eed1a6',1.12);
        patch('M21 175 Q26 192 34 208 L25 215Z','#6d1331');
        trace('M11 157 Q37 159 45 211 L23 213 L14 200Z',
          shade(152,211,'#55132d','#8c1942','#971941'),'#251622',1.94);
        break;
      case 'cmarian':
        if(i){
          detail('M19 163 Q33 164 39 178 L36 181','#9e1e32',1.84);
          trace('M15 159 Q25 165 35 167 L42 178 L36 176 L36 185 Q26 178 17 171Z',
            shade(168,187,'#da2537','#aa1835','#931633'),'#71152b',1.61);
          detail('M35 163 L43 197','#a6949a',1.47);
          trace('M27 147 L59 148 L57 204 L23 198Z',
            shade(154,201,'#af9eaa','#dcccd4','#d4c9d4'),'#816469',1.6);
        }else{
          detail('M16 146 Q30 154 30 172 C33 188 54 183 44 200','#7b422e',1.85);
          patch('M22 152 Q24 164 36 181 Q34 170 29 158Z','#eaa87f');
          detail('M35 166 Q41 184 49 181','#a96741',1.48);
          trace('M7 136 L46 139 Q62 154 52 184 Q43 186 45 200 Q33 188 26 205 L7 177Z',
            shade(142,200,'#975737','#bd7954','#db9a6e'),'#603023',1.8);
        }
        break;
      case 'cyao':
      case 'cyao2':
        detail('M23 142 Q20 150 30 160','#382028',1.72);
        trace('M6 132 L39 137 L42 163 Q32 168 26 160 L29 164 Q16 163 10 153Z',
          shade(138,166,'#40242a','#533438','#6c4845'),'#331d24',1.74);
        break;
      case 'cacacia2':
        detail('M32 146 Q35 179 23 204','#8c83ab',1.37);
        patch('M36 156 Q39 184 29 200 Q41 194 39 168Z','#c1bde0');
        trace('M9 133 L47 137 Q59 205 27 220 L6 211Z',
          shade(144,211,'#8b83a8','#aea8cc','#a5a0c2'),'#514466',1.56);
        break;
      case 'clyfe2':
        detail('M26 151 Q36 184 45 190','#8597d0',1.52);
        patch('M33 156 C33 172 40 181 45 184 Q36 167 36 156Z','#d6e1ff');
        trace('M10 136 L44 145 Q53 190 34 190 Q28 190 29 186 Q24 191 14 184Z',
          shade(144,192,'#8396c7','#b2c4f7','#a5b8ea'),'#394270',1.62);
        break;
      case 'cenya':
        patch('M21 151 Q25 164 35 179 Q30 169 27 152Z','#b17b9d');
        detail('M24 149 C28 172 50 182 37 198','#58344f',1.8);
        trace('M6 133 L46 135 Q60 192 35 200 Q28 202 24 211 L8 208Z',
          shade(139,205,'#623553','#895b7d','#754866'),'#3f213b',1.73);
        break;
      case 'cfenny2':
        detail('M24 147 Q36 165 29 176 Q28 181 39 189','#b26224',1.84);
        patch('M31 153 Q33 165 38 167 Q36 158 31 153','#ffe089');
        patch('M32 174 Q41 179 46 186 Q35 187 32 174','#ffce65');
        trace('M8 136 L39 136 Q57 185 42 190 Q25 186 26 175 Q12 170 10 157Z',
          shade(143,191,'#cd7527','#eb9635','#ffbd45'),'#85461f',1.86);
        break;
      case 'cacacia3':
        trace('M8 137 L42 137 Q40 154 24 154 Q11 155 8 148Z',mid,ink,1.65);
        break;
    }
    c.restore();
    base.drawImage(paper,0,0,paper.width/scale,paper.height/scale);
    base.restore();
  }
  paper.width=paper.height=0;
}
