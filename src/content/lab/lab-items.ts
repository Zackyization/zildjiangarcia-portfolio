export type LabTag = "Figma" | "System" | "Concept";

export interface LabItem {
  id: string;
  title: string;
  tag: LabTag;
  year: string;
  image: string;
  note: string;
  frictionRemoved: string;
  figmaUrl?: string;
  aspect?: "wide" | "square";
}

export const LAB_ITEMS: LabItem[] = [
  {
    id: "swiss-grid-study",
    title: "System 04 Modular Grid Study",
    tag: "System",
    year: "2026",
    image: "/assets/lab/swiss-grid-study.png",
    note: "Ok so here I tried dropping heavy rounded cards and just using thin 1px borders and clear spacing to separate sections.",
    frictionRemoved:
      "Removed extra boxes around every block so numbers and notes are easier to read fast.",
    aspect: "wide",
  },
  {
    id: "command-flow-study",
    title: "Frictionless Command Bar Flows",
    tag: "Figma",
    year: "2026",
    image: "/assets/lab/command-flow-study.png",
    note: "A quick Figma prototype for switching workspaces with just the keyboard. Each row puts its shortcut right next to it.",
    frictionRemoved:
      "Put scattered settings into one command bar you can open from anywhere.",
    aspect: "square",
  },
  {
    id: "kinetic-type-study",
    title: "Kinetic Typography Scale Specimen",
    tag: "Concept",
    year: "2026",
    image: "/assets/lab/kinetic-type-study.png",
    note: "Played around with oversized display headings next to regular body text on plain black and white backgrounds.",
    frictionRemoved:
      "Made the headings much larger than the body copy so your eye knows where to land first.",
    aspect: "square",
  },
  {
    id: "hall3-landing-makeover",
    title: "Hall 3 Editorial Landing System",
    tag: "Figma",
    year: "2025",
    image: "/assets/works/hall-3-website/hall3_website_preview.png",
    note: "Redesigned NTU Hall 3's old Weebly pages into a cleaner landing page for incoming freshies.",
    frictionRemoved:
      "Cut the menu depth in half so students on their phones can find hall clubs faster.",
    figmaUrl:
      "https://www.figma.com/design/fqsbhElpx7x6OpPmX9zWk7/Hall-3-Weebly-Website-Makeover?node-id=0-1&t=AjmZTVBw0cBcoZzt-1",
    aspect: "wide",
  },
];
