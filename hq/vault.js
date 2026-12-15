// The lock on the Central AI room (floor 53): Hemi's password, or Face ID / Touch ID on his laptop (a passkey).
// Checked by /api/hq-vault; the password and the passkey key live only in Vercel env vars, never in this file.
// openVault(onOpen) shows the lock; onOpen() runs once the server says the room is open (a 12-hour cookie).

const API = '/api/hq-vault';
const post = (action, body = {}) => fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ action, ...body }) })
  .then(async r => ({ ok: r.ok, ...(await r.json().catch(() => ({}))) })).catch(() => ({ ok: false, error: 'No connection. Try again.' }));
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

const css = `#vault{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(6,2,8,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity .35s}
#vault.on{opacity:1}#vault .box{box-sizing:border-box;text-align:left;width:min(380px,calc(100vw - 32px));padding:26px 24px 22px;border-radius:22px;background:rgba(20,6,16,.92);border:1px solid rgba(255,200,190,.16);color:#FFF3EA;font-family:Manrope,-apple-system,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.5)}
#vault .k{font:500 10px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.18em;color:#FFC857;text-transform:uppercase}
#vault h3{margin:8px 0 6px;font-size:21px;font-weight:700}#vault p{margin:0 0 14px;color:#C99AA6;font-size:14px;line-height:1.45}
#vault form{display:flex;gap:8px;align-items:center;margin:0}#vault input{flex:1;min-width:0;height:46px;border-radius:23px;border:1px solid rgba(255,200,190,.18);background:rgba(255,255,255,.05);color:#FFF3EA;padding:0 16px;font-size:16px;outline:none}
#vault input:focus{border-color:#FFC857}#vault button{margin:0;box-sizing:border-box;height:46px;border-radius:23px;border:0;padding:0 18px;font:600 14px Manrope,sans-serif;cursor:pointer}
#vault .go{background:#FFF3EA;color:#14060F}#vault .bio{width:100%;margin-bottom:12px;background:#FFC857;color:#14060F}#vault .x{position:absolute;opacity:0;pointer-events:none}
#vault .close{width:100%;margin-top:12px;background:none;color:#C99AA6;border:1px solid rgba(255,200,190,.14)}#vault .msg{min-height:18px;margin:10px 0 0;font-size:13px;color:#FF9C9C}
#vault textarea{width:100%;height:84px;margin:8px 0;border-radius:12px;background:rgba(255,255,255,.05);color:#FFF3EA;border:1px solid rgba(255,200,190,.18);font:12px ui-monospace,monospace;padding:8px}
#vault :focus-visible{outline:2px solid #FFC857;outline-offset:2px}`;

let el, done;
function ui() {
  if (el) return el;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'vault'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Central AI room lock');
  el.innerHTML = `<div class="box"><div class="k">Floor 53 · Central AI</div><h3>Restricted room</h3><p id="vtext">Security clearance needed. Only Hemi can open this room.</p>
  <button class="bio" id="vbio" type="button" hidden>Open with Face ID / Touch ID</button>
  <form id="vform"><input class="x" type="text" name="username" autocomplete="username" value="Hemi" tabindex="-1" aria-hidden="true"><input id="vpw" type="password" autocomplete="current-password" placeholder="Room password" aria-label="Room password"><button class="go" type="submit">Open</button></form>
  <div id="vsetup" hidden></div><p class="msg" id="vmsg" role="alert"></p><button class="close" id="vclose" type="button">Not now</button></div>`;
  document.body.appendChild(el);
  el.querySelector('#vclose').onclick = hide;
  el.addEventListener('keydown', e => { if (e.key === 'Escape') hide() });
  el.querySelector('#vform').onsubmit = async e => {
    e.preventDefault(); const pw = el.querySelector('#vpw'); if (!pw.value) return;
    say('Checking…', '#C99AA6'); const r = await post('password', { password: pw.value }); pw.value = '';
    if (r.ok) opened(true); else say(r.error || 'That did not work.');
  };
  el.querySelector('#vbio').onclick = bio;
  return el;
}
const say = (t, c) => { const m = el.querySelector('#vmsg'); m.textContent = t; m.style.color = c || '#FF9C9C' };
function hide() { if (!el) return; el.classList.remove('on'); setTimeout(() => { el.hidden = true }, 350) }

