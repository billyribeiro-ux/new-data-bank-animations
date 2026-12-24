export const plans: Record<
  string,
  {
    title: string;
    intro: string;
    verb: string;
    settings: string[][];
    initial: number[];
    font: string;
    paper: string;
  }
> = {
  gridline: {
    title: "Chase the sun",
    intro: "Sketch a day of rooftop generation and see how much reaches the battery.",
    verb: "Model a roof",
    settings: [
      ["4", "8", "12", "16"],
      ["3 h", "4 h", "5 h", "6 h"],
      ["70%", "80%", "90%"],
      ["8 kWh", "14 kWh", "22 kWh"],
      ["0 kWh", "4 kWh", "8 kWh"],
      ["Winter", "Spring", "Summer"],
    ],
    initial: [2, 2, 1, 1, 1, 1],
    font: "'Space Grotesk'",
    paper: "#e8eddc",
  },
  metro: {
    title: "Cross town",
    intro: "A pocket rail planner for the seven stops of the Amber Line.",
    verb: "Plan a trip",
    settings: [
      ["Pier", "Park", "Market"],
      ["Museum", "Square", "Quay"],
      ["08:00", "14:00", "19:00"],
      ["1", "2", "3", "4"],
      ["Quiet", "Standard"],
      ["One way", "Round trip"],
    ],
    initial: [0, 2, 0, 0, 1, 0],
    font: "'Archivo Black'",
    paper: "#f9eedc",
  },
  parcel: {
    title: "Think inside",
    intro: "Build a rigid mailer around your product, from crease to seal.",
    verb: "Fold a box",
    settings: [
      ["14 cm", "18 cm", "24 cm"],
      ["12 cm", "16 cm", "20 cm"],
      ["6 cm", "9 cm", "12 cm"],
      ["Apricot", "Pine", "Lilac"],
      ["Red", "Cream", "Black"],
      ["25", "50", "100", "250"],
    ],
    initial: [1, 1, 2, 0, 0, 1],
    font: "'Space Grotesk'",
    paper: "#ede4db",
  },
  tempo: {
    title: "Find your pace",
    intro: "Set the clock for your own sequence of work and rest intervals.",
    verb: "Build intervals",
    settings: [
      ["3", "5", "8", "10"],
      ["20 s", "40 s", "60 s"],
      ["10 s", "30 s", "60 s"],
      ["0 s", "60 s", "120 s"],
      ["0 s", "60 s", "120 s"],
      [],
    ],
    initial: [1, 1, 0, 1, 1, 0],
    font: "'Barlow Condensed'",
    paper: "#fff5ea",
  },
  desk: {
    title: "Ship together",
    intro: "Scope a launch sprint, adjust effort and sequence the work for your team.",
    verb: "Plan a sprint",
    settings: [
      ["Landing", "Storefront", "Onboarding"],
      ["1 day", "2 days", "4 days"],
      ["2 days", "4 days", "6 days"],
      ["1 day", "2 days", "3 days"],
      ["4 days", "7 days", "10 days"],
      ["Design", "Build", "Review"],
    ],
    initial: [0, 1, 1, 0, 1, 0],
    font: "'Space Grotesk'",
    paper: "#ebeafb",
  },
  courts: {
    title: "Draw the play",
    intro: "Set five players in motion on a half court. Replay the cut from either side.",
    verb: "Open playbook",
    settings: [
      ["Horns", "Corners", "Stack"],
      ["Baseline", "Through", "Wing"],
      ["High", "Low"],
      ["Tight", "Wide"],
      ["Left", "Right"],
      [],
    ],
    initial: [1, 1, 0, 1, 0, 0],
    font: "'Barlow Condensed'",
    paper: "#fbebdd",
  },
  garden: {
    title: "A little plot",
    intro: "Plan a raised bed, alternate crops and count the planting spaces.",
    verb: "Lay out a bed",
    settings: [
      ["3", "4", "5", "6"],
      ["3", "4", "5", "6"],
      ["Carrot", "Chard", "Radish"],
      ["Dill", "Basil", "Onion"],
      ["Rows", "Columns", "Check"],
      ["1 m", "1.5 m", "2 m"],
    ],
    initial: [2, 2, 0, 1, 2, 1],
    font: "var(--serif)",
    paper: "#eff3e3",
  },
  pressroom: {
    title: "In print",
    intro: "Sketch a pocket book. Choose the jacket, stock and size of the run.",
    verb: "Create a book",
    settings: [
      [],
      ["I", "II", "III"],
      ["Cobalt", "Vermilion", "Forest"],
      ["Ivory", "White", "Rose"],
      ["48", "96", "144"],
      ["25", "100", "500"],
    ],
    initial: [0, 1, 0, 0, 1, 0],
    font: "'Bodoni Moda'",
    paper: "#eee6d4",
  },
};
export const clock = (s: number) =>
  String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
export function duration(v: number[]) {
  return v[3] + v[0] * v[1] + (v[0] - 1) * v[2] + v[4];
}
export function estimate(v: number[], season: number) {
  const energy = ((v[0] * 0.4 * v[1] * v[2]) / 100) * [0.64, 1, 1.14][season];
  return { energy, stored: Math.min(v[4], Math.max(0, energy - v[3])) };
}
export function outcome(id: string, raw: string[], choice: number[]) {
  const v = raw.map((n) => parseFloat(n));
  switch (id) {
    case "gridline": {
      const { energy, stored } = estimate(v, choice[5]);
      return energy.toFixed(1) + " kWh generated · " + stored.toFixed(1) + " kWh stored";
    }
    case "metro": {
      const stops = choice[1] + 4 - choice[0],
        minutes = parseInt(raw[2]) * 60 + 4 * stops;
      return (
        clock(minutes) + " arrival · €" + ((1.2 + stops * 0.4) * v[3] * (choice[5] + 1)).toFixed(2)
      );
    }
    case "parcel":
      return ((v[0] * v[1] * v[2]) / 1000).toFixed(2) + " L each · " + v[5] + " mailers";
    case "tempo":
      return clock(duration(v)) + " total · " + v[0] + " rounds";
    case "desk": {
      const days = v[1] + v[2] + v[3],
        margin = v[4] - days;
      return (
        days +
        " days · " +
        (margin === 0
          ? "At capacity"
          : Math.abs(margin) + (margin > 0 ? " spare" : " over capacity"))
      );
    }
    case "courts":
      return raw[0] + " · " + raw[1] + " cut to the " + raw[4].toLowerCase();
    case "garden":
      return v[0] * v[1] + " spaces · " + Math.round((100 * v[5]) / v[1]) + " cm across each";
    default:
      return v[4] * v[5] + " printed pages · " + v[5] + " books";
  }
}
