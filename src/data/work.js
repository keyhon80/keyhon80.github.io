// Projects. Each one is also a planet in the hero sky (assets/sky.js reads data-planet from the page).
// Links to demos and source open in a new tab, so the portfolio stays open behind them.
// shot: an optional screenshot (about 1200px wide, in public/assets/shots/).
export const projects = [
  {
    id: "m-meridian",
    name: "Meridian",
    kicker: "Fintech · AI",
    badge: { text: "In development", tone: "dev" },
    text: "An AI-assisted stock analysis and charting platform with live market data and a Claude analysis desk.",
    points: [
      "The Anthropic key never reaches the browser: requests go through a Cloudflare Worker relay.",
      "The relay accepts only approved models, short plain-text chats and capped replies, so stray requests can't run up a bill.",
      "A separate paper-trading agent can only place orders that pass risk limits written in code, and every run is logged and reviewed.",
    ],
    tags: ["Claude API", "Cloudflare Workers", "JavaScript"],
    planet: { color: "#f0b660", orbit: 2, size: 11 },
  },
  {
    id: "m-assistant",
    name: "Telegram Personal Assistant Bot",
    kicker: "Agents · Cloud",
    badge: { text: "Running daily", tone: "live" },
    text: "An always-on Claude agent on a free-tier cloud VM that sends my daily briefs over Telegram: a market digest, Singapore weather and air quality, and my plan for the day.",
    points: [
      "Only allowlisted Telegram accounts can talk to it, and it can run pre-approved commands only.",
      "Secrets live in one env file on the VM, never in code or logs, and tokens are rotated.",
    ],
    tags: ["Claude Code", "Cloud VM", "Telegram Bot API", "Linux"],
    planet: { color: "#7fd6ff", orbit: 1, size: 9 },
  },
  {
    id: "m-headsup",
    name: "Heads Up",
    kicker: "Computer vision · Game",
    badge: { text: "Delta Challenge 2026", tone: "" },
    text: "A road safety game you play with your head: your webcam checks that you really look left, then right, before you step off the kerb. Four short minigames on phone and headphone distraction, built as a team.",
    points: [
      "Camera frames are processed in your browser and never uploaded.",
      "No account, backend, analytics or browser storage, and fully playable without the camera.",
    ],
    links: [
      { href: "https://keyhon.me/heads-up/", label: "Play the game" },
      { href: "https://github.com/keyhon80/heads-up", label: "Source" },
    ],
    shot: { src: "assets/shots/heads-up.jpg", alt: "Heads Up start screen: a street crossing with a traffic light, and the Start button" },
    tags: ["MediaPipe", "JavaScript", "Game design"],
    planet: { color: "#f08cc6", orbit: 6, size: 7 },
  },
  {
    id: "m-carecompare",
    name: "CareCompare",
    kicker: "Hackathon · Social impact",
    badge: { text: "Semi-finalist", tone: "award" },
    text: "Shows Singapore patients what a treatment will actually cost after government subsidies, and flags the schemes they qualify for but are not using.",
    links: [
      { href: "carecompare/", label: "Try the prototype" },
      { href: "https://github.com/keyhon80/keyhon80.github.io/tree/main/public/carecompare", label: "Source" },
    ],
    shot: { src: "assets/shots/carecompare.jpg", alt: "CareCompare home page: a treatment and region search, and subsidy schemes with their prices" },
    tags: ["AI for good", "JavaScript", "Leaflet"],
    planet: { color: "#6fd3a0", orbit: 5, size: 8 },
  },
  {
    id: "m-acm",
    name: "Agent Containment Monitor",
    kicker: "Ideathon · AI safety",
    badge: { text: "4th of 18 teams", tone: "award" },
    text: "A concept for watching what autonomous AI agents do and containing them when they step outside policy, from the SMU.AI x Alibaba Cloud MuleRun Ideathon 2026.",
    tags: ["Agent security", "Monitoring", "Policy"],
    planet: { color: "#b59bff", orbit: 4, size: 8 },
  },
  {
    id: "m-advai",
    name: "Adversarial AI lab",
    kicker: "AI security",
    badge: { text: "Charted", tone: "" },
    text: "Research and demos on attacking and defending AI systems. First up: notebooks for FGSM evasion attacks and label-flipping data poisoning, each paired with a defence.",
    tags: ["Python", "PyTorch", "Prompt injection"],
    planet: { color: "#ff8a78", orbit: 3, size: 10 },
  },
];
