// The journey, newest first. Each chapter can carry a photo of you during that activity:
// put the image in public/assets/photos/ and set photo.src. Empty src = no photo shown.
// planet: optional. Draws the chapter as a planet in the hero sky (assets/sky.js).
export const chapters = [
  {
    id: "j-smux",
    when: "2027",
    title: "President, SMUX Skating",
    org: "Singapore Management University",
    text: "Leading the 20th executive committee for 2027. I put together the work year plan and its five events, including Skatathon, ran a member survey on pricing, events and merchandise, started an inventory log for the club's equipment, and coach new members at training sessions. I also work with the training and safety team on a handbook for new members.",
    photo: { src: "", alt: "", slot: "You leading a committee meeting or club event" },
  },
  {
    id: "j-smu",
    when: "2026 to now",
    title: "BSc Information Systems",
    org: "Singapore Management University, SCIS",
    text: "Year 1. I'm working towards security, AI and fintech engineering.",
    photo: { src: "", alt: "", slot: "You on campus" },
  },
  {
    id: "j-hack",
    when: "2026",
    title: "Hackathons",
    org: "Delta Challenge · Vibe for Good · MuleRun Ideathon",
    text: "Built Heads Up, a road-safety game you play with your head, for the Delta Challenge, and CareCompare, a healthcare cost checker, for Vibe for Good. Pitched an AI agent monitor at the MuleRun Ideathon.",
    photo: { src: "", alt: "", slot: "Your team at one of the hackathons" },
  },
  {
    id: "ctf",
    when: "2023 to now",
    title: "Capture the flag",
    org: "TISC · CDDC · GreyCTF · TryHackMe",
    text: "I compete in Singapore CTFs, mostly on forensics: steganography, memory dumps and malware analysis. I write up what I learn on Medium.",
    links: [
      { href: "https://medium.com/@thamkeyhon", label: "Writeups on Medium" },
      { href: "https://tryhackme.com/p/Keyhon", label: "TryHackMe" },
    ],
    planet: { name: "CTF log", color: "#5fd0c8", orbit: 7, size: 6 },
    photo: { src: "", alt: "", slot: "You at a CTF event" },
  },
  {
    id: "j-eps",
    when: "Sep 2023 to Feb 2024",
    title: "Digital Workplace and Cyber-Security Intern",
    org: "Eastern Pacific Shipping",
    text: "Six months on the defensive side: monitoring system baselines, tracing threats with SOCRadar and Microsoft EDR tools, and evaluating new security solutions.",
    photo: { src: "", alt: "", slot: "You at the internship" },
  },
  {
    id: "j-spclubs",
    when: "Apr 2022 to Apr 2023",
    title: "Vice-President, SP Mixed Martial Arts",
    org: "Singapore Polytechnic",
    text: "Handled the club's administration, organised and ran the Annual General Meeting 2022, and helped run a bonding camp with other clubs.",
    photo: { src: "", alt: "", slot: "You at an SP Mixed Martial Arts event" },
  },
  {
    id: "j-sp",
    when: "2020 to 2024",
    title: "Diploma in Infocomm Security Management",
    org: "Singapore Polytechnic",
    text: "Where I first studied cyber security. For our final-year project, my team built AI Network Watcher, which detects network intrusions with machine learning, and I presented it at STANDCON 2024.",
    photo: { src: "", alt: "", slot: "You at Singapore Polytechnic" },
  },
];

// Shown in one line under the journey.
export const earlier = [
  { when: "Aug to Oct 2022", what: "Retail Associate, Nike IMM" },
  { when: "2014 to 2019", what: "Evergreen Secondary School, GCE 'O' and 'N' Levels" },
];
