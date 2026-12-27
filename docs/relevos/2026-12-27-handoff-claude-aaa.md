# 2026-12-27 · Handoff para Claude y Hoja de Ruta Triple A

**Rama:** `pulido-next-08` (sobre `valdeiglesias-next`, base `05d78fa`) · **Autor saliente:** Antigravity · **Destino:** Handoff a Claude + continuación de mejoras AAA

---

## 1. Inventario completo de entregables (Google Drive)

Todos los archivos están subidos a la cuenta de Google Drive del usuario y listos para descargar o retomar:

| Archivo en Google Drive | Tamaño | Google Drive ID | Qué contiene |
|---|---|---|---|
| **`Valdeiglesias-Wanted-PC-Nativo-RTX3060.zip`** | **248 MB** (327 MB desc.) | `1KzqoI_ITvSqgYfSb9sVXQZbvvIX55SGG` | **Juego nativo Windows x64 independiente** (`ValdeiglesiasWanted.exe` 100 MB + `ValdeiglesiasWanted.pck` 228 MB) en **Godot 4.8 Forward+ Vulkan + Jolt Physics 3D**. Sin navegador y sin GTA VI. |
| **`Valdeiglesias-Wanted-PC-Nativo-CODIGO-FUENTE.zip`** | **140 MB** | `12WzCY8WRGSeQIGH7j1Sy3oUuc2HVeRgQ` | **Proyecto fuente completo de Godot 4.8** (`Valdeiglesias-wanted-PC/`: `scripts/`, `scenes/`, `project.godot`, `export_presets.cfg`, 24 mapas PBR 2K CC0, 3 HDRI 2K CC0, 34 `.glb` convertidos a PNG estándar, mallas `.obj` de San Martín y audio `.mp3`). |
| **`Valdeiglesias-Wanted-Final-S21FE.apk`** | **83 MB** | `1jC54JZYR1yzEnDG8DtViJpy95UDwa-9N` | **Última APK Android firmada (v2+v3)** (`es.valdeiglesias.wanted.beta`, `targetSdkVersion 35`). Contiene **100 %** de los commits web/móvil hasta `2f9b98e` (Next 0.8 pulido + conducción/retícula/interiores/grúas+Sims + cooperativo con fichas/racha + Pase de Batalla 20 nv + Peñas + Elo + branding total `ismajaki.com` + mejoras de iluminación/lluvia). |
| **`Valdeiglesias-Wanted-PC-RTX3060.zip`** | **81 MB** | `11z1Oqrv_j6tx1Zc4-j8v4OiDaTi3Hl6-` | Versión PC de navegador (Next 0.8 con perfil automático `RTX`, 32 luces, SSR 64 pasos, SSGI, lluvia y POM). |
| **`Valdeiglesias-Wanted-GTA6-VODKA-TODO-EN-UNO.zip`** | **68 MB** | `1-TFZhLwKDb9ue8__q7mLc8bmRa5RkwPY` | Pack todo-en-uno opcional para GTA VI VODKA (VISE v1.1.0 MIT + VI:MP v0.3.9 GPL-3.0 + OpenRAGE CLI v0.2.0 MIT + `unreal/vodka/`). |

---

## 2. Estado exacto del repositorio Git (`pulido-next-08`)

Historial de commits sobre `valdeiglesias-next` (`05d78fa`):
1. `473e1d3` — Pulido de Next 0.8: farolas derribadas, física sin fugas, cambio de arma, escalada y Ultra en interiores.
2. `73ce973` — Mejoras AAA de Next 0.8: conducción progresiva, retícula dinámica + hitmarker, interiores decorados, fusión grúas + editor Los Sims e intensidad de mundo abierto.
3. `643462f` — Cooperativo con fichas, racha sin abandonar (aunque se vaya un amigo), 8 skins desbloqueables y 7 decoraciones VIP.
4. `73f1222` — Temporada 1 `ISMAJAKI.COM`: Pase de Batalla (20 niveles), Rango Competitivo (Elo), Peñas/Clanes, 3 modos rápidos (Rey de la Plaza, Relámpago Urbano, Duelo Express) y branding total (5 skins, 2 vinilos de coche, mansión VIP).
5. `2f9b98e` — Perfil gráfico PC RTX 3060 en Next 0.8 (32 luces dinámicas, 10 faros, reflejos SSR 64 pasos, ondas de lluvia, SSGI 28 muestras, niebla volumétrica, POM 16 pasos).
6. `8a9a961` — Mod pack opcional para GTA VI en VODKA (`unreal/vodka/`).
7. `ce7ab74` — Generador reproducible del mundo nativo PC (`unreal/pc_godot_world.py`) + relevo.

