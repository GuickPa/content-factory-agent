import crypto from 'crypto';

const FORMATS = {
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1080, height: 1080 },
  '16:9': { width: 1920, height: 1080 }
};

export function resolveFormat(format) {
  return FORMATS[format] || FORMATS['1:1'];
}

export function randomId() {
  return crypto.randomBytes(8).toString('hex');
}
