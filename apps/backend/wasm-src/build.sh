#!/bin/bash
# WebAssembly モジュールビルドスクリプト

set -e

echo "Building WebAssembly modules for image processing..."

# Emscriptenの確認
if ! command -v emcc &> /dev/null; then
    echo "Error: Emscripten not found. Please install Emscripten first."
    echo "Visit: https://emscripten.org/docs/getting_started/downloads.html"
    exit 1
fi

# ビルドディレクトリの作成
mkdir -p ../src/wasm

# リサイズモジュールのビルド
echo "Building resize module..."
make clean
make all

# Base64エンコード版の生成
echo "Generating Base64 encoded versions..."
make ../src/wasm/resize.wasm.js

# ファイルサイズの確認
echo "Build completed!"
echo "File sizes:"
ls -lh ../src/wasm/

echo "WebAssembly modules are ready for use!"

