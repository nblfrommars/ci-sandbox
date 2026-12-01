#!/bin/sh
set -eu
node /app/backend/server.mjs &
exec nginx -g 'daemon off;'
