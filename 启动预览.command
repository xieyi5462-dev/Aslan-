#!/bin/zsh
cd "${0:A:h}"
node_path="$(command -v node || echo /Applications/ChatGPT.app/Contents/Resources/node)"
"$node_path" node_modules/vite/bin/vite.js --host 127.0.0.1 --open
