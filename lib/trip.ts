export const briefs = [
  [
    "THE DRAFT",
    "Santa Clara",
    "Choose one starting strategy. Lock it in on your phone, then ask Sara for your departure instructions.",
  ],
  [
    "THE GREAT PASTRY HEIST",
    "North Beach",
    "Your sponsor has redirected breakfast. Accept your compensation, choose a pastry contract and enjoy breakfast together.",
  ],
  [
    "THE SAN FRANCISCO TAKEOVER",
    "Central San Francisco",
    "Choose a territory on your map. Complete its field challenge, show Sara your evidence and claim its reward. Capture two territories to recover your fragment.",
  ],
  [
    "THE NEGOTIATION",
    "Lunch",
    "Ask Sara up to three yes-or-no questions about her secret priority. Choose a treaty. Matching her priority doubles its reward when fulfilled.",
  ],
  [
    "THE ENDGAME",
    "Toward the Presidio",
    "Draw one curse. Decide whether to accept it, cancel it or spend coins. Choose a safe final route and complete any remaining contracts.",
  ],
  [
    "THE FINAL TRANSMISSION",
    "Scenic viewpoint",
    "Find a comfortable spot with Sara. Collect your final fragment. Assemble the six pieces into a single picture, then enter the transmission code on your phone.",
  ],
];
export const drafts = [
  [
    "THE ECONOMIST",
    "+40 starting coins; +10 coins for every territory captured.",
  ],
  ["THE CONQUEROR", "Double base XP on your first two territory captures."],
  [
    "INTELLIGENCE OFFICER",
    "Three intelligence tokens. Spend one to reveal a hidden bonus, clue or future twist.",
  ],
];
export const pastry = [
  [
    "KNOW THY SPONSOR",
    "Before Sara reveals her ranking, predict her top two pastries in order. +60 XP for each exact position.",
  ],
  [
    "PASTRY PORTFOLIO",
    "Independently rank three shared pastries. Reveal together. +20 coins per matching position.",
  ],
  [
    "SECRET INGREDIENT",
    "Sara selects a safe pastry. Without reading its description, identify three distinct ingredients. +30 XP per correct ingredient.",
  ],
];
export const treaties = [
  [
    "FINANCIAL ALLIANCE",
    "Keep $25 of the expedition fund available on arrival at the finale. +60 coins.",
  ],
  [
    "EXPANSION TREATY",
    "Capture one more non-Capital territory after lunch. +150 XP.",
  ],
  [
    "CULTURAL EXCHANGE",
    "Take a photo together recreating a favorite shared memory or invent a new travel tradition. +1 rare power-up (free curse cancellation).",
  ],
];
export const curses = [
  [
    "CARTOGRAPHER",
    "Plan your next leg on a map before opening turn-by-turn directions. Navigation is always allowed afterward.",
  ],
  [
    "DOCUMENTARY",
    "Record a 30-second dramatic recap with Sara, if she agrees.",
  ],
  ["TOURIST", "Recreate a silly pose selected by Sara at a safe scenic stop."],
  ["INFLATION", "Shop prices increase by 10 game coins until the finale."],
];
export const routes = [
  [
    "SECURE THE CAPITAL",
    "Go directly to the scenic viewpoint. +100 XP on arrival.",
  ],
  [
    "ONE LAST CONQUEST",
    "Capture one available territory on the way. Earn its normal rewards.",
  ],
  [
    "GRAND GAMBIT",
    "Stake 40 game coins. Complete an outstanding treaty and one additional field challenge. Success: stake returned +250 XP. Failure: lose stake only.",
  ],
];
export const districts = [
  [
    "WATERFRONT / COMMERCE",
    "Find three vendors selling fruit, bread and a drink. Record one real price each. Build a hypothetical basket of one item per category; find a cheaper alternative for one item. No purchase required. Reward: 40 coins + 100 XP; shop discount 5 coins.",
  ],
  [
    "CHINATOWN / INTELLIGENCE",
    "Complete any straight line on the photo bingo board. All photos must be different and taken from public space. Reward: 100 XP + 1 intelligence token; reveal one neighboring bonus.",
  ],
  [
    "NORTH BEACH / RECON",
    "Locate three public landmarks from the clue card. Photograph each exterior or show Sara in person. Reward: 150 XP + 1 curse immunity; one free clue.",
  ],
  [
    "DOWNTOWN / LOGISTICS",
    "Visit Union Square, the Powell/Market cable car turnaround and the exterior of the Flood Building. Predict total walking distance first; choose your order. Reward: 100 XP + 30 coins; +25 XP if within 20% of measured distance; unlock route preview.",
  ],
  [
    "MARINA / DIPLOMACY",
    "Complete the three photo prompts on the Marina card with Sara. Reward: 125 XP + 25 coins; cancel one curse.",
  ],
  [
    "PRESIDIO / CAPITAL",
    "Reach a safe Golden Gate viewpoint with Sara. Identify the bridge and take in the view. Complete the final transmission. Reward: 150 XP base; +50 XP per fulfilled lunch treaty (max one); Coastal Alliance doubles base XP.",
  ],
];
export const bingo = [
  "red lantern",
  "bilingual street sign",
  "decorative roof",
  "gold lettering",
  "dragon motif",
  "tile pattern",
  "stone lion",
  "circular window",
  "painted storefront",
];
export const news =
  "Your sponsor has hijacked the breakfast itinerary for personal gain. An unauthorized pastry acquisition has been arranged.";
