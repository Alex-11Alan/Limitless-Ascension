// Each enemy has a distinct silhouette and a shared light direction.
const enemyLooks = {
  'Mosswolf':           { form:'beast', shell:'#526957', light:'#a1b980', glow:'#f5c767', detail:'moss', height:1.62, width:1.28 },
  'Frost Stag':         { form:'beast', shell:'#526d80', light:'#bddfe1', glow:'#dff9ff', detail:'antlers', height:2.12, width:1.05 },
  'Sunscale Drake':     { form:'beast', shell:'#944b36', light:'#e6a65d', glow:'#ffe386', detail:'wings', height:2.05, width:1.27 },
  'Bone Crawler':       { form:'beast', shell:'#887f75', light:'#e1d4b4', glow:'#ef9475', detail:'bones', height:1.45, width:1.3 },
  'Riftborn Beast':     { form:'beast', shell:'#584664', light:'#ab8ac8', glow:'#f5a7ed', detail:'spines', height:2.65, width:1.23 },
  'Wisp':               { form:'spirit', shell:'#53466e', light:'#aa82da', glow:'#f2dcff', detail:'flame', height:1.62, width:.84 },
  'Ashling':            { form:'spirit', shell:'#62392f', light:'#c26a40', glow:'#ffd47a', detail:'flame', height:1.78, width:.89 },
  'Echo Shade':         { form:'spirit', shell:'#304d67', light:'#69a6b9', glow:'#c4f9ff', detail:'cloak', height:1.98, width:.94 },
  'Crystal Moth':       { form:'spirit', shell:'#493f71', light:'#85a8de', glow:'#d1fbff', detail:'moth', height:1.82, width:1.12 },
  'Echo Sentinel':      { form:'spirit', shell:'#354b70', light:'#729cc5', glow:'#c2fbff', detail:'prism', height:2.95, width:1.07 },
  'Cryptguard':         { form:'armored', shell:'#594d63', light:'#a99aab', glow:'#f4aa69', detail:'sword', height:1.85, width:.93 },
  'Crypt Warden':       { form:'armored', shell:'#544765', light:'#9d84b4', glow:'#ffd389', detail:'warden', height:2.87, width:1.02 },
  'Ash Knight':         { form:'armored', shell:'#503b42', light:'#a47a78', glow:'#fa875c', detail:'ash', height:2.1, width:.98 },
  'Void Acolyte':       { form:'armored', shell:'#4e375a', light:'#9675af', glow:'#eea5fe', detail:'staff', height:2.02, width:1.02 },
  'Stoneguard':         { form:'armored', shell:'#475b62', light:'#91a8a4', glow:'#f4d683', detail:'stone', height:2.08, width:1.02 },
  'Mossveil Warden':    { form:'armored', shell:'#455d4c', light:'#95a77c', glow:'#ffdd8c', detail:'warden', height:2.98, width:1.05 },
  'Obsidian Colossus':  { form:'armored', shell:'#443b50', light:'#917588', glow:'#ff915b', detail:'obsidian', height:3.1, width:1.12 }
};

