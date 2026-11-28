// DealWall formatting helpers: money, percentages and savings. One job only —
// every number the wall shows goes through here so sale, was and % always agree.

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function moneyFull(n) {
  return "$" + n.toFixed(2);
}

// The discount shown on a card, recomputed from the two prices so it can
// never disagree with them. Rounds to the nearest whole percent.
export function discountPct(sale, was) {
  return Math.round(((was - sale) / was) * 100);
}

export function savings(sale, was) {
  return was - sale;
}

export function verdictLabel(v) {
  if (v === "NEW LOW") return "NEW LOW";
  if (v === "STRONG") return "STRONG DEAL";
  return "ROUTINE CUT";
}