### Verificado vs Pendiente
- **Verificado en VM Linux headless:** `npm run lint`, `npm run typecheck`, `npm test` (22 archivos / 189 tests en verde), `npm run build` (Vite OK), `validate-luau-scripts.py --strict --check` (0 errores), Godot 4.8 `--import` limpio de todos los `.glb`/PBR 2K/HDRI 2K, `--headless --quit-after 5` con **0 errores** y exportación Windows x64 (`ValdeiglesiasWanted.exe` + `.pck`).
- **Pendiente de probar en hardware real (RTX 3060 / S21 FE):**
  - Rendimiento real Vulkan (FPS / frametime / VRAM) a 1080p y 1440p de `ValdeiglesiasWanted.exe` en la RTX 3060.
  - Instalación y prueba táctil de `Valdeiglesias-Wanted-Final-S21FE.apk` en el Samsung Galaxy S21 FE.

---

## 3. Hoja de Ruta Triple A (próximos saltos de nivel para Claude)

Ordenada por impacto visual y jugable en el **juego nativo PC (`Valdeiglesias-wanted-PC`, Godot 4.8 Forward+ Vulkan + Jolt 3D)** y en la **versión móvil/web (`next/`)**:

### Fase A — Acabado visual de calle de esta generación (prioridad máxima en PC nativo)
1. **Plaza Real → Iglesia de San Martín a detalle fotorealista (150 m clave):**
   - Sustituir las cajas extruidas del tramo central por fachadas modulares en Blender (`.glb`) con balcones de forja, persianas, portales con profundidad real, zócalos de granito biselados, canalones, cables aéreos, carteles de bares locales y aceras con bordillo real.
   - Añadir **decals proyectados** (`Decal` en Godot 4.8) para desconchados de cal, manchas de humedad, pasos de cebra, alcantarillas, grietas de asfalto y charcos con rugosidad dinámica al llover.
   - Integrar **oclusión y streaming por celdas (HLOD / VisibilityRange)** para que los 5.962 edificios mantengan >60 FPS constantes a 1440p en RTX 3060 con SDFGI + sombras 4K activas.
2. **Clima y noche estilo GTA IV:**
   - Lluvia volumétrica con partículas GPU (`GPUParticles3D`), gotas en pantalla/parabrisas, mojadura progresiva de materiales (reducción dinámica de `roughness` + `clearcoat` en asfalto y piedra) y relámpagos con retardo de trueno.
   - Sombras reales en las 61 farolas cercanas (pool de 8–12 `OmniLight3D`/`SpotLight3D` con sombras dinámicas por proximidad) + faros de coches proyectando luz volumétrica en niebla.
3. **Interiores accesibles sin cortes:**
   - Abrir los interiores clave (Bar de la Plaza, Taller, Comisaría, Mansión `ISMAJAKI.COM`, Ayuntamiento) con `ReflectionProbe` dedicado y transición suave de exposición (Auto-Exposure).

