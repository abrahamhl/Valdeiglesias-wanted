// Escenas del tráiler y de las capturas. Cada función se ejecuta dentro del juego: g = juego, N = Next, E = estado de la escena (E.t = segundos).
// fin (opcional) deja todo como estaba al acabar. E.cam(x, y, z, mira x, y, z, fov) mueve la cámara. Con hud: true se graba como se juega, con la cámara y los marcadores del juego.
const nada = () => { };
/** Vuelta lenta alrededor de un sitio del mapa. */
const gira = (id, r, alto, a0, vel, mira = 6, fov = 45) => ({ prep: `(g,N,E)=>{const q=g.POI['${id}'];E.q=q;Object.assign(g.player,{x:q.x+${r}*.3,z:q.z});g.player.y=g.hgt(g.player.x,g.player.z);}`, cada: `(g,N,E)=>{const q=E.q,a=${a0}+E.t*${vel},y=g.hgt(q.x,q.z),X=q.x+Math.sin(a)*${r},Z=q.z+Math.cos(a)*${r};E.cam(X,Math.max(y+${alto},g.hgt(X,Z)+2),Z,q.x,y+${mira},q.z,${fov});}` });
/** Coche por un trayecto real del callejero, con la trazada suavizada. */
const ruta = (coche, color, de, a, v, cam, salto = 0) => ({
  prep: `(g,N,E)=>{const q=g.POI['${de}'],m=g.POI['${a}'],R=(g.findRoute(q.x,q.z,m.x,m.z)??[q,m]).map(a=>Array.isArray(a)?{x:a[0],z:a[1]}:a);const P=[];let r=0;for(let i=0;i+1<R.length;i++){const A=R[i],B=R[i+1],d=Math.hypot(B.x-A.x,B.z-A.z);while(r<d){P.push([A.x+(B.x-A.x)*r/d,A.z+(B.z-A.z)*r/d]);r+=1;}r-=d;}
    for(let k=0;k<40;k++)for(let i=1;i<P.length-1;i++){P[i][0]=(P[i-1][0]+P[i][0]*2+P[i+1][0])/4;P[i][1]=(P[i-1][1]+P[i][1]*2+P[i+1][1])/4;}E.P=P;E.s=${salto};const c=E.c=N.trucos.pon('deportivo','${coche}',P[E.s][0],P[E.s][1],0,'${color}');g.montar(c);}`,
  cada: `(g,N,E,dt)=>{const P=E.P,c=E.c,i=Math.min(P.length-12,E.s0=(E.s+E.t*${v})),k=i|0,f=i-k,X=P[k][0]+(P[k+1][0]-P[k][0])*f,Z=P[k][1]+(P[k+1][1]-P[k][1])*f,L=P[k+8];c.x=X;c.z=Z;c.yaw=Math.atan2(L[0]-X,L[1]-Z);c.vx=Math.sin(c.yaw)*${v};c.vz=Math.cos(c.yaw)*${v};c.hp=100;g.player.x=X;g.player.z=Z;for(const o of g.cars)if(o!==c&&Math.hypot(o.x-X,o.z-Z)<5){o.x+=60;}const s=Math.sin(c.yaw),n=Math.cos(c.yaw),y=c.g?.position.y??g.hgt(X,Z),t=E.t;(${cam})(E,X,y,Z,s,n,t,g);}`,
});
/** Aparato por el aire entre dos puntos, con alabeo suave. */
const vuelo = (tipo, x, z, yaw, alto, v, cam) => ({
  prep: `(g,N,E)=>{const c=E.c=N.aereo.monta('${tipo}',${x},${z},${yaw},g.hgt(${x},${z})+${alto});E.x=${x};E.z=${z};E.y=g.hgt(${x},${z})+${alto};E.yaw=${yaw};}`,
  cada: `(g,N,E,dt)=>{const c=E.c,t=E.t;E.X=E.x+Math.sin(E.yaw)*${v}*t;E.Z=E.z+Math.cos(E.yaw)*${v}*t;c.x=E.X;c.z=E.Z;c.y=E.y+Math.sin(t*.8)*1.5;c.yaw=E.yaw;c.vx=c.vz=c.vy=0;c.vel=${v};c.hp=200;c.pot=.8;g.player.x=c.x;g.player.z=c.z;g.player.y=c.y;const s=Math.sin(c.yaw),n=Math.cos(c.yaw);(${cam})(E,c.x,c.y,c.z,s,n,t,g);}`,
});
const DETRAS = `(E,X,y,Z,s,n,t)=>E.cam(X-s*6.4+n*1.5,y+1.55,Z-n*6.4-s*1.5,X+s*7,y+1,Z+n*7,58)`, MORRO = `(E,X,y,Z,s,n,t)=>{const a=.5+t*.14;E.cam(X+s*6.2*Math.cos(a)+n*6.2*Math.sin(a),y+.85,Z+n*6.2*Math.cos(a)-s*6.2*Math.sin(a),X,y+.75,Z,42);}`;
export const ESCENAS = [
  { id: 'castillo', dur: 3.5, hora: .735, ...gira('castillo', 78, 30, .7, .07, 8) },
  { id: 'plaza', dur: 3, hora: .42, ...gira('iglesia', 52, 11, 2.2, .06, 9, 50) },
  { id: 'coche_tarde', dur: 3.5, hora: .7, ...ruta('saba', '#c0201c', 'ayto', 'toros', 14, MORRO, 30) },
  { id: 'coche_noche', dur: 4, hora: .93, lluvia: 1, ...ruta('saba', '#e8b21a', 'ayto', 'toros', 14, DETRAS, 30) },
  { id: 'mansion', dur: 3, hora: .72, ...gira('mansion', 58, 22, 2.1, .07, 4) },
  { id: 'mansion_noche', dur: 4, hora: .9, ...gira('mansion', 50, 17, 2.6, -.07, 4) },
  { id: 'heli_noche', dur: 3, previo: 240, hora: .785, ...vuelo('heli', -350, 420, 2.4, 75, 24, `(E,X,y,Z,s,n,t)=>{const a=2.6-t*.1;E.cam(X+Math.sin(E.yaw+a)*15,y+4,Z+Math.cos(E.yaw+a)*15,X,y,Z,50);}`) },
  { id: 'corre_hud', dur: 3.5, hora: .7, hud: true, prep: `(g,N,E)=>{const q=g.roadPointNear?.(g.POI.iglesia)??g.POI.iglesia,R=g.findRoute(q.x,q.z,g.POI.mansion.x,g.POI.mansion.z).map(a=>Array.isArray(a)?{x:a[0],z:a[1]}:a),A=R[1],B=R[2]??R[1];Object.assign(g.player,{x:A.x,z:A.z,yaw:Math.atan2(B.x-A.x,B.z-A.z)});g.player.y=g.hgt(A.x,A.z);E.yaw=g.player.yaw;E.R=R;E.i=2;g.camS.yaw=E.yaw+Math.PI;for(const k of ['KeyW','ShiftLeft'])dispatchEvent(new KeyboardEvent('keydown',{code:k,key:k==='KeyW'?'w':'Shift',bubbles:true}));}`, cada: `(g,N,E)=>{const p=g.player;while(E.i<E.R.length-1&&Math.hypot(E.R[E.i].x-p.x,E.R[E.i].z-p.z)<5)E.i++;const a=Math.atan2(E.R[E.i].x-p.x,E.R[E.i].z-p.z),d=Math.atan2(Math.sin(a-E.yaw),Math.cos(a-E.yaw));E.yaw+=d*.12;g.camS.yaw=E.yaw+Math.PI;}`, fin: `()=>{for(const k of ['KeyW','ShiftLeft'])dispatchEvent(new KeyboardEvent('keyup',{code:k,bubbles:true}));}` },
  { id: 'pantano', dur: 3, previo: 420, hora: .66, ...gira('pantano', 130, 34, .35, .05, 6, 50) },
  { id: 'avioneta', dur: 4, previo: 240, hora: .72, ...vuelo('avioneta', -300, 500, 2.6, 95, 38, `(E,X,y,Z,s,n,t)=>{const a=2.5+t*.12;E.cam(X+Math.sin(E.yaw+a)*13,y+3.2,Z+Math.cos(E.yaw+a)*13,X,y,Z,48);}`) },
  { id: 'caza', dur: 3.5, previo: 420, hora: .5, ...vuelo('caza', 900, -900, 3.6, 210, 120, `(E,X,y,Z,s,n,t)=>{const a=2.7-t*.16;E.cam(X+Math.sin(E.yaw+a)*22,y+5,Z+Math.cos(E.yaw+a)*22,X,y,Z,50);}`) },
  { id: 'calle_hud', dur: 4, hora: .45, hud: true, prep: `(g,N,E)=>{const q=g.POI.corredera;Object.assign(g.player,{x:q.x,z:q.z});g.player.y=g.hgt(q.x,q.z);g.S.weap.pistola=true;g.S.ammo=60;}`, cada: nada },
  { id: 'coche_hud', dur: 4, hora: .68, hud: true, ...ruta('saba', '#1f6fd6', 'iglesia', 'mansion', 24, `(E)=>{}`, 60) },
];
