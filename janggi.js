/* 장기. 칸 = 줄*9+칸(0줄이 위). 초는 아래에서 먼저 둔다: 1졸 2상 3마 4포 5차 6사 7궁, 한은 음수 */
(function (G) {
  const V = [0, 200, 300, 500, 700, 1300, 300, 0], rc = i => [i / 9 | 0, i % 9], ok = (r, c) => r >= 0 && r < 10 && c >= 0 && c < 9, inP = (r, c) => c > 2 && c < 6 && (r < 3 || r > 6);
  const OR = Array.from({ length: 90 }, (_, i) => { const [r, c] = rc(i); return [[-1, 0], [0, -1], [0, 1], [1, 0]].map(([a, b]) => { const L = []; let y = r + a, x = c + b; while (ok(y, x)) { L.push(y * 9 + x); y += a; x += b; } return L; }); });
  /* 궁성 대각선: 줄마다 이어지는 칸 */
  const DG = Array.from({ length: 90 }, (_, i) => { const [r, c] = rc(i), k = r < 5 ? 1 : 8; if (!inP(r, c) || (Math.abs(r - k) + Math.abs(c - 4)) % 2) return []; if (r === k && c === 4) return [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => [(k + a) * 9 + 4 + b]); return [[k * 9 + 4, (2 * k - r) * 9 + 8 - c]]; });
  const NEAR = Array.from({ length: 90 }, (_, i) => { const [r, c] = rc(i); if (!inP(r, c)) return []; const L = []; for (const [a, b] of [[-1, 0], [0, -1], [0, 1], [1, 0]]) if (ok(r + a, c + b) && inP(r + a, c + b) && (r + a < 5) === (r < 5)) L.push((r + a) * 9 + c + b); for (const q of DG[i]) L.push(q[0]); return L; });
  const HO = [], EL = [], HR = [], ER = []; for (let i = 0; i < 90; i++) { HO.push([]); EL.push([]); HR.push([]); ER.push([]); }
  for (let i = 0; i < 90; i++) { const [r, c] = rc(i); for (const [a, b] of [[-1, 0], [0, -1], [0, 1], [1, 0]]) { if (!ok(r + a, c + b)) continue; const l = (r + a) * 9 + c + b; for (const s of [-1, 1]) { const da = a || s, db = b || s; let y = r + a + da, x = c + b + db; if (!ok(y, x)) continue; const h = y * 9 + x; HO[i].push(l, h); HR[h].push(i, l); y += da; x += db; if (!ok(y, x)) continue; const e = y * 9 + x; EL[i].push(l, h, e); ER[e].push(i, l, h); } } }
  const PW = { 1: [], [-1]: [] }; for (const t of [1, -1]) for (let i = 0; i < 90; i++) { const [r, c] = rc(i), L = []; if (ok(r - t, c)) L.push(i - 9 * t); if (c) L.push(i - 1); if (c < 8) L.push(i + 1); if (t > 0 ? r < 3 : r > 6) for (const q of DG[i]) if ((q[0] / 9 | 0) === r - t) L.push(q[0]); PW[t].push(L); }
  const PS = (a, i, t) => { const [r0, c] = rc(i), r = t > 0 ? r0 : 9 - r0, m = 4 - Math.abs(c - 4); switch (a) { case 1: return (6 - r) * 9 + (r < 3 ? (r === 0 ? -30 : 22 + m * 5) : 0) + (c === 4 ? 8 : 0) + (r === 6 ? 0 : 4); case 2: return (r === 9 ? 0 : 16) + (r > 3 ? m * 3 : 4); case 3: return (r === 9 ? 0 : 22) + m * 6 + (r < 6 ? 14 : 0); case 4: return r === 7 && c === 4 ? 26 : r === 7 ? 8 : 0; case 5: return (r < 9 ? 6 : 0) + (r < 4 ? 14 : 0) + m * 2; case 6: return r === 8 ? 8 : 0; case 7: return r === 9 ? 26 : r === 8 ? (c === 4 ? 0 : 8) : -46; } return 0; };
  const TB = Array.from({ length: 15 }, (_, k) => { const p = k - 7, a = Math.abs(p); return Int16Array.from({ length: 90 }, (_, i) => p ? Math.sign(p) * (V[a] + PS(a, i, Math.sign(p))) : 0); });
  const R = G.SE.rnd(991), Z1 = new Int32Array(15 * 90).map(R), Z2 = new Int32Array(15 * 90).map(R), S1 = R(), S2 = R();
  const F = m => m & 127, TO = m => m >> 7 & 127, SET = ['mssm', 'smms', 'msms', 'smsm'];
  class Pos {
    constructor(o = {}) { this.b = new Int8Array(90); this.t = 1; this.sc = 0; this.h1 = this.h2 = 0; this.k = { 1: 76, [-1]: 13 }; this.st = []; this.bik = o.bik ? 1 : 0; this.dr = 0;
      if (o.fen) { const [a, t] = o.fen.split(' '); a.split('/').forEach((r, y) => { let x = 0; for (const q of r) if (q > '0' && q <= '9') x += +q; else { const p = ' pbncrak'.indexOf(q.toLowerCase()); this.add(q < 'a' ? p : -p, y * 9 + x++); } }); if (t === 'b') { this.t = -1; this.h1 ^= S1; this.h2 ^= S2; } }
      else { const f = (s, t, y, d) => { const q = [...(SET.includes(s) ? s : 'mssm')].map(v => v === 'm' ? 3 : 2), L = [5, q[0], q[1], 6, 0, 6, q[2], q[3], 5]; if (t < 0) L.reverse(); L.forEach((p, x) => p && this.add(p * t, y * 9 + x)); this.add(7 * t, (y + d) * 9 + 4); this.add(4 * t, (y + 2 * d) * 9 + 1); this.add(4 * t, (y + 2 * d) * 9 + 7); for (let x = 0; x < 9; x += 2) this.add(t, (y + 3 * d) * 9 + x); }; f(o.cho, 1, 9, -1); f(o.han, -1, 0, 1); }
      this.H = [this.h1 ^ this.h2]; }
    add(p, i) { this.b[i] = p; this.sc += TB[p + 7][i]; this.h1 ^= Z1[(p + 7) * 90 + i]; this.h2 ^= Z2[(p + 7) * 90 + i]; if (p === 7) this.k[1] = i; else if (p === -7) this.k[-1] = i; }
    del(i) { const p = this.b[i]; this.b[i] = 0; this.sc -= TB[p + 7][i]; this.h1 ^= Z1[(p + 7) * 90 + i]; this.h2 ^= Z2[(p + 7) * 90 + i]; }
    att(s, by) { const b = this.b; let L = HR[s]; for (let i = 0; i < L.length; i += 2) if (b[L[i]] === 3 * by && !b[L[i + 1]]) return true; L = ER[s]; for (let i = 0; i < L.length; i += 3) if (b[L[i]] === 2 * by && !b[L[i + 1]] && !b[L[i + 2]]) return true;
      for (let g = 0; g < 2; g++) for (const ln of g ? DG[s] : OR[s]) { let n = 0; for (const q of ln) { const p = b[q]; if (!p) continue; if (!n) { if (p === 5 * by) return true; if (p === 4 || p === -4) break; n = 1; } else { if (p === 4 * by) return true; break; } } }
      /* 졸 */ const c = s % 9; if (c && b[s - 1] === by) return true; if (c < 8 && b[s + 1] === by) return true; const u = s + 9 * by; if (u >= 0 && u < 90 && b[u] === by) return true; if (DG[s].length) for (const q of s === 13 || s === 76 ? DG[s] : [[DG[s][0][0]]]) if (b[q[0]] === by && PW[by][q[0]].includes(s)) return true; return false; }
    inCheck() { return this.att(this.k[this.t], -this.t); }
    gen(cap) {
      const L = [], b = this.b, t = this.t, put = (f, g) => { const x = b[g] * t; if (x < 0 || (!x && !cap)) L.push(f | g << 7); };
      for (let f = 0; f < 90; f++) { const p = b[f] * t; if (p <= 0) continue; switch (p) {
        case 1: for (const g of PW[t][f]) put(f, g); break; case 6: case 7: for (const g of NEAR[f]) put(f, g); break;
        case 3: { const h = HO[f]; for (let i = 0; i < h.length; i += 2) if (!b[h[i]]) put(f, h[i + 1]); break; } case 2: { const h = EL[f]; for (let i = 0; i < h.length; i += 3) if (!b[h[i]] && !b[h[i + 1]]) put(f, h[i + 2]); break; }
        case 5: for (let g = 0; g < 2; g++) for (const ln of g ? DG[f] : OR[f]) for (const q of ln) { put(f, q); if (b[q]) break; } break;
        case 4: for (let g = 0; g < 2; g++) for (const ln of g ? DG[f] : OR[f]) { let n = 0; for (const q of ln) { const x = b[q]; if (!n) { if (x === 4 || x === -4) break; if (x) n = 1; } else { if (x !== 4 && x !== -4) put(f, q); if (x) break; } } } } }
      return L;
    }
    make(m) { const f = F(m), g = TO(m), t = this.t, p = this.b[f], u = { m, x: this.b[g], h1: this.h1, h2: this.h2, sc: this.sc, p, dr: this.dr }; if (f !== g) { if (u.x) this.del(g); this.del(f); this.add(p, g); } this.t = -t; this.h1 ^= S1; this.h2 ^= S2; this.st.push(u); this.H.push(this.h1 ^ this.h2); if (this.att(this.k[t], -t)) { this.unmake(); return false; } if (this.bik) this.dr = this.face() ? (u.dr ? 2 : 1) : 0; return true; }
    unmake() { const u = this.st.pop(), f = F(u.m), g = TO(u.m); this.H.pop(); this.t = -this.t; if (f !== g) { this.b[f] = u.p; this.b[g] = u.x; if (u.p === 7 || u.p === -7) this.k[this.t] = f; } this.h1 = u.h1; this.h2 = u.h2; this.sc = u.sc; this.dr = u.dr; }
    face() { const a = this.k[1], c = this.k[-1]; if (a % 9 !== c % 9) return false; for (let i = c + 9; i < a; i += 9) if (this.b[i]) return false; return true; }
    nullOk() { return !this.dr; } nullMake() { this.st.push({ h1: this.h1, h2: this.h2, dr: this.dr }); this.dr = 0; this.t = -this.t; this.h1 ^= S1; this.h2 ^= S2; this.H.push(this.h1 ^ this.h2); } nullUnmake() { const u = this.st.pop(); this.H.pop(); this.t = -this.t; this.h1 = u.h1; this.h2 = u.h2; this.dr = u.dr; }
    count() { const n = this.H.length - 1, h = this.H[n]; let c = 1; for (let i = n - 2; i >= 0; i -= 2) { if (this.H[i] === h) c++; const u = this.st[i + 1]; if (u && u.x) break; } return c; }
    reps() { return this.dr === 2 || this.count() > 1; } repScore() { if (this.dr === 2) return 0; const [a, b] = this.pts(); return Math.max(-250, Math.min(250, (a - b) * 20)) * this.t; }
    noMoves(chk, ply, M) { return chk ? -M + ply : this.evalu(); }
    gain(m) { return V[Math.abs(this.b[TO(m)])]; } mvv(m) { const c = Math.abs(this.b[TO(m)]); return c ? 2e5 + V[c] * 16 - V[Math.abs(this.b[F(m)])] / 100 : 0; }
    evalu() { let s = this.sc - 60; const b = this.b; for (let i = 0; i < 90; i++) { const p = b[i]; if (p === 5 || p === -5) { let n = 0; for (const ln of OR[i]) for (const q of ln) { if (b[q]) break; n++; } s += p > 0 ? n * 3 : -n * 3; } else if (p === 3 || p === -3) { const h = HO[i]; let n = 0; for (let j = 0; j < h.length; j += 2) if (!b[h[j]]) n++; s += p > 0 ? n * 3 : -n * 3; } else if (p === 2 || p === -2) { const h = EL[i]; let n = 0; for (let j = 0; j < h.length; j += 3) if (!b[h[j]] && !b[h[j + 1]]) n++; s += p > 0 ? n * 4 : -n * 4; } } return s * this.t + 10; }
    pts() { let a = 0, c = 0; for (const p of this.b) if (p > 0) a += V[p] / 100; else if (p < 0) c += V[-p] / 100; return [a, c + 1.5]; }
    legal() { return this.gen(false).filter(m => { const k = this.make(m); if (k) this.unmake(); return k; }); }
    result() { if (this.dr === 2) return { w: -1, why: 'bik' }; if (this.inCheck() && !this.legal().length) return { w: this.t > 0 ? 1 : 0, why: 'mate' }; const pt = why => { const [a, c] = this.pts(); return { w: a > c ? 0 : 1, why, a, c }; }; if (this.count() > 2) return pt('rep3'); const n = this.st.length; if (n > 1 && [n - 1, n - 2].every(i => F(this.st[i].m) === TO(this.st[i].m))) return pt('pass2'); if (n >= 300) return pt('long'); return null; }
  }
  const PASS = 90 | 90 << 7; G.GAMES = G.GAMES || {}; G.GAMES.janggi = {
    Pos, PASS, SET, F, TO, start: o => new Pos(o), side: P => P.t > 0 ? 0 : 1, play(P, m) { P.make(m); }, moves: P => { const L = P.legal().map(m => ({ m, f: F(m), t: TO(m) })); if (!P.inCheck()) L.push({ m: PASS, pass: 1 }); return L; }, result: P => P.result(), last: m => m === PASS ? [] : [F(m), TO(m)],
    view(P) { return { b: [...P.b], chk: P.inCheck() ? P.k[P.t] : -1, pts: P.pts(), bik: P.dr }; },
    best(P, lv, ms) { if (!P.legal().length) return PASS; const r = lv === 0 ? G.SE.casual(P, { d: 1, noise: 420 }) : G.SE.think(P, lv === 1 ? { depth: 3, ms: ms || 1000 } : { ms: ms || 2800, one: 1 }); return r ? r.m : PASS; }
  };
})(typeof self !== 'undefined' ? self : globalThis);
