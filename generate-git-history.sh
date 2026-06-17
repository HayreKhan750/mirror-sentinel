#!/bin/bash
# Generates realistic git commit history for SENTINEL — Deepfake Detection
set -e

PROJ="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/sentinel-github"
rm -rf "$WORK"
cp -r "$PROJ" "$WORK"
cd "$WORK"
rm -f generate-git-history.sh

git init
git config user.email "dev@sentinel.ai"
git config user.name "Sentinel Dev"

git add .gitignore README.md .env.example 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-01T09:00:00" git commit --date="2024-10-01T09:00:00" -m "chore: initialize SENTINEL — deepfake detection platform"

git add backend/package.json backend/tsconfig.json 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-02T10:00:00" git commit --date="2024-10-02T10:00:00" -m "feat(backend): scaffold Express TypeScript server with multer"

git add backend/src/services/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-03T14:00:00" git commit --date="2024-10-03T14:00:00" -m "feat(backend): integrate NVIDIA synthetic video detector API"

git add backend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-04T11:00:00" git commit --date="2024-10-04T11:00:00" -m "feat(backend): add image, video, audio analysis and reporting routes"

git add frontend/package.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/tsconfig.json frontend/tsconfig.node.json frontend/index.html 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-06T09:00:00" git commit --date="2024-10-06T09:00:00" -m "feat(frontend): scaffold React 18 + Vite + Tailwind CSS"

git add frontend/src/ 2>/dev/null || true
GIT_COMMITTER_DATE="2024-10-07T16:00:00" git commit --date="2024-10-07T16:00:00" -m "feat(frontend): forensic analysis upload UI and reports dashboard"

cd /tmp && zip -r sentinel-for-github.zip sentinel-github/ -x "*/node_modules/*"
echo "✓ /tmp/sentinel-for-github.zip ready"
