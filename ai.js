importScripts('search.js', 'chess.js', 'janggi.js', 'reversi.js', 'omok.js');
onmessage = e => { const { k, id, opt, mv, lv } = e.data; try { const E = GAMES[id], P = E.start(opt); for (const m of mv) E.play(P, m); postMessage({ k, m: E.best(P, lv) }); } catch (er) { postMessage({ k, err: String(er) }); } };
