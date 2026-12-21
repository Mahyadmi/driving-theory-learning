// Asks for the password, decrypts lessons.enc in the browser, then starts the app.
(async function () {
  const STORE = 'dtl-key';
  const $ = id => document.getElementById(id);
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const b64 = u => btoa(String.fromCharCode(...u));
  const aes = (raw, use) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [use]);
  const remembered = () => { try { return localStorage.getItem(STORE); } catch (e) { return null; } };
  const get = async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error('download'); return r; };

  // Password -> the key that opens the lessons (stored wrapped in key.json).
  async function unwrap(password) {
    const k = await (await get('key.json')).json();
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(k.salt), iterations: k.n }, base, 256);
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(k.iv) }, await aes(bits, 'decrypt'), bytes(k.key)));
  }
  async function open(raw) {
    const buf = new Uint8Array(await (await get('lessons.enc')).arrayBuffer());
    const zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, await aes(raw, 'decrypt'), buf.slice(12));
    const text = await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    const data = JSON.parse(text);
    $('app').innerHTML = data.html;
    $('lock').hidden = true;
    $('bar').hidden = false;
    startApp(data.cur);
  }

  $('lock-btn').addEventListener('click', () => {
    try { localStorage.removeItem(STORE); } catch (e) { /* storage unavailable */ }
    location.replace(location.pathname);
    location.reload();
  });
  $('form').addEventListener('submit', async e => {
    e.preventDefault();
    $('go').disabled = true;
    $('msg').textContent = 'Opening…';
    try {
      const raw = await unwrap($('pw').value);
      await open(raw);
      $('pw').value = '';
      if ($('keep').checked) try { localStorage.setItem(STORE, b64(raw)); } catch (e) { /* storage unavailable */ }
    } catch (err) {
      $('msg').textContent = err.name === 'OperationError' ? 'Wrong password. Try again.' : 'Could not load the lessons. Check your connection and try again.';
      $('pw').select();
    }
    $('go').disabled = false;
  });

  const saved = remembered();
  if (saved) {
    $('msg').textContent = 'Opening…';
    try { await open(bytes(saved)); return; } catch (e) { $('msg').textContent = ''; }
  }
  $('form').hidden = false;
})();
