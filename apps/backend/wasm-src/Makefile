# WebAssembly 画像処理モジュール ビルドファイル

CC = emcc
CFLAGS = -O3 -s WASM=1 -s EXPORTED_FUNCTIONS="['_resize_image','_malloc','_free']" \
         -s EXPORTED_RUNTIME_METHODS="['ccall','cwrap']" \
         -s ALLOW_MEMORY_GROWTH=1 \
         -s INITIAL_MEMORY=16777216 \
         -s MAXIMUM_MEMORY=67108864 \
         --no-entry

SRCDIR = .
DISTDIR = ../src/wasm
SOURCES = $(SRCDIR)/resize.cpp

# ターゲット
all: $(DISTDIR)/resize.wasm

# ディレクトリ作成
$(DISTDIR):
	mkdir -p $(DISTDIR)

# リサイズWASM
$(DISTDIR)/resize.wasm: $(SOURCES) | $(DISTDIR)
	$(CC) $(CFLAGS) -o $@ $<

# Base64エンコード（JavaScript組み込み用）
$(DISTDIR)/resize.wasm.js: $(DISTDIR)/resize.wasm
	echo "export const RESIZE_WASM_BASE64 = \`" > $@
	base64 -w 0 $< >> $@
	echo "\`;" >> $@

# クリーンアップ
clean:
	rm -rf $(DISTDIR)

# 開発用ビルド（デバッグ情報付き）
debug: CFLAGS += -g -s ASSERTIONS=1 -s SAFE_HEAP=1
debug: $(DISTDIR)/resize.wasm

.PHONY: all clean debug

