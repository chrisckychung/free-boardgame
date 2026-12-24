/* 체스. 판은 0x88(위 줄이 8랭크), 흰 말 1~6 폰 나이트 비숍 룩 퀸 킹, 검은 말은 음수 */
(function (G) {
  const V = [0, 100, 320, 330, 500, 950, 0], KN = [-33, -31, -18, -14, 14, 18, 31, 33], DI = [-17, -15, 15, 17], OR = [-16, -1, 1, 16], AL = [...DI, ...OR];
  const T = [null,
    '0 0 0 0 0 0 0 0 50 50 50 50 50 50 50 50 10 10 20 30 30 20 10 10 5 5 10 25 25 10 5 5 0 0 0 20 20 0 0 0 5 -5 -10 0 0 -10 -5 5 5 10 10 -20 -20 10 10 5 0 0 0 0 0 0 0 0',
    '-50 -40 -30 -30 -30 -30 -40 -50 -40 -20 0 0 0 0 -20 -40 -30 0 10 15 15 10 0 -30 -30 5 15 20 20 15 5 -30 -30 0 15 20 20 15 0 -30 -30 5 10 15 15 10 5 -30 -40 -20 0 5 5 0 -20 -40 -50 -40 -30 -30 -30 -30 -40 -50',
    '-20 -10 -10 -10 -10 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 10 10 5 0 -10 -10 5 5 10 10 5 5 -10 -10 0 10 10 10 10 0 -10 -10 10 10 10 10 10 10 -10 -10 5 0 0 0 0 5 -10 -20 -10 -10 -10 -10 -10 -10 -20',
    '0 0 0 0 0 0 0 0 5 10 10 10 10 10 10 5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 -5 0 0 0 0 0 0 -5 0 0 0 5 5 0 0 0',
    '-20 -10 -10 -5 -5 -10 -10 -20 -10 0 0 0 0 0 0 -10 -10 0 5 5 5 5 0 -10 -5 0 5 5 5 5 0 -5 0 0 5 5 5 5 0 -5 -10 5 5 5 5 5 0 -10 -10 0 5 0 0 0 0 -10 -20 -10 -10 -5 -5 -10 -10 -20',
    '-30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -30 -40 -40 -50 -50 -40 -40 -30 -20 -30 -30 -40 -40 -30 -30 -20 -10 -20 -20 -20 -20 -20 -20 -10 20 20 0 0 0 0 20 20 20 30 10 0 0 10 30 20'].map(s => s && s.split(' ').map(Number));
  const KE = '-50 -40 -30 -20 -20 -30 -40 -50 -30 -20 -10 0 0 -10 -20 -30 -30 -10 20 30 30 20 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 30 40 40 30 -10 -30 -30 -10 20 30 30 20 -10 -30 -30 -30 0 0 0 0 -30 -30 -50 -30 -30 -30 -30 -30 -30 -50'.split(' ').map(Number);
  const R = G.SE.rnd(77), Z1 = new Int32Array(13 * 128).map(R), Z2 = new Int32Array(13 * 128).map(R), S1 = R(), S2 = R(), C1 = new Int32Array(16).map(R), E1 = new Int32Array(128).map(R);
  const CM = new Int8Array(128).fill(15); CM[0x70] = 13; CM[0x77] = 14; CM[0x74] = 12; CM[0x00] = 7; CM[0x07] = 11; CM[0x04] = 3;
  const sq = i => (i >> 4) * 8 + (i & 7), ev = (p, i) => { const a = Math.abs(p), s = sq(i); return p > 0 ? V[a] + T[a][s] : -(V[a] + T[a][s ^ 56]); };
  const F = m => m & 127, TO = m => m >> 7 & 127, PR = m => m >> 14 & 7, FL = m => m >> 17;
  class Pos {
    constructor(fen) { this.b = new Int8Array(128); this.t = 1; this.c = 0; this.e = -1; this.h = 0; this.st = []; this.H = []; this.fen(fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); }
    fen(f) { const [a, t, c, e, h] = f.split(' '); a.split('/').forEach((r, y) => { let x = 0; for (const k of r) if (k > '0' && k < '9') x += +k; else { const p = 'pnbrqk'.indexOf(k.toLowerCase()) + 1; this.b[y * 16 + x++] = k < 'a' ? p : -p; } }); this.t = t === 'w' ? 1 : -1; this.c = [...c].reduce((s, k) => s | ({ K: 1, Q: 2, k: 4, q: 8 }[k] || 0), 0); this.e = e === '-' ? -1 : (8 - +e[1]) * 16 + e.charCodeAt(0) - 97; this.h = +h || 0; this.sc = 0; this.ph = 0; this.h1 = this.h2 = 0; this.k = { 1: 0, [-1]: 0 }; for (let i = 0; i < 128; i++) { if (i & 136) { i += 7; continue; } const p = this.b[i]; if (p) { this.add(p, i); } } if (this.t < 0) { this.h1 ^= S1; this.h2 ^= S2; } this.h1 ^= C1[this.c]; if (this.e >= 0) this.h1 ^= E1[this.e]; this.H.push(this.h1 ^ this.h2); }
    add(p, i) { this.b[i] = p; this.sc += ev(p, i); const a = Math.abs(p), z = (p + 6) * 128 + i; this.ph += a === 5 ? 4 : a === 4 ? 2 : a === 2 || a === 3 ? 1 : 0; this.h1 ^= Z1[z]; this.h2 ^= Z2[z]; if (a === 6) this.k[p > 0 ? 1 : -1] = i; }
    del(i) { const p = this.b[i], a = Math.abs(p), z = (p + 6) * 128 + i; this.sc -= ev(p, i); this.ph -= a === 5 ? 4 : a === 4 ? 2 : a === 2 || a === 3 ? 1 : 0; this.h1 ^= Z1[z]; this.h2 ^= Z2[z]; this.b[i] = 0; }
    att(s, by) { const b = this.b; let i = s + 15 * by; if (!(i & 136) && b[i] === by) return true; i = s + 17 * by; if (!(i & 136) && b[i] === by) return true; for (const d of KN) { i = s + d; if (!(i & 136) && b[i] === 2 * by) return true; } for (const d of AL) { i = s + d; if (!(i & 136) && b[i] === 6 * by) return true; } for (const d of DI) { i = s + d; while (!(i & 136)) { const p = b[i]; if (p) { if (p === 3 * by || p === 5 * by) return true; break; } i += d; } } for (const d of OR) { i = s + d; while (!(i & 136)) { const p = b[i]; if (p) { if (p === 4 * by || p === 5 * by) return true; break; } i += d; } } return false; }
    inCheck() { return this.att(this.k[this.t], -this.t); }
    gen(cap) {
      const L = [], b = this.b, t = this.t, pr = (f, g, x) => { L.push(f | g << 7 | 5 << 14 | x << 17); if (!cap || x) L.push(f | g << 7 | 2 << 14 | x << 17, f | g << 7 | 4 << 14 | x << 17, f | g << 7 | 3 << 14 | x << 17); };
      for (let f = 0; f < 128; f++) { if (f & 136) { f += 7; continue; } const p = b[f] * t; if (p <= 0) continue;
        if (p === 1) { const u = -16 * t, last = t > 0 ? 0 : 7; let g = f + u; if (!b[g]) { if (g >> 4 === last) pr(f, g, 0); else if (!cap) { L.push(f | g << 7); if (f >> 4 === (t > 0 ? 6 : 1) && !b[g + u]) L.push(f | (g + u) << 7 | 4 << 17); } } for (const d of [-1, 1]) { g = f + u + d; if (g & 136) continue; if (b[g] * t < 0) { if (g >> 4 === last) pr(f, g, 0); else L.push(f | g << 7); } else if (g === this.e) L.push(f | g << 7 | 1 << 17); } }
        else if (p === 2 || p === 6) { for (const d of p === 2 ? KN : AL) { const g = f + d; if (!(g & 136) && (b[g] * t < 0 || (!cap && !b[g]))) L.push(f | g << 7); }
          if (p === 6 && !cap) { const w = t > 0 ? 1 : 4, y = t > 0 ? 0x70 : 0; if (this.c & w && !b[y + 5] && !b[y + 6] && !this.att(y + 4, -t) && !this.att(y + 5, -t)) L.push(f | (y + 6) << 7 | 2 << 17); if (this.c & w * 2 && !b[y + 3] && !b[y + 2] && !b[y + 1] && !this.att(y + 4, -t) && !this.att(y + 3, -t)) L.push(f | (y + 2) << 7 | 2 << 17); } }
        else for (const d of p === 3 ? DI : p === 4 ? OR : AL) { let g = f + d; while (!(g & 136)) { if (b[g]) { if (b[g] * t < 0) L.push(f | g << 7); break; } if (!cap) L.push(f | g << 7); g += d; } } }
      return L;
    }
    make(m) {
      const f = F(m), g = TO(m), x = FL(m), t = this.t, p = this.b[f], u = { m, c: this.c, e: this.e, h: this.h, x: 0, h1: this.h1, h2: this.h2, sc: this.sc, ph: this.ph, p }; const cs = x === 1 ? g + 16 * t : g; u.x = this.b[cs]; if (u.x) this.del(cs); this.del(f); this.add(PR(m) ? PR(m) * t : p, g); if (x === 2) { const y = f & 112, a = g > f ? y + 7 : y, z = g > f ? y + 5 : y + 3; this.del(a); this.add(4 * t, z); }
      this.h1 ^= C1[this.c]; this.c &= CM[f] & CM[g]; this.h1 ^= C1[this.c]; if (this.e >= 0) this.h1 ^= E1[this.e]; this.e = -1; if (x === 4 && (this.b[g - 1] === -t && !(g - 1 & 136) || this.b[g + 1] === -t && !(g + 1 & 136))) { this.e = (f + g) >> 1; this.h1 ^= E1[this.e]; } this.h = u.x || Math.abs(p) === 1 ? 0 : this.h + 1; this.t = -t; this.h1 ^= S1; this.h2 ^= S2; this.st.push(u); this.H.push(this.h1 ^ this.h2);
      if (this.att(this.k[t], -t)) { this.unmake(); return false; } return true;
    }
    unmake() { const u = this.st.pop(), m = u.m, f = F(m), g = TO(m), x = FL(m); this.H.pop(); this.t = -this.t; const t = this.t, b = this.b; b[g] = 0; b[f] = u.p; if (u.x) b[x === 1 ? g + 16 * t : g] = u.x; if (x === 2) { const y = f & 112; if (g > f) { b[y + 5] = 0; b[y + 7] = 4 * t; } else { b[y + 3] = 0; b[y] = 4 * t; } } if (Math.abs(u.p) === 6) this.k[t] = f; this.c = u.c; this.e = u.e; this.h = u.h; this.h1 = u.h1; this.h2 = u.h2; this.sc = u.sc; this.ph = u.ph; }
    nullOk() { return this.ph > 4; }
    nullMake() { this.st.push({ n: 1, e: this.e, h1: this.h1, h2: this.h2, h: this.h }); if (this.e >= 0) this.h1 ^= E1[this.e]; this.e = -1; this.h = 0; this.t = -this.t; this.h1 ^= S1; this.h2 ^= S2; this.H.push(this.h1 ^ this.h2); }
    nullUnmake() { const u = this.st.pop(); this.H.pop(); this.t = -this.t; this.e = u.e; this.h1 = u.h1; this.h2 = u.h2; this.h = u.h; }
    count() { const n = this.H.length - 1, h = this.H[n]; let c = 1; for (let i = n - 2; i >= 0 && i >= n - this.h; i -= 2) if (this.H[i] === h) c++; return c; }
    reps() { return this.h > 99 || (this.h > 3 && this.count() > 1); } repScore() { return 0; }
    noMoves(chk, ply, M) { return chk ? -M + ply : 0; }
    gain(m) { return V[Math.abs(this.b[TO(m)])] + (PR(m) ? 850 : 0); }
    mvv(m) { const c = Math.abs(this.b[TO(m)]) || (FL(m) === 1 ? 1 : 0); return c || PR(m) === 5 ? 2e5 + V[c] * 16 + (PR(m) === 5 ? 9000 : 0) - Math.abs(this.b[F(m)]) : 0; }
    evalu() {
      let s = this.sc; const b = this.b, e = Math.max(0, 14 - this.ph) / 14; for (const c of [1, -1]) { const k = sq(this.k[c]), i = c > 0 ? k : k ^ 56; s += c * (KE[i] - T[6][i]) * e; }
      const pw = [0, 0, 0, 0, 0, 0, 0, 0], pb = [0, 0, 0, 0, 0, 0, 0, 0]; let bw = 0, bb = 0; for (let i = 0; i < 128; i++) { if (i & 136) { i += 7; continue; } const p = b[i]; if (p === 1) pw[i & 7]++; else if (p === -1) pb[i & 7]++; else if (p === 3) bw++; else if (p === -3) bb++; }
      for (let i = 0; i < 128; i++) { if (i & 136) { i += 7; continue; } const p = b[i], c = i & 7, r = i >> 4; if (p === 1 || p === -1) { const O = p > 0 ? pw : pb, E = p > 0 ? pb : pw; if (O[c] > 1) s -= 8 * p; if (!(c && O[c - 1]) && !(c < 7 && O[c + 1])) s -= 12 * p; if (!E[c] && !(c && E[c - 1]) && !(c < 7 && E[c + 1])) { const a = p > 0 ? 6 - r : r - 1; s += p * (8 + a * a * (4 + 4 * e)); } } else if (p === 4 || p === -4) { if (!pw[c] && !pb[c]) s += p > 0 ? 15 : -15; } }
      s += (bw > 1 ? 30 : 0) - (bb > 1 ? 30 : 0); /* 이기고 있을 때 상대 왕을 구석으로 */ if (this.ph < 9 && Math.abs(s) > 300) { const w = s > 0 ? 1 : -1, k = this.k[-w], q = this.k[w], y = k >> 4, x = k & 7; s += w * (Math.max(3 - y, y - 4) + Math.max(3 - x, x - 4)) * 10 - w * (Math.abs(y - (q >> 4)) + Math.abs(x - (q & 7))) * 4; }
      return Math.round(s * this.t) + 8;
    }
    legal() { return this.gen(false).filter(m => { const k = this.make(m); if (k) this.unmake(); return k; }); }
    bare() { let n = 0, B = [], k = 0; for (let i = 0; i < 128; i++) { if (i & 136) { i += 7; continue; } const a = Math.abs(this.b[i]); if (a === 1 || a > 3 && a < 6) return false; if (a === 2) n++; if (a === 3) B.push((i >> 4) + (i & 7) & 1); } return n + B.length < 2 || (!n && B.every(v => v === B[0])); }
    result() { const L = this.legal(); if (!L.length) return this.inCheck() ? { w: this.t > 0 ? 1 : 0, why: 'mate' } : { w: -1, why: 'stale' }; if (this.bare()) return { w: -1, why: 'bare' }; if (this.h > 99) return { w: -1, why: 'fifty' }; if (this.count() > 2) return { w: -1, why: 'three' }; return null; }
  }
  const o8 = i => (i >> 4) * 8 + (i & 7);
  G.GAMES = G.GAMES || {}; G.GAMES.chess = {
    Pos, start: o => new Pos(o && o.fen), F, TO, PR, FL,
    play(P, m) { P.make(m); }, side: P => P.t > 0 ? 0 : 1, moves: P => P.legal().map(m => ({ m, f: o8(F(m)), t: o8(TO(m)), p: PR(m) })), result: P => P.result(),
    view(P) { const B = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) B.push(P.b[y * 16 + x]); return { b: B, chk: P.inCheck() ? o8(P.k[P.t]) : -1 }; }, last: m => [o8(F(m)), o8(TO(m))],
    best(P, lv, ms) { if (P.st.length < 2 && lv > 0) { /* 첫 수는 여러 가지로 */ const L = P.legal().filter(m => P.t > 0 ? ['e2e4', 'd2d4', 'c2c4', 'g1f3'].includes(nm(m)) : ['e7e5', 'd7d5', 'c7c5', 'e7e6', 'g8f6'].includes(nm(m))); if (L.length) return L[Math.random() * L.length | 0]; } const r = lv === 0 ? G.SE.casual(P, { d: 1, noise: 260 }) : G.SE.think(P, lv === 1 ? { depth: 3, ms: ms || 900 } : { ms: ms || 2600, one: 1 }); return r ? r.m : 0; }
  };
  const nm = m => { const s = i => 'abcdefgh'[i & 7] + (8 - (i >> 4)); return s(F(m)) + s(TO(m)) + (PR(m) ? ' nbrq'[PR(m) - 1] : ''); }; G.GAMES.chess.nm = nm;
})(typeof self !== 'undefined' ? self : globalThis);
