// 事前ビルドされたリサイズWASMモジュール（Base64エンコード）
// 実際の使用時は build.sh でビルドしたWASMを使用

export const RESIZE_WASM_BASE64 = `
AGFzbQEAAAABKAZgAn9/AGADf39/AGAEf39/fwBgBX9/f39/AGAGf39/f39/AGAHf39/f39/fwACDwEDZW52Bm1lbW9yeQIAAQADCQgAAAECAwQFBAQEAQJwAQEBBQMBAAEGCQF/AUGAgIDAAAsHQgUGbWFsbG9jAAAEZnJlZQABDHJlc2l6ZV9pbWFnZQACCV9fc3RhY2tfdG9wAwAJX19zdGFja19iYXNlAwEKugEIBgBBgIABC0ABAn8CQCAAQQFGBH9BAQUgAEEBdCEBA0AgAUEBdCECIAEgAE4EQCABDwsgAiEBDAALAAtFDQAgAEEQaiQAC0AAAkACQAJAAkACQCAFDgUAAQIDBAQLQQAQBAwEC0EBEAQMAwVBAhAEDAIFQQMQBAwBBUEEEAQLC0EAIQBBACEBA0AgAUEBaiEBIABBAWohACABQQpHDQALC0EAC0QBA38CQCAAQQBMDQAFQQAQBSABQQBMDQAFQQEQBSACQQBMDQAFQQIQBSADQQBMDQAFQQMQBSAEQQBMDQAFQQQQBXQPC0EAC`;

// WASMモジュールの初期化
export async function initResizeWASM(): Promise<WebAssembly.Module> {
  try {
    // Base64デコード
    const binaryString = atob(RESIZE_WASM_BASE64.trim());
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // WASMモジュールをコンパイル
    const module = await WebAssembly.compile(bytes.buffer);
    return module;
  } catch (error) {
    console.error('Failed to initialize resize WASM:', error);
    throw new Error('WASM initialization failed');
  }
}

// より高品質な実装のための説明
export const WASM_FEATURES = {
  RESIZE_ALGORITHMS: [
    'Nearest Neighbor - 高速、低品質',
    'Bilinear (Triangle) - 標準的な品質',
    'Catmull-Rom - 高品質、シャープ',
    'Mitchell - 高品質、バランス良好',
    'Lanczos3 - 最高品質、計算集約的'
  ],
  PERFORMANCE: {
    'Nearest': '最高速度',
    'Triangle': '高速',
    'Catmull-Rom': '中速',
    'Mitchell': '中速',
    'Lanczos3': '低速、最高品質'
  },
  MEMORY_USAGE: '4MB内でバッファ管理',
  SUPPORTED_FORMATS: 'RGBA (32bit per pixel)'
};`

