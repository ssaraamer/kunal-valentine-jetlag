import type { Game } from "./engine";
export const roads = [
  ["A", "Skyline", 38, 12, 19],
  ["B", "Bayshore", 53, 10, 9],
  ["C", "Mission", 48, 9, 14],
  ["D", "El Camino", 39, 16, 11],
] as const;
export const menu = [
  ["A", "Tomato soup", 11, 5],
  ["B", "Veggie bao", 14, 8],
  ["C", "Chili noodles", 18, 11],
  ["D", "Salmon bowl", 21, 13],
] as const;
export const services = [
  ["Embarcadero", "09", "22", "06"],
  ["Market", "14", "12", "12"],
  ["Bay Express", "20", "12", "00"],
];
export const field = [
  {
    title: "Escape from Santa Clara",
    venue: "Santa Clara",
    goal: "Pick a backup parking spot with Sara. Find the cheapest route that survives a delay.",
    prompt:
      "Parking time doubles. Add a 10-minute safety buffer. Which route costs least and still takes at most 80 minutes?",
    hint: "Count parking twice. The cheapest fare runs over time.",
    task: "Pick a backup parking spot together. Solve before the driver starts.",
  },
  {
    title: "The bagel heist",
    venue: "Bagel stop",
    goal: "Predict Sara’s order before she speaks. Then crack the bakery’s secret topping.",
    prompt:
      "Read SRSSB. Every letter moved forward three places. Undo the shift, wrapping at A. Which topping is it?",
    hint: "S becomes P. B wraps back to Y.",
    task: "Study the real menu. Tell Sara your prediction, then order breakfast. Aim for $30 together.",
  },
  {
    title: "The double agent",
    venue: "San Francisco",
    goal: "Follow a neighborhood lead. Find a real landmark and expose the false reports.",
    prompt: "Only one witness tells the truth. Where is the missing dispatch?",
    hint: "Try each hiding place. Count true statements, not votes.",
    task: "Show Sara what you found in the selected district. A photo or sheltered observation also counts.",
  },
  {
    title: "Sponsor’s dilemma",
    venue: "Lunch stop",
    goal: "Trade coin income for experience. Build the strongest two-dish lunch.",
    prompt:
      "Pick two different dishes. Maximize energy within your contract’s credit limit.",
    hint: "Compare the two pairs costing exactly 32.",
    task: "Choose a no-pork lunch together. The real target is flexible. The puzzle uses imaginary prices.",
  },
  {
    title: "Missed connections",
    venue: "SF transit",
    goal: "Bet on a transfer or invest in a permanent advantage. Catch the earliest ferry.",
    prompt:
      "Depart after 12:08. Add ride and walk times. Ferries leave at :35, :45 and :55. Allow 3 minutes to board. Which line catches the first ferry?",
    hint: "Be at the dock by 12:32. A zero-minute walk still needs boarding time.",
    task: "Find two different modes of transit in sight. All puzzle times are fictional. Never rush.",
  },
  {
    title: "The last bearing",
    venue: "Tunnel Tops or Crissy Field",
    goal: "Find the bridge together. Let the choices you made today set your final bearing.",
    prompt:
      "Face west on the dial. Apply your three turns in order. Which way are you facing?",
    hint: "Start at W. One clockwise turn leads to N. Four turns cancel.",
    task: "Find a sheltered viewpoint. Take a photo together if you like, then solve on the dial.",
  },
];
export const witnesses = [
  ["Pier", "It isn’t at the pier."],
  ["Gate", "It’s at the gate."],
  ["Plaza", "It isn’t at the gate."],
];
export const compass = ["north", "east", "south", "west"];
export function turns(g: Game) {
  return [
    ((g.route[0] ?? 0) + 1) % 4,
    -(1 + Number(g.missions[3].note || 0)),
    g.research.length % 4,
  ];
}
export const limits = [29, 32, 39];
export const perks = ["Free clue", "20 extra coins", "40 extra XP"];
export function expected(g: Game, i: number) {
  const m = g.missions[i];
  if (i === 3 && m.prompt === field[i].prompt && m.answer.includes("/"))
    return m.answer.split("/")[Number(m.note || 1)] || "";
  if (i !== 5 || m.prompt !== field[i].prompt || !m.answer) return m.answer;
  const start = compass.indexOf(m.answer.trim().toLowerCase());
  return start < 0
    ? m.answer
    : compass[(start + turns(g).reduce((a, b) => a + b, 0) + 8) % 4];
}
export const handoff = [
  "Travel to your bagel stop. Open 02 when you arrive.",
  "Head into the city. Open 03 to pick your district.",
  "Find a no-pork lunch spot. Bring envelope 04.",
  "Head to a safe transit stop. Open 05 there.",
  "Head to the waterfront view Sara picked. Save 06 for the lookout.",
  "Stay together at the lookout. Sara has the last dispatch.",
];
export function paper(i: number) {
  return [
    roads
      .map(
        ([id, name, ride, park, fee]) =>
          id +
          " " +
          name +
          " • " +
          ride +
          " min + " +
          park +
          " parking • $" +
          fee,
      )
      .join("\n"),
    "Bakery intercept • SRSSB",
    witnesses.map((w) => w.join(" • ")).join("\n"),
    "Investor 29 • Diplomat 32 • Explorer 39 credits\n" +
      menu
        .map(
          ([id, name, cost, power]) =>
            id + " " + name + " • " + cost + " credits • " + power + " energy",
        )
        .join("\n"),
    services
      .map(
        ([name, t, r, w]) =>
          name + " • 12:" + t + " + " + r + " ride + " + w + " walk",
      )
      .join("\n"),
    "Use the three turns on your phone. Each turn is 90°.",
  ][i];
}
