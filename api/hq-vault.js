// The Central AI room's lock (Cric Secrets HQ, floor 53). Free, stateless, one small function.
//   POST { action: 'status' }                         -> { configured, passkey, unlocked }
//   POST { action: 'password', password }              -> { ok } and a 12-hour cookie
//   POST { action: 'challenge' }                       -> { challenge, token, credId }   (for Face ID / Touch ID)
//   POST { action: 'passkey', token, clientDataJSON, authenticatorData, signature } -> { ok } and the cookie
//   POST { action: 'register', token, clientDataJSON, publicKey, credId }  (only while unlocked)
//        -> { value }  the text Hemi pastes into the HQ_VAULT_PASSKEY env var once
// Secrets live only in Vercel env vars that Hemi sets himself:
//   HQ_VAULT_PASSWORD  the room password (never in the code, never logged)
//   HQ_VAULT_PASSKEY   his laptop passkey's public key (not a secret; it only checks his fingerprint or face)
// Honest limit: this hides the room from visitors; the site itself is public code, so nothing truly secret belongs in it.

const crypto = require('crypto');

const PW = process.env.HQ_VAULT_PASSWORD || '';
const PK = (() => { try { return JSON.parse(Buffer.from(process.env.HQ_VAULT_PASSKEY || '', 'base64').toString('utf8')) } catch { return null } })();
const KEY = crypto.createHash('sha256').update('cric-secrets-vault:' + PW).digest();
const HOSTS = /(^|\.)hemi5\.vercel\.app$|^hemanthkumargopi[-a-z0-9]*\.vercel\.app$/;
const DAY = 12 * 3600;

const b64u = b => Buffer.from(b).toString('base64url');
const unb64 = s => Buffer.from(String(s || ''), 'base64url');
const mac = s => crypto.createHmac('sha256', KEY).update(s).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y) };
const sha = b => crypto.createHash('sha256').update(b).digest();

function sign(payload, ttl) { const exp = Math.floor(Date.now() / 1000) + ttl; const body = `${payload}.${exp}`; return `${body}.${mac(body)}` }
function check(token, payload) {
  const parts = String(token || '').split('.'); if (parts.length !== 3) return false;
  const [p, exp, m] = parts; return (payload == null || p === payload) && +exp > Date.now() / 1000 && same(m, mac(`${p}.${exp}`));
}
const cookieOf = req => (String(req.headers.cookie || '').match(/(?:^|;\s*)hqv=([^;]+)/) || [])[1];
const unlocked = req => PW && check(cookieOf(req), 'open');
const grant = res => res.setHeader('Set-Cookie', `hqv=${sign('open', DAY)}; Path=/; Max-Age=${DAY}; HttpOnly; Secure; SameSite=Strict`);

// A WebAuthn reply is good when it answers our challenge, from this site, with the user present and verified.
function clientOk(clientDataJSON, type, challenge, host) {
  try {
    const c = JSON.parse(unb64(clientDataJSON).toString('utf8'));
    return c.type === type && same(c.challenge, challenge) && c.origin === `https://${host}`;
  } catch { return false }
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  if (!HOSTS.test(host)) return res.status(403).json({ error: 'wrong site' });
  const b = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body) } catch { return {} } })() : (req.body || {});

  if (b.action === 'status') return res.json({ configured: !!PW, passkey: !!(PW && PK), unlocked: !!unlocked(req) });
  if (!PW) return res.status(503).json({ error: 'The room is sealed until Hemi sets it up.' });

  if (b.action === 'password') {
    const ok = same(sha(String(b.password || '')), sha(PW));
    if (!ok) { await new Promise(r => setTimeout(r, 900)); return res.status(401).json({ error: 'That is not the room password.' }) }
    grant(res); return res.json({ ok: true });
  }

  if (b.action === 'challenge') {
    const challenge = b64u(crypto.randomBytes(32));
    return res.json({ challenge, token: sign(challenge, 300), credId: PK ? PK.id : null });
  }

  if (b.action === 'passkey') {
    if (!PK) return res.status(409).json({ error: 'Face ID / Touch ID is not set up yet.' });
    const challenge = String(b.token || '').split('.')[0];
    if (!check(b.token, challenge) || !clientOk(b.clientDataJSON, 'webauthn.get', challenge, host)) return res.status(401).json({ error: 'That check did not match. Try again.' });
    const auth = unb64(b.authenticatorData);
    if (auth.length < 37 || !sha(host).equals(auth.subarray(0, 32)) || (auth[32] & 0x05) !== 0x05) return res.status(401).json({ error: 'That check did not match. Try again.' });
    const data = Buffer.concat([auth, sha(unb64(b.clientDataJSON))]);
    let ok = false;
    try { ok = crypto.verify('sha256', data, { key: unb64(PK.pk), format: 'der', type: 'spki' }, unb64(b.signature)) } catch { ok = false }
    if (!ok) return res.status(401).json({ error: 'That check did not match. Try again.' });
    grant(res); return res.json({ ok: true });
  }

  if (b.action === 'register') {
    if (!unlocked(req)) return res.status(401).json({ error: 'Open the room with the password first.' });
    const challenge = String(b.token || '').split('.')[0];
    if (!check(b.token, challenge) || !clientOk(b.clientDataJSON, 'webauthn.create', challenge, host)) return res.status(401).json({ error: 'Setup did not match. Try again.' });
    try { crypto.createPublicKey({ key: unb64(b.publicKey), format: 'der', type: 'spki' }) } catch { return res.status(400).json({ error: 'This device gave a key I cannot read.' }) }
    const value = Buffer.from(JSON.stringify({ id: String(b.credId || ''), pk: String(b.publicKey || '') })).toString('base64');
    return res.json({ value });
  }

  return res.status(400).json({ error: 'Unknown action' });
};
