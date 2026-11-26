#!/bin/sh
# Arma dos versiones con el mismo código: gimnasio.html (artifact de claude.ai) y web/index.html (GitHub Pages + Drive).
cd "$(dirname "$0")"
{ cat head.html; printf "<script>(() => {'use strict';\n"; cat logic.js claude.js views.js; printf "})();</script>\n"; } > gimnasio.html
mkdir -p web
{ printf '<!doctype html>\n<html lang="es">\n<meta charset="utf-8">\n'; sed 's#<meta name="claude:viewport-fit-sides" content="cover">#<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Gimnasio">\n<meta name="theme-color" content="\#0e0f0d">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icono-180.png">#' head.html; printf "<script>(() => {'use strict';\n"; cat logic.js drive.js views.js; printf "})();</script>\n</html>\n"; } > web/index.html
for f in gimnasio.html web/index.html; do node -e "const s=require('fs').readFileSync('$f','utf8');const m=s.match(/<script>([\s\S]*)<\/script>/g);new Function(m[m.length-1].replace(/<\/?script>/g,''));console.log('$f sintaxis ok')"; done
