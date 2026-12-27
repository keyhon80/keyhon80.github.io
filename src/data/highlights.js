// The highlights you see first as you scroll, in this order. Reorder the list to change the story.
//
// rail:   the short name in the side rail.
// figure: the big word or number. count: animate it up from 0 (numbers only).
// photo:  put the image in public/assets/photos/ and set src to "/assets/photos/<file>.jpg".
//         Leave src empty and the highlight shows without a photo. "slot" says which photo goes there.
export const highlights = [
  {
    id: "gpa",
    rail: "SMU GPA",
    figure: "3.85",
    count: { to: 3.85, decimals: 2 },
    kicker: "Term 1 GPA · Singapore Management University",
    title: "Information Systems, first term",
    text: "My GPA for my first term at SMU's School of Computing and Information Systems.",
    color: "#7fd6ff",
    photo: { src: "", alt: "", slot: "You at SMU, in class or on campus" },
  },
  {
    id: "ceh",
    rail: "CEH Master",
    figure: "CEH Master",
    kicker: "EC-Council · 2024",
    title: "Certified Ethical Hacker Master (CEHv12)",
    text: "Awarded for passing both the CEH knowledge exam and the hands-on CEH Practical.",
    link: { href: "https://aspen.eccouncil.org/VerifyBadge?type=certification&a=xEB+vyIE2Wap2llqt7BvSnKziyKwDem86u/cf05wG58=", label: "Verify on EC-Council Aspen" },
    color: "#b59bff",
    photo: { src: "", alt: "", slot: "You with the certificate, or at a security lab or workshop" },
  },
  {
    id: "standcon",
    rail: "STANDCON",
    figure: "STANDCON",
    figScale: 0.8,
    kicker: "Conference talk · 2024",
    title: "AI Network Watcher, our final-year project",
    text: "For our Singapore Polytechnic final-year project, my team built a system that watches a company's network traffic for intrusions, and I presented it at STANDCON 2024. Random Forest models trained on about 500GB of labelled network data flag unusual traffic and predict the type of attack, then email an alert to analysts.",
    color: "#f08cc6",
    photo: { src: "", alt: "", slot: "You presenting at STANDCON 2024" },
  },
  {
    id: "cddc",
    rail: "CDDC",
    figure: "Finalist",
    kicker: "CDDC 2024 · DSTA",
    title: "Finalist with Team Ban Mian",
    text: "Our team reached the finals of DSTA's capture-the-flag competition.",
    color: "#5fd0c8",
    photo: { src: "", alt: "", slot: "Team Ban Mian at the CDDC 2024 finals" },
  },
  {
    id: "mulerun",
    rail: "Ideathon",
    figure: "4th",
    sub: "of 18 teams",
    kicker: "SMU.AI x Alibaba Cloud MuleRun Ideathon · 2026",
    title: "Agent Containment Monitor",
    text: "A concept for watching what autonomous AI agents do, and containing them when they step outside policy.",
    color: "#f0b660",
    photo: { src: "", alt: "", slot: "Your team pitching at the ideathon" },
  },
  {
    id: "tisc",
    rail: "TISC",
    figure: "Level 4",
    kicker: "TISC 2026 · CSIT",
    title: "The InfoSecurity Challenge",
    text: "Reached Level 4 of CSIT's yearly capture-the-flag challenge.",
    color: "#ff8a78",
    photo: { src: "", alt: "", slot: "A screenshot of your TISC progress, or you working on it" },
  },
];

// Smaller wins, listed under the highlights.
export const alsoAwards = [
  { what: "Semi-finalist", where: "Vibe for Good hackathon, with CareCompare", when: "2026" },
  { what: "1st runner-up", where: "SP S.E.E.D Code League", when: "2021" },
  { what: "Magnet Certified Forensic Examiner", where: "Magnet Forensics", when: "2023" },
  { what: "Edusave Certificate of Academic Achievement", where: "MOE", when: "2022 and 2023" },
  { what: "Edusave Scholarship", where: "MOE", when: "2017 to 2019" },
  { what: "EAGLES, Student Leaders and Colours Awards", where: "Evergreen Secondary", when: "2019" },
];
