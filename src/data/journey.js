// The journey, newest first. Each chapter can carry a photo of you during that activity:
// put the image in public/assets/photos/ and set photo.src. Empty src = no photo shown.
// planet: optional. Draws the chapter as a planet in the hero sky (assets/sky.js).
export const chapters = [
  {
    id: "j-skates",
    when: "2027",
    title: "President, SMUX Skating",
    org: "Singapore Management University",
    text: "Leading the 20th executive committee through weekly training, a skating handbook and the club's events, from Skatathon to inline floorball.",
    photo: { src: "", alt: "", slot: "You leading a club session or event" },
  },
  {
    id: "j-coach",
    when: "Dec 2026 to now",
    title: "Skate coach",
    org: "Part-time job",
    text: "Teaching beginners the foundations, from moving off to T-stops, and pitching each lesson at what the skater can reach next.",
    photo: { src: "", alt: "", slot: "You coaching a class" },
  },
  {
    id: "j-smu",
    when: "2026 to now",
    title: "BSc Information Systems",
    org: "Singapore Management University, SCIS",
    text: "Year 1. Aiming for security, AI and fintech engineering, and for Forward Deployed Engineering in the long run.",
    photo: { src: "", alt: "", slot: "You on campus" },
  },
  {
    id: "j-hack",
    when: "2026",
    title: "Hackathons",
    org: "Delta Challenge · Vibe for Good · MuleRun Ideathon",
    text: "Built Heads Up, a road-safety game you play with your head, and CareCompare, a healthcare cost checker that reached the Vibe for Good semi-finals. Placed 4th of 18 at the MuleRun Ideathon.",
    photo: { src: "", alt: "", slot: "Your team at one of the hackathons" },
  },
  {
    id: "ctf",
    when: "2023 to now",
    title: "Capture the flag",
    org: "TISC · CDDC · GreyCTF · TryHackMe",
    text: "A regular in Singapore CTFs, mostly forensics: steganography, memory dumps and malware analysis. TISC 2026 Level 4, CDDC 2024 finalist, TryHackMe Level 12.",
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
    title: "Vice-President, SP Skates and SP Mixed Martial Arts",
    org: "Singapore Polytechnic",
    text: "Ran the Skates Competition 2023 and the MMA AGM 2022, built the skates club's website, and co-ran a bonding camp across clubs.",
    photo: { src: "", alt: "", slot: "You at the Skates Competition 2023" },
  },
  {
    id: "j-sp",
    when: "2020 to 2024",
    title: "Diploma in Infocomm Security Management",
    org: "Singapore Polytechnic",
    text: "GPA 3.71, with the Edusave Certificate of Academic Achievement in 2022 and 2023.",
    photo: { src: "", alt: "", slot: "You at Singapore Polytechnic" },
  },
];

// Shown in one line under the journey.
export const earlier = [
  { when: "Aug to Oct 2022", what: "Retail Associate, Nike IMM" },
  { when: "2014 to 2019", what: "Evergreen Secondary School, GCE 'O' and 'N' Levels" },
];
