// İndikatör Akademi — Backtest motoru · 1m izleme çekirdeği
// Kural: sinyal stratejinin TF'sinde, kapanmış mumda üretilir; emir sonraki
// TF barının 1m açılışında uygulanır. Stop, giriş dakikasından itibaren 1m
// high/low ile izlenir. Stratejinin kendi çıkış sinyali TP/çıkış kabul edilir
// ve sinyal barını takip eden TF barının 1m açılışında uygulanır.
//
// Maliyet: 4.5bp taker + 2bp kayma / bacak; funding gerçek olaylarla.
// Fee, slippage ve funding her işlemde ayrı ayrı hesaplanır.
import { fundingCost, TF_MS } from './io.mjs';
import { GRID } from './agg.mjs';

export const FEE = Number(process.env.IA_FEE ?? 0.00045);   // %0,045 taker
export const SLIP = Number(process.env.IA_SLIP ?? 0.0002);  // 2 bp kayma
export const SIDE = FEE + SLIP;
export const FUND_FALLBACK_8H = Number(process.env.IA_FUNDING_8H ?? 0.0001);

export function simulateMinute(spec, ctx, minute, rec = null) {
  const S = ctx.S;
  const n = S.t.length;
  const B = spec.load(ctx) || {};
  // NOT: ham seriler B'ye enjekte EDİLMEZ — 'c','h','l','v' gibi anahtarlar
  // stratejilerin indikatör çizgileriyle çakışır (ör. HMA'nın 'h' anahtarı).
  // Stratejiler ham veriye S üzerinden erişir; stop 'level' arr'ları B'den adıyla alır.

  // otomatik ısınma: en geç geçerli olan seri + pay
  let start = spec.warmup || 0;
  for (const v of Object.values(B)) {
    if (v instanceof Float64Array) {
      let fi = 0;
      while (fi < v.length && Number.isNaN(v[fi])) fi++;
      if (fi > start) start = fi;
    }
  }
  start = Math.max(start, 40);
  start = Math.min(start + 2, Math.max(0, n - 40));

  // İşlem penceresi: portföy eğrisi ızgarasıyla aynı aralık
  // (2022-08-01 → son ızgara noktası). Daha eski barlar yalnızca ısınma
  // içindir; böylece 2020'den başlayan 1m arşivi istatistikleri bozmaz.
  const tStart = GRID[0], tEnd = GRID[GRID.length - 1];
  let i0 = start;
  while (i0 < n && S.t[i0] < tStart) i0++;
  let i1 = n - 1;
  while (i1 > i0 && S.t[i1] > tEnd) i1--;
  if (i1 <= i0) return { trades: [], start, i0, i1, errCount: 0, firstErr: null };

  const allowShort = spec.dir !== 'long';

  // stop hazırlığı
  const stopCfg = spec.stop || null;
  let atrArr = null, natrArr = null, lvlLong = null, lvlShort = null;
  if (stopCfg) {
    if (stopCfg.kind === 'atr') atrArr = ctx.L('atr', { p: stopCfg.p || 14 }, 'ATR');
    else if (stopCfg.kind === 'natr') natrArr = ctx.L('natr', { p: stopCfg.p || 14 }, 'NATR');
    else if (stopCfg.kind === 'level') { lvlLong = B[stopCfg.arr]; lvlShort = B[stopCfg.arrShort] || B[stopCfg.arr]; }
  }

  const trades = [];
  let pos = 0, entryI = 0, entryP = 0, entryT = 0;
  let stopP = NaN, hh = -Infinity, ll = Infinity, barsHeld = 0;
  let initialStop = NaN;
  let coverage = null;
  const span = TF_MS[ctx.tf];
  let pendingExit = false, pendingEntry = 0;
  let errCount = 0, firstErr = null;

  // hataları sessizce yutma — say ve ilkini raporla
  const readEntry = (i) => {
    try { return spec.entry(S, B, i) | 0; }
    catch (e) { if (!errCount) firstErr = e.message; errCount++; return 0; }
  };
  const readExit = (i) => {
    try { return spec.exit ? !!spec.exit(S, B, i, pos) : false; }
    catch (e) { if (!errCount) firstErr = e.message; errCount++; return false; }
  };

  const closeTrade = (exitI, exitP, reason = 'signal', stopTime = null) => {
    const baseTime = S.t[exitI];
    const t1 = stopTime ?? (reason === 'end' ? baseTime + span - 1 : baseTime);
    if (stopTime === null) {
      const px = reason === 'end' ? minute.closeAt(t1 - 59_999) : minute.openAt(t1);
      if (Number.isFinite(px)) exitP = px;
      else coverage ??= 'missing_exit_minute';
    }

    // Getiri bileşenleri: brüt, sadece komisyon, komisyon+kayma, funding.
    // Short tarafında doğrusal 1x getiri kullanılır (fiyat düşüşünde oran
    // formülünün getiriyi şişirmesini engeller).
    const gross = pos === 1 ? exitP / entryP - 1 : (entryP - exitP) / entryP;
    const feeOnly = pos === 1
      ? (exitP * (1 - FEE)) / (entryP * (1 + FEE)) - 1
      : (entryP * (1 - FEE) - exitP * (1 + FEE)) / (entryP * (1 + FEE));
    const netNoFund = pos === 1
      ? (exitP * (1 - SIDE)) / (entryP * (1 + SIDE)) - 1
      : (entryP * (1 - SIDE) - exitP * (1 + SIDE)) / (entryP * (1 + SIDE));
    const fee = feeOnly - gross;
    const slip = netNoFund - feeOnly;

    let fc;
    if (ctx.fund && ctx.fund.t.length) fc = fundingCost(ctx.fund, entryT, t1);
    else fc = FUND_FALLBACK_8H * ((t1 - entryT) / 28_800_000);
    const funding = -pos * fc;

    let r = netNoFund + funding;
    if (r < -0.999) r = -0.999;
    const holdMin = (t1 - entryT) / 60000;
    const floorAdjustment = r - gross - fee - slip - funding;

    trades.push({
      e: entryI, x: exitI, d: pos, r, bars: exitI - entryI, et: entryT, xt: t1,
      entryP, exitP, initialStop, reason, gross, fee, slip, funding, coverage,
      holdMin, floorAdjustment,
    });
    if (rec) rec.trade(pos, t1, r, holdMin, { fee, slip, funding, gross, reason });
    pos = 0; stopP = NaN; barsHeld = 0;
  };

  const openPos = (d, i) => {
    const fill = minute.openAt(S.t[i]);
    const p = Number.isFinite(fill) ? fill : S.o[i];
    if (!(p > 0)) return;
    const level = (d === 1 ? lvlLong : lvlShort)?.[i - 1];
    if (stopCfg?.kind === 'level' && !(Number.isFinite(level) && level > 0)) return;
    pos = d; entryI = i; entryP = p; entryT = S.t[i];
    if (rec) rec.open(i, d);
    coverage = Number.isFinite(fill) ? null : 'missing_entry_minute';
    // Giriş anında bar i'nin high/low'u bilinmiyor → trailing çapa = giriş fiyatı.
    hh = p; ll = p; barsHeld = 0; stopP = NaN;
    if (stopCfg) {
      // Giriş anında yalnızca tamamlanmış barın (i-1) ATR/NATR'si bilinir.
      const pi = i > 0 ? i - 1 : i;
      if (atrArr) { const a = atrArr[pi]; stopP = d === 1 ? p - stopCfg.mult * a : p + stopCfg.mult * a; }
      else if (natrArr) { const a = natrArr[pi]; stopP = d === 1 ? p * (1 - stopCfg.mult * a / 100) : p * (1 + stopCfg.mult * a / 100); }
      else if (lvlLong) { stopP = level; }
      else if (stopCfg.kind === 'pct') stopP = d === 1 ? p * (1 - stopCfg.pct / 100) : p * (1 + stopCfg.pct / 100);
      if (Number.isNaN(stopP)) stopP = NaN;
    }
    initialStop = stopP;
  };

  for (let i = i0; i <= i1; i++) {
    // 1) bekleyen emirler bu barın açılışında
    if (pos !== 0 && pendingExit) { closeTrade(i, S.o[i]); pendingExit = false; }
    if (pos === 0 && pendingEntry !== 0 && i < i1) { openPos(pendingEntry, i); pendingEntry = 0; }

    // 2) bar içi stop (giriş barından itibaren, 1m high/low)
    if (pos !== 0 && Number.isFinite(stopP)) {
      const { hit, missing } = minute.findStop(S.t[i], S.t[i] + span, pos, stopP);
      if (missing) coverage ??= 'missing_stop_minutes';
      if (hit) closeTrade(i, hit.price, 'stop', hit.time);
    }
    if (pos !== 0) {
      barsHeld++;
      if (atrArr) {
        hh = Math.max(hh, S.h[i]); ll = Math.min(ll, S.l[i]);
        const a = atrArr[i];
        if (pos === 1) stopP = Math.max(stopP, hh - stopCfg.mult * a);
        else stopP = Math.min(stopP, ll + stopCfg.mult * a);
      }
    }

    // 3) kapanışta sinyal
    if (i >= i1) break;
    if (pos === 0) {
      let d = readEntry(i);
      if (d === -1 && !allowShort) d = 0;
      if (d !== 0) pendingEntry = d;
    } else {
      let wantExit = readExit(i);
      let flip = 0;
      if (!wantExit && allowShort) {
        const d = readEntry(i);
        if (d === -pos) flip = d;
      }
      if (spec.maxBars && barsHeld >= spec.maxBars) wantExit = true;
      if (wantExit) pendingExit = true;
      if (flip !== 0) { pendingExit = true; pendingEntry = flip; }
    }
  }
  if (pos !== 0) closeTrade(i1, S.c[i1], 'end');

  return { trades, start, i0, i1, errCount, firstErr };
}
