/* Cryptus, «Nero», il motore: stato, percorsi, numeri, grafici che si leggono col tocco, simboli, movimento.
   Qui non c'è nessun dato: arrivano da app.js. Guarda soltanto: da qui non parte nessun ordine e nessuna decisione. */
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* Lo stato di tutta la pagina. h è l'indirizzo (#schermata oppure #schermata-cosa), il resto sono le scelte fatte col tocco. */
  const S = { stato: 'ok', periodo: 'tutto', pa: 'mese', ambito: 'tutto', gruppo: 'conto', gs: 'tutte', filtro: 'tutto', ordina: 'vale', caso: '', h: null, schermo: '', par: '', tab: '' };
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;   /* chi ha chiesto meno movimento: i numeri non corrono, le schermate non scivolano */

  /* ---- numeri all'italiana ---- */
  const NF = {}, nf = d => NF[d] ||= new Intl.NumberFormat('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const ar = (v, d = 2) => Math.round((v + Number.EPSILON * Math.sign(v)) * 10 ** d) / 10 ** d || 0;
  const num = (v, d = 0) => nf(d).format(ar(v, d)).replace('-', '−');
  const piu = (v, d) => ar(v, d) > 0 ? '+' : '';
  const eur = (v, d = 2) => num(v, d) + '\u00a0€', seur = (v, d = 2) => piu(v, d) + eur(v, d);
  const pct = (v, d = 1) => piu(v, d) + num(v, d) + '%';
  const cifre = v => { const a = Math.abs(v); return a >= 1000 ? 0 : a >= 1 ? 2 : a >= .01 ? 4 : a ? Math.min(14, 2 - Math.floor(Math.log10(a))) : 2; }; /* quanti decimali servono a un prezzo: sotto il centesimo, tre cifre che contano */
  const usd = (v, d = cifre(v)) => num(v, d) + '\u00a0$', susd = (v, d) => piu(v, d ?? cifre(v)) + usd(v, d);
  const verso = v => ar(v) > 0 ? 'su' : ar(v) < 0 ? 'giu' : 'pari';
  /* un numero che sale o scende: la freccia la mette lo stile, così non parla solo il colore */
  const fr = (v, testo) => `<span class="fr ${verso(v)} num">${testo}</span>`;
  /* percentuali intere che sommano sempre 100 */
  const quote = v => { const t = v.reduce((a, b) => a + b, 0), q = v.map(x => x / t * 100), r = q.map(Math.floor); let m = 100 - r.reduce((a, b) => a + b, 0);
    for (const i of q.map((x, i) => [x - r[i], i]).sort((a, b) => b[0] - a[0]).map(x => x[1])) { if (m-- <= 0) break; r[i]++; } return r; };

  /* la tendenza: la retta che passa in mezzo ai punti (minimi quadrati) */
  const retta = p => { const n = p.length, mx = (n - 1) / 2, my = p.reduce((a, b) => a + b, 0) / n; let su = 0, giu = 0;
    p.forEach((y, x) => { su += (x - mx) * (y - my); giu += (x - mx) ** 2; }); const m = su / giu; return p.map((_, x) => my + m * (x - mx)); };

  /* ---- simboli ufficiali: chi sta in simboli.css ha il suo segno, gli altri la sigla ---- */
  const HA = new Set();
  /* chi non è nel carattere prende l'immagine da CoinGecko, mai salvata; il server manda solo l'indirizzo. Se non arriva resta la sigla */
  const CG = 'https://coin-images.coingecko.com', senzaFoto = new Set(), foto = s => { const x = app && app.loghi && app.loghi[s]; return x && !HA.has(s) && !senzaFoto.has(s) && /^\/coins\/images\/\d+\/small\/[\w%.()+?-]+$/.test(x) ? CG + x : ''; };
  const sim = s => { const f = foto(s); return `<span class="sim${HA.has(s) ? ' ha' : f ? ' foto' : ''}" data-s="${esc(s)}" aria-hidden="true">${f ? `<img src="${esc(f)}" alt="" referrerpolicy="no-referrer" loading="lazy" decoding="async">` : '<i></i>'}<b${s.length > 4 ? ' class="lunga"' : ''}>${esc(s.slice(0, 6))}</b></span>`; };
  document.addEventListener('error', e => { const x = e.target.closest && e.target.closest('.sim.foto'); if (x) { senzaFoto.add(x.dataset.s); x.classList.remove('foto'); e.target.remove(); } }, true);

  /* ---- il numero che conta: va da un valore all'altro rallentando, e alla fine scrive il testo esatto ---- */
  const corse = new WeakMap();
  const fermati = el => { const c = corse.get(el); if (c) { cancelAnimationFrame(c.f); clearTimeout(c.t); corse.delete(el); } };
  function corri(el, da, a, fmt, fine, ms = 900) {
    fermati(el); if (calmo() || da === a) { el.textContent = fine; return; }
    el.textContent = fmt(da); const t0 = performance.now(), c = { t: setTimeout(() => { fermati(el); el.textContent = fine; }, ms + 500) };   /* se la pagina è in secondo piano i fotogrammi non arrivano: il testo giusto arriva lo stesso */
    const giro = t => { const f = Math.min(1, (t - t0) / ms); if (f === 1) { fermati(el); el.textContent = fine; return; }
      el.textContent = fmt(da + (a - da) * (1 - 2 ** (-10 * f))); c.f = requestAnimationFrame(giro); };
    corse.set(el, c); c.f = requestAnimationFrame(giro);
  }

  /* ---- grafico a linee. c = {serie:[{punti, classe, nome}], fmt(v, decimali), lungo(v), tempo:{x:[etichette], a(f), fine}, alto, area, alt,
     vivo:{da, fmt(v), cambio(v, quando)}}
     Si legge col dito, col mouse o con le frecce: i valori compaiono nella .legenda accanto al grafico e, se c'è «vivo»,
     nel numero grande sopra, che mentre scorri diventa il valore di quel momento. ---- */
  let conta = 0, voce; const visti = {};
  const di = t => { if (voce) voce.textContent = t; };
  const passo = d => { const p = 10 ** Math.floor(Math.log10(d)); return [1, 2, 5, 10].map(x => x * p).find(x => x >= d); };
  function linee(el, c) {
    const W = el.clientWidth; if (!W) return;
    const L = parseFloat(getComputedStyle(el).getPropertyValue('--bordo')) || 0;   /* quando il grafico arriva al bordo dello schermo, le date rientrano di tanto */
    const H = c.alto || 176, tutti = c.serie.flatMap(s => s.punti);
    let lo = Math.min(...tutti), hi = Math.max(...tutti); const st = passo((hi - lo) / 3 || Math.abs(hi) / 200 || 1), dec = st >= 1 ? 0 : Math.ceil(-Math.log10(st) - 1e-9);
    lo = Math.floor(lo / st + 1e-9) * st; hi = Math.ceil(hi / st - 1e-9) * st; if (hi - lo < st / 2) hi = lo + st;
    const tac = []; for (let v = lo; v <= hi + st / 2; v += st) tac.push(Math.round(v / st) * st);
    const et = tac.map(v => c.fmt(v, dec)), D = Math.max(...et.map(t => t.length)) * 7.3 + 8, Bs = H - 22, R = W - D - 6;
    const X = (i, n) => i / (n - 1) * R, Y = v => 10 + (hi - v) / (hi - lo) * (Bs - 18);
    const d = p => p.map((v, i) => (i ? 'L' : 'M') + X(i, p.length).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    const a = c.serie[0].punti, n = a.length, id = 'g' + ++conta;
    el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.alt)}"><defs>
      <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop class="sf-a" offset="0"/><stop class="sf-b" offset="1"/></linearGradient></defs>
      ${tac.map((v, i) => `<line class="griglia" x1="0" x2="${R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="tacca" x="${W}" y="${Y(v) + 4}" text-anchor="end">${et[i]}</text>`).join('')}
      ${c.area ? `<path class="area" d="${d(a)}L${R} ${Y(lo)}L0 ${Y(lo)}Z" fill="url(#${id}a)"/>` : ''}
      ${[...c.serie].reverse().map(s => `<path class="linea ${s.classe}" d="${d(s.punti)}" fill="none"${s === c.serie[0] ? ' pathLength="1"' : ''}/>`).join('')}
      <line class="cursore" y1="4" y2="${Bs - 4}" visibility="hidden"/>
      <circle class="eco" cx="${R}" cy="${Y(a[n - 1])}" r="4"/>
      ${c.serie.map(s => `<circle class="punto ${s.classe}" r="4.5"/>`).join('')}
      ${c.tempo.x.map((t, i, v) => `<text class="tacca" x="${(i ? i / (v.length - 1) * R : L).toFixed(1)}" y="${H - 4}" text-anchor="${i ? i < v.length - 1 ? 'middle' : 'end' : 'start'}">${t}</text>`).join('')}</svg>`;
    const firma = a[0] + '|' + a.at(-1) + '|' + n + '|' + W + '|' + c.serie.length, chi = S.h + el.dataset.g, nuovo = !S.fermo && visti[chi] !== firma;
    if (!nuovo) el.firstChild.classList.add('ferma'); visti[chi] = firma;
    const svg = el.firstChild, cur = $('.cursore', svg), punti = $$('.punto', svg), sez = el.closest('.grafico'), leg = sez && $('.legenda', sez); let qui = null;
    /* il numero grande sopra il grafico: mentre leggi diventa il valore di quel punto, poi torna quello di adesso */
    const er = c.vivo && sez && sez.previousElementSibling, big = er && er.matches('.eroe') ? $('.big', er) : null, cam = big && $('.cambio', er), fine = big && { big: big.dataset.fine || big.textContent, cam: cam && cam.innerHTML };
    const leggi = (i, parla) => {
      qui = i; const f = i == null ? 1 : i / (n - 1), quando = i == null || i === n - 1 ? c.tempo.fine : c.tempo.a(f), detto = [quando];
      c.serie.forEach((s, k) => { const j = Math.round(f * (s.punti.length - 1)), v = s.punti[j];
        punti[k].setAttribute('cx', X(j, s.punti.length)); punti[k].setAttribute('cy', Y(v));
        const b = leg && leg.querySelector(`[data-l="${k}"]`); if (b) b.textContent = c.lungo(v); detto.push((s.nome ? s.nome + ' ' : '') + c.lungo(v)); });
      cur.setAttribute('visibility', i == null ? 'hidden' : 'visible'); cur.setAttribute('x1', X(i ?? 0, n)); cur.setAttribute('x2', X(i ?? 0, n));
      svg.classList.toggle('legge', i != null);
      const q = leg && leg.querySelector('.quando'); if (q) q.textContent = quando; if (parla) di(detto.join(', '));
      if (big) { fermati(big); er.classList.toggle('legge', i != null); big.textContent = i == null ? fine.big : c.vivo.fmt(a[i]); if (cam) cam.innerHTML = i == null ? fine.cam : c.vivo.cambio(a[i], quando); }
    };
    const daDito = e => leggi(Math.max(0, Math.min(n - 1, Math.round((e.clientX - svg.getBoundingClientRect().left) / R * (n - 1)))));
    svg.addEventListener('pointerdown', daDito); svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pressure > 0) daDito(e); });
    svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leggi(null); });
    for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, e => { if (e.pointerType !== 'mouse') leggi(null); });   /* tolto il dito, torna il numero di adesso */
    el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Grafico. Con le frecce sinistra e destra leggi i valori punto per punto.');
    el.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, Home: -n, End: n }[e.key]; if (!k) return; e.preventDefault(); leggi(Math.max(0, Math.min(n - 1, (qui ?? n - 1) + k)), true); };
    el.onblur = () => leggi(null);
    leggi(null); if (big && nuovo) corri(big, c.vivo.da, a[n - 1], c.vivo.fmt, fine.big);
  }
  const piatta = p => p.every(v => v === p[0]);   /* una linea mai mossa sembra un grafico rotto: al suo posto si dice cosa si aspetta */
  /* grafico piccolo per le righe di una lista: solo l'andamento, senza numeri */
  const mini = (p, cl = '') => { const W = 60, H = 26, lo = Math.min(...p), hi = Math.max(...p), Y = v => 3.5 + (hi - v) / (hi - lo || 1) * (H - 7), X = i => 1 + i / (p.length - 1) * (W - 5);
    return `<svg class="mini ${cl}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="linea" fill="none" vector-effect="non-scaling-stroke" d="${p.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + (hi === lo ? H / 2 : Y(v)).toFixed(1)).join('')}"/><circle class="punto" cx="${X(p.length - 1)}" cy="${hi === lo ? H / 2 : Y(p.at(-1))}" r="2.5"/></svg>`; };

  /* ---- schermate ---- */
  let app, vista, pila = [], grafici = [], tocco = null, oss = null; const dove = {}, pollici = {};
  /* una schermata chiede un grafico con g(...): il disegno arriva dopo, quando il pezzo è nella pagina e ha una larghezza */
  const g = c => `<div class="tela" data-g="${grafici.push(c) - 1}"></div>`;
  const disegna = () => { for (const el of $$('[data-g]', vista)) linee(el, grafici[+el.dataset.g]); };
  const chiave = e => e && e.getAttribute && (e.getAttribute('data-set') || e.getAttribute('data-vai'));

  function rendi(tieni) {
    const [sch, ...resto] = S.h.split('-'), ok = !!app.schermi[sch];
    S.schermo = ok ? sch : app.radice; S.par = ok ? resto.join('-') : '';
    if (app.schede.some(t => t.id === S.schermo)) S.tab = S.schermo;
    const era = tieni && chiave(document.activeElement); grafici = [];
    const carico = S.stato === 'carico'; vista.classList.toggle('carica', carico); vista.inert = carico; vista.setAttribute('aria-busy', carico);   /* mentre si collega: la schermata vera, con i valori coperti e niente da toccare */
    vista.innerHTML = S.stato === 'mai' ? app.mai() : (carico ? '' : app.avvisi()) + app.schermi[S.schermo](S.par);
    const sel = $('#stato'); if (sel) sel.value = S.caso ? 'caso:' + S.caso : S.stato;
    const B = document.body.dataset; B.stato = S.stato; B.schermo = S.schermo;
    const bar = $('.ambiti'); if (bar) { const x = bar.scrollLeft; bar.hidden = !app.barraSu.includes(S.schermo); bar.innerHTML = app.barra(); bar.scrollLeft = x; }
    for (const b of $$('nav [data-vai]')) b.dataset.vai === S.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    for (const b of $$('button[data-set]:not([data-azione])')) { const [k, v] = b.dataset.set.split('&')[0].split('='); b.setAttribute('aria-pressed', S[k] === v); }
    /* il pollice dei pulsanti affiancati scivola dalla scelta di prima a quella nuova */
    for (const s of $$('.seg', vista)) { const b = $$('button', s), i = b.findIndex(x => x.getAttribute('aria-pressed') === 'true'), k = b[0].dataset.set.split('=')[0], da = pollici[k];
      if (tieni && da != null && da >= 0 && da !== i && i >= 0) { s.style.setProperty('--i', da); s.offsetWidth; s.style.setProperty('--i', i); s.classList.add('scorre'); } pollici[k] = i; }
    const eta = $('.eta'); eta.textContent = { ok: app.eta, carico: app.collego, mai: app.staccata }[S.stato] || app.fermi; eta.classList.toggle('fermo', S.stato !== 'ok' && !carico);
    /* quando il numero grande esce dallo schermo, attracca in alto al posto del nome */
    const big = S.stato === 'mai' ? null : $('.eroe .big', vista), testa = $('.testa'); if (oss) oss.disconnect(); testa.classList.remove('porta');
    if (big) { big.dataset.fine = big.textContent; $('.attracco').textContent = (big.dataset.cosa ? big.dataset.cosa + ' ' : '') + big.textContent;
      const su = Math.round(testa.getBoundingClientRect().bottom + (bar && !bar.hidden ? bar.offsetHeight : 0));
      if (window.IntersectionObserver) { oss = new IntersectionObserver(([e]) => testa.classList.toggle('porta', !e.isIntersecting && e.boundingClientRect.top < su + 40), { rootMargin: '-' + su + 'px 0px 0px 0px' }); oss.observe(big); } }
    disegna(); if (app.dopo) app.dopo(pila.length > 1 || S.h !== S.tab);
    if (era) { const e = $$('[data-set],[data-vai]').find(x => chiave(x) === era); if (e) e.focus({ preventScroll: true }); }
  }

  /* ---- passaggi fra schermate: avanti entra da destra, indietro da sinistra, le schede si danno il cambio.
     Il simbolo (o il blocco colorato) toccato viaggia fino al suo posto nella schermata nuova. Dove il browser non lo sa fare, si cambia e basta. ---- */
  let giro = 0; const nominati = [];
  const nomina = (link, nome) => { const p = link && nome && (nome === 'simbolo' ? $('.sim', link) : link); if (p) { p.style.viewTransitionName = nome; nominati.push(p); } return !!p; };
  function passa(tipo, fa) {
    if (!document.startViewTransition || S.h == null || S.subito) return fa();   /* S.subito: le misure automatiche vogliono la schermata subito */
    const R = document.documentElement, io = ++giro; R.dataset.vt = tipo;
    const fine = () => { if (io !== giro) return; delete R.dataset.vt; delete R.dataset.morf; for (const p of nominati.splice(0)) p.style.viewTransitionName = ''; };
    try { const t = document.startViewTransition(fa); t.ready.catch(() => {}); t.finished.then(fine, fine); } catch { fa(); fine(); }
  }

  /* l'indirizzo comanda: #oggi, #titolo-nvda, #strategia-campioni. Passano solo lettere, cifre e trattini. */
  let senza = false;   /* vero dove la pagina non può scrivere il suo indirizzo: allora si naviga a memoria */
  function daIndirizzo(forza) {
    const h = forza ?? location.hash.slice(1), nuovo = /^[a-z0-9-]+$/.test(h) && app.schermi[h.split('-')[0]] ? h : app.radice;
    if (nuovo === S.h) return;
    const vecchio = S.h, scheda = app.schede.some(t => t.id === nuovo), indietro = pila.length > 1 && pila[pila.length - 2] === nuovo;
    if (indietro) pila.pop(); else if (scheda) pila = [nuovo]; else pila.push(nuovo);
    if (vecchio != null) dove[vecchio] = scrollY;
    /* il pezzo toccato viaggia: all'andata parte dalla riga, al ritorno ci torna */
    const tutti = h => $$('a[data-vai="' + h + '"]', vista); let m = null;
    if (indietro) m = dove['i' + vecchio] != null && app.morf(vecchio) || null;
    else if (tocco && tocco.isConnected && tocco.dataset.vai === nuovo && nomina(tocco, app.morf(nuovo))) { m = app.morf(nuovo); dove['i' + nuovo] = tutti(nuovo).indexOf(tocco); }
    tocco = null; const R = document.documentElement; indietro && m ? R.dataset.morf = m : delete R.dataset.morf;
    passa(indietro ? 'indietro' : scheda ? 'scheda' : 'avanti', () => {
      S.h = nuovo; rendi();
      scrollTo(0, indietro ? dove[nuovo] || 0 : 0);   /* tornando indietro si ritrova il punto dov'eri */
      if (!indietro) m && (R.dataset.morf = m); else { delete R.dataset.morf; m && nomina(tutti(vecchio)[dove['i' + vecchio]] || tutti(vecchio)[0], m); }
      const t = $('h1', vista); if (t && vecchio != null) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
    });
  }
  const apri = h => { if (h === S.h) return rendi(true); try { history.pushState(null, '', '#' + h); } catch { senza = true; try { location.hash = h; } catch {} } daIndirizzo(h); };
  const set = (k, v) => { S[k] = v; rendi(true); }, indietro = () => pila.length < 2 ? apri(S.tab || app.radice) : senza ? apri(pila[pila.length - 2]) : history.back();
  /* dati nuovi: stessa schermata, stesso punto, stessi pezzi aperti, niente animazioni. Falso se si sta leggendo un grafico: si riprova dopo */
  function aggiorna(a) {
    if ($('.legge', vista) || document.documentElement.dataset.vt) return false;
    const y = scrollY, aperti = $$('details', vista).map(d => d.open); app = a; a.morf ||= () => null; S.fermo = true; rendi(true); S.fermo = false;
    $$('details', vista).forEach((d, i) => { d.open = !!aperti[i]; }); scrollTo(0, y); return true;
  }

  /* conferma in due tocchi: il primo chiede, il secondo scrive l'esito al posto dei pulsanti. Nel prototipo non succede niente. */
  function conferma(b) {
    const d = b.dataset;
    if (!d.pronto && d.subito == null) { $$('[data-pronto]').forEach(x => { x.textContent = x.dataset.nome; delete x.dataset.pronto; }); d.nome = b.textContent; d.pronto = 1; b.textContent = d.conferma || 'Confermi? Tocca ancora'; return di(b.textContent + ' (' + d.nome + ')'); }
    const p = b.closest('[data-azioni]'); p.innerHTML = `<p class="esito" tabindex="-1">${esc(d.esito)}</p>`; p.firstChild.focus();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vai],[data-set],[data-indietro],[data-esito]'); if (!b) return; const d = b.dataset;
    if (d.esito) return conferma(b);
    e.preventDefault(); tocco = b;
    if (d.indietro != null) return indietro();
    const ambito = S.ambito;
    if (d.set) for (const kv of d.set.split('&')) { const [k, v] = kv.split('='); S[k] = v; }
    /* cambiata la strategia in alto: la schermata è un'altra, quindi si riparte da capo */
    if (S.ambito !== ambito && (!d.vai || d.vai === S.h)) return passa('scheda', () => { rendi(true); scrollTo(0, 0); });
    d.vai ? apri(d.vai) : rendi(true);
  });
  addEventListener('hashchange', () => app && !senza && daIndirizzo());
  let rit; addEventListener('resize', () => { clearTimeout(rit); rit = setTimeout(disegna, 120); });

  /* a = {nome, marchio, eta, fermi, radice, schede:[{id, nome, icona}], schermi:{id: cosa => html}, avvisi(), mai(), collego, staccata, barra(), barraSu:[...], morf(h), prove:[indirizzi da misurare]} */
  function avvia(a) {
    app = a; a.morf ||= () => null; a.mai ||= () => ''; try { history.scrollRestoration = 'manual'; } catch {}
    for (const f of document.styleSheets) { let r; try { r = f.cssRules; } catch { continue; } for (const x of r) { const m = x.selectorText && x.selectorText.match(/^\.sim\[data-s="([^"]+)"\]/); if (m) HA.add(m[1]); } }
    $('#app').innerHTML = `<header class="testa"><a class="marca" href="#${a.radice}" data-vai="${a.radice}">${a.marchio}<span><b class="nome">${a.nome}</b><b class="attracco num" aria-hidden="true"></b><small class="eta"></small></span></a><span class="finti">Soldi finti</span></header>
      ${a.barra ? '<div class="ambiti" role="group" aria-label="Di quale strategia vuoi vedere i numeri"></div>' : ''}<main id="vista"></main>
      <nav aria-label="Schermate">${a.schede.map(t => `<a href="#${t.id}" data-vai="${t.id}">${t.icona}<span>${t.nome}</span></a>`).join('')}</nav><p class="sr" role="status"></p>`;
    vista = $('#vista'); voce = $('#app > .sr');
    daIndirizzo();
    if (document.fonts) { document.fonts.load('16px Simboli').then(f => f.length && document.documentElement.classList.add('simboli'), () => {}); document.fonts.ready.then(disegna); }
  }

  const t0 = Date.now(), fra = m => m < 1 ? 'adesso' : m < 60 ? Math.ceil(m) + ' min' : Math.floor(m / 60) + ' h ' + String(Math.floor(m % 60)).padStart(2, '0') + ' min';
  setInterval(() => { for (const e of $$('[data-fra]')) { const t = fra(e.dataset.fra - (Date.now() - t0) / 6e4); if (e.textContent !== t) e.textContent = t; } }, 15000);

  window.Proto = { S, esc, fra, ar, num, eur, seur, pct, usd, susd, verso, fr, quote, retta, sim, mini, piatta, g, avvia, aggiorna, indietro, apri, set, rendi, di, };
})();