export const edges = [
  [1, 2, 3],
  [0, 2, 3],
  [0, 1, 4],
  [0, 1, 4],
  [2, 3, 5],
  [4],
];
export const pins = [
  "Ferry Building",
  "Chinatown",
  "North Beach",
  "Union Square",
  "Marina Green",
  "Golden Gate Overlook",
];
export const classes = [
  "Pastries",
  "Lunch",
  "Transport",
  "Treat",
  "Activities",
  "Reserve",
];
export const priorities = ["Treasurer", "Adventurer", "Sentimentalist"];
export const goods = [
  "Hint",
  "Intelligence token",
  "Curse immunity",
  "Double next territory base XP",
  "Route preview",
];
export const branches = ["Commerce", "Intelligence", "Expansion"];
export const upgrades = [
  ["Shop −5 coins", "+10 coins per capture", "+25 coins per fulfilled treaty"],
  ["Free clue per territory", "Read Sara’s priority", "Preview the curse"],
  ["Cross district borders", "+25 XP per capture", "+50 XP per capture"],
];
export const config = {
  bakery: "Butter & Crumble, North Beach, San Francisco",
  pickup: "",
  backup: "",
  cutoff: "",
  count: 3,
  viewpoint: "",
  schedule:
    "08:45 Draft · 09:00 Travel · 10:30 Pastries · 11:00 Takeover · 13:00 Lunch · 14:00 Endgame · 15:45 Viewpoint · 16:30 Return · 17:45 Home",
  missionXP: [100, 150, 200, 150, 200, 300],
  ranks: [0, 500, 850, 1100, 1400],
  shop: [15, 25, 40, 35, 30],
  tiers: [30, 50, 75],
  targets: [40, 45, 45, 25, 15, 30],
  startCoins: 100,
  startFund: 200,
  shields: 1,
  cancel: 25,
  stake: 40,
  gambitXP: 250,
  overrideCoins: 30,
  secureXP: 100,
  capitalBonus: 50,
};
export function initial(demo: boolean) {
  return {
    version: 2,
    heading: demo ? "End of the practice run" : "",
    stamp: "",
    stage: "welcome",
    stop: 0,
    fragments: [] as number[],
    config: { ...config, backup: demo ? "North Beach, San Francisco" : "" },
    private: {
      files: {} as Record<string, string>,
      code: demo ? "DEMO00" : "",
      key: "",
      priority: -1,
      ranking: "",
      curse: crypto.getRandomValues(new Uint32Array(1))[0] % 4,
      clues: Array<string>(6).fill(""),
    },
    strategy: -1,
    intel: 0,
    shield: 1,
    branch: [0, 0, 0],
    contract: -1,
    guess: "",
    sealed: false,
    selected: "",
    result: "",
    destination: "",
    backup: false,
    questions: [] as string[],
    answers: [] as string[],
    treaty: -1,
    matched: false,
    fulfilled: false,
    atLunch: 0,
    curse: -1,
    decision: "",
    safe: false,
    path: -1,
    stake: 0,
    success: false,
    area: -1,
    estimate: 0,
    report: "",
    adjustment: "",
    reveals: [] as string[],
    preview: false,
    free: 0,
    used: [] as number[],
    preorder: "",
    paused: false,
    attempts: [] as number[],
    resumeClock: false,
  };
}
export type Trip = ReturnType<typeof initial>;
export function eligible(h: Trip, route: number[], n: number) {
  return (
    n >= 0 &&
    n < 5 &&
    !route.includes(n) &&
    (h.branch[2] > 0 ||
      (!route.length ? n < 4 : route.some((x) => edges[x].includes(n))))
  );
}
export function price(h: Trip, route: number[], i: number) {
  return Math.max(
    0,
    h.config.shop[i] +
      (h.curse === 3 && h.decision === "accept" && h.stop < 5 ? 10 : 0) -
      (route.includes(0) ? 5 : 0) -
      (h.branch[0] ? 5 : 0),
  );
}
export function lines(marked: number[]) {
  return [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ].some((l) => l.every((n) => marked.includes(n)));
}
export const alliances = [
  "Merchant Empire",
  "Espionage Network",
  "Coastal Alliance",
];
export const combos = [
  [0, 3],
  [1, 2],
  [4, 5],
];
export const rewards = [
  "40 coins · 100 XP · shop −5",
  "100 XP · 1 intel · neighboring bonus",
  "150 XP · immunity · free clue",
  "100 XP · 30 coins · route preview",
  "125 XP · 25 coins · immunity",
  "150 XP · treaty bonus",
];
