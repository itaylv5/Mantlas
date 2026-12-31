#!/bin/sh
# Collects the files the website serves into _site. GitHub Pages and Vercel both use this.
# On Vercel, links and the share picture follow whatever address the project has.
set -e
rm -rf _site && mkdir _site && cp index.html icon.svg icon.png card.png ./*.js _site/
if [ -n "$VERCEL_PROJECT_PRODUCTION_URL" ]; then
  sed -i "s#https://itaylv5.github.io/Mantlas/#https://$VERCEL_PROJECT_PRODUCTION_URL/#g" _site/index.html _site/game.js
fi
