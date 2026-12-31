// Close outlines exposed by the arms. Use the same original art space as
// the two limb masks. These details are fixed to the dress, never to a hand.
export function restoreEdges(c,id,x){
  const stroke=(d,col,w=1.4)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))};
  const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))};
  c.save();c.lineJoin=c.lineCap='round';
  if(id==='qeatchel'){
    // Continue the waist and overskirt across the old right mitten.
    c.clearRect(78,166,23,30);
    c.clearRect(96,164,6.6,11);
    c.clearRect(147,170,5,5);
    c.globalCompositeOperation='destination-over';
    stroke('M83 157 Q91 167 98 168 L95 164 L103 166','#2d295b',1.8);
    fill('M79 152 L98 168 L95 164 L103 166 L110 151Z','#d1c8eb');
    c.globalCompositeOperation='source-over';
    const edge='#3c386f';
    const skirt=c.createLinearGradient(0,190,0,211);
    skirt.addColorStop(0,'#a9c3fb');skirt.addColorStop(.6,'#f9f6ff');skirt.addColorStop(1,'#decdf6');
    c.globalCompositeOperation='destination-over';
    fill('M107 182 H136 L139 198 H104Z','#ffe3e0');
    fill('M106 192 L99 213 H121 V192Z','#fffaff');
    c.globalCompositeOperation='source-over';
    fill('M134 192 Q140 190 140 198 L146 204 L139 205 L135 203Z',skirt);
    stroke('M112 186 Q109 189 110 193 Q105 198 101 206 M133.5 187 Q136 189 136 193 Q140 197 140 202 Q144 203 146 206',edge,1.52);
    stroke('M108 193 L110 193 M135 193 L132 194','#35358a',1.4);
    stroke('M133 196 L137 195 M136 198 L137 197','#649afe',1.8);
    stroke('M145 205 Q149 210 157 210 M144 204 Q147 203 148 201',edge,1.62);
    stroke('M102 164 Q104 162 106 161 M139 162 L142 164',edge,1.4);
  }
  for(const s of [-1,1]){
    c.save();c.translate(x,0);c.scale(s,1);
    c.globalCompositeOperation='destination-over';
    switch(id){
      case 'qlyfe':
        fill('M13 150 Q22 161 42 158 L51 171 Q29 165 24 175 L16 167Z','#c7c3ed');break;
      case 'qkatya':
        stroke('M26 170 Q24 185 32 192 L40 188','#638ac8',1.3);
        fill('M15 150 L53 158 L45 190 Q28 185 20 192Z','#eae6ff');break;
      case 'qchenxing':
        stroke('M17 186 L26 205 L32 209','#912a38',1.5);
        fill('M10 179 L26 204 L31 209 L16 208Z','#cf2833');break;
      case 'qacacia':
        stroke('M19 149 Q33 164 43 157 Q41 164 27 166','#323374',1.65);
        fill('M11 141 L42 150 Q45 164 24 166Z','#c0c4fa');break;
      case 'cchen':
        stroke('M14 149 L28 167 Q33 168 38 174 Q31 169 25 169','#4b3c64');
        fill('M11 145 L36 156 L38 174 L16 168Z','#a6a2c5');break;
      case 'ckatya':
        stroke('M20 164 Q23 185 28 190 Q36 197 44 196','#2c2236');
        fill('M12 149 L53 161 L46 196 Q22 194 18 167Z','#292b3b');break;
      case 'cbubu':
        stroke('M8 155 L17 166 Q24 178 15 186','#2b1420');
        fill('M6 155 L17 166 Q24 178 15 186 L7 182Z','#f9dfd3');break;
      case 'cmarian':
        if(s>0)fill('M11 143 L48 161 L44 185 L15 175Z','#e5d9e5');break;
      case 'cacacia2':
        fill('M19 147 L49 150 L44 203 Q30 211 17 198Z','#a7a3c6');break;
      case 'clyfe2':
        stroke('M25 177 Q30 193 43 189','#394270',1.65);
        fill('M4 127 L56 156 L40 188 L24 184 L11 152Z','#a7b8eb');break;
    }
    c.restore();
  }
  c.restore();
}
