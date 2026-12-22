declare const module: any;

const g = globalThis as any;

let getRandomValues: ((array: any) => any) | undefined;

try {
  const { NativeModules, TurboModuleRegistry } = require('react-native');
  const RNGetRandomValues =
    (TurboModuleRegistry && TurboModuleRegistry.get('RNGetRandomValues')) ||
    NativeModules.RNGetRandomValues;

  if (RNGetRandomValues && RNGetRandomValues.getRandomBase64) {
    const { Buffer } = require('buffer');
    getRandomValues = function (array: any) {
      if (!array) return array;
      const byteLength = array.byteLength;
      const base64 = RNGetRandomValues.getRandomBase64(byteLength);
      const raw = Buffer.from(base64, 'base64');
      const uint8 = new Uint8Array(
        array.buffer,
        array.byteOffset,
        array.byteLength,
      );
      for (let i = 0; i < byteLength; i++) {
        uint8[i] = raw[i];
      }
      return array;
    };
  }
} catch {}

if (!getRandomValues) {
  getRandomValues = function (array: any) {
    if (!array) return array;
    const uint8 = new Uint8Array(
      array.buffer,
      array.byteOffset,
      array.byteLength,
    );
    for (let i = 0; i < uint8.length; i++) {
      uint8[i] = Math.floor(Math.random() * 256);
    }
    return array;
  };
}

if (typeof g.crypto !== 'object') {
  g.crypto = {};
}
if (typeof g.crypto.getRandomValues !== 'function') {
  g.crypto.getRandomValues = getRandomValues;
}

try {
  const { ReadableStream } = require('web-streams-polyfill');
  if (typeof g.ReadableStream === 'undefined') {
    g.ReadableStream = ReadableStream;
  }
} catch {}

try {
  const encoding = require('text-encoding');
  if (typeof g.TextEncoder === 'undefined') {
    g.TextEncoder = encoding.TextEncoder;
  }
  if (typeof g.TextDecoder === 'undefined') {
    g.TextDecoder = encoding.TextDecoder;
  }
} catch {}

function polyfillBlob(BlobClass: any) {
  if (!BlobClass || !BlobClass.prototype) return;

  if (!BlobClass.prototype.arrayBuffer) {
    Object.defineProperty(BlobClass.prototype, 'arrayBuffer', {
      value: function () {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            if (reader.result) {
              resolve(reader.result);
            } else {
              reject(new Error('Failed to read Blob as ArrayBuffer'));
            }
          };
          reader.onerror = reject;
          reader.readAsArrayBuffer(this);
        });
      },
      writable: true,
      configurable: true,
    });
  }

  if (!BlobClass.prototype.stream) {
    Object.defineProperty(BlobClass.prototype, 'stream', {
      value: function (this: any) {
        return new g.ReadableStream({
          start: (controller: any) => {
            this.arrayBuffer()
              .then((buffer: ArrayBuffer) => {
                controller.enqueue(new Uint8Array(buffer));
                controller.close();
              })
              .catch((err: any) => controller.error(err));
          },
        });
      },
      writable: true,
      configurable: true,
    });
  }
}

if (typeof g.Blob !== 'undefined') {
  polyfillBlob(g.Blob);
}
try {
  const RNBlob = require('react-native/Libraries/Blob/Blob');
  polyfillBlob(RNBlob);
} catch {}

module.exports = g.crypto;
