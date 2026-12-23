/* Cryptus, «Nero»: il collegamento. Guarda soltanto: riceve due messaggi e non ne manda nessuno.
   I dati arrivano cifrati (AES-GCM): «n1» il conto e le prove, «nl» la strada dei prezzi. Indirizzo e chiave stanno nel link di Telegram
   o nella memoria della vecchia app, e non escono dal telefono. */
'use strict';
(() => {
  const P = Proto, S = P.S, tg = window.Telegram && window.Telegram.WebApp, VECCHI = 300;
  const cfg = { modello: 'oggetti', blocco: true, marchio: '<svg viewBox="0 0 22 22" aria-hidden="true"><path fill="#ffd60a" d="M0 0h10v10H0z"/><path fill="#5a84ff" d="M12 0h10v10H12z"/><path fill="#ff6fb1" d="M0 12h10v10H0z"/><path fill="#22d3c5" d="M12 12h10v10H12z"/></svg>',
    dopo: dentro => { try { tg.BackButton[dentro ? 'show' : 'hide'](); } catch {} } };
  let n1, nl, prima = true, daRifare = false, primo;
  const di = t => { const e = document.querySelector('#attesa'); if (e) e.textContent = t; };
  const stato = () => n1 && Date.now() / 1000 - n1.ts > VECCHI ? 'vecchi' : 'ok';
  function dipingi() {
    if (!n1) return; let a;
    try { a = P.app(traduci(n1, nl), cfg); } catch (e) { console.error(e); return prima && di('I dati sono arrivati ma non riesco a mostrarli. Usa La Giornata, qui sotto.'); }
    S.stato = stato();
    if (prima) { prima = false; P.avvia(a); } else daRifare = !P.aggiorna(a);
  }
  /* conto e prezzi arrivano insieme: aspetto un attimo il secondo, per non disegnare la prima schermata due volte */
  function arrivato(k, d) {
    if (k === 'mj/n1') { if (n1 && d.ts <= n1.ts) return; n1 = d; } else if (k === 'mj/nl') nl = d; else return;
    clearTimeout(primo); if (n1 && (nl || !prima)) dipingi(); else primo = setTimeout(dipingi, 2500);
  }
  setInterval(() => { if (!prima && (daRifare || stato() !== S.stato)) dipingi(); }, 5000);

  const par = n => (location.href.match(new RegExp('[#?&]' + n + '=([A-Za-z0-9_\\-]+)')) || [])[1]; let T = par('t'), K = par('k');
  try { if (T && K) localStorage.setItem('cx_tk', JSON.stringify([T, K])); else [T, K] = JSON.parse(localStorage.getItem('cx_tk')) || []; } catch {}
  let chiave; async function apri(u8) {
    chiave = chiave || await crypto.subtle.importKey('raw', Uint8Array.from(atob(K.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - K.length % 4) % 4)), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
    const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.slice(0, 12) }, chiave, u8.slice(12)), m = JSON.parse(await new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); arrivato(m.k, m.d); }
  async function collega() {
    if (!T || !K) return di('Aprila da Telegram: i dati sono cifrati e la chiave sta nel pulsante del bot. Apri Cryptus da lì una volta, poi torna qui.');
    if (!window.mqtt) return di("Collegamento non riuscito. Controlla la rete, poi chiudi e riapri l'app.");
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(T + ':mqtt')))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24);
    const m = mqtt.connect('wss://public.cloud.shiftr.io:443/', { username: 'public', password: 'public', clientId: 'cxn-' + Math.random().toString(16).slice(2, 12), reconnectPeriod: 3000, connectTimeout: 15000, keepalive: 30, clean: true });
    m.on('connect', () => m.subscribe(['cx/' + h + '/mj/n1', 'cx/' + h + '/mj/nl'], { qos: 0 })); m.on('error', () => {}); m.on('message', (_, p) => apri(new Uint8Array(p)).catch(() => {}));
    setTimeout(() => { if (prima) di('I dati non arrivano. Continuo a provare: se dura più di qualche minuto, il server potrebbe essere in riavvio.'); }, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !m.connected) m.reconnect(); });
  }
  if (tg) try { tg.ready(); tg.expand(); tg.setHeaderColor('#000000'); tg.setBackgroundColor('#000000'); tg.BackButton.onClick(() => P.indietro()); } catch {}
  document.addEventListener('click', e => { if (e.target.closest('[data-vai],[data-set],[data-indietro]')) try { tg.HapticFeedback.selectionChanged(); } catch {} });
  if (window.PROVA) { arrivato('mj/nl', window.PROVA.nl); arrivato('mj/n1', window.PROVA.n1); } else collega();
})();