function enemyPainter(ctx, look) {
  const ink = '#20222b';
  function shape(color, path) {
    ctx.beginPath();
    path(ctx);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.45;
    ctx.stroke();
  }
  function polygon(color, points) {
    shape(color, pen => {
      pen.moveTo(...points[0]);
      points.slice(1).forEach(point => pen.lineTo(...point));
    });
  }
  function oval(color, x, y, rx, ry, rotation = 0, outline = true) {
    const path = pen => pen.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);
    if (outline) shape(color,path);
    else {
      ctx.beginPath();
      path(ctx);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function line(color, width, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  const shaded=ctx.createLinearGradient(0,-90,38,-20);
  shaded.addColorStop(0,look.light);
  shaded.addColorStop(.65,look.shell);
  shaded.addColorStop(1,ink);
  return {shape,polygon,oval,line,ink,shaded};
}

function paintBeast(ctx, look, phase, stride) {
  const {shape,polygon,oval,line,ink,shaded}=enemyPainter(ctx,look);
  const {detail,shell,light,glow}=look;
  const tall=detail==='antlers', skull=detail==='bones';
  const lift=Math.sin(phase*2)*stride*1.3;
  function leg(x, far, offset) {
    const step=Math.sin(phase+offset)*stride;
    const ankle=x+step*10;
    const foot=-3-Math.max(0,Math.cos(phase+offset))*stride*8;
    const knee=tall?-22:-17;
    line(ink,tall?7:9,[[x,-33+lift],[x-4+step*3,knee],[ankle,foot]]);
    line(far?shell:light,tall?4:5,[[x,-33+lift],[x-4+step*3,knee],[ankle,foot]]);
    oval(far?shell:ink,ankle+1,foot,skull?3.5:5,2.5);
  }
  leg(-18,true,0); leg(17,true,Math.PI);
  ctx.save();
  ctx.translate(0,lift);
  const tail=Math.sin(phase)*3;
  shape(shell,c=>{c.moveTo(-22,-42);c.quadraticCurveTo(-37,-41,-47,-52+tail);c.quadraticCurveTo(-46,-35+tail,-22,-34);});
  if(detail==='wings') {
    const flap=Math.sin(phase)*7;
    polygon(shell,[[-15,-45],[-23,-76+flap],[-3,-68+flap],[13,-90+flap],[18,-57],[2,-39]]);
    line(light,2,[[-13,-46],[-4,-67+flap],[13,-89+flap]]);
  }
  if(detail==='spines') {
    for(let i=0;i<4;i++) {
      const x=-25+i*10;
      polygon(light,[[x,-44],[x+1,-64-i*2],[x+9,-46]]);
    }
  }
  oval(shaded,-3,tall?-46:-39,27,tall?12:15,-.08);
  if(detail==='moss') {
    for(let i=0;i<5;i++) oval(i%2?light:'#738c64',-24+i*7,-49+(i%2)*3,5,3,-.35);
  }
  if(skull) {
    for(let i=0;i<4;i++) line(light,2.6,[[-20+i*7,-48],[-19+i*7,-40],[-16+i*7,-35]]);
  }
  const head=tall?-66:skull?-39:-54;
  shape(shaded,c=>{c.moveTo(10,-33);c.quadraticCurveTo(9,head-4,25,head-8);c.quadraticCurveTo(38,head-7,38,head+3);c.lineTo(46,head+8);c.quadraticCurveTo(45,head+17,30,head+16);c.lineTo(22,-34);});
  if(tall) {
    for(const side of [0,7]) {
      line(light,2.8,[[23+side,-70],[18+side,-84],[18+side,-97]]);
      line(light,1.8,[[19+side,-82],[12+side,-88],[11+side,-93]]);
      line(light,1.8,[[18+side,-89],[23+side,-94],[24+side,-98]]);
    }
  } else if(!skull) {
    polygon(shell,[[19,head-4],[18,head-19],[29,head-8]]);
    polygon(light,[[28,head-6],[33,head-19],[37,head-5]]);
  }
  if(skull) {
    polygon(light,[[25,head-7],[35,head-4],[38,head+3],[45,head+6],[42,head+13],[32,head+11],[25,head+6]]);
    oval(ink,33,head+1,4,3,0,false);
    for(let i=0;i<3;i++) line(shell,1,[[35+i*3,head+9],[35+i*3,head+12]]);
  }
  if(!tall) line(ink,1.5,[[33,head+11],[40,head+13],[45,head+10]]);
  if(!tall&&!skull) polygon('#e4d9c2',[[39,head+12],[43,head+11],[41,head+16]]);
  oval(glow,33,head+1,2.7,1.8,-.25,false);
  oval(ink,45,head+8,2.8,1.6,0,false);
  ctx.restore();
  leg(-23,false,Math.PI); leg(12,false,0);
}

function paintArmored(ctx,look,phase,stride,swing) {
  const {shape,polygon,oval,line,ink,shaded}=enemyPainter(ctx,look);
  const {detail,shell,light,glow}=look;
  const obsidian=detail==='obsidian', ash=detail==='ash';
  const stone=detail==='stone'||obsidian, staff=detail==='staff', warden=detail==='warden';
  for(const side of [-1,1]) {
    const step=Math.sin(phase)*stride*side;
    const x=side*13;
    polygon(shaded,[[x-8,-34],[x+7,-34],[x+7+step*9,-8],[x+12+step*9,-2],[x-9+step*9,-2],[x-8,-15]]);
    line(light,1.5,[[x-4,-19],[x+4,-19]]);
  }
  ctx.save();
  ctx.translate(0,Math.sin(phase*2)*stride*1.4+(1-stride)*Math.sin(phase)*.7);
  shape(shell,c=>{c.moveTo(-26,-66);c.lineTo(22,-63);c.quadraticCurveTo(29,-42,28,-15);c.lineTo(10,-21);c.lineTo(1,-15);c.lineTo(-24,-19);c.quadraticCurveTo(-20,-43,-26,-66);});
  polygon(shaded,[[-22,-67],[-12,-74],[13,-74],[24,-65],[17,-45],[7,-35],[-13,-36],[-20,-48]]);
  polygon(light,[[-15,-63],[1,-67],[16,-61],[11,-55],[0,-58],[-13,-55]]);
  line(ink,3,[[-16,-43],[16,-43]]);
  oval(glow,0,-50,stone||warden?4.1:2.3,stone||warden?4.6:2.3,0,false);
  for(const side of [-1,1]) {
    ctx.save();
    ctx.translate(side*23,-60);
    ctx.rotate(side*Math.sin(phase)*stride*.15+(side===1?swing*.95:0));
    if(obsidian) polygon(shaded,[[-16,4],[-18,-14],[-8,-10],[0,-21],[10,-11],[15,-13],[15,6],[5,11],[-9,10]]);
    else oval(shaded,0,0,stone?13:11,9,side*.28);
    polygon(shaded,[[-7,4],[7,3],[9,20],[4,27],[-7,23],[-10,13]]);
    line(light,1.6,[[-5,12],[5,10]]);
    if(ash&&side===-1) {
      polygon(shaded,[[-14,5],[-3,2],[8,7],[6,24],[-2,31],[-12,23]]);
      line(light,2,[[-10,8],[-3,5],[5,8]]);
      line(glow,1.8,[[-4,13],[-2,22],[1,14]]);
    }
    if(side===1 && !stone) {
      if(staff) {
        line(ink,6,[[9,32],[11,-34]]);
        line(light,3,[[9,32],[11,-34]]);
        polygon(glow,[[11,-44],[17,-35],[11,-27],[5,-35]]);
      } else {
        polygon('#c9cbcb',[[7,19],[12,18],[20,-20],[17,-28],[12,-22]]);
        line('#e9e4d2',1.6,[[13,17],[18,-20]]);
        line('#af8c61',3,[[3,18],[15,20]]);
      }
    }
    ctx.restore();
  }
  if(staff) shape(shaded,c=>{c.moveTo(-13,-69);c.quadraticCurveTo(-17,-84,0,-95);c.quadraticCurveTo(16,-85,15,-69);c.lineTo(8,-64);c.lineTo(-10,-63);});
  else polygon(shaded,[[-13,-71],[-13,-84],[-6,-91],[8,-90],[15,-81],[13,-71],[7,-65],[-7,-65]]);
  if(ash) polygon('#934f4c',[[-11,-85],[-12,-92],[-5,-100],[11,-98],[3,-94],[4,-88]]);
  if(obsidian) polygon(shaded,[[-15,-79],[-21,-90],[-11,-87],[-4,-97],[4,-88],[16,-95],[18,-80],[9,-69],[-10,-70]]);
  if(warden) polygon(light,[[-15,-85],[-18,-95],[-7,-90],[0,-99],[7,-90],[17,-95],[14,-85]]);
  polygon(ink,[[-10,-79],[0,-77],[10,-79],[9,-74],[0,-72],[-9,-74]]);
  line(glow,1.9,[[-7,-77],[-2,-76]]);
  line(glow,1.9,[[3,-76],[8,-77]]);
  if(obsidian) line(glow,1.4,[[2,-65],[-3,-57],[3,-53],[0,-47]]);
  if(!staff) line(light,1.3,[[0,-84],[0,-79]]);
  ctx.restore();
}

function paintSpirit(ctx,look,phase) {
  const {shape,polygon,oval,line,ink,shaded}=enemyPainter(ctx,look);
  const {detail,shell,light,glow}=look;
  const drift=Math.sin(phase)*4;
  ctx.translate(0,-8+drift);
  if(detail==='moth') {
    const spread=.75+Math.sin(phase*2)*.23;
    for(const side of [-1,1]) {
      ctx.save();
      ctx.scale(side*spread,1);
      shape(shaded,c=>{c.moveTo(4,-57);c.bezierCurveTo(20,-64,43,-85,46,-76);c.quadraticCurveTo(49,-47,26,-38);c.quadraticCurveTo(40,-20,23,-16);c.quadraticCurveTo(10,-21,4,-45);});
      line(light,1.7,[[4,-51],[26,-57],[40,-71]]);
      line(light,1.7,[[5,-45],[25,-38],[23,-24]]);
      oval(glow,29,-60,4,5,.7,false);
      ctx.restore();
    }
    oval(shell,0,-46,7,21);
    oval(light,0,-63,7,7);
    line(light,1.7,[[-3,-67],[-8,-77],[-14,-79]]);
    line(light,1.7,[[3,-67],[8,-77],[14,-79]]);
    oval(glow,-3,-64,1.5,2,0,false);
    oval(glow,3,-64,1.5,2,0,false);
  } else if(detail==='prism') {
    polygon(shaded,[[0,-91],[22,-67],[20,-41],[0,-17],[-20,-41],[-22,-67]]);
    polygon(light,[[0,-87],[12,-59],[0,-24],[-12,-59]]);
    polygon(glow,[[0,-74],[7,-56],[0,-39],[-7,-56]]);
    for(const side of [-1,1]) {
      const x=side*(27+Math.sin(phase)*5);
      polygon(shell,[[x,-75],[x+7,-61],[x,-40],[x-7,-61]]);
      line(light,1.5,[[x,-71],[x,-48]]);
    }
  } else {
    shape(shaded,c=>{c.moveTo(-17,-34);c.bezierCurveTo(-31,-50,-25,-67,-12,-73);c.quadraticCurveTo(-3,-78,3,-89);c.quadraticCurveTo(9,-77,13,-74);c.bezierCurveTo(27,-68,32,-53,23,-37);c.quadraticCurveTo(12,-24,3+drift,-12);c.quadraticCurveTo(-5,-30,-17,-34);});
    shape(shell,c=>{c.moveTo(-14,-49);c.quadraticCurveTo(-20,-66,0,-69);c.quadraticCurveTo(20,-66,14,-49);c.quadraticCurveTo(0,-40,-14,-49);});
    if(detail==='flame') {
      line(light,2.3,[[0,-23],[-4,-37],[3,-44]]);
      for(const side of [-1,1]) oval(glow,side*(28+drift),-36+side*8,2.4,4,-side*.5,false);
    } else {
      line(light,2,[[-20,-47],[-17,-34],[1,-20]]);
      line(light,2,[[20,-48],[14,-33],[4,-24]]);
    }
    line(ink,2,[[-10,-59],[0,-56],[10,-59]]);
    oval(glow,-7,-56,3,2,.3,false);
    oval(glow,7,-56,3,2,-.3,false);
  }
}

function paintEnemy(ctx, face) {
  ctx.save();
  ctx.translate(face.x+face.lunge,face.y);
  ctx.rotate(face.tilt);
  ctx.scale((face.flip?-1:1)*face.w/100,face.h/100*(1-(face.recoil||0)*.065));
  if(face.look.form==='beast') paintBeast(ctx,face.look,face.phase,face.stride);
  else if(face.look.form==='armored') paintArmored(ctx,face.look,face.phase,face.stride,face.swing);
  else paintSpirit(ctx,face.look,face.phase);
  ctx.restore();
}
