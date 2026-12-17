#!/bin/bash
set -e

cd "$(dirname "$0")/.."
VERSION="$(node -p "require('./package.json').version")"
OUT_DIR="dist"
STAGE_DIR="${OUT_DIR}/vane-wechat-studio-v${VERSION}"
ZIP_PATH="${OUT_DIR}/vane-wechat-studio-v${VERSION}.zip"

rm -rf "${STAGE_DIR}" "${ZIP_PATH}"
mkdir -p "${STAGE_DIR}"

cp -R bin public assets "Vane WeChat Studio.app" server.mjs package.json LICENSE README.md README.en.md 启动排版工具.command 停止后台服务.command 启动排版工具.bat 停止后台服务.bat "${STAGE_DIR}/"

# Double-check no private secrets or caches leaked into release zip
rm -rf "${STAGE_DIR}/.config.json" "${STAGE_DIR}/.cache" "${STAGE_DIR}/.DS_Store"
find "${STAGE_DIR}" -name ".DS_Store" -delete

(cd "${OUT_DIR}" && zip -r -q "vane-wechat-studio-v${VERSION}.zip" "vane-wechat-studio-v${VERSION}")
rm -rf "${STAGE_DIR}"

echo "Release zip ready: ${ZIP_PATH}"
ls -lh "${ZIP_PATH}"
