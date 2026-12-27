@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Valdeiglesias Wanted - Compilador RAGE 9 (.zdr / .ztyp / .dgtex)
cd /d "%~dp0"

echo ====================================================================
echo   COMPILADOR DE MODELOS 3D Y TEXTURAS PARA GTA VI (RAGE 9 / VISE)
echo   Convierte los .obj de San Martin y PNG de ISMAJAKI.COM a
echo   mods\stream\addon\*.zdr + *.ztyp y mods\textures\*.dgtex
echo   usando un prop donante de TU propia copia local de GTA VI.
echo ====================================================================
echo.
echo Requisitos (todos MIT / gratuitos):
echo   1. Python 3 en PATH (python.org)
echo   2. Repositorio VISE (https://github.com/letilav0/VISE)
echo   3. OpenRAGE CLI (https://github.com/ragetools/openrage)
echo.

set /p "GAME_DIR=Ruta a tu carpeta de GTA VI (donde esta levels.rpf / data\ttdb): "
set "GAME_DIR=!GAME_DIR:"=!"
set /p "RUNNER_DIR=Ruta a tu carpeta de VODKA (donde esta vodka.exe y mods\): "
set "RUNNER_DIR=!RUNNER_DIR:"=!"
set /p "VISE_DIR=Ruta donde descomprimiste el repo de VISE (con scripts\stream-prop\): "
set "VISE_DIR=!VISE_DIR:"=!"

if not exist "!VISE_DIR!\scripts\stream-prop\stream_prop.py" (
  echo [ERROR] No se encuentra "!VISE_DIR!\scripts\stream-prop\stream_prop.py".
  pause
  exit /b 1
)

if not exist "%~dp0donor" mkdir "%~dp0donor"

echo.
echo [1/3] Extrayendo prop donante desde TU copia local con openrage...
openrage --game "!GAME_DIR!" extract "levels.rpf/levels/americas/props/electronics/am_electronics.rpf/Prop_Am_Camera_Action_01a.#dr" -o "%~dp0donor"
openrage --game "!GAME_DIR!" extract "levels.rpf/levels/americas/props/electronics/am_electronics_metadata.rpf/am_electronics.#typ" -o "%~dp0donor"

if not exist "%~dp0donor\Prop_Am_Camera_Action_01a.#dr" (
  echo [AVISO] openrage no extrajo el donante automaticamente (comprueba que openrage esta en PATH).
  echo         Puedes extraer esos 2 archivos manualmente en la carpeta donor\ y reejecutar este .bat.
  pause
  exit /b 1
)

echo.
echo [2/3] Compilando modelos 3D de San Martin (.obj -^> .zdr + .ztyp)...
for %%M in (cartel_ismajaki cartel_san_martin castillo_coracera iglesia_san_martin) do (
  echo   - Compilando %%M...
  py -I "!VISE_DIR!\scripts\stream-prop\stream_prop.py" ^
    --obj "%~dp0assets-rage9\models\%%M.obj" ^
    --name "vw_%%M" ^
    --out "!RUNNER_DIR!\mods\stream" ^
    --donor-dr "%~dp0donor\Prop_Am_Camera_Action_01a.#dr" ^
    --donor-typ "%~dp0donor\am_electronics.#typ" ^
    --palette piedra=1,0 tejado=3,4 soporte=1,3 marco=3,2 panel=4,2 poste=1,0
)

echo.
echo [3/3] Listo. Los archivos .zdr y .ztyp estan en: !RUNNER_DIR!\mods\stream\addon\
echo Para anadir texturas personalizadas (.dgtex con vise-textures.asi), usa:
echo   py -I "!VISE_DIR!\scripts\stream-texture\stream_texture.py" add ^
echo     --pool "!GAME_DIR!\data\ttdb\props\ttdb_props_1_3.ttpf" ^
echo     --template 0xE4311782DAE8CAB1 ^
echo     --png "%~dp0assets-rage9\textures\valla_ismajaki.png" ^
echo     --name vw_valla_ismajaki ^
echo     --out "!RUNNER_DIR!\mods\textures\vw_valla_ismajaki.dgtex"
echo.
pause
