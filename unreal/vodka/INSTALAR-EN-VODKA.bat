@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Valdeiglesias Wanted - Instalador para GTA VI (VODKA + VISE)
cd /d "%~dp0"

echo ====================================================================
echo   VALDEIGLESIAS WANTED - EDICION GTA VI (VODKA / LARP / VICTORY)
echo   Motor de scripts: VISE (MIT)  ^|  Multijugador: VI:MP
echo   CERO archivos de Rockstar incluidos - 100%% mod limpio
echo ====================================================================
echo.

set "RUNNER="
for %%D in (
  "%LOCALAPPDATA%\VODKA"
  "%LOCALAPPDATA%\VODKA\bin"
  "%LOCALAPPDATA%\VODKA Launcher"
  "%LOCALAPPDATA%\AmericasLauncher\sources\vodka"
  "%LOCALAPPDATA%\AmericasLauncher\sources\vodka-continued"
  "%LOCALAPPDATA%\Larp\bin"
  "%USERPROFILE%\Desktop\VODKA"
  "C:\Games\VODKA"
  "D:\Games\VODKA"
) do (
  if not defined RUNNER (
    if exist "%%~D\vodka.exe" set "RUNNER=%%~D"
    if exist "%%~D\larp.exe" set "RUNNER=%%~D"
    if exist "%%~D\victory.exe" set "RUNNER=%%~D"
  )
)

if defined RUNNER (
  echo [OK] Detectada carpeta del runner: "!RUNNER!"
  set /p "CONFIRM=Instalar aqui? (S/N, Enter = Si): "
  if /I "!CONFIRM!"=="N" set "RUNNER="
)

if not defined RUNNER (
  echo Arrastra aqui la carpeta donde esta tu vodka.exe (o larp.exe) y pulsa Enter:
  set /p "RUNNER=Ruta: "
  set "RUNNER=!RUNNER:"=!"
)

if not exist "!RUNNER!" (
  echo [ERROR] La carpeta "!RUNNER!" no existe.
  pause
  exit /b 1
)

echo.
if not exist "!RUNNER!\vise_core.dll" (
  echo [AVISO] No se ha detectado vise_core.dll en "!RUNNER!".
  echo   1) En VODKA Launcher (0.7.0+): ve a la pestana Mods -^> VISE y pulsa Instalar.
  echo   2) O descarga VISE-Runner-Bundle (MIT) desde https://github.com/letilav0/VISE/releases
  echo      y ejecuta su Install-VISE.cmd.
  echo.
  echo Copiando igualmente los scripts y audios de Valdeiglesias en "!RUNNER!\scripts\"...
)

if not exist "!RUNNER!\scripts" mkdir "!RUNNER!\scripts"
xcopy /E /Y /I "%~dp0scripts\*" "!RUNNER!\scripts\" >nul
if errorlevel 1 (
  echo [ERROR] No se pudieron copiar los archivos en "!RUNNER!\scripts\".
  pause
  exit /b 1
)

echo.
echo ====================================================================
echo   [OK] INSTALACION COMPLETADA EN: !RUNNER!\scripts\
echo ====================================================================
echo.
echo Arranca GTA VI con VODKA normalmente y dentro del juego usa:
echo   - F6        : Panel rapido Valdeiglesias Wanted + ISMAJAKI.COM
echo   - F7        : Radio San Martin (9 pistas reales; Shift+F7 parar)
echo   - F8        : Empezar siguiente encargo del pueblo con voces reales
echo   - E         : Entregar / completar en el punto amarillo
echo   - F9        : Cancelar encargo activo
echo   - Insert/F4 : Menu VISE -^> Extensions ^& Custom Menus -^> Valdeiglesias
echo.
echo Para jugar ONLINE con tu hermano/amigos en VI:MP:
echo   Copia la carpeta "vimp-server\resources\valdeiglesias-wanted" dentro
echo   de "resources\" de tu servidor VI:MP y anade "ensure valdeiglesias-wanted"
echo   en tu server.cfg (hay un server.cfg listo en vimp-server\).
echo.
pause
