// Tamil's vault: a Face ID / Touch ID passkey guards everything, and the data never leaves this device.
// When the browser supports the WebAuthn PRF extension, the encryption key is derived from the passkey itself,
// so the stored voiceprint, tasks and AI key cannot be read without Face ID / Touch ID.
// Otherwise a non-extractable key kept in this browser's IndexedDB is used and Face ID still gates the app.

const META = 'tamil.meta.v1';
const DATA = 'tamil.data.v1';
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

let key = null;      // AES-GCM CryptoKey for this unlocked session
let meta = null;

export function readMeta() {
  try { meta = JSON.parse(localStorage.getItem(META) || 'null'); } catch { meta = null; }
  return meta;
}
export const isSetUp = () => !!readMeta()?.credId;
export const usesPasskeyKey = () => !!meta?.prf;

export async function passkeysAvailable() {
  return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.());
}

/** Face ID / Touch ID must actually have run: check the "user verified" flag the authenticator signed. */
function userVerified(authData) {
  const flags = new Uint8Array(authData)[32];
  return (flags & 0x04) === 0x04;
}

async function keyFromPrf(prfBytes) {
  const raw = await crypto.subtle.importKey('raw', prfBytes, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('tamil-vault'), info: enc.encode('v1') },
    raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

function idb(op, value) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('tamil', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('keys');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('keys', op === 'get' ? 'readonly' : 'readwrite');
      const store = tx.objectStore('keys');
      const req = op === 'get' ? store.get('vault') : op === 'put' ? store.put(value, 'vault') : store.delete('vault');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
  });
}

/** Ask the authenticator for Face ID / Touch ID. Returns the PRF output when available. */
async function assert(credId, salt) {
  const cred = await navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: 'public-key', id: unb64(credId) }],
      userVerification: 'required',
      timeout: 60000,
      extensions: salt ? { prf: { eval: { first: unb64(salt) } } } : undefined,
    },
  });
  if (!cred || !userVerified(cred.response.authenticatorData)) throw new Error('Face ID or Touch ID did not complete.');
  return cred.getClientExtensionResults?.().prf?.results?.first || null;
}

/** First run: create the passkey that locks Tamil to this person on this device. */
export async function setUp() {
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const cred = await navigator.credentials.create({
    publicKey: {
      rp: { name: 'Tamil' },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'hemi', displayName: 'Hemi · Tamil' },
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' },
      timeout: 60000,
      extensions: { prf: { eval: { first: salt } } },
    },
  });
  const credId = b64(cred.rawId);
  const ext = cred.getClientExtensionResults?.().prf || {};
  let prfOut = ext.results?.first || null;
  let prf = !!ext.enabled || !!prfOut;
  if (prf && !prfOut) {
    // Some browsers only return the PRF secret on sign-in, so ask once more right away.
    try { prfOut = await assert(credId, b64(salt)); } catch { prf = false; }
    if (!prfOut) prf = false;
  }
  if (prf) {
    key = await keyFromPrf(prfOut);
  } else {
    key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await idb('put', key);
  }
  meta = { credId, salt: b64(salt), prf, createdAt: Date.now() };
  localStorage.setItem(META, JSON.stringify(meta));
  return { prf };
}

/** Face ID / Touch ID, then open the vault. */
export async function unlock() {
  readMeta();
  if (!meta) throw new Error('Tamil is not set up on this device yet.');
  const prfOut = await assert(meta.credId, meta.prf ? meta.salt : null);
  if (meta.prf) {
    if (!prfOut) throw new Error('This browser did not return the passkey secret.');
    key = await keyFromPrf(prfOut);
  } else {
    key = await idb('get');
    if (!key) throw new Error('The device key is missing. Reset Tamil on this device.');
  }
  return load();
}

/** A fresh Face ID / Touch ID check while unlocked (used when the voice doesn't match). */
export async function confirm() {
  readMeta();
  await assert(meta.credId, null);
  return true;
}

export function lock() { key = null; }
export const isUnlocked = () => !!key;

export async function load() {
  const stored = localStorage.getItem(DATA);
  if (!stored) return null;
  const { iv, ct } = JSON.parse(stored);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(ct));
  return JSON.parse(dec.decode(plain));
}

export async function save(data) {
  if (!key) throw new Error('Locked');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data)));
  localStorage.setItem(DATA, JSON.stringify({ iv: b64(iv), ct: b64(ct) }));
}

/** Wipe Tamil from this device. The passkey itself stays in iCloud Keychain until removed in Settings > Passwords. */
export async function reset() {
  localStorage.removeItem(META);
  localStorage.removeItem(DATA);
  try { await idb('delete'); } catch { /* nothing stored */ }
  key = null; meta = null;
}
