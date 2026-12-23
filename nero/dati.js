/* Cryptus, «Nero»: le parole, e la traduzione dal messaggio del server (nero.py) alla forma che le schermate si aspettano.
   Qui non c'è nessun numero: quello che il server non manda resta «non ancora», mai un esempio. */
window.traduci = (n, L) => {
  const it = (x, d = 0) => x.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const q = (t, o) => new Date(t * 1000).toLocaleString('it-IT', { timeZone: 'Europe/Rome', ...o }), ora = t => q(t, { hour: '2-digit', minute: '2-digit' }), data = t => q(t, { day: 'numeric', month: 'long' }), giorno = t => q(t, { weekday: 'long', day: 'numeric', month: 'long' });
  const mezzog = t => { const [g, m, a] = q(t, { day: 'numeric', month: 'numeric', year: 'numeric' }).split('/'); return Date.UTC(a, m - 1, g) / 1000; };   /* il giorno di calendario in Italia */
  const maiuscola = s => s[0].toUpperCase() + s.slice(1), lun = `${giorno(n.decide)} alle ${ora(n.decide)}`, FRENO = Math.abs(n.freno.soglia) * (Math.abs(n.freno.soglia) < 1 ? 100 : 1), I = n.idee, T = n.termometro, perc = Math.round(T.adesso * 100);
  const attivi = {}; for (const [s, a] of Object.entries(n.attivi)) attivi[s] = { ...a, linee: L && L.linee[s], lineeAl: L && L.al };
  const X = n.strategie.ai, primaAi = !X || !X.ultima, ogniSera = primaAi ? 'La prima decisione è il 24 dicembre alle 22:45.' : 'Decide ogni sera alle 22:45.', pulito = s => String(s || '').replace(/[<>&]/g, ' ');
  const aspetta = (id, testo) => n.strategie[id].esito === 'morta' ? 'Questa prova è finita: non compra più.' : testo;
  const PROVE = [
    { id: 'resa', nome: 'Comprare alla resa', breve: 'Alla resa', gruppo: 'conto', unita: 'episodi', uno: 'episodio',
      cosa: 'Compra quando crolla il mercato intero e tutti vendono per paura. Capita di rado.',
      come: ['Quando almeno una moneta su cinque perde il 15% in un giorno con molti scambi, e quella di mezzo perde il 5%. Fino a 10 monete insieme, mai Bitcoin, Ethereum o Solana.', 'Dopo 48 ore.', 'Dopo una vendita di panico spesso il prezzo risale. Non è dimostrato che basti a guadagnare.'],
      stato: 'In contanti: aspetta il prossimo crollo del mercato. È la sua regola, non un guasto.', attesa: 'Aspetta il prossimo crollo del mercato.', perche: () => 'Comprata durante un crollo di tutto il mercato.',
      verdetto: { quando: 'dopo 10 crolli', regola: 'Si giudica dopo dieci crolli, non a una data: capitano di rado. Se in tutto ha perso, la prova finisce.' }, gemello: { cosa: 'Compra Bitcoin nello stesso momento e lo tiene 48 ore.', g: null } },
    { id: 'grandi', nome: 'Grandi contro piccoli', breve: 'Grandi e piccoli', gruppo: 'conto', unita: 'settimane', uno: 'settimana', italia: false,
      cosa: 'Guarda chi scambia, non quanto è grande la moneta: compra dove i conti grandi sono più al rialzo della folla, e scommette contro dove sono più al ribasso.',
      come: ['Le 4 monete dove i conti grandi sono più al rialzo della folla. Insieme scommette contro le 4 dove sono più al ribasso.', 'Ogni lunedì rifà i conti, fra le 20 monete più scambiate.', "L'idea è che chi muove tanti soldi ne sappia più della folla. Non è dimostrato."],
      stato: `In contanti: decide ${lun}.`, attesa: `Decide ${lun}.`, perche: v => v > 0 ? 'Qui i conti grandi sono più al rialzo della folla.' : 'Qui i conti grandi sono più al ribasso della folla: si guadagna se scende.',
      verdetto: { quando: '22 febbraio 2027', regola: 'È il primo controllo, dopo otto settimane: si guarda se il segnale funziona ancora. Per una prova vera servono anni.' }, gemello: { cosa: 'Compra le 4 monete salite di più in una settimana e scommette contro le 4 scese di più.', g: null } },
    { id: 'poco', nome: 'Poco scambiate contro molto scambiate', breve: 'Poco scambiate', gruppo: 'conto', unita: 'giorni', uno: 'giorno', italia: false,
      cosa: 'Compra le monete di cui si parla poco e scommette contro quelle sulla bocca di tutti.',
      come: ['Le meno scambiate, e insieme scommette contro le più scambiate: decine di posizioni piccole, da circa 10 €.', 'Ogni notte alle 2 rifà i conti e cambia solo quelle che non sono più fra le estreme.', 'Quello che tutti comprano di solito è già caro. Non è dimostrato.'],
      stato: 'In contanti: rifà i conti ogni notte alle 2.', attesa: 'Rifà i conti ogni notte alle 2.', perche: v => v > 0 ? 'È tra le meno scambiate.' : 'È tra le più scambiate: qui si guadagna se scende.',
      verdetto: { quando: 'dopo 180 giorni', regola: 'Intorno al 17 marzo 2027 si ferma prima, se sta andando nettamente male. A 180 giorni finisce se in tutto ha perso.' }, gemello: { cosa: 'Le stesse posizioni, ma con le monete tirate a sorte.', g: null } },
    { id: 'btc', nome: 'Tendenza su Bitcoin', breve: 'Tendenza Bitcoin', gruppo: 'conto', unita: 'settimane', uno: 'settimana',
      cosa: 'Sta dentro Bitcoin quando vale più di quattro settimane prima, altrimenti resta in contanti.',
      come: ['Bitcoin, il lunedì, se vale più di 28 giorni prima.', 'Il lunedì in cui vale meno di 28 giorni prima.', 'Le salite lunghe di Bitcoin durano mesi. Non è dimostrato che si riesca a prenderle.'],
      stato: `In contanti fino a ${lun}, quando decide. È la sua regola, non un guasto.`, attesa: `Decide ${lun}.`, perche: () => 'Bitcoin vale più di 28 giorni prima.',
      verdetto: { quando: 'dopo 52 e 104 settimane', regola: 'A 52 settimane si ferma se fa nettamente peggio di chi tiene sempre metà dei soldi in Bitcoin. A 104 se fa peggio anche di poco.' }, gemello: { cosa: 'Tiene sempre il 53% dei soldi in Bitcoin, senza guardare la tendenza.', g: null } },
    { id: 'ai', colore: 6, nome: "Conto guidato dall'AI", breve: "Guidato dall'AI", gruppo: 'conto', unita: 'giorni', uno: 'giorno', italia: false,
      cosa: "Una volta ogni sera un'AI sceglie cosa comprare e contro cosa scommettere. Ha un quaderno suo, dove una lezione entra solo dopo 20 casi.",
      come: ['Fino a 3 monete nuove a sera, fra le 50 più scambiate. Può anche scommettere contro. Ogni posizione è il 5% del suo conto.', 'Quando lo decide lei, mai prima di 5 giorni.', 'Vede i segnali di Cryptus, le classifiche dei previsori e le notizie. Non è dimostrato che scelga meglio di una regola semplice.'],
      stato: `In contanti. ${ogniSera}`, attesa: ogniSera, perche: (v, z) => z.perche || '',
      verdetto: { quando: '24 dicembre 2027', regola: 'Il 22 giugno 2027 si ferma prima, se sceglie nettamente peggio del gemello. Al verdetto passa solo se lo batte nettamente e rende più dei soldi fermi a interesse. La risposta più probabile è «non dimostrata».' },
      gemello: { cosa: 'Fa le stesse mosse, le stesse sere, ma la moneta la sceglie una regola: la più salita in 7 giorni quando si compra, la più scesa quando si scommette contro.', g: X && X.metro != null ? X.metro : null },
      prima: X && X.ultima ? [['h', "Cosa ha detto l'ultima volta", data(X.ultima.ts)], ['p', pulito(X.ultima.saltata ? `Quella sera non ha deciso: ${X.ultima.saltata}.` : X.ultima.testo)], ...(X.ultima.ipotesi.length ? [['h', 'Le sue ipotesi', 'da verificare'], ['p', ...X.ultima.ipotesi.map(([a, b]) => `<b>${pulito(a)}.</b> ${pulito(b)}`)]] : [])] : null },
    { id: 'meme', colore: 5, nome: 'Caccia meme', breve: 'Caccia meme', gruppo: 'parte', unita: 'settimane', uno: 'settimana', limiteOgni: 'settimana',
      cosa: 'Il banco, non le fiches. Se pump.fun incassa più del solito, compra PUMP e scommette contro SOL.',
      come: ['PUMP, quando pump.fun incassa più del solito. Insieme scommette contro SOL.', 'Quando gli incassi tornano normali.', 'Nelle febbri da meme guadagna il banco, non chi gioca. Non è dimostrato.'],
      stato: n.strategie.meme.fermo ? `Ferma fino a ${lun}: ha perso il massimo della settimana.` : `In contanti: decide ${lun}, e compra solo se il termometro è sopra il 100%.`, attesa: n.strategie.meme.fermo ? `Ferma fino a ${lun}.` : `Decide ${lun}.`,
      perche: v => v > 0 ? 'Lunedì pump.fun incassava più del solito.' : "È l'altra metà della scommessa: qui si guadagna se scende.",
      segnale: { titolo: 'Il termometro', piccolo: 'gli incassi di pump.fun', fmt: 'perc', giorni: Math.round((T.storia.at(-1)[0] - T.storia[0][0]) / 86400), serie: [['Incassi', 'tu', 0, 0, 0, T.storia.map(r => r[1] * 100)], ['Da qui compra', 'rif', 0, 0, 0, T.storia.map(() => 100)]],
        frase: `<b>Pump.fun incassa ${/^(8|11$)/.test(perc) ? "l'" : 'il '}${perc}% del solito.</b> ${T.adesso > 1 ? 'Sopra' : 'Sotto'} il 100% il lunedì ${T.adesso > 1 ? 'compra' : 'non compra'}.`, alt: `Incassi di pump.fun rispetto al solito: adesso ${perc}%. La Caccia compra sopra il 100%.` } },
  ].filter(p => n.strategie[p.id]);
  const rifDa = da => Object.fromEntries([['oggi', 'oggi'], ['sett', 'sette'], ['tutto', 'tutto']].map(([k, c]) => { const v = n.curve[c].filter(r => r[2] && r[0] >= da); return [k, v.length ? Math.round((v.at(-1)[2] / v[0][2] - 1) * 1000) / 10 : 0]; }));   /* Bitcoin, da quando è partita la prova */
  const strategie = PROVE.map(p => { const x = n.strategie[p.id], dal = x.curva[0][0];
    return { ...p, ...x, rif: rifDa(dal), stato: aspetta(p.id, p.stato), attesa: aspetta(p.id, p.attesa), posizioni: x.posizioni.filter(z => attivi[z.s]).map(z => ({ ...z, perche: p.perche(z.v, z) })), giorni: Math.round((mezzog(n.ts) - mezzog(dal)) / 86400) + 1, dal: data(dal), limiteOgni: p.limiteOgni }; });
  const NOMI = { falco: 'Falco', volpe: 'Volpe', lettore: 'Lettore', regola: 'Regola semplice', caso: 'A caso' }, u = I.ultima, s = n.sentinella;
  const REGOLE = { M5_rot: 'Ogni lunedì tiene le monete più forti contro Bitcoin, al massimo quattro.', M8_astra: 'Segue le monete grandi quando la tendenza gira, in su o in giù. Lo stop si sposta con il prezzo.', M19_t2v: 'Ogni lunedì compra le monete che salgono da uno e da tre mesi e scommette contro quelle che scendono.', M26_grandi: 'Ogni lunedì compra dove i conti grandi sono più al rialzo della folla e scommette contro dove sono più al ribasso.',
    M3_trend: 'Entra quando il prezzo rompe il massimo o il minimo degli ultimi tre giorni, nel verso della tendenza lunga.', M21_semo: 'Compra le quattro monete più forti e scommette contro le quattro più deboli, solo quando Bitcoin è in salita.', M16_mgc: 'Ogni lunedì, fra le 30 monete grandi più calme, compra le più forti e scommette contro le più deboli.', M23_cbp: 'Tiene Bitcoin per la settimana quando in America costa più del solito.' };
  const MISURE = { R_febbre: ['Febbre coreana', 'quando in Corea i prezzi sono più alti'], R_trend: ['Trend a due versi', 'uscita dal conto il 22 dicembre'], R_aster: ['Poco scambiate su Aster', 'la stessa prova, su un altro mercato'] };
  const mezz = n.curve.oggi[0][0], rif = rifDa(0);
  const costi = Math.round((n.liberi - n.partenzaLiberi) * 100) / 100, ggVia = n.giorni - 1;
  return { ts: n.ts, mezzanotte: mezz, partenza: n.partenza, valore: n.valore, cambio: n.cambio, liberi: n.liberi, giorni: n.giorni, dal: data(n.via), rif, curve: n.curve, storia: n.storia, attivi, strategie, loghi: Object.fromEntries(Object.entries(n.attivi).filter(([, a]) => a.img).map(([s, a]) => [s, a.img])),
    voci: [{ nome: 'Costi delle rendite', euro: costi, gg: ggVia, testo: 'Le rendite sono state aperte e chiuse il 22 dicembre, prima di passare al solo trading: è rimasto il loro costo.' }],
    adesso: `La prossima scelta della settimana è ${lun}. «Poco scambiate» rifà i conti ogni notte alle 2.${X ? ` Il conto guidato dall'AI: ${ogniSera[0].toLowerCase() + ogniSera.slice(1)}` : ''} Le decisioni si prendono in chat, non da qui.`,
    tasca: { tu: null, fermi: null, fermo: 'Stessi soldi in Bitcoin', nota: 'Quello che resterebbe vendendo tutto oggi, tolte le tasse sui guadagni e i costi. Il conto delle tasse non c\'è ancora: finché non arriva il posto resta vuoto, qui non si stima.' },
    guardia: { testo: s.aperti.length ? `Sentinella: ${s.aperti.length === 1 ? 'un avviso aperto' : s.aperti.length + ' avvisi aperti'}` : 'Sentinella: tutto acceso', sotto: `${s.aperti.length ? s.aperti[0].replace(/[<>&]/g, ' ') : 'Nessun fatto aperto.'} Ultimo controllo alle ${ora(s.ts)}.` },
    freno: { fermo: FRENO, testo: n.freno.scattato ? 'Il freno è scattato: è tutto chiuso. Si riparte solo con il tuo ok.' : `Se perde il ${it(FRENO)}% dal punto più alto, a ${it(n.massimo * (1 - FRENO / 100))} €, si chiude tutto. Si riparte solo con il tuo ok.`,
      ora: C => Math.max(0, (n.massimo - C.vale) / n.massimo * 100), adesso: p => p >= .05 ? `Adesso è ${it(p, 1)}% sotto il punto più alto.` : 'Adesso è al punto più alto, o quasi.' },
    parole: {
      gradino: `Il gradino del 22 dicembre sono ${it(Math.abs(costi), 2)} € di costi: le rendite chiuse quel giorno.`,
      app: 'Cryptus', conto: 'Il conto', contoVale: 'Il conto vale', tu: 'Tu', tutto: 'Tutto il conto', attivo: 'moneta', attivi: 'monete', Attivi: 'Monete', iSeguiti: 'le monete seguite',
      rif: 'Bitcoin', rifArt: 'Bitcoin', rifNota: 'La linea tratteggiata è Bitcoin: gli stessi soldi tenuti lì.', gruppi: { conto: 'Nel conto', parte: 'A parte' }, gruppoNota: { parte: 'La Caccia meme ha 1.000 € finti suoi, separati dal conto.' },
      altreStrategie: 'Tutte le strategie, anche la Caccia meme', nessunaProvata: 'Nessuna è dimostrata: sono tutte prove con soldi finti.', qta: p => (p.q >= 1e6 ? it(p.q / 1e6, 2) + ' milioni di ' : p.q.toLocaleString('it-IT', { maximumSignificantDigits: 5 }) + ' ') + p.s,
      provaFrase: st => { const u = st.casi === 1 ? st.uno : st.unita; return st.esito === 'morta' ? 'Questa prova è finita.' : st.servono ? `Ha raccolto ${st.casi} ${u} su ${st.servono}. Prima di allora non dimostra niente.` : `È in prova da ${st.casi} ${u}. Non ha un traguardo di casi.`; },
      passi: st => [[maiuscola(st.unita), st.casi, st.servono]], giovane: 'La tendenza si disegna dopo 14 giorni: prima non vuol dire niente.',
      niente: "Niente da decidere oggi. Se una strategia supera l'esame, te lo scrivo su Telegram.", costi: ['Guadagni contro costi', 'Quando la linea piena supera quella tratteggiata, i costi sono ripagati.'],
      collego: 'mi collego…', staccata: 'non collegata', mai: ['Non sono ancora arrivati dati', 'Continuo a provare da sola.', 'Appena arrivano, qui trovi il conto, le prove e cosa hanno dentro.'],
      eta: 'aggiornata alle ' + ora(n.ts), fermi: 'dati fermi alle ' + ora(n.ts), fermiBreve: 'alle ' + ora(n.ts), vecchi: [`Dati fermi alle ${ora(n.ts)}.`, 'Continuo a provare da sola.'], guasto: ['I dati non arrivano', `Continuo a provare da sola. Qui sotto vedi gli ultimi arrivati, delle ${ora(n.ts)}.`],
    },
    giri: n.giri.map(x => ({ gg: x.gg, ora: x.ora, testo: `Giro di controllo: ${x.rc === 0 ? 'fatto' : 'non riuscito'}, ${x.min === 1 ? 'un minuto' : x.min + ' minuti'}.` })),
    idee: { provate: I.provate, asticella: I.asticella, soglia: I.soglia ?? I.asticella,
      ultimo: u && { quando: giorno(u.ts), titolo: `${maiuscola(u.autore)} ha proposto, l'esame ha ${u.voto === 'PASSA' ? 'promosso' : 'bocciato'}.`, voci: [[maiuscola(u.autore), `«${u.nome}» è l'idea della settimana.`], ['Volpe', u.volpe]].map(([a, b]) => [a, String(b).replace(/[<>&]/g, ' ')]), voto: u.distacco },
      esame: I.esame.map(x => ({ ...x, regola: REGOLE[x.id] || '' })), misureNota: 'Queste non hanno soldi, nemmeno finti. Si guarda solo come sarebbero andate, fuori dai 10.000 €.',
      chi: Object.entries((I.voti[0] || [0, {}])[1]).map(([k, v]) => ({ nome: NOMI[k] || k, voto: v })), chiNota: `Voto dell'ultimo giorno contato. Contati ${I.giorni} giorni su ${I.di}. Decide la lettura più severa, quella che toglie la forza dell'ultima settimana.`, chiVuoto: 'Ancora nessun voto: il primo arriva un giorno dopo le prime previsioni.',
      frasi: Object.entries(I.frasi || {}).filter(([k, v]) => NOMI[k] && typeof v === 'string').map(([k, v]) => [NOMI[k], v.replace(/[<>&]/g, ' ')]),
      nuoviDa: 'dal 23 dicembre', nuoviNota: 'Cinque previsori in più, con una gara a parte: ogni mattina dicono quali monete faranno meglio delle altre. Il verdetto arriva dopo 28 giorni e serve indovinare 55 volte su 100. Qui sotto, i giorni fatti.', nuovi: I.nuovi || [] },
    misure: Object.entries(n.misure).map(([k, v]) => ({ nome: MISURE[k][0], cosa: MISURE[k][1], esito: v.esito, curva: v.curva })),
  };
};
