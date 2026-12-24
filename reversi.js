/* 리버시. 0 빈칸 1 흑 2 백 */
(function (G) {
  const D = [-11, -10, -9, -1, 1, 9, 10, 11], at = i => (i / 8 | 0) * 10 + i % 8 + 11, un = a => ((a / 10 | 0) - 1) * 8 + a % 10 - 1, SQ = Array.from({ length: 64 }, (_, i) => at(i));
  const W = '120 -24 18 6 6 18 -24 120 -24 -48 -6 -6 -6 -6 -48 -24 18 -6 10 2 2 10 -6 18 6 -6 2 1 1 2 -6 6 6 -6 2 1 1 2 -6 6 18 -6 10 2 2 10 -6 18 -24 -48 -6 -6 -6 -6 -48 -24 120 -24 18 6 6 18 -24 120'.split(' ').map(Number), WT = new Int16Array(100); SQ.forEach((a, i) => WT[a] = W[i]); const ORD = [...SQ].sort((a, b) => WT[b] - WT[a]);
  class Pos {
    constructor() { this.b = new Int8Array(100).fill(3); for (const a of SQ) this.b[a] = 0; this.b[44] = this.b[55] = 2; this.b[45] = this.b[54] = 1; this.t = 1; this.st = []; this.n = 60; this.ps = 0; }
    flips(a, t) { const b = this.b, L = []; if (b[a]) return L; for (const d of D) { let i = a + d, n = 0; while (b[i] === 3 - t) { i += d; n++; } if (n && b[i] === t) for (let k = 1; k <= n; k++) L.push(a + d * k); } return L; }
    can(a, t) { const b = this.b; if (b[a]) return false; for (const d of D) { let i = a + d; if (b[i] !== 3 - t) continue; do i += d; while (b[i] === 3 - t); if (b[i] === t) return true; } return false; }
    any(t) { for (const a of SQ) if (this.can(a, t)) return true; return false; }
    put(a) { const L = this.flips(a, this.t); if (!L.length) return null; this.b[a] = this.t; for (const i of L) this.b[i] = this.t; this.n--; this.t = 3 - this.t; return L; }
    take(a, L) { this.t = 3 - this.t; this.b[a] = 0; for (const i of L) this.b[i] = 3 - this.t; this.n++; }
    cnt() { let x = 0, y = 0; for (const a of SQ) if (this.b[a] === 1) x++; else if (this.b[a] === 2) y++; return [x, y]; }
    ev() { const b = this.b, t = this.t; let s = 0, mo = 0, op = 0, fr = 0; for (const a of SQ) { const v = b[a]; if (v) s += v === t ? WT[a] : -WT[a]; if (!v) { if (this.can(a, t)) mo++; if (this.can(a, 3 - t)) op++; } else for (const d of D) if (!b[a + d]) { fr += v === t ? -1 : 1; break; } }
      /* 귀를 차지했으면 그 옆 칸은 더 이상 나쁘지 않다 */ for (const [c, x, y, z] of [[11, 12, 21, 22], [18, 17, 28, 27], [81, 71, 82, 72], [88, 87, 78, 77]]) if (b[c]) for (const q of [x, y, z]) if (b[q]) s += (b[q] === t ? 1 : -1) * (-WT[q] + (b[q] === b[c] ? 12 : 0)); return s + (mo - op) * 9 + fr * 5; }
  }
  const now = G.SE.now;
  function solve(P, a, b, pass, T) { if ((++T.n & 2047) === 0 && now() > T.end) T.stop = true; if (T.stop) return 0; let best = -99; const sv = P.n < 6; let L = ORD; if (!sv) { L = []; for (const q of ORD) if (P.can(q, P.t)) { const f = P.put(q); let m = 0; for (const e of SQ) if (P.can(e, P.t)) m++; P.take(q, f); L.push([q, m * 10 - (WT[q] > 100 ? 40 : 0)]); } L.sort((x, y) => x[1] - y[1]); L = L.map(x => x[0]); } for (const q of L) { if (P.b[q]) continue; const f = P.put(q); if (!f) continue; const v = -solve(P, -b, -a, 0, T); P.take(q, f); if (T.stop) return 0; if (v > best) { best = v; if (v > a) a = v; if (v >= b) return v; } } if (best > -99) return best; if (pass) { const [x, y] = P.cnt(), d = P.t === 1 ? x - y : y - x; return d > 0 ? d + P.n : d < 0 ? d - P.n : 0; } P.t = 3 - P.t; const v = -solve(P, -b, -a, 1, T); P.t = 3 - P.t; return v; }
  function ab(P, d, a, b, pass, T) { if ((++T.n & 511) === 0 && now() > T.end) T.stop = true; if (T.stop) return 0; if (d <= 0) return P.ev(); let best = -1e6; for (const q of ORD) { if (P.b[q]) continue; const f = P.put(q); if (!f) continue; const v = -ab(P, d - 1, -b, -a, 0, T); P.take(q, f); if (T.stop) return 0; if (v > best) { best = v; if (v > a) a = v; if (v >= b) return v; } } if (best > -1e6) return best; if (pass) { const [x, y] = P.cnt(); return (P.t === 1 ? x - y : y - x) * 1000; } P.t = 3 - P.t; const v = -ab(P, d, -b, -a, 1, T); P.t = 3 - P.t; return v; }
  G.GAMES = G.GAMES || {}; G.GAMES.reversi = {
    Pos, start: () => new Pos(), side: P => P.t - 1, moves: P => SQ.filter(a => P.can(a, P.t)).map(a => ({ m: un(a), t: un(a) })),
    play(P, m) { const a = at(m), t = P.t, L = P.put(a); P.st.push({ m, f: L }); P.ps = 0; if (!P.any(P.t) && P.any(t)) { P.t = t; P.ps = 1; } },
    result(P) { if (P.any(1) || P.any(2)) return null; const [a, c] = P.cnt(); return { w: a > c ? 0 : c > a ? 1 : -1, why: 'count', a, c }; }, last: m => [m],
    view(P) { const l = P.st[P.st.length - 1]; return { b: SQ.map(a => P.b[a]), n: P.cnt(), flip: l ? l.f.map(un) : [], pass: P.ps }; },
    best(P, lv, ms) {
      const M = ORD.filter(a => P.can(a, P.t)); if (!M.length) return -1; if (lv === 0) { const S = M.map(a => { const f = P.put(a), v = -ab(P, 0, -1e9, 1e9, 0, { n: 0, end: 1e18 }); P.take(a, f); return [a, v + (Math.random() - .5) * 150]; }); return un(S.sort((x, y) => y[1] - x[1])[0][0]); }
      const T = { n: 0, stop: false, end: now() + (ms || (lv === 1 ? 700 : 2500)) }; let L = M; const ends = lv === 1 ? 8 : 13;
      if (P.n <= ends) { let best = -99, bm = 0; T.end = now() + (lv === 1 ? 900 : 4000); for (const q of L) { const f = P.put(q), v = -solve(P, -64, -best, 0, T); P.take(q, f); if (T.stop) break; if (v > best) { best = v; bm = q; } } if (!T.stop && bm) return un(bm); T.stop = false; T.end = now() + 1200; }
      let bm = L[0]; for (let d = 1; d <= (lv === 1 ? 3 : 20); d++) { let best = -1e9, m = 0; const S = []; for (const q of L) { const f = P.put(q), v = -ab(P, d - 1, -1e9, -best, 0, T); P.take(q, f); if (T.stop) break; S.push([q, v]); if (v > best) { best = v; m = q; } } if (T.stop) break; bm = m; S.sort((x, y) => y[1] - x[1]); L = [bm, ...S.map(x => x[0]).filter(q => q !== bm)]; if (d >= P.n) break; } return un(bm); }
  };
})(typeof self !== 'undefined' ? self : globalThis);
