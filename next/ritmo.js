// Que vaya fluido en cualquier equipo. Primero se ajusta la resolución; si bajarla no arregla nada es que el límite está en
// cuántas cosas hay a la vista, así que se devuelve la nitidez y se acorta lo que se dibuja a lo lejos.
export const ESCALAS = [.6, .7, .8, .9, 1, 1.25, 1.5, 1.75], VISTAS = [1, .75, .55, .4];
/** `cuadro` = lo que debe durar un fotograma: 16,7 ms a 60 y 33,3 en los equipos que van a 30 fijos. */
export function creaRitmo(inicio = 4, tope = ESCALAS.length - 1, cuadro = 16.7, suelo = 0) { // suelo: de ahí no baja la nitidez (en el móvil, menos se ve a cuadros)
  let i = Math.min(inicio, tope), j = 0, suma = 0, n = 0, bien = 0, techo = tope, enfriar = 0, antes = null, saltar = 0, fijo = false, malas = 0, q = cuadro / 16.7;
  const cambia = (m) => { antes = m; bien = 0; saltar = 350; return true; };
  return {
    get i() { return i; }, get vista() { return j; }, get fijo() { return fijo; },
    /** Ya no queda nada que recortar aquí y sigue sin llegar: toca bajar de calidad. */
    get agotado() { return (i <= suelo && j === VISTAS.length - 1) || malas >= 3; },
    reinicia(c = cuadro) { q = c / 16.7; i = Math.min(inicio, tope); j = 0; techo = tope; suma = n = bien = enfriar = 0; antes = null; fijo = false; malas = 0; saltar = 1500; },
    /** Recibe lo que ha tardado un fotograma (ms). Devuelve true si ha cambiado algo. */
    mide(ms) {
      if (ms > 400 || ms <= 0) return false;
      if (saltar > 0) { saltar -= ms; return false; } // tras un cambio, el primer instante no cuenta
      suma += ms; n++; if (suma < 1100) return false;
      const m = suma / n; suma = n = 0; malas = m > 42 * q ? malas + 1 : 0; // tres medidas seguidas a menos de 24 por segundo: no se espera más
      if (fijo) return false; if (enfriar > 0 && --enfriar === 0) techo = tope;
      const A = antes; antes = null;
      if (A && A.que === 'res' && m > A.m * .95) { // menos píxeles y sigue igual: no es la resolución
        if (j < VISTAS.length - 1) { i = A.i; j++; return cambia({ que: 'vista', m, i }); }
        i = A.i; fijo = m > 21 * q; return true; // ni una cosa ni la otra (ahorro de batería, pantalla a 30): se queda nítido y quieto
      }
      if (m > 20.5 * (q > 1 ? .92 * q : 1)) {
        if (i > suelo) { const de = i; i = Math.max(suelo, i - (m > 34 * q ? 2 : 1)); techo = Math.max(i, de - 1); enfriar = 30; return cambia({ que: 'res', m, i: de }); }
        if (j < VISTAS.length - 1) { j++; return cambia({ que: 'vista', m, i }); }
        return false;
      }
      bien = m < 17.8 * q ? bien + 1 : 0;
      if (bien >= 4 && i < techo) { i++; bien = 0; saltar = 350; return true; }
      if (bien >= 12 && i === techo && j > 0 && enfriar === 0) { j--; enfriar = 30; bien = 0; saltar = 350; return true; }
      return false;
    },
  };
}

/** ¿Este móvil puede con 60 por segundo? Si en dos tramos seguidos de 2 s uno de cada cuatro fotogramas llega tarde, no: más vale ir a 30
 *  clavados (y con la mitad de calor) que saltar entre 60 y 25, que es lo que se nota como lag. `mide` devuelve true una vez, al decidirlo. */
export function creaPauta() {
  let n = 0, tarde = 0, suma = 0, malos = 0, a30 = false;
  return {
    get a30() { return a30; },
    reinicia() { n = tarde = suma = malos = 0; a30 = false; },
    mide(ms) {
      if (a30 || ms <= 0 || ms > 400) return false; // los parones de carga no cuentan
      n++; suma += ms; if (ms > 22) tarde++; if (suma < 2000) return false;
      malos = tarde > n * .25 ? malos + 1 : 0; n = tarde = suma = 0; return malos >= 2 ? a30 = true : false;
    },
  };
}
