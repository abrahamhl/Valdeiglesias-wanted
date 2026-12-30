// La pantalla de carga: láminas del pueblo en dos capas que se mueven solas, con su avance y un consejo. Va lo primero, antes que el juego.
// El movimiento es todo CSS (transform y opacity): sigue fluido aunque el navegador esté ocupado levantando casas.
(() => {
  const D = document, B = 'next/carga/', N = 3, CADA = 7, T = N * CADA, p = (s) => (s / T * 100).toFixed(2) + '%';
  const CONSEJOS = ['Toca el minimapa para verlo grande; otra vez, y sale el mapa entero.', 'El botón amarillo sale justo donde se puede hacer algo.', 'Si la policía te da el alto, párate: con una estrella solo quieren hablar.', 'En la cantera sacas piedra para levantar tu casa.', 'Un toque a correr y sigues corriendo hasta que sueltes el mando.', 'Los cortafuegos del monte son para la moto de campo.', 'Desde el móvil puedes llamar a un amigo y jugar en el mismo pueblo.', 'Los trabajos salen en amarillo en el mapa.'];
  const st = D.createElement('style'); st.textContent = `#nxLam{position:fixed;inset:0;z-index:200;overflow:hidden;background:#1a0f2a;color:#fff;font-family:"Barlow Condensed","Arial Narrow",sans-serif;transition:opacity .6s;touch-action:none;user-select:none;-webkit-user-select:none}#nxLam.fuera{opacity:0;pointer-events:none}#nxLam[hidden]{display:none}
#nxLam .l{position:absolute;inset:0;opacity:0;animation:nxcL ${T}s linear infinite both;will-change:opacity}#nxLam .l i{position:absolute;inset:-4%;background:center/cover no-repeat;animation:nxcF ${T}s linear infinite both;will-change:transform}#nxLam .l img{position:absolute;right:7%;bottom:-3%;height:96%;max-width:62%;object-fit:contain;object-position:bottom right;animation:nxcS ${T}s cubic-bezier(.2,.6,.3,1) infinite both;will-change:transform;filter:drop-shadow(0 6px 26px #1a0f2a99)}#nxLam .l.c img{height:58%;right:4%;bottom:6%}
@keyframes nxcL{0%{opacity:0}${p(.5)}{opacity:1}${p(CADA)}{opacity:1}${p(CADA + .5)}{opacity:0}100%{opacity:0}}
@keyframes nxcF{0%{transform:scale(1.02) translate3d(1.5%,0,0)}${p(CADA + .5)}{transform:scale(1.1) translate3d(-2%,-1%,0)}100%{transform:scale(1.1) translate3d(-2%,-1%,0)}}
@keyframes nxcS{0%{transform:translate3d(34%,0,0)}${p(1.1)}{transform:translate3d(3%,0,0)}${p(CADA)}{transform:translate3d(-4%,0,0)}${p(CADA + .5)}{transform:translate3d(-9%,0,0)}100%{transform:translate3d(-9%,0,0)}}
#nxLam .t{position:absolute;left:max(28px,env(safe-area-inset-left));right:max(28px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));padding-top:80px}#nxLam::after{content:"";position:absolute;inset:auto 0 0;height:52%;background:linear-gradient(0deg,#120a1ef2,#120a1e00);z-index:0}#nxLam .t{z-index:1}
#nxLam h2{margin:0;font:400 clamp(34px,7.4vw,84px)/.9 Anton,"Arial Narrow",sans-serif;letter-spacing:.01em;text-transform:uppercase;color:#fff;text-shadow:0 3px 0 #120a1e}#nxLam h2 b{font-weight:400;color:#ffd23f}#nxLam p{margin:12px 0 10px;max-width:34em;font-size:clamp(16px,2vw,22px);line-height:1.25;font-weight:600;min-height:1.3em}
#nxLam .b{position:relative;height:6px;border-radius:3px;background:#ffffff2e;overflow:hidden}#nxLam .b i{position:absolute;inset:0;background:#ffd23f;transform:scaleX(0);transform-origin:0 50%;transition:transform .5s}#nxLam .b::after{content:"";position:absolute;inset:0;width:30%;background:linear-gradient(90deg,#fff0,#ffffffb0,#fff0);animation:nxcB 1.5s linear infinite}@keyframes nxcB{from{transform:translateX(-110%)}to{transform:translateX(440%)}}
#nxLam small{display:flex;justify-content:space-between;margin-top:8px;font-size:15px;font-weight:600;color:#ffe9c9;font-variant-numeric:tabular-nums}
@media(orientation:portrait){#nxLam .l img{right:-6%;height:66%;bottom:16%;max-width:90%}#nxLam .l.c img{height:auto;width:88%;bottom:26%}}@media(prefers-reduced-motion:reduce){#nxLam .l i,#nxLam .l img{animation-name:none}}`;
  const C = D.createElement('div'); C.id = 'nxLam'; C.setAttribute('role', 'status'); C.setAttribute('aria-label', 'Cargando el juego');
  for (let i = 0; i < N; i++) { const l = D.createElement('div'), d = `${i * CADA - (i ? 0 : .5)}s`; l.className = 'l' + (i === 1 ? ' c' : ''); l.innerHTML = `<i style="background-image:url(${B}f${i + 1}.webp);animation-delay:${d}"></i><img alt="" src="${B}s${i + 1}.webp" style="animation-delay:${d}">`; l.style.animationDelay = d; C.append(l); }
  const t = D.createElement('div'); t.className = 't'; t.innerHTML = '<h2>Valdeiglesias <b>Wanted</b></h2><p></p><div class="b"><i></i></div><small><span></span><span></span></small>'; C.append(t); D.head.append(st); (D.body ?? D.documentElement).append(C);
  const pc = t.querySelector('p'), ba = t.querySelector('.b i'), [q, n] = t.querySelectorAll('small span'); let k = 0, c = Math.floor(Math.random() * CONSEJOS.length), reloj = 0;
  const consejo = () => { pc.textContent = CONSEJOS[c++ % CONSEJOS.length]; };
  const api = window.__carga = {
    get on() { return !C.hidden && !C.classList.contains('fuera'); },
    /** Avance de 0 a 1 (nunca retrocede) y qué se está haciendo. */
    pon(v, txt) { k = Math.max(k, Math.min(1, v)); ba.style.transform = `scaleX(${k})`; n.textContent = Math.round(k * 100) + ' %'; if (txt) q.textContent = txt; },
    abre(v = 0, txt) { k = 0; C.hidden = false; void C.offsetWidth; C.classList.remove('fuera'); api.pon(v, txt); clearInterval(reloj); reloj = setInterval(consejo, 5000); },
    cierra() { clearInterval(reloj); C.classList.add('fuera'); setTimeout(() => { if (C.classList.contains('fuera')) C.hidden = true; }, 700); },
  };
  consejo(); api.abre(.04, 'Preparando el pueblo'); const t0 = performance.now();
  // mientras baja y se levanta el pueblo, manda lo que va diciendo el juego; al estar listo, la portada
  const mira = setInterval(() => {
    const l = D.getElementById('load')?.textContent ?? '', go = D.getElementById('go'); if (/Descargando/.test(l)) api.pon(.18 + Math.min(.2, (performance.now() - t0) / 60000), 'Bajando calles y relieve'); else if (/Levantando/.test(l)) api.pon(.45, 'Levantando casas');
    if (!go || go.disabled) return; const falla = go.textContent === 'REINTENTAR'; if (!falla && !window.__next && performance.now() - t0 < 60000) return api.pon(.8, 'Llenando las calles'); clearInterval(mira); api.pon(1); api.cierra();
  }, 120);
})();
