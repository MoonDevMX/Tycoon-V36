// Verification of aiTradeResponse from /app/frontend/src/game/sim.ts (V37 fix)
// Faithful re-implementation matching lines 2431-2461

function aiTradeResponse(fairValue, priceB, aiIsSeller, roundsUsedByAi, maxRounds, lastAiPriceB) {
  if (lastAiPriceB !== undefined && lastAiPriceB > 0) {
    if (aiIsSeller && priceB >= lastAiPriceB) return { action: 'accept' };
    if (!aiIsSeller && priceB <= lastAiPriceB) return { action: 'accept' };
  }
  const ratio = aiIsSeller ? (priceB / fairValue) : (fairValue / priceB);
  if (ratio >= 0.98) return { action: 'accept' };
  if (roundsUsedByAi >= maxRounds) return ratio >= 0.85 ? { action: 'accept' } : { action: 'reject' };
  if (ratio < 0.50) return { action: 'reject' };
  const aiFloor = aiIsSeller ? fairValue * 0.92 : fairValue * 1.08;
  const aiAnchor = (lastAiPriceB !== undefined && lastAiPriceB > 0)
    ? lastAiPriceB
    : (aiIsSeller ? fairValue * 1.05 : fairValue * 0.95);
  let newPrice = aiAnchor + (priceB - aiAnchor) * 0.5;
  if (aiIsSeller) {
    newPrice = Math.max(newPrice, aiFloor);
    newPrice = Math.min(newPrice, aiAnchor);
  } else {
    newPrice = Math.min(newPrice, aiFloor);
    newPrice = Math.max(newPrice, aiAnchor);
  }
  return { action: 'counter', newPriceB: Math.max(0.05, +newPrice.toFixed(3)) };
}

let pass = 0, fail = 0;
function check(name, ok, info) {
  console.log((ok ? "PASS" : "FAIL") + ` :: ${name}` + (info ? ` :: ${info}` : ""));
  ok ? pass++ : fail++;
}

// SELL scenario (player sells franchise to AI). aiIsSeller=false, AI is buyer.
// Player asks 110 (fair=100). AI's first response (no lastAiPriceB):
const r1 = aiTradeResponse(100, 110, false, 0, 3, undefined);
// AI is buyer. ratio = 100/110 ≈ 0.909. Not auto-accept. Not reject. Anchor = 100*0.95=95. newPrice = 95 + (110-95)*0.5 = 102.5. Floor=108. Take min(102.5, 108)=102.5. Max(102.5, 95)=102.5. So AI counter ~102.5.
check("R1 SELL: AI counters with newPriceB < 110 (compromise toward player)", r1.action === 'counter' && r1.newPriceB < 110 && r1.newPriceB > 95, JSON.stringify(r1));

// Player now counters at 105 (player came down from 110 toward AI). AI's prev counter was 102.5.
const r2 = aiTradeResponse(100, 105, false, 1, 3, 102.5);
// AI is buyer with lastAiPriceB=102.5. priceB=105 > 102.5, so for !aiIsSeller, priceB<=last means accept. Here 105 > 102.5, so NOT auto-accept.
// ratio = 100/105 = 0.952. Not >=0.98, so counter. aiFloor=108. Anchor=102.5. newPrice = 102.5 + (105-102.5)*0.5 = 103.75. min(103.75, 108)=103.75. max(103.75, 102.5)=103.75. 
// CRITICAL: newPrice (103.75) must be >= 102.5 (anchor) - AI moves UP toward player NOT DOWN.
check("R2 SELL bug fix: AI's new counter >= prev counter (moves TOWARD player)", r2.action === 'counter' && r2.newPriceB >= 102.5 && r2.newPriceB <= 105, JSON.stringify(r2));

// Player concedes more, counters at 102 (below AI's last 102.5 → should auto-accept since AI buyer is happy paying less)
const r3 = aiTradeResponse(100, 102, false, 2, 3, 102.5);
check("R3 SELL: Player crossed below AI's last → AI auto-accepts", r3.action === 'accept', JSON.stringify(r3));

// BUY scenario (player buys franchise from AI). aiIsSeller=true.
// Player offers 90 (fair=100). AI counter1:
const b1 = aiTradeResponse(100, 90, true, 0, 3, undefined);
// ratio = 90/100=0.9. Anchor=100*1.05=105. newPrice=105+(90-105)*0.5=97.5. Floor=92. Max(97.5,92)=97.5. Min(97.5,105)=97.5.
check("B1 BUY: AI counters with newPriceB > 90 and below 105", b1.action === 'counter' && b1.newPriceB > 90 && b1.newPriceB < 105, JSON.stringify(b1));

// Player counters at 95 (moves up toward AI). AI's prev counter=97.5
const b2 = aiTradeResponse(100, 95, true, 1, 3, 97.5);
// aiIsSeller=true, priceB=95 < lastAi=97.5 → NOT auto-accept (only accepts if priceB >= last for seller)
// ratio=95/100=0.95. counter. Floor=92. Anchor=97.5. newPrice=97.5+(95-97.5)*0.5=96.25. max(96.25, 92)=96.25. min(96.25, 97.5)=96.25.
// CRITICAL: new <= prev (seller moves DOWN toward buyer), and new >= player offer (95)
check("B2 BUY bug fix: AI new counter <= prev (moves DOWN toward player) and >= player price", b2.action === 'counter' && b2.newPriceB <= 97.5 && b2.newPriceB >= 95, JSON.stringify(b2));

// Player offers 98 (above AI's last 97.5) → auto-accept
const b3 = aiTradeResponse(100, 98, true, 2, 3, 97.5);
check("B3 BUY: Player crossed above AI's last → auto-accept", b3.action === 'accept', JSON.stringify(b3));

// Convergence test: 3 rounds toward fair value
console.log("\n--- Convergence sim (SELL, fair=100, player starts at 110) ---");
let last = undefined; let player = 110;
for (let r = 0; r < 3; r++) {
  const res = aiTradeResponse(100, player, false, r, 3, last);
  console.log(`R${r}: player=${player}, AI: ${JSON.stringify(res)}`);
  if (res.action !== 'counter') break;
  last = res.newPriceB;
  // Player meets halfway
  player = (player + last) / 2;
}

console.log(`\n=== RESULTS: ${pass} passed, ${fail} failed ===`);
process.exit(fail === 0 ? 0 : 1);
