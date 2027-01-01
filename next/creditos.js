// Los créditos dentro del juego: las licencias libres piden decir de quién es cada cosa donde se usa. Sale de CREDITOS.md, así no hay dos listas.
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
/** Una línea de texto con enlaces, negritas y código. Solo enlaces https. */
export const linea = (t) => esc(t).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/(^|[\s(])(https:\/\/[^\s<)]+[^\s<).,;:])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1');
export function aHtml(md) {
  let h = '', lista = false, tabla = false; const cierra = () => { if (lista) h += '</ul>'; if (tabla) h += '</table>'; lista = tabla = false; };
  for (const l of md.replace(/\n(?=[^\n#|\-*\s]|[ \t]+[^\-*\s])[ \t]*/g, ' ').split('\n')) { // las líneas cortadas siguen siendo la misma frase
    const t = l.trim(), m = /^(#{1,3})\s+(.*)/.exec(t); if (m) { cierra(); h += `<h${m[1].length + 1}>${linea(m[2])}</h${m[1].length + 1}>`; continue; }
    if (/^[-*] /.test(t)) { if (tabla) cierra(); if (!lista) { h += '<ul>'; lista = true; } h += `<li>${linea(t.slice(2))}</li>`; continue; }
    if (t.startsWith('|')) { if (/^\|[\s:|-]+\|$/.test(t)) continue; if (lista) cierra(); if (!tabla) { h += '<table>'; tabla = true; } h += '<tr>' + t.replace(/^\||\|$/g, '').split('|').map((c) => `<td>${linea(c.trim())}</td>`).join('') + '</tr>'; continue; }
    cierra(); if (t) h += `<p>${linea(t)}</p>`;
  } cierra(); return h;
}
export function creaCreditos() {
  const D = document, el = D.createElement('div'), st = D.createElement('style'); let puesto = false;
  st.textContent = '#nxCr{position:fixed;inset:0;z-index:60;display:none;background:#07080bf2;color:#e9e6dd;font:400 16px/1.45 "Barlow Condensed","Arial Narrow",sans-serif}#nxCr.on{display:block}#nxCr .p{max-width:860px;height:100%;margin:auto;overflow:auto;padding:max(18px,env(safe-area-inset-top)) 20px 90px;box-sizing:border-box;-webkit-overflow-scrolling:touch}#nxCr h2{font:400 34px/1.1 Anton,"Arial Narrow",sans-serif;color:#ffd23f;margin:0 0 10px}#nxCr h3{font-size:20px;margin:22px 0 4px;color:#ffd23f}#nxCr ul{margin:0;padding-left:18px}#nxCr a{color:#8fd3ff;overflow-wrap:anywhere}#nxCr table{border-collapse:collapse;width:100%}#nxCr td{border-top:1px solid #fff2;padding:5px 8px 5px 0;vertical-align:top;overflow-wrap:anywhere}#nxCr .close{position:fixed;right:max(16px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));min-height:46px;padding:0 20px;border:0;border-radius:8px;background:#ffd23f;color:#000;font:700 18px "Barlow Condensed",sans-serif;cursor:pointer}';
  el.id = 'nxCr'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Créditos'); el.innerHTML = '<div class="p" tabindex="0"><h2>Créditos</h2><div class="t">Cargando…</div></div><button class="close">Cerrar</button>'; D.head.append(st); D.body.append(el);
  const cierra = () => el.classList.remove('on'); el.querySelector('.close').onclick = cierra; for (const t of ['keydown', 'pointerdown', 'wheel']) el.addEventListener(t, (e) => { if (t === 'keydown' && e.code === 'Escape') cierra(); e.stopPropagation(); }, { passive: true }); addEventListener('keydown', (e) => { if (e.code === 'Escape' && el.classList.contains('on')) { e.stopImmediatePropagation(); cierra(); } }, true);
  async function abre() { document.exitPointerLock?.(); el.classList.add('on'); el.querySelector('.p').focus(); if (puesto) return; try { const r = await fetch('CREDITOS.md'); if (!r.ok) throw 0; el.querySelector('.t').innerHTML = aHtml((await r.text()).replace(/^# .*\n/, '')); puesto = true; } catch { el.querySelector('.t').textContent = 'No se han podido abrir. Están en el archivo CREDITOS.md del juego.'; } }
  const b = D.createElement('button'); b.className = 'pb'; b.textContent = 'Créditos'; b.onclick = abre; D.querySelector('#ovPause .pgrid')?.append(b);
  const a = D.getElementById('attr'); if (a) { const c = D.createElement('button'); c.textContent = 'Ver todos los créditos'; c.style.cssText = 'background:none;border:0;color:#ffd23f;text-decoration:underline;font:inherit;cursor:pointer;min-height:44px;padding:0 8px'; c.onclick = abre; a.append(' ', c); }
  return { abre, cierra, get on() { return el.classList.contains('on'); } };
}