async function bio() {
  say('Waiting for your fingerprint or face…', '#C99AA6');
  const c = await post('challenge'); if (!c.ok || !c.credId) return say(c.error || 'Face ID / Touch ID is not set up yet.');
  try {
    const a = await navigator.credentials.get({ publicKey: { challenge: unb64u(c.challenge), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: unb64u(c.credId) }], userVerification: 'required', timeout: 60000 } });
    const r = await post('passkey', { token: c.token, clientDataJSON: b64u(a.response.clientDataJSON), authenticatorData: b64u(a.response.authenticatorData), signature: b64u(a.response.signature) });
    if (r.ok) opened(false); else say(r.error || 'That did not work.');
  } catch { say('Face ID / Touch ID was cancelled.') }
}

// After the password works on a laptop with no passkey yet: offer to set one up, then show the one line to paste into Vercel.
async function offerSetup() {
  const box = el.querySelector('#vsetup'); box.hidden = false;
  box.innerHTML = `<p>Room open. Want Face ID / Touch ID on this device too?</p><button class="bio" id="vreg" type="button">Set up Face ID / Touch ID</button><button class="go" id="vin" type="button" style="width:100%">Enter the room</button>`;
  box.querySelector('#vin').onclick = enter;
  box.querySelector('#vreg').onclick = async () => {
    const c = await post('challenge'); if (!c.ok) return say(c.error);
    try {
      const cr = await navigator.credentials.create({ publicKey: { challenge: unb64u(c.challenge), rp: { id: location.hostname, name: 'Cric Secrets HQ' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'Hemi', displayName: 'Hemi' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' }, timeout: 60000 } });
      const pk = cr.response.getPublicKey && cr.response.getPublicKey(); if (!pk) return say('This browser cannot set up a passkey here.');
      const r = await post('register', { token: c.token, clientDataJSON: b64u(cr.response.clientDataJSON), publicKey: b64u(pk), credId: b64u(cr.rawId) });
      if (!r.ok) return say(r.error || 'Setup did not work.');
      box.innerHTML = `<p>Last step, once: in Vercel, add an environment variable named <b>HQ_VAULT_PASSKEY</b> with this value, then redeploy.</p><textarea readonly id="vval"></textarea><button class="go" id="vcopy" type="button" style="width:100%">Copy</button>`;
      box.querySelector('#vval').value = r.value; box.querySelector('#vcopy').onclick = () => navigator.clipboard?.writeText(r.value).then(() => say('Copied.', '#2EC4B6'));
    } catch { say('Setup was cancelled.') }
  };
}

function enter() { hide(); const f = done; done = null; f && f() }
async function opened(viaPassword) {
  say('', '');
  const s = await post('status');
  if (viaPassword && !s.passkey && window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.()) return offerSetup();
  enter();
}

export async function openVault(onOpen) {
  const s = await post('status');
  if (s.unlocked) return onOpen();
  ui(); done = onOpen; el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
  el.querySelector('#vsetup').hidden = true; say('', '');
  // The form always shows, so the lock reads as a real door on every screen; with no password set yet, the server says the room is sealed.
  el.querySelector('#vtext').textContent = 'Security clearance needed. Only Hemi can open this room.';
  el.querySelector('#vform').hidden = false;
  const canBio = s.passkey && window.PublicKeyCredential;
  el.querySelector('#vbio').hidden = !canBio;
  if (canBio) setTimeout(() => el.querySelector('#vbio').focus(), 60); else if (matchMedia('(hover: hover)').matches) setTimeout(() => el.querySelector('#vpw').focus(), 60);
}
