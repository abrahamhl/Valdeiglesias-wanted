#!/bin/bash
# Compila el juego para la consola con el contenedor libre de libxenon. Uso: xbox360/compila.sh [carpeta de salida]
set -e; cd "$(dirname "$0")"; SALE=$(mkdir -p "${1:-salida}" && cd "${1:-salida}" && pwd)
docker run --rm -v "$PWD/fuente:/f:ro" -v "$SALE:/s" free60/libxenon:latest bash -lc '
set -e; X=$DEVKITXENON; M="-DXENON -m32 -maltivec -fno-pic -mpowerpc64 -mhard-float -L$X/xenon/lib/32"
xenon-gcc -O2 -Wall -Wno-misleading-indentation $M -I$X/usr/include -c /f/juego.c -o /tmp/juego.o
xenon-gcc -O2 -Wall -Wno-misleading-indentation $M -I$X/usr/include -c /f/consola.c -o /tmp/consola.o
xenon-gcc /tmp/consola.o /tmp/juego.o $M -Wl,--gc-sections -L$X/usr/lib -lxenon -lfat -lm -n -T $X/app.lds -o /tmp/v.elf
xenon-objcopy -O elf32-powerpc --adjust-vma 0x80000000 /tmp/v.elf /s/xenon.elf; xenon-strip /s/xenon.elf; ls -l /s/xenon.elf'