### Fase B — Conducción y físicas con peso real (Jolt Physics 3D)
4. **Vehículos AAA sobre `VehicleBody3D` / Jolt:**
   - Pasar de cinemática básica a suspensión independiente por rueda (`VehicleWheel3D` con curvas de agarre Pacejka simplificadas, transferencia de peso en frenada/curva, derrape controlable con humo de neumático `GPUParticles3D` y marcas de frenada con `Decal`).
   - **Daño y deformación por zonas:** parachoques, capó y puertas desprendibles con `RigidBody3D`, chispas en colisión, cristales rotos y humo/fuego de motor.
   - **Sonido de motor procedural o por capas RPM** (ralentí, aceleración, corte de inyección, derrape y claxon) + cámara de interior con volante giratorio.
   - Diferenciación real de los 3 arquetipos: **Utilitario** (ligero, subvirador), **Deportivo Pádel GTR** (tracción trasera, sobreviraje divertido, frenos secos) y **Todoterreno Conquer** (suspensión larga para caminos de tierra hacia el pantano y pinares).

### Fase C — Movimiento, combate y gunplay AAA
5. **Personaje y animaciones fluidas:**
   - Integrar rig humanoide con `AnimationTree` (BlendSpace2D caminar/trotar/esprintar, salto/aterrizaje, trepar muros bajos, cobertura en esquinas, entrar/salir de coche con animación real e **IK de pies** sobre cuestas del terreno IGN).
   - Cámara al hombro + primera persona con retroceso físico real, recarga animada, dispersión progresiva, *hitmarkers*, trazadoras, casquillos físicos e impactos con partículas según material (piedra, metal, madera, tierra).

### Fase D — Pueblo vivo, tráfico, policía e IA
6. **Tráfico y peatones con rutinas:**
   - Red de carriles generada directamente desde los ejes OSM de `unreal/salida/calles.json` (respeto de semáforos/cruces, adelantamiento o frenada ante el jugador, bocinazos y reacción de pánico).
   - Peatones con rutinas horarias (mañana mercado/plaza, tarde terrazas, noche fiesta/bares) y sistema de reacciones ante delitos.
7. **Policía con niveles de búsqueda (1 a 5 estrellas):**
   - Búsqueda con cono de visión real, última posición conocida, controles de carretera en accesos de la M-501, persecuciones coordinadas y negociación/soborno o huida por pinares.

### Fase E — Historia completa, sonido espacial y multijugador nativo
8. **Campaña de `historia/` con escenas:**
   - Trasladar todas las misiones de `historia/` con diálogos en español (respetando permisos de voces reales), cinemáticas con cámaras en tiempo real, guardado persistente JSON/SQLite y eventos aleatorios por barrios.
9. **Audio 3D espacial (`AudioStreamPlayer3D` + buses con reverb por zona):**
   - Reverb de calle estrecha vs plaza abierta vs interior, campanas de la iglesia cada hora, bullicio de bares y pájaros/viento en pinares.
10. **Cooperativo y competitivo nativo (4 jugadores ENet/WebRTC en Godot 4.8):**
    - Sincronización de coches, físicas y misiones cooperativas para jugar con tu hermano y amigos, conservando el **Pase de Batalla `ISMAJAKI.COM`**, **Peñas**, **Rango Elo** y **racha sin abandonar** aunque un jugador salga de la partida.

---

## 4. Notas técnicas clave para Claude (evitar trampas ya resueltas)
- **Ejes de `unreal/mundo.py`:** `+X` Este, `+Y` Arriba, `+Z` Sur en metros — coinciden 1:1 con Godot 4.
- **Godot 4.8 y `.glb`:** Godot 4.8 rechaza `EXT_meshopt_compression`, `KHR_mesh_quantization` y `EXT_texture_webp` en `extensionsRequired`. Los 34 `.glb` dentro de `Valdeiglesias-wanted-PC/assets/{cars,characters}` **ya están convertidos** a glTF 2.0 PNG estándar. Si añades nuevos `.glb` desde `next/`, descomprímelos primero con `@gltf-transform` + `meshoptimizer` + `sharp` y borra cualquier `.glb.import` antiguo antes de `--import`.
- **No tocar `main` sin permiso explícito del usuario:** trabajar siempre en rama (`pulido-next-08` o nueva rama desde `valdeiglesias-next`) y abrir PR.
