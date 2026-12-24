/* 체스와 장기가 함께 쓰는 수읽기 */
(function (G) {
  const INF = 30000, MATE = 29000, TS = 1 << 18, k1 = new Int32Array(TS), kv = new Int16Array(TS), kd = new Int8Array(TS), kf = new Int8Array(TS), km = new Int32Array(TS), now = () => (typeof performance !== 'undefined' ? performance : Date).now();
  /* P: gen(잡는 수만) make unmake evalu h1 h2 inCheck mvv nullMake nullUnmake reps material */
  function think(P, o) {
    const end = now() + (o.ms || 1000), maxD = o.depth || 40, hist = new Int32Array(1 << 14), kl = new Int32Array(256); let nodes = 0, stop = false; k1.fill(0); kf.fill(0);
    const sort = (L, tt, ply) => { const S = new Int32Array(L.length); for (let i = 0; i < L.length; i++) { const m = L[i]; S[i] = m === tt ? 1 << 29 : P.mvv(m) || (m === kl[ply * 2] ? 9e4 : m === kl[ply * 2 + 1] ? 8e4 : hist[m & 16383]); } return S; };
    const pick = (L, S, i) => { let b = i; for (let j = i + 1; j < L.length; j++) if (S[j] > S[b]) b = j; if (b !== i) { let t = L[b]; L[b] = L[i]; L[i] = t; t = S[b]; S[b] = S[i]; S[i] = t; } return L[i]; };
    function qs(a, b, ply) {
      if ((++nodes & 1023) === 0 && now() > end) stop = true; if (stop) return 0; const chk = ply < 100 && P.inCheck(); let best = -INF; if (!chk) { best = P.evalu(); if (best >= b || ply > 100) return best; if (best > a) a = best; }
      const L = P.gen(!chk), S = sort(L, 0, 127); let n = 0; for (let i = 0; i < L.length; i++) { const m = pick(L, S, i); if (!chk && best + P.gain(m) + 150 < a) continue; if (!P.make(m)) continue; n++; const v = -qs(-b, -a, ply + 1); P.unmake(); if (stop) return 0; if (v > best) { best = v; if (v > a) { a = v; if (v >= b) return v; } } }
      return chk && !n ? -MATE + ply : best;
    }
    function ab(d, a, b, ply, nul) {
      if (d <= 0) return qs(a, b, ply); if ((++nodes & 1023) === 0 && now() > end) stop = true; if (stop) return 0; if (ply && P.reps()) return P.repScore(); if (ply > 90) return P.evalu();
      const h = P.h1, ix = (P.h2 >>> 0) & (TS - 1), chk = P.inCheck(), pv = b - a > 1; let tt = 0; if (chk) d++;
      if (k1[ix] === h && kf[ix]) { tt = km[ix]; if (ply && kd[ix] >= d && !pv) { let v = kv[ix]; if (v > MATE - 200) v -= ply; else if (v < -MATE + 200) v += ply; const f = kf[ix]; if (f === 1 || (f === 2 && v >= b) || (f === 3 && v <= a)) return v; } }
      if (!pv && !chk && nul && d > 2 && P.nullOk() && P.evalu() >= b) { P.nullMake(); const v = -ab(d - 3, -b, -b + 1, ply + 1, 0); P.nullUnmake(); if (stop) return 0; if (v >= b) return v > MATE - 200 ? b : v; }
      const L = P.gen(false), S = sort(L, tt, ply), a0 = a; let best = -INF, bm = 0, n = 0;
      for (let i = 0; i < L.length; i++) {
        const m = pick(L, S, i), quiet = !P.mvv(m); if (!P.make(m)) continue; n++; let v;
        if (n === 1) v = -ab(d - 1, -b, -a, ply + 1, 1); else { let r = quiet && d > 2 && n > 4 && !chk ? (n > 14 ? 2 : 1) : 0; v = -ab(d - 1 - r, -a - 1, -a, ply + 1, 1); if (v > a && r) v = -ab(d - 1, -a - 1, -a, ply + 1, 1); if (v > a && v < b) v = -ab(d - 1, -b, -a, ply + 1, 1); }
        P.unmake(); if (stop) return 0; if (v > best) { best = v; bm = m; if (ply === 0) root = [m, v]; if (v > a) { a = v; if (v >= b) { if (quiet) { if (kl[ply * 2] !== m) { kl[ply * 2 + 1] = kl[ply * 2]; kl[ply * 2] = m; } hist[m & 16383] = Math.min(7e4, hist[m & 16383] + d * d); } break; } } }
      }
      if (!n) return P.noMoves(chk, ply, MATE);
      let sv = best; if (sv > MATE - 200) sv += ply; else if (sv < -MATE + 200) sv -= ply; k1[ix] = h; km[ix] = bm; kd[ix] = d; kv[ix] = sv; kf[ix] = best >= b ? 2 : best > a0 ? 1 : 3; return best;
    }
    let root = null, res = null, d = 1; for (; d <= maxD; d++) { root = null; const v = ab(d, -INF, INF, 0, 0); if (stop) { if (root && res && root[0] !== res.m && root[1] > res.v) res = { m: root[0], v: root[1], d }; else if (!res && root) res = { m: root[0], v: root[1], d }; break; } if (!root) break; res = { m: root[0], v, d }; if (Math.abs(v) > MATE - 200 || (o.one && now() > end - (o.ms || 1000) * .55)) break; }
    return res && { ...res, nodes };
  }
  /* 쉬운 단계: 한 수 앞만 보고 가끔 엉뚱한 수를 고른다 */
  function casual(P, o) {
    const L = P.gen(false).filter(m => { const k = P.make(m); if (k) P.unmake(); return k; }), R = []; for (const m of L) { P.make(m); const r = think(P, { depth: o.d || 1, ms: 60 }); const v = r ? -r.v : P.inCheck() ? 29500 : 0; P.unmake(); R.push([m, v + (Math.random() - .5) * o.noise]); } R.sort((a, b) => b[1] - a[1]); return R.length ? { m: R[0][0], v: R[0][1] } : null;
  }
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return t ^ t >>> 14; };
  G.SE = { think, casual, rnd, now, MATE };
})(typeof self !== 'undefined' ? self : globalThis);
