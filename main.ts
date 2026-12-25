// BotArena bidding strategy -- short note
// ---------------------------------------
// Every moment is answered from its own line alone: order, size, ceiling,
// capacity left and seat. A bid must beat the 3-points-per-unit cost, stay
// at or under the ceiling, and fit in the capacity left; when no such bid
// exists the answer is `pass`.
//
// Capacity is the scarce resource (24 units against 30 orders averaging
// 3 units), so each unit carries a shadow price that rises as the units
// left shrink against the orders still to come, and falls toward zero
// when the endgame leaves more capacity than the remaining orders can
// use. An order is worth chasing only when its surplus per unit (ceiling
// minus cost, divided by size) clears that shadow price; passing a thin
// order keeps units for a richer one later. When it does clear, the bid
// keeps most of the surplus as profit -- a marginal order keeps nearly
// all of it, so winning still pays for the capacity burned, while a
// rich order gives some back in a lower bid to make sure it is won.
// The constants were tuned in self-play against the arena's archetypes
// (cost-plus-one, ceiling, midpoint, capacity-aware, size-selective and
// fixed-seed random bidders), favouring selectivity over volume: units
// spent early on thin orders cannot be spent later on rich ones. Seat 2
// shades one point lower when there is room, because seat 1 takes
// ties. Everything is a fixed formula of the five numbers on the line
// -- no clock, no randomness -- so two runs write identical bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const COST_PER_UNIT = 3;
const ORDERS_IN_DUEL = 30;
const MEAN_ORDER_SIZE = 3;

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

// Opportunity cost of one capacity unit, in points. `ordersLeft` counts
// the current order. When capacity could cover every remaining order at
// mean size, a unit is nearly free; when it covers only a sliver of the
// remaining demand, a unit is worth close to the best surplus per unit
// the arena offers (ceiling 28 on size 1 is 25, but typical rich orders
// pay roughly 2-4 points of surplus per unit).
const SHADOW_SCALE = 1.3;
const KEEP_MARGINAL = 1.0;
const KEEP_RICH = 0.6;
const EDGE_SCALE = 2.0;

function shadowPrice(capacity: number, ordersLeft: number): number {
  const cover = capacity / (MEAN_ORDER_SIZE * ordersLeft);
  if (cover >= 1) return 0.05 * SHADOW_SCALE;
  // Smooth ramp: cover 0 -> about 3.4 points/unit, cover 1 -> near 0.
  return SHADOW_SCALE * (0.05 + 2.55 * Math.pow(1 - cover, 1.6));
}

function decide(m: Moment): string {
  const cost = COST_PER_UNIT * m.size;
  if (m.size > m.capacity || m.ceiling <= cost) return "pass";

  const surplus = m.ceiling - cost;
  const surplusPerUnit = surplus / m.size;
  const ordersLeft = ORDERS_IN_DUEL - m.order + 1;
  const lambda = shadowPrice(m.capacity, ordersLeft);

  // Skip orders whose surplus per unit does not pay for the capacity,
  // unless this is effectively the last chance to spend it.
  const lastChance = ordersLeft <= 2 || m.capacity >= MEAN_ORDER_SIZE * ordersLeft;
  if (surplusPerUnit <= lambda && !lastChance) return "pass";

  // Share of the surplus kept as profit. Rich orders (surplus per unit
  // well above the shadow price) are chased with a low bid; marginal
  // ones keep most of their thin surplus.
  const edge = surplusPerUnit - lambda;
  let keep =
    KEEP_MARGINAL -
    (KEEP_MARGINAL - KEEP_RICH) * (1 - Math.exp(-edge / EDGE_SCALE));
  if (lastChance) keep *= 0.55;

  let bid = cost + Math.max(1, Math.round(surplus * keep));
  if (m.seat === 2 && bid > cost + 1) bid -= 1;
  if (bid > m.ceiling) bid = m.ceiling;
  if (bid <= cost) bid = cost + 1;
  return String(bid);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const names = readdirSync(inputDir).filter((n) => n.endsWith(".in")).sort();
  if (names.length === 0) return;
  const name = names[0];
  const text = readFileSync(join(inputDir, name), "utf8");
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  const n = Number.parseInt(lines[0], 10);
  const answers: string[] = [];
  for (let i = 0; i < n; i++) {
    const parts = lines[i + 1].trim().split(/\s+/).map(Number);
    answers.push(
      decide({
        order: parts[0],
        size: parts[1],
        ceiling: parts[2],
        capacity: parts[3],
        seat: parts[4],
      }),
    );
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, name.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
}

main();
