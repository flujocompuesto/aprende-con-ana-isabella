#!/bin/sh
# Genera los PNG del ícono de la app (img/app/) a partir de img/app/icono.svg.
# Usa Google Chrome sin ventana para dibujar el SVG y `sips` (viene con macOS)
# para achicarlo. Correrlo desde la raíz del repo cada vez que cambie el SVG:
#   sh herramientas/generar-iconos.sh
set -e
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
TEMP="$(mktemp -d)"
trap 'rm -rf "$TEMP"' EXIT

# Una página que muestra el SVG a pantalla completa (512 × 512).
printf '<!doctype html><style>html,body{margin:0;overflow:hidden}img{display:block;width:100vw;height:100vh}</style><img src="file://%s/img/app/icono.svg">' "$RAIZ" > "$TEMP/icono.html"

"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=512,512 --screenshot="$TEMP/icono-512.png" "file://$TEMP/icono.html" >/dev/null 2>&1

cp "$TEMP/icono-512.png" "$RAIZ/img/app/icono-512.png"
sips -z 192 192 "$TEMP/icono-512.png" --out "$RAIZ/img/app/icono-192.png" >/dev/null
# El de Apple (iPad / iPhone) va de 180 y sin transparencia: el iPad le pone
# las esquinas redondas solo.
sips -z 180 180 "$TEMP/icono-512.png" --out "$RAIZ/img/app/icono-apple.png" >/dev/null
ls -l "$RAIZ"/img/app/*.png
