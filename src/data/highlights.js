// The highlights you see first as you scroll, in this order. Reorder the list to change the story.
//
// rail:   the short name in the side rail.
// figure: the big word or number. count: animate it up from 0 (numbers only).
// photo:  put the image in public/assets/photos/ and set src to "/assets/photos/<file>.jpg".
//         Leave src empty and the highlight shows without a photo. "slot" says which photo goes there.
export const highlights = [
  {
    id: "gpa",
    rail: "GPA",
    figure: "3.71",
    count: { to: 3.71, decimals: 2 },
    kicker: "Diploma GPA · Singapore Polytechnic",
    title: "Infocomm Security Management, 2020 to 2024",
    text: "Graduated with a 3.71 cumulative GPA, and received the Edusave Certificate of Academic Achievement in 2022 and again in 2023.",
    color: "#7fd6ff",
    photo: { src: "", alt: "", slot: "You at your Singapore Polytechnic graduation" },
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
    id: "cddc",
    rail: "CDDC",
    figure: "Finalist",
    kicker: "CDDC 2024 · DSTA",
    title: "Capture the flag finals with Team Ban Mian",
    text: "Reached the finals of DSTA's CDDC in 2024, and went back to compete again in 2026. Forensics is my specialty.",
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
    id: "skates",
    rail: "SMUX Skating",
    figure: "President",
    kicker: "SMUX Skating · 2027",
    title: "Elected with the most votes",
    text: "Voted onto the 20th SMUX Skating executive committee with the highest number of votes, then chosen as president for the 2027 term. I've been skating for ten years.",
    color: "#f08cc6",
    photo: { src: "", alt: "", slot: "You skating, or with the club" },
  },
  {
    id: "tisc",
    rail: "TISC",
    figure: "Level 4",
    kicker: "TISC 2026 · CSIT",
    title: "The InfoSecurity Challenge",
    text: "Reached Level 4 of CSIT's yearly capture-the-flag challenge, solving each level to unlock the next.",
    color: "#ff8a78",
    photo: { src: "", alt: "", slot: "A screenshot of your TISC progress, or you working on it" },
  },
];

// Smaller wins, listed under the highlights.
export const alsoAwards = [
  { what: "Semi-finalist", where: "Vibe for Good hackathon, with CareCompare", when: "2026" },
  { what: "1st runner-up", where: "SP S.E.E.D Code League", when: "2021" },
  { what: "Magnet Certified Forensic Examiner", where: "Magnet Forensics", when: "2023" },
  { what: "Edusave Scholarship", where: "MOE", when: "2017 to 2019" },
  { what: "EAGLES, Student Leaders and Colours Awards", where: "Evergreen Secondary", when: "2019" },
];
