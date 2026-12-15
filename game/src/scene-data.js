// Room definitions: each room's tier, time limit, and every planted
// difference with its hit zone (centre + radius, in panel pixels) and a
// subtlety tier: 1 obvious, 2 colour shade, 3 missing small detail,
// 4 pattern or count change. The painter hides each difference among
// similar decoy objects so it is found by looking, not by isolation.

export const PANEL_W = 604;
export const PANEL_H = 500;

export const TIER_NAMES = {
  1: "obvious",
  2: "colour shade",
  3: "small detail",
  4: "pattern / count",
};

export const ROOMS = [
  {
    id: "atelier",
    name: "Room 1 — The Atelier",
    tierLabel: "Gentle",
    timeLimit: 180,
    differences: [
      { id: "clock-hands", x: 500, y: 104, r: 36, tier: 1, label: "The wall clock tells a different time" },
      { id: "gear-size", x: 512, y: 214, r: 34, tier: 1, label: "The big wall gear grew larger" },
      { id: "jar-color", x: 284, y: 128, r: 25, tier: 2, label: "One jar among six changed shade" },
      { id: "mug-color", x: 318, y: 314, r: 25, tier: 2, label: "The workbench mug changed colour" },
      { id: "candle-flame", x: 402, y: 304, r: 24, tier: 2, label: "One of four candles lost its flame" },
      { id: "missing-book", x: 296, y: 190, r: 25, tier: 3, label: "A book vanished from the crowded shelf" },
      { id: "window-star", x: 104, y: 140, r: 24, tier: 3, label: "A star is missing from the window" },
      { id: "cat-tail", x: 168, y: 396, r: 27, tier: 4, label: "The cat's tail has one stripe fewer" },
    ],
  },
  {
    id: "market",
    name: "Room 2 — Night Market",
    tierLabel: "Tricky",
    timeLimit: 210,
    differences: [
      { id: "lantern-dark", x: 160, y: 152, r: 27, tier: 1, label: "One of five lanterns went dark" },
      { id: "flag-color", x: 186, y: 216, r: 23, tier: 2, label: "One bunting flag changed colour" },
      { id: "bottle-label", x: 390, y: 306, r: 23, tier: 2, label: "A bottle label changed shade" },
      { id: "sign-letter", x: 470, y: 214, r: 29, tier: 3, label: "The shop sign spells differently" },
      { id: "bulb-color", x: 452, y: 104, r: 23, tier: 3, label: "One string-light bulb changed colour" },
      { id: "stool-leg", x: 300, y: 414, r: 24, tier: 3, label: "The stool lost a leg" },
      { id: "cat-eyes", x: 422, y: 412, r: 23, tier: 3, label: "The market cat closed its eyes" },
      { id: "awning-stripe", x: 460, y: 160, r: 31, tier: 4, label: "The awning lost a stripe" },
      { id: "apple-missing", x: 150, y: 296, r: 27, tier: 4, label: "One apple is missing from the crate of nine" },
      { id: "fish-missing", x: 120, y: 390, r: 25, tier: 4, label: "One fish is missing from the tray" },
    ],
  },
  {
    id: "glasshouse",
    name: "Room 3 — The Glasshouse",
    tierLabel: "Sneaky",
    timeLimit: 240,
    differences: [
      { id: "watering-can", x: 452, y: 330, r: 27, tier: 1, label: "The watering can flipped direction" },
      { id: "flower-color", x: 140, y: 392, r: 23, tier: 2, label: "One flower in the bed changed shade" },
      { id: "bird-missing", x: 216, y: 168, r: 25, tier: 2, label: "One of two birds left the branch" },
      { id: "butterfly-missing", x: 486, y: 226, r: 23, tier: 2, label: "A butterfly vanished" },
      { id: "mushroom-height", x: 500, y: 444, r: 23, tier: 2, label: "A mushroom grew taller" },
      { id: "glass-pane", x: 320, y: 76, r: 31, tier: 2, label: "A roof pane changed tint" },
      { id: "vine-flower", x: 40, y: 240, r: 23, tier: 3, label: "The vine lost a flower" },
      { id: "pot-crack", x: 338, y: 432, r: 23, tier: 3, label: "A plant pot cracked" },
      { id: "seedling-leaf", x: 132, y: 436, r: 21, tier: 3, label: "A seedling sprouted an extra leaf" },
      { id: "snail-moved", x: 392, y: 466, r: 23, tier: 3, label: "The snail moved along the path" },
      { id: "sun-ray", x: 540, y: 70, r: 31, tier: 4, label: "The sun lost a ray" },
      { id: "fern-frond", x: 330, y: 288, r: 29, tier: 4, label: "The fern lost a frond" },
    ],
  },
  {
    id: "lighthouse",
    name: "Room 4 — Lighthouse Keeper's Room",
    tierLabel: "Fiendish",
    timeLimit: 270,
    differences: [
      { id: "lamp-beam", x: 524, y: 70, r: 31, tier: 1, label: "The lamp beam points the other way" },
      { id: "ship-sail", x: 102, y: 174, r: 25, tier: 2, label: "The ship lost a sail" },
      { id: "porthole-sea", x: 536, y: 196, r: 27, tier: 2, label: "The porthole shows a different sea" },
      { id: "book-spine", x: 354, y: 278, r: 23, tier: 2, label: "A book spine changed shade" },
      { id: "map-island", x: 404, y: 148, r: 23, tier: 3, label: "An island vanished from the chart" },
      { id: "compass-needle", x: 330, y: 232, r: 25, tier: 3, label: "The compass needle turned" },
      { id: "wave-crest", x: 150, y: 262, r: 27, tier: 3, label: "A wave crest changed shape" },
      { id: "kettle-steam", x: 486, y: 322, r: 23, tier: 3, label: "The kettle lost its steam" },
      { id: "boot-turned", x: 366, y: 438, r: 23, tier: 3, label: "A boot turned around" },
      { id: "lantern-handle", x: 556, y: 388, r: 23, tier: 3, label: "The lantern handle flipped up" },
      { id: "cat-bell", x: 440, y: 432, r: 21, tier: 3, label: "The keeper's cat lost its bell" },
      { id: "star-missing", x: 84, y: 66, r: 23, tier: 4, label: "A star is missing over the sea" },
      { id: "gull-missing", x: 132, y: 110, r: 23, tier: 4, label: "One gull is missing" },
      { id: "rope-loops", x: 84, y: 420, r: 25, tier: 4, label: "The rope coil lost a loop" },
    ],
  },
];

export function roomHeadline(room) {
  return `${room.name} · ${room.tierLabel} — ${room.differences.length} differences`;
}
