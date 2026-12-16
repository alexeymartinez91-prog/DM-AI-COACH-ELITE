#!/usr/bin/env bash
# Genera la versión estática para GitHub Pages en out/.
# La ruta /api/ai es de servidor y no puede exportarse: se aparta durante
# el build y se restaura siempre al terminar. En Pages, el AI Coach usa
# el motor analítico local (el cliente ya gestiona la ausencia del endpoint).
set -u
cd "$(dirname "$0")/.."
BAK="$(mktemp -d)/api"
restore() { if [ -d "$BAK" ]; then rm -rf src/app/api && mv "$BAK" src/app/api; fi; }
trap restore EXIT
mv src/app/api "$BAK"
NEXT_OUTPUT=export NEXT_PUBLIC_BASE_PATH="${NEXT_PUBLIC_BASE_PATH:-/DM-AI-COACH-ELITE}" npx next build
status=$?
if [ $status -eq 0 ]; then touch out/.nojekyll; fi
exit $status
