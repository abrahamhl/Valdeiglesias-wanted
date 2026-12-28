// En la aplicación de Windows (carpeta escritorio/): botón para salir y pantalla completa de la ventana, no de la página.
export function creaEscritorio(g) {
  const PC = window.VWPC, menu = document.getElementById('menu'); if (!PC) return null; document.body.classList.add('nxPC');
  const lleno = document.getElementById('mFull'); if (lleno) lleno.onclick = () => PC.pantalla();
  const b = document.createElement('button'); b.id = 'nxSal'; b.textContent = 'Salir del juego'; let t = 0;
  b.onclick = () => { if (Date.now() - t < 4000) { g.save?.(); PC.sal(); return; } t = Date.now(); b.textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { b.textContent = 'Salir del juego'; }, 4000); };
  menu?.append(b); return { b };
}
