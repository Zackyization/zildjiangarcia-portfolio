export type LabTag = "Figma" | "Micro-UI" | "Concept";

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
    id: "hall3-hero-study",
    title: "Hall 3 Editorial Landing System",
    tag: "Figma",
    year: "2025",
    image: "/assets/works/hall-3-website/hall3_website_preview.png",
    note: "Ok so the old Hall 3 site hid everything behind stiff menus. I explored a clean card-first layout where freshies immediately see clubs, events, and hall culture.",
    frictionRemoved: "Cut navigation hops in half for mobile visitors scanning hall clubs.",
    figmaUrl:
      "https://www.figma.com/design/fqsbhElpx7x6OpPmX9zWk7/Hall-3-Weebly-Website-Makeover?node-id=0-1&t=AjmZTVBw0cBcoZzt-1",
    aspect: "wide",
  },
  {
    id: "hall3-clubs-grid",
    title: "Committee & CCA Directory Cards",
    tag: "Micro-UI",
    year: "2025",
    image: "/assets/works/hall-3-website/hall3_website_1.png",
    note: "Designed scannable activity cards with clear visual tags so students can browse sports and cultural groups without reading paragraphs.",
    frictionRemoved: "Replaced dense text lists with visual scannable group tiles.",
    figmaUrl:
      "https://www.figma.com/design/fqsbhElpx7x6OpPmX9zWk7/Hall-3-Weebly-Website-Makeover?node-id=0-1&t=AjmZTVBw0cBcoZzt-1",
    aspect: "square",
  },
  {
    id: "hall3-mobile-flows",
    title: "Responsive Hall Life Flows",
    tag: "Concept",
    year: "2025",
    image: "/assets/works/hall-3-website/hall3_website_2.png",
    note: "Tested how residents actually read announcements on phones between classes, keeping type sizes generous and touch targets forgiving.",
    frictionRemoved: "Eliminated tiny tap targets and horizontal scroll issues on mobile.",
    figmaUrl:
      "https://www.figma.com/design/fqsbhElpx7x6OpPmX9zWk7/Hall-3-Weebly-Website-Makeover?node-id=0-1&t=AjmZTVBw0cBcoZzt-1",
    aspect: "square",
  },
  {
    id: "liquid-glass-kit",
    title: "Obsidian & Crimson Glass Surface Study",
    tag: "Micro-UI",
    year: "2026",
    image: "/assets/works/hall-3-website/hall3_website_3.png",
    note: "Exploration behind this portfolio's own optical glass cards. Tuned specular 1px rim highlights so dark mode feels deep and light mode still stays crisp.",
    frictionRemoved: "Kept frosted glass readable in both dark and light themes without murky contrast.",
    aspect: "wide",
  },
];
