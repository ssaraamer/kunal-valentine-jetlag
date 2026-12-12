export const costs = [
    "Bagels",
    "Lunch",
    "Transit",
    "Snacks",
    "Activities",
    "Reserve",
  ],
  targets = [30, 45, 45, 25, 20, 35];
export const zones = [
  "Waterfront",
  "Chinatown",
  "Downtown",
  "Marina",
  "Presidio",
  "Crissy Field",
];
export const edges = [
  [1, 2],
  [0, 2, 3],
  [0, 1, 3],
  [1, 2, 4, 5],
  [3, 5],
  [3, 4],
];
export const tasks = [
  "Spot two ferry destinations",
  "Find a bilingual sign",
  "Sketch a skyline",
  "Name a bay landmark",
  "Identify a native plant",
  "Count three shoreline colors",
];
export const tech = [
  "Efficient transit",
  "Route intelligence",
  "Expedition planner",
  "Bargaining",
  "Market intelligence",
  "Economic supremacy",
  "Codebreaking",
  "Reconnaissance",
  "Classified access",
  "Sponsor influence",
  "Negotiation",
  "Emergency override",
];
export const effects = [
  "+10 coins per stop",
  "See hidden objectives",
  "+60 XP per stop",
  "Shop −5 coins",
  "+20 coins per meal mission",
  "+50 XP per purchase",
  "Free hints",
  "+25 XP per contract",
  "+80 XP per mission",
  "First curse shield per trigger",
  "+15 coins per mission",
  "Free mission override",
];
export const items = [
  "Intelligence Leak",
  "Curse Immunity",
  "Double or Nothing",
  "Territory Scanner",
  "Classified Hint",
  "Mystery Package",
  "Executive Override",
];
export const prices = [25, 40, 35, 30, 15, 50, 65];
export const uses = [
  "Reveal all hidden objectives",
  "Clear current curse",
  "Next submission doubles base XP if correct, wrong answer consumes boost",
  "Reveal all travel times and unlock nonadjacent stops",
  "Reveal current clue",
  "Equal odds of 20 or 90 coins",
  "Complete current mission",
];
export const ranks = [
  "Rookie",
  "Field Operative",
  "Elite Explorer",
  "Master Strategist",
  "Legendary Agent",
];
export function rank(x: number) {
  return ranks[[0, 500, 850, 1100, 1400].filter((n) => n <= x).length - 1];
}
export const lunches = [
  "$30 • +45 coins",
  "$45 • +20 coins / 30 XP",
  "$60 • +65 XP",
];
