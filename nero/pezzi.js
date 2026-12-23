/* Cryptus, «Nero»: i conti e le schermate, dal prototipo della sessione di design. I dati arrivano da dati.js, già veri.
   Dove un dato manca la schermata lo dice: niente linee disegnate a caso, niente numeri stimati.
   I pezzi per un'altra app (mercato, squadra, corsie, ambiti) sono rimasti nel codice ma qui non si aprono. */
(() => {
  const P = Proto, { S, esc, ar, num, eur, seur, pct, usd, susd, verso, fr, quote, retta, sim, mini, piatta, g } = P;
  Object.assign(S, { idee: 'esame', elenco: 'mano', pa: 'm', quando: 'vivo', prova: 'a' });
  const QUANDO = [['vivo', 'Dal vivo'], ['anno', '1 anno'], ['dieci', '10 anni']];
  const N = 40, GIORNO = 864e5, due = n => String(n).padStart(2, '0');
  const SETT = 'dom lun mar mer gio ven sab'.split(' '), MESI = 'gen feb mar apr mag giu lug ago set ott nov dic'.split(' '), MESE = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(' ');
  const PC = [['oggi', 'Oggi'], ['sett', '7 giorni'], ['tutto', "Dall'inizio"]], PA = [['g', '1G'], ['s', '1S'], ['m', '1M'], ['t', '3M'], ['a', '1A']];
  const GIORNI = { s: 7, m: 30, t: 90, a: 365 }, NOMEPA = { g: 'da ieri', s: 'in 7 giorni', m: 'in un mese', t: 'in tre mesi', a: 'in un anno' };
  let ORA = new Date();
  const somma = (v, f) => ar(v.reduce((t, x) => t + f(x), 0));
  /* una curva vera, se i dati la portano: righe [secondi, valore, ...] dalla più vecchia. La riporto a n punti, da un certo momento in poi;
     con meno di due righe torna null, e allora la linea non si disegna */
  const vera = (righe, n, col = 1, da = 0) => { const v = (righe || []).filter(r => r[0] >= da); return v.length < 2 ? null : Array.from({ length: n }, (_, i) => v[Math.round(i * (v.length - 1) / (n - 1))][col]); };
  const dentro = (k, gg) => k === 'tutto' || (k === 'oggi' ? gg === 0 : gg < 7);   /* un fatto di gg giorni fa cade nel periodo k? */
  const giorno = gg => gg === 0 ? 'Oggi' : gg === 1 ? 'Ieri' : (d => d.getDate() + ' ' + MESE[d.getMonth()])(new Date(ORA - gg * GIORNO));
  const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = { no: svg('<circle cx="12" cy="12" r="9"/><path d="m5.5 5.5 13 13"/>'), guasto: svg('<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>'), ora: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), dietro: svg('<path d="m14 6-6 6 6 6"/>'), giro: svg('<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>'), op: svg('<path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/>'),
    ai: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>'), regole: svg('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>') };
  const ICONE = {
    oggi: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', riepilogo: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', portafoglio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/>',
    strategie: '<path d="M12 4 3 9l9 5 9-5zM3 14.5l9 5 9-5"/>', mercato: '<path d="M5 20v-9M12 20V4M19 20v-6"/>', diario: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    idee: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.8 10.6c.6.6.9 1.3.9 2.1h5.8c0-.8.3-1.5.9-2.1A6 6 0 0 0 12 3z"/>', titoli: '<circle cx="9" cy="9" r="5.5"/><path d="M15.4 9.6a5.5 5.5 0 1 1-5.8 5.8"/>',
  }; ICONE.monete = ICONE.titoli;

  /* i conti. Il valore di ogni prova, il suo guadagno e quello del conto li manda il registro di Cryptus: qui non si ricalcolano.
     I prezzi servono solo per dire quanto fa ogni singola moneta; quello che avanza sono i costi (st.resto), e si dice. */
  function conti(D) {
    const A = D.attivi, eu = x => ar(x / D.cambio); ORA = new Date(D.ts * 1000);
    const GG = { g: 1, s: 7, m: 30, t: 90, a: 365 }, adesso = D.ts, periodi = [['tutto', 0], ['oggi', D.mezzanotte], ['sett', adesso - 7 * 86400]], inizio = Object.fromEntries(periodi);
    for (const [s, a] of Object.entries(A)) Object.assign(a, { s, id: s.toLowerCase(), pos: [], linea: k => [...a.linee[k], a.p], inizio: k => a.linee && a.linee[k] ? a.linee[k][0] : a.p, mossa: k => a.linee && a.linee[k] ? (a.p / a.linee[k][0] - 1) * 100 : null });
    /* la strada di una posizione: dal prezzo pagato (o dall'inizio del periodo) ad adesso, sui punti veri della moneta */
    const strada = (p, a, k, da) => { const t0 = Math.max(p.ts, inizio[k]), giorni = (adesso - t0) / 86400, c = a.linee && Object.keys(GG).find(q => GG[q] >= giorni && a.linee[q]), l = c ? a.linee[c] : [], fine = a.lineeAl || adesso;
      return [da, ...l.filter((_, i) => fine - (l.length - 1 - i) / (l.length - 1) * GG[c] * 86400 > t0), a.p]; };
    D.strategie.forEach((st, i) => {
      st.c = 'c' + (st.colore || i + 1); st.resa = { tutto: 0, oggi: 0, sett: 0 };
      st.pos = st.posizioni.map(p => { const a = A[p.s], v = p.v, costo = eu(p.q * p.pm), da = k => p.ts >= inizio[k] ? p.pm : a.da[k] ?? p.pm, gu = k => eu(v * p.q * (a.p - da(k)));
        const x = { ...p, a, v, st, costo, linea: k => strada(p, a, k, da(k)), g: { tutto: gu('tutto'), oggi: gu('oggi'), sett: gu('sett') } }; x.vale = ar(costo + x.g.tutto); a.pos.push(x); return x; });
      st.chiuse.forEach(c => { c.st = st; });
      st.titoli = somma(st.pos, p => p.vale); st.contanti = ar(st.vale - st.titoli); st.resto = ar(st.g.tutto - somma(st.pos, p => p.g.tutto) - st.guadagnoChiuse);
      st.da = k => Math.max(st.curva[0][0], inizio[k]); st.ms = k => (adesso - st.da(k)) * 1000;
      st.linea = k => capi(vera(st.curva, N, 1, inizio[k]), st, k);
    });
    /* i capi della linea sono i due numeri scritti sopra: il primo punto è l'inizio del periodo, l'ultimo è adesso */
    function capi(l, o, k) { l = l || [0, 0]; l[0] = ar(o.vale - o.g[k]); l[l.length - 1] = o.vale; return l; }
    const voci = D.voci, rl = Object.fromEntries(periodi.map(([k]) => [k, somma(voci.filter(x => dentro(k, x.gg)), x => x.euro)])), nel = D.strategie.filter(s => s.gruppo === 'conto');
    const curva = k => D.curve[k === 'sett' ? 'sette' : k];
    const C = D.conto = { id: 'tutto', nome: D.parole.conto, breve: D.parole.tu, eConto: true, voci, fondoLiberi: rl, giorni: D.giorni, dal: D.dal, liberi: D.liberi, resaLiberi: rl, soldi: D.partenza, resa: rl,
      titoli: somma(nel, s => s.titoli), pos: nel.flatMap(s => s.pos), chiuse: nel.flatMap(s => s.chiuse), vale: D.valore, g: {}, da: k => curva(k)[0][0], ms: k => (adesso - curva(k)[0][0]) * 1000, linea: k => capi(vera(curva(k), N), C, k) };
    C.contanti = ar(C.vale - C.titoli); for (const [k] of periodi) C.g[k] = ar(somma(nel, s => s.g[k]) + rl[k]);
    console.assert(Math.abs(somma(nel, s => s.vale) + C.liberi - C.vale) < .04, 'il conto non è la somma delle prove'); console.assert(Math.abs(C.vale - C.soldi - C.g.tutto) < .04, 'il guadagno del conto non torna');
  }

  P.app = (D, cfg) => {
    conti(D); S.rif ||= 'no';
    const W = D.parole, A = D.attivi, C = D.conto, lista = D.strategie, ST = Object.fromEntries(lista.map(s => [s.id, s])), ambiti = cfg.modello === 'ambito', radice = ambiti ? 'riepilogo' : 'oggi';
    const gruppi = [...new Set(lista.map(s => s.gruppo))], scopo = () => ST[S.ambito] || C;
    const vai = (h, cl, x, altro = '') => `<a class="${cl}" href="#${h}" data-vai="${h}"${altro}>${x}</a>`;
    /* aprire una strategia: nel modello «ambito» vuol dire sceglierla in alto, nell'altro aprire la sua pagina */
    const aStrat = (st, cl, x) => ambiti ? vai(radice, cl, x, ` data-set="ambito=${st.id}"`) : vai('strategia-' + st.id, cl, x);
    /* --n e --i dicono al pollice quante sono le scelte e su quale sta */
    const seg = (k, voci, nome, cl = '') => { const i = voci.findIndex(v => v[0] === S[k]); return `<div class="seg ${cl}${i < 0 ? ' nessuno' : ''}" style="--n:${voci.length};--i:${Math.max(i, 0)}" role="group" aria-label="${nome}">${voci.map(([v, t]) => `<button data-set="${k}=${v}">${t}</button>`).join('')}</div>`; };
    const sf = '<em class="sf">soldi finti</em>', fine = () => S.stato === 'ok' ? 'adesso' : W.fermiBreve;
    const per = (k, o) => k === 'oggi' ? 'oggi' : k === 'sett' ? 'in 7 giorni' : 'dal ' + o.dal;
    const tempi = ms => { const due_gg = ms <= GIORNO && new Date(ORA - ms).getDate() !== ORA.getDate(), q = (f, prima) => { const d = new Date(ORA - ms * (1 - f)); return ms <= GIORNO ? (due_gg && (prima == null || new Date(ORA - ms * (1 - prima)).getDate() !== d.getDate()) ? d.getDate() + ' ' + MESI[d.getMonth()] + ' ' : '') + due(d.getHours()) + ':' + due(d.getMinutes()) : ms <= 4 * GIORNO ? SETT[d.getDay()] + ' ' + due(d.getHours()) + ':00' : ms <= 120 * GIORNO ? d.getDate() + ' ' + MESI[d.getMonth()] : MESI[d.getMonth()] + ' ' + d.getFullYear() % 100; }; return { x: [q(0), q(1 / 3, 0), q(2 / 3, 1 / 3), fine()], a: f => q(f), fine: fine() }; };   /* a cavallo di mezzanotte la prima etichetta di ogni giorno porta il giorno */
    const rifLinea = (k, v0, o) => { const r = vera(D.curve[k === 'sett' ? 'sette' : k], N, 2, o.eConto ? 0 : o.da(k)) || [1, 1]; return r.map(x => x / r[0] * v0); };
    const ordina = v => [...v].sort((a, b) => S.ordina === 'g' ? b.g[S.periodo] - a.g[S.periodo] : b.vale - a.vale);
    const lin = (p, cl) => p ? mini(p, cl) : '<span></span>';
    const quanti = (n, uno, tanti) => n + ' ' + (n === 1 ? uno : tanti);
    /* ogni schermata ha due piani: il palco con la cosa che conta, e il telo con le liste che gli sale sopra */
    const piani = (su, giu, cl = '') => `<div class="palco ${cl}">${su}</div><div class="telo">${giu}${(su + giu).includes('class="sim foto"') ? '<p class="altre">Simboli delle monete: <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">Powered by CoinGecko</a></p>' : ''}</div>`;
    /* la linea di tendenza: la retta in mezzo ai punti, e una parola che dice da che parte va */
    const tendenza = p => { const t = retta(p), d = (t.at(-1) - t[0]) / Math.abs(t[0] || 1); return { punti: t, parola: d > .002 ? 'in salita' : d < -.002 ? 'in discesa' : 'piatta' }; };
    const cambioA = (da, conEuro, d = 2) => (v, q) => `${fr(v - da, (conEuro ? conEuro(v - da) + ' · ' : '') + pct((v / da - 1) * 100, d))} <span>${q}</span>`;

    /* ---- il numero grande con la sua frase ---- */
    const mio = (o, k) => o.g[k] / (o.vale - o.g[k]) * 100;
    const trova = o => { const k = S.periodo, r = (o.rif || D.rif)[k], m = ar(mio(o, k), 1), conf = `${W.rifArt} ha fatto ${pct(r)} ${per(k, o)}: ${o.eConto ? 'sei' : 'è'} ${m > r ? 'sopra' : m < r ? 'sotto' : 'alla pari'}.`;
      return o.pos.length ? conf : o.stato ? esc(o.stato) : `Adesso non c'è niente di comprato: è tutto ${esc(K.in)}. ${conf}`; };
    /* la mossa di un prezzo in un periodo; null vuol dire che allora non c'era ancora */
    const ALLORA = { g: 'Ieri', s: 'Sette giorni fa', m: 'Un mese fa', t: 'Tre mesi fa', a: 'Un anno fa' };
    const mossaT = (a, k) => a.mossa(k) == null ? `<span class="manca">${a.linee ? "non c'era ancora" : 'in arrivo'}</span>` : fr(a.mossa(k), pct(a.mossa(k)));
    const eroe = (o, cosa) => { const k = S.periodo, gk = o.g[k];
      return `<section class="eroe ${o.c || ''}"><p class="cosa">${cosa} · ${sf}</p><p class="big num">${eur(o.vale)}</p><p class="cambio">${fr(gk, seur(gk) + ' · ' + pct(mio(o, k), 2))} <span>${per(k, o)}</span></p></section>`; };
    const grafico = o => { const k = S.periodo, mia = o.linea(k), nome = o.eConto ? W.tu : o.breve, con = S.rif === 'si', giovane = o.giorni < 14, te = con || giovane ? null : tendenza(mia);
      return `<section class="grafico ${o.c || ''}">${piatta(mia) && !con ? `<p class="vuoto">Ancora nessun movimento: la linea comincia al primo acquisto.</p>${seg('periodo', PC, 'Periodo')}<p class="trova">${trova(o)}</p>` :
        `<div class="legenda"><span class="quando"></span>${con ? `<span class="l rif"><i></i>${W.rif} <b class="num" data-l="1"></b></span>` : te ? `<span class="l tend"><i></i>Tendenza <b>${te.parola}</b></span>` : ''}</div>
        ${g({ serie: [{ punti: mia, classe: 'tu', nome }, ...(con ? [{ punti: rifLinea(k, mia[0], o), classe: 'rif', nome: W.rif }] : te ? [{ punti: te.punti, classe: 'tend', nome: 'Tendenza' }] : [])], fmt: num, lungo: eur, alto: 200, area: true, vivo: { da: mia[0], fmt: eur, cambio: cambioA(mia[0], seur) }, tempo: tempi(o.ms(k)), alt: `Andamento di ${nome}${con ? ' e di ' + W.rif : ''}, ${per(k, o)}. Parte da ${eur(mia[0])} e arriva a ${eur(o.vale)}.` })}
        ${seg('periodo', PC, 'Periodo')}<p class="trova">${trova(o)}${con ? ' <span class="faint">' + W.rifNota + '</span>' : giovane ? ` <span class="faint">${W.giovane} Siamo al giorno ${o.giorni}.</span>` : ''}</p>${o.eConto && o.fondoLiberi[k] ? `<p class="nota pad">${W.gradino}</p>` : ''}<button class="interr" data-azione data-set="rif=${con ? 'no' : 'si'}">${con ? 'Togli il confronto' : 'Confronta con ' + W.rif}</button>`}</section>`; };

    /* ---- righe ---- */
    const rigaPos = (p, sotto, k = S.periodo) => `<li>${vai(W.attivo + '-' + p.a.id, 'riga', `${sim(p.s)}<span class="chi"><b>${p.s}${p.v < 0 ? ' <i class="contro">contro</i>' : ''}</b><small>${sotto}</small></span>${mini(p.linea(k), verso(p.g[k]))}<span class="val"><b class="num">${eur(p.vale)}</b>${fr(p.g[k], seur(p.g[k]))}</span>`)}</li>`;
    const comprata = p => `${W.qta(p)} a ${usd(p.pm)}`;
    /* i soldi non investiti: di solito contanti; un'app può dire dove stanno davvero (Equity Desk: sul fondo S&P 500, che si muove) */
    const K = W.cassa || { nome: 'Contanti', in: 'in contanti', breve: 'in contanti', libera: 'Contanti liberi', sim: '€', pronta: 'pronti per il prossimo acquisto', tutta: 'tutti i soldi di questa strategia', di: 'di questa strategia', tutte: 'di tutte le strategie, più quelli liberi' }, Kin = K.in[0].toUpperCase() + K.in.slice(1);
    const rigaSoldi = (quanto, nome, sotto, gk) => `<li><div class="riga ferma"><span class="sim cassa${K.sim.length > 1 ? ' parola' : ''}" aria-hidden="true"><b>${esc(K.sim)}</b></span><span class="chi"><b>${esc(nome)}</b><small>${sotto}</small></span><span></span><span class="val"><b class="num">${eur(quanto)}</b>${D.fondo ? fr(gk, seur(gk)) : ''}</span></div></li>`;
    const statoBreve = st => st.pos.length ? `${quanti(st.pos.length, W.attivo, W.attivi)}${st.posti ? ' su ' + st.posti : ''} · ${eur(st.contanti, 0)} ${K.breve}` : 'tutta ' + K.breve;
    /* tante righe (più di TANTE): prima le due somme, comprate e contro, poi le prime sei, e il resto dentro «Tutte le N posizioni».
       Va usata dentro un <ul class="righe">: lo chiude e lo riapre attorno al pezzo che si apre. */
    const TANTE = 12, tante = st => st.pos.length > TANTE;
    const somme = (st, k) => [[1, 'Comprate'], [-1, 'Scommesse contro']].map(([v, nome]) => { const x = st.pos.filter(p => p.v === v), gk = somma(x, p => p.g[k]);
      return x.length ? `<li><div class="riga ferma"><span class="sim cassa parola" aria-hidden="true"><b>${x.length}</b></span><span class="chi"><b>${nome}</b><small>${quanti(x.length, W.attivo, W.attivi)}</small></span><span></span><span class="val"><b class="num">${eur(somma(x, p => p.vale))}</b>${fr(gk, seur(gk))}</span></div></li>` : ''; }).join('');
    const righePos = (st, v, riga, k = S.periodo) => !tante(st) ? v.map(riga).join('') : `${somme(st, k)}${v.slice(0, 6).map(riga).join('')}</ul><details class="tante"><summary class="tutti">Tutte le ${v.length} posizioni</summary><ul class="righe">${v.slice(6).map(riga).join('')}</ul></details><ul class="righe">`;
    const ferma = (st, k) => !st.pos.length && piatta(st.linea(k));
    const rigaStrat = (st, k = S.periodo) => `<li>${aStrat(st, 'riga ' + st.c, `<i class="pallino"></i><span class="chi"><b>${esc(st.breve)}</b></span>${ferma(st, k) ? '<span></span>' : mini(st.linea(k), verso(st.g[k]))}<span class="val"><b class="num">${eur(st.vale)}</b>${fr(st.g[k], seur(st.g[k]))}</span><small class="sotto">${ferma(st, k) ? esc(st.attesa) : statoBreve(st)}</small>`)}</li>`;
    const etichette = st => `<p class="tags"><span class="tag">${W.gruppi[st.gruppo]}</span><span class="tag">${st.esito === 'morta' ? 'finita' : 'non dimostrata'}</span>${st.italia === false ? `<span class="tag no">${IC.no}Oggi dall'Italia non si può usare.</span>` : ''}</p>`;
    const fetta = parti => { const q = quote(parti.map(x => x[1])); return `<div class="quote" role="img" aria-label="${parti.map((x, i) => `${esc(x[0])} ${q[i]}%`).join(', ')}">${parti.map((x, i) => `<i class="${x[2]}" style="flex:${Math.max(q[i], 1)}"></i>`).join('')}</div>
      <table class="leg"><tbody>${parti.map((x, i) => `<tr><th scope="row">${x[3] ? aStrat(x[3], 'v', `<i class="pallino ${x[2]}"></i>${esc(x[0])}`) : `<span class="v"><i class="pallino ${x[2]}"></i>${esc(x[0])}</span>`}</th><td class="num">${eur(x[1])}</td><td class="num">${q[i]}%</td></tr>`).join('')}</tbody></table>`; };
    /* una barra di avanzamento: «fatto su tanti», oppure una percentuale data a mano */
    const passo = (nome, fatto, su, p = su ? fatto / su * 100 : null) => `<div class="passo"><span>${nome}</span><b class="num">${fatto}${su ? ' su ' + su : ''}</b>${p == null ? '' : `<i style="--p:${Math.max(0, Math.min(100, p))}%"></i>`}</div>`;
    const freno = () => { const f = D.freno, ora = f.ora(C); return `<h2>Quanto può perdere</h2><section class="foglio"><p>${f.testo}</p><div class="freno" role="img" aria-label="${f.adesso(ora)}"><i style="--p:${Math.min(100, ora / f.fermo * 100)}%"></i>${f.avviso ? `<u style="--p:${f.avviso / f.fermo * 100}%"></u>` : ''}</div><p class="nota">${f.adesso(ora)}</p></section>`; };
    const dietro = () => `<div class="dietro"><button data-indietro>${IC.dietro}Indietro</button></div>`;
    const vuoto = t => `<p class="vuoto">${t}</p>`;
    const avviso = s => s === 'guasto' ? `<div class="guasto">${IC.guasto}<div><b>${W.guasto[0]}</b>${W.guasto[1]}</div>${W.riprova ? `<div data-azioni><button data-subito data-esito="${W.riprova}">Riprova</button></div>` : ''}</div>` : s === 'vecchi' ? `<p class="vecchi">${IC.ora}<span><b>${W.vecchi[0]}</b> ${W.vecchi[1]}</span></p>` : '';

    /* ---- pezzi scritti nei dati: una schermata nuova è un elenco di [tipo, ...cose]. I testi arrivano dai dati di casa, quindi possono avere <b>.
       h titolo · p frasi · nota · vuoto · kv [[nome, valore, sotto]] · passi [[nome, fatto, su, percento]] · fatti [[quando, testo, esito]]
       gente [[id, nome, AI o Regole, sotto]] · vai indirizzo, testo · decidi {testo, bottone, conferma, esito} · graf {serie: [[nome, classe, da, a, scossa]], fmt, giorni, frase, alt} ---- */
    const B = {
      h: (t, s) => `<h2>${t}${s ? `<small>${s}</small>` : ''}</h2>`,
      p: (...t) => `<section class="foglio">${t.map(x => `<p>${x}</p>`).join('')}</section>`,
      nota: t => `<p class="nota pad">${t}</p>`, vuoto,
      kv: v => `<dl class="kv foglio">${v.map(([k, x, sotto]) => `<div><dt>${k}${sotto ? `<small>${sotto}</small>` : ''}</dt><dd class="num">${x}</dd></div>`).join('')}</dl>`,
      passi: v => `<section class="foglio">${v.map(x => passo(...x)).join('')}</section>`,
      fatti: v => `<ol class="diario">${v.map(([q, t, e]) => `<li><div class="fatto due"><time>${q}</time><span class="chi"><b>${t}</b></span>${e ? `<span class="tag">${e}</span>` : ''}</div></li>`).join('')}</ol>`,
      gente: v => `<ul class="righe">${v.map(([id, nome, tipo, sotto]) => `<li>${vai('chi-' + id, 'riga', `<span class="sim giro" aria-hidden="true">${tipo === 'AI' ? IC.ai : IC.regole}</span><span class="chi"><b>${nome}</b><small>${sotto}</small></span><span></span><span class="tag">${tipo}</span>`)}</li>`).join('')}</ul>`,
      vai: (h, t) => vai(h, 'tutti', t),
      /* una decisione: il primo tocco chiede conferma con parole sue, il secondo scrive l'esito. Senza bottone è solo un avviso */
      decidi: c => `<section class="foglio comando"${c.bottone ? ' data-azioni' : ''}><p>${c.testo}</p>${c.bottone ? `<button data-conferma="${esc(c.conferma)}" data-esito="${esc(c.esito)}">${c.bottone}</button>` : ''}</section>`,
      graf: c => { const coda = c.fmt === 'perc' ? '%' : '', serie = c.serie.map(([nome, classe, da, a, scossa, punti], i) => ({ nome, classe, punti }));
        return `<section class="grafico"><div class="legenda"><span class="quando"></span>${serie.map((s, i) => `<span class="l ${s.classe}"><i></i>${s.nome} <b class="num" data-l="${i}"></b></span>`).join('')}</div>
        ${g({ serie, fmt: (v, d) => num(v, d) + coda, lungo: c.fmt === 'eur' ? eur : v => num(v, c.d ?? 0) + coda, alto: 170, tempo: tempi(c.giorni * GIORNO), alt: c.alt })}${c.frase ? `<p class="trova">${c.frase}</p>` : ''}</section>`; },
    }, blocchi = v => v.map(([t, ...a]) => B[t](...a)).join('');

    /* ---- da te: la riga in testa a Oggi. Dice se c'è qualcosa da decidere; il foglio della decisione (o della cosa da sapere) le sta subito sotto ---- */
    const caso = () => (D.casi || {})[S.caso];
    const tocca = () => { const c = caso(); return `<p class="da-te"><b>Da te</b>${c && c.bottone ? 'Una decisione, qui sotto.' : c ? 'Una decisione, qui sotto. Da qui non si preme: si scrive in chat.' : W.niente.split('. ')[0] + '.'}</p>${c ? B.decidi(c) : ''}`; };
    /* in tasca, dopo tasse e costi, accanto agli stessi soldi tenuti fermi. I due numeri arrivano dai dati (D.tasca): finché mancano il posto resta vuoto, qui non si stima */
    const tasca = () => { const T = D.tasca, c = v => v == null ? '<span class="manca">non ancora contato</span>' : eur(v); return T ? `<h2>In tasca<small>dopo tasse e costi</small></h2><dl class="dati"><div><dt>${W.tu}</dt><dd class="num">${c(T.tu)}</dd></div><div><dt>${T.fermo}</dt><dd class="num">${c(T.fermi)}</dd></div></dl><p class="nota pad">${T.nota}</p>` : ''; };
    /* il verdetto di una prova e il suo gemello stupido: la stessa idea senza la parte furba. Tutti e due arrivano dai dati; se mancano lo si dice */
    const esame = st => { const v = st.verdetto, x = st.gemello, m = ar(mio(st, 'tutto'), 1), d = x && x.g != null ? ar(m - x.g, 1) : 0;
      return `<h2>Il verdetto<small>${v ? esc(v.quando) : 'senza data'}</small></h2><section class="foglio"><p>${v ? esc(v.regola) : 'Questa prova non ha ancora una data di verdetto.'}</p></section>
      <h2>Il suo gemello stupido</h2>${!x ? B.p('Non ha ancora un gemello: manca il termine di paragone.') : B.p(esc(x.cosa)) + (x.g == null ? B.nota('Il gemello non è ancora misurato.') :
        B.graf({ serie: [[esc(st.breve), 'tu', 0, 0, 0, [0, m]], ['Gemello', 'rif', 0, 0, 0, [0, x.g]]], fmt: 'perc', d: 1, giorni: st.giorni, frase: `Dal ${st.dal} la strategia ha fatto ${pct(m)}, il gemello ${pct(x.g)}: ${d ? `è ${d > 0 ? 'avanti' : 'indietro'} di ${num(Math.abs(d), Math.abs(d) % 1 ? 1 : 0)} ${Math.abs(d) === 1 ? 'punto' : 'punti'}` : 'sono alla pari'}.`, alt: `La strategia e il suo gemello dal ${st.dal}: ${pct(m)} contro ${pct(x.g)}.` }))}
      ${B.nota('Il gemello stupido è la stessa idea senza la parte furba. Se la strategia non lo batte, la parte furba non serve.')}`; };
    /* da dove arriva il guadagno del conto: una riga per strategia, i soldi liberi, le voci, e il totale che è la loro somma */
    const daDove = () => { const r = (n, v) => [n, fr(v, seur(v))], tutto = ar(C.soldi * (1 + D.rif.tutto / 100)), d = ar(C.vale - tutto);
      return `${B.h('Da dove arriva', 'dal ' + C.dal)}${B.kv([...lista.filter(s => s.gruppo === 'conto').map(s => r(esc(s.breve), s.g.tutto)), ...(D.fondo ? [r(K.libera, C.fondoLiberi.tutto)] : []), ...C.voci.map(x => r(x.nome, x.euro)), ['<b>Totale</b>', fr(C.g.tutto, seur(C.g.tutto))]])}${C.voci.filter(x => x.testo).map(x => B.nota(esc(x.testo))).join('')}
        ${D.fondo ? B.nota(`Con tutto ${W.rifSu} sarebbero stati ${eur(tutto)}. Le scelte del desk hanno ${d < 0 ? 'tolto' : 'aggiunto'} ${eur(Math.abs(d))}.`) : ''}
        ${W.costi && D.storia.length > 1 ? B.h(W.costi[0], 'dal ' + C.dal) + B.graf({ serie: [['Guadagni', 'tu', 0, 0, 0, D.storia.map(r => r[1])], ['Costi', 'rif', 0, 0, 0, D.storia.map(r => r[2])]], fmt: 'eur', giorni: C.ms('tutto') / GIORNO, frase: W.costi[1], alt: `Guadagni e costi dal ${C.dal}: guadagni ${eur(D.storia.at(-1)[1])}, costi ${eur(D.storia.at(-1)[2])}.` }) : ''}`; };
    /* quanto può perdere, oltre al freno: la somma degli stop, e quanto pesa ogni settore sul limite. Tutto contato dalle righe */
    const rischio = () => { const L = D.limiti, p = C.pos.filter(x => x.stop), sett = {}; if (!L) return ''; for (const x of C.pos) sett[x.a.tipo] = (sett[x.a.tipo] || 0) + x.vale;
      return `${p.length ? B.nota(`Se tutti i titoli scendessero insieme fino alla vendita automatica, il conto perderebbe altri ${eur(somma(p, x => x.q * (x.a.p - x.stop) / D.cambio))}.`) : ''}
        ${B.h('Quanto pesa ogni settore', 'al massimo ' + L.settore + '%')}${B.passi(Object.entries(sett).sort((a, b) => b[1] - a[1]).map(([n, v]) => [esc(n), num(v / C.vale * 100, 0) + '%', 0, v / C.vale / L.settore * 1e4]))}${B.nota(`Nessun titolo può pesare più del ${L.titolo}% del conto. Lo controlla il Guardiano.`)}`; };
    /* il passato simulato di una strategia a regole; per un'AI il passato non si prova */
    const passatoB = st => { const x = st.passato; return x ? `${B.h('Come è andata in passato', 'simulazione, 10 anni')}${B.graf({ serie: [[esc(st.breve), 'tu', 100, x.fine, 16], [W.rif, 'rif', 100, x.rif, 10]], giorni: 3652, frase: `100 € messi dieci anni fa: ${num(x.fine)} € con la strategia, ${num(x.rif)} € con ${W.rif}.`, alt: `Simulazione su dieci anni: 100 euro diventano ${num(x.fine)} con la strategia e ${num(x.rif)} con ${W.rif}.` })}
      ${B.kv([["Voto dell'esame", st.voto + ' su 100'], ["In più del mercato, all'anno", fr(x.dieci, pct(x.dieci))], ['Anni buoni', x.buoni + ' su 10'], ['Calo peggiore', pct(x.calo, 0)]])}${B.nota('Simulazione con le stesse regole, costi compresi. Il passato non garantisce il futuro.')}` :
      st.ai ? `${B.h('Come è andata in passato')}${B.p("Non si prova sul passato: un'AI ricorda già com'è andata, e il suo voto non varrebbe. Per lei contano solo le giornate nuove.")}` : ''; };
    /* in cima al diario: chi sta di guardia adesso */
    const guardia = () => { const G = D.guardia; if (!G) return ''; const x = `<i class="vivo" aria-hidden="true"></i><span class="chi"><b>${G.testo.replace('{fra}', `<span data-fra="${G.fra}">${P.fra(G.fra)}</span>`)}</b><small>${G.sotto}</small></span>`; return G.vai ? vai(G.vai, 'ora-stato', x) : `<p class="ora-stato">${x}</p>`; };

    /* ---- una strategia: cosa ha dentro, come decide, a che punto è ---- */
    const corpo = st => { const q = st.titoli ? quote([st.titoli, Math.max(0, st.contanti)]) : [0, 100];
      return `${etichette(st)}<p class="cosa-fa">${esc(st.cosa)}</p>${st.segnale ? B.h(st.segnale.titolo, st.segnale.piccolo) + B.graf(st.segnale) : ''}
      <h2>Cosa ha dentro adesso<small>guadagno ${per(S.periodo, st)}</small></h2>
      <div class="quote due" role="img" aria-label="In ${W.attivi} ${q[0]}%, ${esc(K.in)} ${q[1]}%">${q[0] ? `<i class="${st.c}" style="flex:${q[0]}"></i>` : ''}<i class="cl" style="flex:${q[1]}"></i></div>
      <p class="quote-t"><span>In ${W.attivi} <b class="num">${eur(st.titoli)}</b></span><span>${esc(Kin)} <b class="num">${eur(st.contanti)}</b></span></p>
      <ul class="righe">${righePos(st, ordina(st.pos), p => rigaPos(p, comprata(p)))}${rigaSoldi(st.contanti, st.pos.length ? 'Contanti, tolti i costi' : K.nome, st.pos.length ? K.di : K.tutta, 0)}</ul>${st.pos.length ? B.nota(`Il valore conta già i costi: ${seur(st.resto)} fra commissioni pagate, commissioni per uscire e interessi dei contratti.`) : ''}${st.prima ? blocchi(st.prima) : ''}
      <h2>Come decide</h2><dl class="come foglio"><div><dt>Compra</dt><dd>${esc(st.come[0])}</dd></div><div><dt>Vende</dt><dd>${esc(st.come[1])}</dd></div><div><dt>Perché</dt><dd>${esc(st.come[2])}</dd></div></dl>
      <h2>A che punto è la prova</h2><section class="foglio"><p>${W.provaFrase(st)}</p>${W.passi(st).map(x => passo(...x)).join('')}</section>
      ${esame(st)}${passatoB(st)}${st.dopo ? blocchi(st.dopo) : ''}
      ${st.limite ? (() => {
        const sett = st.limiteOgni === 'settimana', gk = sett ? st.settimana : st.g.tutto, perso = Math.max(0, -gk);
        return `<h2>Quanto può perdere</h2><section class="foglio"><p>Si ferma se perde ${eur(st.limite, 0)}${sett ? ' in una settimana. Riparte il lunedì dopo' : ''}.</p><div class="freno" role="img" aria-label="Perdita usata: ${eur(perso)} su ${eur(st.limite, 0)}"><i style="--p:${Math.min(100, perso / st.limite * 100)}%"></i></div><p class="nota">Adesso è a ${seur(gk)} ${sett ? 'da lunedì' : "dall'inizio"}.</p></section>`; })() : ''}
      <h2>Operazioni chiuse<small>${st.quante > st.chiuse.length ? `le ultime ${st.chiuse.length} di ${st.quante}` : st.quante + ' finora'}</small></h2>${st.chiuse.length ? `<ul class="righe">${st.chiuse.map(c => `<li>${vai(W.attivo + '-' + A[c.s].id, 'riga', `${sim(c.s)}<span class="chi"><b>${c.s}</b><small>${esc(A[c.s].n)} · chiusa ${c.gg < 2 ? giorno(c.gg).toLowerCase() : 'il ' + giorno(c.gg)}</small></span><span></span><span class="val">${fr(c.g, seur(c.g))}</span>`)}</li>`).join('')}</ul>` : vuoto('Nessuna, finora.')}
      ${W.spegni && st.gruppo === 'conto' ? B.decidi(W.spegni(st)) : ''}`; };

    /* ---- elenco di titoli o monete: in mano, seguiti, tutti ---- */
    const elenco = (o, conPeriodo = true) => { const k = S.pa, mie = new Set(o.pos.map(p => p.s)), tutti = Object.values(A).filter(a => !a.indice), v = tutti.filter(a => S.elenco === 'tutti' || (S.elenco === 'mano') === mie.has(a.s)).sort((a, b) => (b.mossa(k) ?? -1e9) - (a.mossa(k) ?? -1e9));
      return `${seg('elenco', [['mano', 'In mano'], ['seguiti', 'Solo seguiti'], ['tutti', 'Tutti']], 'Quali ' + W.attivi)}${conPeriodo ? seg('pa', PA, 'Periodo', 'stretto') : ''}
      <h2>${v.length} ${W.attivi}<small>prezzo e mossa ${NOMEPA[k]}</small></h2>${v.length ? `<ul class="righe">${v.map(a => `<li>${vai(W.attivo + '-' + a.id, 'riga', `${sim(a.s)}<span class="chi"><b>${a.s}</b><small>${esc(a.n)} · ${S.elenco === 'tutti' && mie.has(a.s) ? 'in mano' : esc(a.tipo)}</small></span>${a.mossa(k) == null ? '<span></span>' : mini(a.linea(k), verso(a.mossa(k)))}<span class="val"><b class="num">${usd(a.p)}</b>${mossaT(a, k)}</span>`)}</li>`).join('')}</ul>` : vuoto(S.elenco === 'mano' ? `Qui non c'è nessun ${W.attivo} in mano: è tutto ${esc(K.in)}.` : 'Niente in questo elenco.')}`; };

    /* ---- diario: gli acquisti e le chiusure escono dalle stesse righe del portafoglio ---- */
    /* una strategia con tante posizioni rifatte insieme scrive una riga sola, non ottanta */
    const insieme = v => Object.values(v.reduce((o, x) => { (o[x.gg + x.ora] ||= []).push(x); return o; }, {}));
    const fatti = () => [...lista.flatMap(st => [...(tante(st) ? insieme(st.pos).map(v => ({ gg: v[0].gg, ora: v[0].ora, tipo: 'op', st, testo: `Aperte ${v.length} posizioni: ${v.filter(p => p.v > 0).length} comprate, ${v.filter(p => p.v < 0).length} contro` })) : st.pos.map(p => ({ gg: p.gg, ora: p.ora, tipo: 'op', st, s: p.s, testo: `${p.v < 0 ? 'Scommessa contro' : 'Comprato'} ${p.s}: ${comprata(p)}` }))),...insieme(st.chiuse).map(v => v.length > 3 ? { gg: v[0].gg, ora: v[0].ora, tipo: 'op', st, testo: `Chiuse ${v.length} posizioni`, g: somma(v, c => c.g) } : v.map(c => ({ gg: c.gg, ora: c.ora, tipo: 'op', st, s: c.s, testo: `Chiuso ${c.s}`, g: c.g }))).flat()]), ...D.giri.map(x => ({ ...x, tipo: 'giro' }))].sort((a, b) => a.gg - b.gg || b.ora.localeCompare(a.ora));
    const diario = o => { const v = fatti().filter(f => (S.filtro === 'tutto' || f.tipo === S.filtro) && (o.eConto ? !f.st || !ambiti || f.st.gruppo === 'conto' : f.st === o)), gg = [...new Set(v.map(f => f.gg))];
      return [seg('filtro', [['tutto', 'Tutto'], ['op', 'Operazioni'], ['giro', 'Controlli']], 'Cosa mostrare'), `${v.length ? gg.map(d => `<h2>${giorno(d)}</h2><ol class="diario">${v.filter(f => f.gg === d).map(f => { const x = `<time>${f.ora}</time>${f.s ? sim(f.s) : `<span class="sim giro" aria-hidden="true">${f.tipo === 'op' ? IC.op : IC.giro}</span>`}<span class="chi"><b>${esc(f.testo)}</b>${f.st ? `<small>${esc(f.st.breve)}</small>` : f.lungo ? '<small class="apri"></small>' : ''}</span>${f.g != null ? fr(f.g, seur(f.g)) : ''}`;
        return `<li>${f.s ? vai(W.attivo + '-' + A[f.s].id, 'fatto', x) : f.lungo ? `<details class="giro"><summary class="fatto">${x}</summary><p>${esc(f.lungo)}</p></details>` : `<div class="fatto">${x}</div>`}</li>`; }).join('')}</ol>`).join('') : vuoto(o.eConto ? 'Niente in questo elenco.' : 'Questa strategia non ha ancora fatto niente di questo tipo.')}`]; };

    const schermi = {
      /* modello «oggetti» */
      oggi: () => piani(`<h1>Oggi</h1>${tocca()}${eroe(C, W.contoVale)}${grafico(C)}`, `${tasca()}<h2>Per strategia<small>guadagno ${per(S.periodo, C)}</small></h2><ul class="righe">${lista.filter(s => s.gruppo === 'conto').map(s => rigaStrat(s)).join('')}${rigaSoldi(C.liberi, K.libera, 'di nessuna strategia', C.resaLiberi[S.periodo])}</ul>${vai('strategie', 'tutti', W.altreStrategie)}
        ${C.pos.length ? `<h2>Posizioni<small>guadagno ${per(S.periodo, C)}</small></h2><ul class="righe">${ordina(C.pos).slice(0, 5).map(p => rigaPos(p, `${esc(p.a.n)} · ${esc(p.st.breve)}`)).join('')}</ul>${vai('portafoglio', 'tutti', `Tutte le ${C.pos.length} posizioni, strategia per strategia`)}` : `<h2>Posizioni</h2>${vuoto(`Nessuna posizione aperta: è tutto ${esc(K.in)}.`)}${vai('portafoglio', 'tutti', 'Il portafoglio, strategia per strategia')}`}
        <h2>Adesso</h2><section class="foglio"><p>${D.adesso}</p></section><h2>Le altre pagine</h2><a class="tutti fuori" href="../archivio/">Archivio: i portafogli e le idee di prima</a><a class="tutti fuori" href="../giornata/">La Giornata: l'app del 22 dicembre</a>`),
      portafoglio: () => { const gr = gruppi.includes(S.gruppo) ? S.gruppo : 'conto', v = lista.filter(s => s.gruppo === gr), eC = gr === 'conto';
        return piani(`<h1>Portafoglio</h1>${gruppi.length > 1 ? seg('gruppo', gruppi.map(x => [x, W.gruppi[x]]), 'Quale gruppo di strategie') : ''}
        ${eC ? `<section class="eroe"><p class="cosa">${W.contoVale} · ${sf}</p><p class="big num">${eur(C.vale)}</p><p class="trova">In ${W.attivi} ${eur(C.titoli)}, ${esc(K.in)} ${eur(C.contanti)}.</p></section>` : `<p class="trova pad">${W.gruppoNota[gr]}</p>`}`, `${eC ? `<h2>Dove sono i soldi</h2><section class="foglio">${fetta([...v.map(s => [s.breve, s.vale, s.c, s]), [K.libera, C.liberi, 'cl']])}${K.nota ? `<p class="nota">${esc(K.nota)}</p>` : ''}</section>` : ''}
        ${seg('ordina', [['vale', 'Per valore'], ['g', 'Per guadagno']], 'In che ordine', 'stretto')}
        ${v.map(st => `<section class="gruppo ${st.c}">${aStrat(st, 'gtesta', `<i class="pallino"></i><span class="chi"><b>${esc(st.nome)}</b><small>${statoBreve(st)}</small></span><span class="val"><b class="num">${eur(st.vale)}</b>${fr(st.g.tutto, seur(st.g.tutto))}</span>`)}
          ${st.pos.length || !st.stato ? '' : `<p class="nota">${esc(st.stato)}</p>`}<ul class="righe">${righePos(st, [...st.pos].sort((a, b) => S.ordina === 'g' ? b.g.tutto - a.g.tutto : b.vale - a.vale), p => rigaPos(p, comprata(p), 'tutto'), 'tutto')}${rigaSoldi(st.contanti, K.nome, K.di, st.resa.tutto)}</ul></section>`).join('')}
        ${eC ? `<ul class="righe">${rigaSoldi(C.liberi, K.libera, 'di nessuna strategia', C.resaLiberi.tutto)}</ul><p class="nota pad">Il guadagno di ogni riga è contato dall'acquisto. Gli euro sono a cambio fisso: 1 € = ${num(D.cambio, 4)} $.</p>${daDove()}${freno()}${rischio()}` : ''}`); },
      strategie: () => { const k = S.periodo, v = lista.filter(s => S.gs === 'tutte' || s.gruppo === S.gs), su = `<h1>Strategie</h1>${seg('gs', [['tutte', 'Tutte'], ...gruppi.map(x => [x, W.gruppi[x]])], 'Quali strategie')}`;
        /* le corsie: quanto ogni strategia ha fatto in più o in meno del metro. Al centro il metro, a destra chi lo batte.
           Dal vivo si conta dai soldi finti di adesso; «1 anno» e «10 anni» sono la simulazione sul passato, che un'AI non può fare */
        if (cfg.corsie) { const q = S.quando, vivo = q === 'vivo', pt = st => vivo ? ar(mio(st, 'tutto') - D.rif.tutto, 1) : st.passato && st.passato[q], gara = v.filter(st => pt(st) != null).sort((a, b) => pt(b) - pt(a)), fuori = v.filter(st => pt(st) == null), max = Math.max(1, ...gara.map(st => Math.abs(pt(st)))), R = D.strada, c = caso();
          const corsia = st => { const x = pt(st); return `<li>${aStrat(st, 'corsia ' + st.c, `<span class="chi"><b>${esc(st.nome)}</b><small>${vivo ? statoBreve(st) : 'voto ' + st.voto + ' su 100 · ' + W.gruppi[st.gruppo].toLowerCase()}</small></span><span class="val">${fr(x, pct(x))}${vivo ? `<small class="num">${eur(st.vale)}</small>` : ''}</span><span class="binario" aria-hidden="true"><i class="${verso(x)}" style="--w:${ar(Math.abs(x) / max * 50, 1)}%"></i></span>`)}</li>`; };
          return piani(`${su}${seg('quando', QUANDO, 'Dal vivo o sul passato', 'stretto')}<p class="trova pad">${vivo ? W.nessunaProvata : 'Simulazione con le stesse regole, costi compresi. Il passato non garantisce il futuro.'}</p>`,
            `<h2>Chi batte il mercato<small>in più ${W.rifDi}, ${{ vivo: 'dal ' + C.dal, anno: "nell'ultimo anno", dieci: "all'anno, in 10 anni" }[q]}</small></h2>${gara.length ? `<ul class="righe corsie">${gara.map(corsia).join('')}</ul>` : vuoto('Niente in questo elenco.')}
            ${fuori.length ? `${B.h('Non si provano sul passato')}<ul class="righe">${fuori.map(s => rigaStrat(s, 'tutto')).join('')}</ul>${B.nota("Un'AI ricorda già com'è andata: il suo voto sul passato non varrebbe.")}` : ''}
            ${R ? `${B.h('La strada per il conto')}<section class="foglio">${passo('Posti nel conto', R.posti[0], R.posti[1])}<p class="strada">${c && c.strada || R.frase}</p><p class="nota">${R.regola}</p></section>` : ''}`); }
        return piani(`${su}${seg('periodo', PC, 'Periodo', 'stretto')}
        <p class="trova pad">${W.nessunaProvata}</p>`, `${v.map(st => aStrat(st, 'carta ' + st.c, `<span class="chi"><b>${esc(st.nome)}</b><small>${statoBreve(st)}</small></span><span class="val"><b class="num">${eur(st.vale)}</b>${fr(st.g[k], seur(st.g[k]))}</span>${ferma(st, k) ? `<span class="aspetta">${esc(st.attesa)}</span>` : mini(st.linea(k), verso(st.g[k]) + ' largo')}<span class="tags"><span class="tag">${W.gruppi[st.gruppo]}</span><span class="tag">non dimostrata</span>${st.italia === false ? `<span class="tag no">${IC.no}Oggi dall'Italia non si può usare.</span>` : ''}</span>`)).join('')}
        ${D.misure ? vai('idee', 'tutti', 'Le idee solo misurate, fuori dal conto') : ''}`); },
      strategia: id => { const st = ST[id]; return st ? piani(`${dietro()}<h1>${esc(st.nome)}</h1>${eroe(st, 'Questa strategia vale')}${grafico(st)}`, corpo(st), st.c) : `${dietro()}${vuoto('Questa strategia non c\'è.')}`; },
      idee: () => { const I = D.idee, v = [...I.esame].sort((a, b) => b.voto - a.voto), passate = v.filter(x => x.voto >= I.soglia).length;
        return piani(`<h1>Idee</h1><section class="eroe"><p class="cosa">Idee provate dalla squadra</p><p class="big num">${I.provate}</p><p class="trova">${passate ? quanti(passate, 'scommessa ha', 'scommesse hanno') + " superato l'esame." : "Nessuna scommessa ha superato l'esame."}</p></section>
        ${seg('idee', [['esame', 'In esame'], ['misure', 'Solo misurate'], ['chi', 'Chi indovina']], 'Quali idee')}`,
        `${S.idee === 'esame' ? `${I.ultimo ? `${B.h("L'ultimo esame", I.ultimo.quando)}<section class="foglio"><p><b>${I.ultimo.titolo}</b></p>${I.ultimo.voci.map(([chi, t]) => `<p><b>${chi}.</b> ${t}</p>`).join('')}${passo('Voto', num(I.ultimo.voto, 2) + ' su ' + num(I.asticella, 2), 0, I.ultimo.voto / I.asticella * 100)}</section>` : ''}<h2>${v.length} in esame<small>serve ${num(I.soglia, 2)}</small></h2><div class="foglio">${v.map(x => `<details class="idea"><summary><span class="chi"><b>${esc(x.nome)}</b>${x.di ? `<small>di ${esc(x.di)}</small>` : ''}</span>${lin(vera(x.curva, 24), 'pari')}<span class="val"><b class="num">${num(x.voto, 2)}</b></span><span class="asta" role="img" aria-label="Voto ${num(x.voto, 2)} su ${num(I.soglia, 2)}"><i style="--p:${Math.max(0, Math.min(100, x.voto / I.soglia * 100))}%"></i></span></summary><p>${esc(x.regola)}</p></details>`).join('')}</div><p class="nota pad">Il voto racconta il passato, non dice cosa farà.</p>` :
          S.idee === 'misure' ? `<h2>Solo misurate<small>fuori dal conto</small></h2><p class="trova pad">${I.misureNota}</p><ul class="righe">${D.misure.map(x => `<li><div class="riga ferma"><span class="sim giro" aria-hidden="true">${IC.ora}</span><span class="chi"><b>${esc(x.nome)}</b><small>${esc(x.cosa)}</small></span>${lin(vera(x.curva, 24), 'pari')}<span class="val">${fr(x.esito, pct(x.esito))}</span></div></li>`).join('')}</ul><p class="nota pad">Percentuali misurate a tavolino, ognuna da quando è partita: nessun soldo, nemmeno finto.</p>` :
          `<h2>Chi indovina<small>da zero a uno</small></h2><p class="trova pad">Zero è tirare a caso, uno è indovinare tutto.</p><section class="foglio">${I.chi.length ? I.chi.map(x => passo(esc(x.nome), num(x.voto, 2), 0, x.voto * 100)).join('') + (I.chiNota ? `<p class="nota">${I.chiNota}</p>` : '') : `<p>${I.chiVuoto || 'Ancora nessun voto: si comincia a contare quando scadono le prime previsioni.'}</p>`}</section>${I.frasi && I.frasi.length ? B.h('Cosa dicono oggi') + B.fatti(I.frasi) : ''}
          <h2>Nuovi<small>${I.nuoviDa}</small></h2><section class="foglio"><p>${I.nuoviNota}</p>${I.nuovi.map(([n, fatti]) => passo(esc(n), fatti, 28)).join('')}</section>`}`); },
      diario: () => { const o = ambiti ? scopo() : C, [su, giu] = diario(o); return piani(`<h1>Diario${o.eConto ? '' : '<small> · ' + esc(o.breve) + '</small>'}</h1>${o.eConto ? guardia() : ''}${su}`, giu, o.c); },
      /* la squadra e chi ci lavora: schermate scritte nei dati, per le app che ne hanno una */
      squadra: () => { const Q = D.squadra; return Q ? piani(`${dietro()}<h1>La squadra</h1><section class="eroe"><p class="cosa">${Q.cosa}</p><p class="big num" data-cosa="${Q.breve}" data-fra="${Q.fra}">${P.fra(Q.fra)}</p><p class="trova">${Q.nota}</p></section>${Q.quota ? `<div class="pad quota">${passo(Q.quota[0], Q.quota[1] + '%', 0, Q.quota[1])}<p class="nota">${Q.quota[2]}</p></div>` : ''}`, blocchi(Q.blocchi)) : `${dietro()}${vuoto('Non la trovo.')}`; },
      chi: id => { const x = (D.chi || {})[id]; return x ? piani(`${dietro()}<h1>${x.nome}</h1><p class="tags"><span class="tag">${x.tipo}</span></p><p class="cosa-fa">${x.cosa}</p>`, blocchi(x.blocchi)) : `${dietro()}${vuoto('Non lo trovo.')}`; },
      /* modello «ambito» */
      riepilogo: () => { const o = scopo(); return o.eConto ? piani(`<h1>${esc(C.nome)}</h1>${eroe(C, 'Vale')}${grafico(C)}`, `<h2>Dove sono i soldi</h2><section class="foglio">${fetta([...lista.filter(s => s.gruppo === 'conto').map(s => [s.breve, s.vale, s.c, s]), [K.libera, C.liberi, 'cl']])}<p class="nota">${K.nota ? esc(K.nota) + ' ' : ''}Tocca una strategia per vedere cosa ha dentro.</p></section>
        <h2>Posizioni<small>guadagno ${per(S.periodo, C)}</small></h2>${seg('ordina', [['vale', 'Per valore'], ['g', 'Per guadagno']], 'In che ordine', 'stretto')}<ul class="righe">${ordina(C.pos).slice(0, C.pos.length > TANTE ? 8 : 99).map(p => rigaPos(p, `${esc(p.a.n)} · ${esc(p.st.breve)}`)).join('')}${rigaSoldi(C.contanti, K.nome, K.tutte, C.resa[S.periodo])}</ul>${C.pos.length > TANTE ? vai(W.attivi, 'tutti', `Tutte le ${W.attivi} in mano`) : ''}
        <h2>Adesso</h2><section class="foglio"><p>${W.niente} ${D.adesso}</p></section>${freno()}`) : piani(`<h1>${esc(o.nome)}</h1>${eroe(o, 'Vale')}${grafico(o)}`, corpo(o), o.c); },
    };
    schermi[W.attivi] = () => { const o = scopo(), m = D.mercato, a = m && A[m.s]; return piani(`<h1>${W.Attivi}${o.eConto ? '' : '<small> · ' + esc(o.breve) + '</small>'}</h1>${m ? `<section class="foglio striscia"><p><b>${esc(a.n)}</b> <span class="num">${num(a.p, 2)}</span> ${fr(a.mossa('g'), pct(a.mossa('g')))} <span class="faint">da ieri</span></p><p>${a.p > m.media ? m.sopra : m.sotto}</p></section>` : ''}`, elenco(o), o.c); };
    schermi[W.attivo] = id => { const a = Object.values(A).find(x => x.id === id); if (!a) return `${dietro()}${vuoto('Non lo trovo.')}`;
      const k = S.pa, m = a.mossa(k), manca = m == null, l = manca ? [a.p, a.p] : a.linea(k), tot = somma(a.pos, p => p.vale), chiuse = lista.flatMap(s => s.chiuse.filter(c => c.s === a.s)), te = tendenza(l), alto = Math.max(...l), zeri = alto >= .001 ? 0 : alto >= 1e-6 ? 6 : 9, pz = a.indice ? v => num(v, 2) : usd;
      return piani(`${dietro()}<header class="capo-a">${sim(a.s)}<div><h1>${a.s}</h1><p>${esc(a.n)} · ${esc(a.tipo)}</p></div></header>
      <section class="eroe"><p class="cosa">Prezzo</p><p class="big num${pz(a.p).length > 11 ? " lungo" : ""}" data-cosa="${a.s}">${pz(a.p)}</p><p class="cambio">${manca ? `<span>${a.linee ? ALLORA[k] + " non c'era ancora." : 'La strada del prezzo sta arrivando.'}</span>` : `${fr(m, (a.indice ? '' : susd(a.p - a.inizio(k)) + ' · ') + pct(m))} <span>${NOMEPA[k]}</span>`}</p></section>
      ${manca ? `<section class="grafico"><p class="vuoto">${a.linee ? ALLORA[k] + " non c'era ancora: non c'è una linea da disegnare. Scegli un periodo più corto." : 'La linea arriva fra qualche minuto.'}</p>${seg('pa', PA, 'Periodo')}</section>` : `<section class="grafico"><div class="legenda"><span class="quando"></span><span class="l tend"><i></i>Tendenza <b>${te.parola}</b></span>${zeri ? `<span class="unita">Sull'asse: ${zeri === 6 ? 'milionesimi' : 'miliardesimi'} di dollaro</span>` : ''}</div>
      ${g({ serie: [{ punti: l, classe: 'tu', nome: 'Prezzo' }, { punti: te.punti, classe: 'tend', nome: 'Tendenza' }], fmt: (v, d) => num(v * 10 ** zeri, Math.max(0, d - zeri)), lungo: pz, alto: 200, area: true, vivo: { da: l[0], fmt: pz, cambio: cambioA(l[0], a.indice ? null : susd, 1) }, tempo: tempi(k === 'g' ? GIORNO : GIORNI[k] * GIORNO), alt: `Prezzo di ${a.n} ${NOMEPA[k]}: da ${usd(l[0])} a ${usd(a.p)}. Tendenza ${te.parola}.` })}${seg('pa', PA, 'Periodo')}</section>`}`,
      `${manca ? '' : `<dl class="dati"><div><dt>Più basso ${NOMEPA[k]}</dt><dd class="num">${usd(Math.min(...l))}</dd></div><div><dt>Più alto ${NOMEPA[k]}</dt><dd class="num">${usd(Math.max(...l))}</dd></div></dl>`}
      <h2>In portafoglio<small>guadagno dall'acquisto</small></h2>${a.pos.length ? `<ul class="righe">${a.pos.map(p => `<li>${aStrat(p.st, 'riga ' + p.st.c, `<i class="pallino"></i><span class="chi"><b>${esc(p.st.breve)}${p.v < 0 ? ' <i class="contro">contro</i>' : ''}</b><small>${comprata(p)} · ${W.gruppi[p.st.gruppo].toLowerCase()}</small></span><span></span><span class="val"><b class="num">${eur(p.vale)}</b>${fr(p.g.tutto, seur(p.g.tutto))}</span>`)}</li>`).join('')}</ul>${a.pos.length > 1 ? `<p class="nota pad">In tutto ${eur(tot)} in ${a.pos.length} strategie${new Set(a.pos.map(p => p.st.gruppo)).size > 1 ? ', che non stanno nello stesso conto' : ''}.</p>` : ''}` : vuoto(`Nessuna strategia ha ${a.s} adesso. È tra ${W.iSeguiti}.`)}
      ${a.pos.some(p => p.perche) ? `<h2>Perché c'è</h2><section class="foglio">${a.pos.filter(p => p.perche).map(p => `<p><b>${esc(p.st.breve)}.</b> ${esc(p.perche)}${p.stop ? ` Si vende se scende sotto ${usd(p.stop)}.` : ''}</p>`).join('')}${a.conti ? `<p class="nota">Prossimi conti dell'azienda: ${a.conti}.</p>` : ''}</section>` : ''}
      ${chiuse.length ? `<h2>Già chiuse</h2><ul class="righe">${chiuse.map(c => `<li><div class="riga ferma ${c.st.c}"><i class="pallino"></i><span class="chi"><b>${esc(c.st.breve)}</b><small>chiusa ${c.gg < 2 ? giorno(c.gg).toLowerCase() : 'il ' + giorno(c.gg)}</small></span><span></span><span class="val">${fr(c.g, seur(c.g))}</span></div></li>`).join('')}</ul>` : ''}
      ${a.azienda ? B.h("L'azienda") + B.kv(a.azienda) : ''}${a.prev ? B.h("La previsione dell'AI") + B.p(a.prev) + B.nota('È una previsione: si vota quando scade, e conta solo se ne indovina tante.') : ''}`); };

    const tab = ambiti ? ['riepilogo', W.attivi, ...(D.idee ? ['idee'] : []), 'diario'] : ['oggi', 'portafoglio', 'strategie', D.mercato ? 'mercato' : 'idee', 'diario'];
    const nomi = { riepilogo: 'Riepilogo', oggi: 'Oggi', portafoglio: 'Portafoglio', strategie: 'Strategie', mercato: 'Mercato', idee: 'Idee', diario: 'Diario', [W.attivi]: W.Attivi };
    return { nome: W.app, marchio: cfg.marchio, eta: W.eta, fermi: W.fermi, collego: W.collego, staccata: W.staccata, radice, schermi, casi: Object.entries(D.casi || {}).map(([k, c]) => [k, c.nome]),
      /* mai arrivato niente: resta la cornice col titolo, e si dice cosa manca e cosa comparirà */
      mai: () => piani(`<h1>${nomi[S.tab] || W.app}</h1><div class="guasto">${IC.guasto}<div><b>${W.mai[0]}</b>${W.mai[1]}</div>${W.riprova ? `<div data-azioni><button data-subito data-esito="${W.riprova}">Riprova</button></div>` : ''}</div>`, vuoto(W.mai[2])),
      schede: tab.map(id => ({ id, nome: nomi[id], icona: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONE[id]}</svg>` })),
      avvisi: () => avviso(S.stato),
      barra: ambiti && (() => `<button data-set="ambito=tutto">${W.tutto}</button>${gruppi.map(gr => (gr === 'conto' ? '' : `<span class="sep">${W.gruppi[gr]}</span>`) + lista.filter(s => s.gruppo === gr).map(st => `<button data-set="ambito=${st.id}" class="${st.c}"><i class="pallino"></i>${esc(st.breve)}</button>`).join('')).join('')}`),
      barraSu: ['riepilogo', W.attivi, 'diario'],
      morf: h => h.startsWith(W.attivo + '-') ? 'simbolo' : cfg.blocco && h.startsWith('strategia-') ? 'blocco' : null,
      dopo: cfg.dopo, loghi: D.loghi,
      prove: [...new Set([...tab, ...(ambiti ? [] : ['strategia-' + lista[0].id, ...lista.filter(s => tante(s) || s.segnale).map(s => 'strategia-' + s.id)]), W.attivo + '-' + (lista.flatMap(s => s.pos)[0]?.a || Object.values(A).find(a => !a.indice)).id, ...(D.squadra ? ['squadra', 'chi-' + Object.keys(D.chi)[0]] : [])])] };
  };
})();
