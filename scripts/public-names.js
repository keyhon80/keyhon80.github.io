// Names and wording the site always shows for some flight-plan nodes, whatever public-map.json says.
// public-map.json is exported from the private Command Center, where a node can keep its
// working name. Each export would otherwise bring that name back onto the public site, so
// these overrides run on every build (and in the dev server) instead of being edited by hand.
//
//   id: the node's "id" in public-map.json
//   title: the public title the site shows
//   label: optional shorter name for the star chart, where a long title runs into its neighbours
//   was: older titles to swap for the public one if they appear in a node's text
//   newId: a public id for the node, also used in every link to it (the old id can name a private tool)
//   text: the node's public text, in place of whatever the export says
//   status: the node's public status
//   addFeeds: links from this node that the site always shows, even if the export leaves them out

export const PUBLIC_NAMES = [
  {
    id: "bot",
    title: "Telegram Personal Assistant Bot",
    label: "Telegram bot",
    was: ["FlowState Bot", "FlowState bot"],
    text: "An always-on Claude agent on a free-tier cloud VM that sends my daily briefs over Telegram: a market digest, Singapore weather and air quality, and my plan for the day.",
  },
  {
    id: "itsa10but",
    newId: "applications",
    text: "I check every application against the job post with a résumé evidence checker that a friend built.",
    was: ["itsa10but"],
  },
  { id: "hackathons", addFeeds: ["writeups"] },
  // Descriptions brought in line with the rest of the site (29 Dec 2026).
  { id: "site", title: "keyhon.me", status: "active", text: "My portfolio at keyhon.me, built with Vue and hosted on GitHub Pages." },
  { id: "skating", text: "Leading the 20th SMUX Skating executive committee for 2027: planning the year and its events, running a member survey, and coaching new members." },
  { id: "ctf", text: "Regular practice, mostly forensics: steganography, memory dumps and malware analysis, on TryHackMe and in Singapore CTFs." },
  { id: "hackathons", text: "Singapore CTFs and hackathons, including TISC, CDDC, GreyCTF, the Delta Challenge, Vibe for Good and the MuleRun Ideathon." },
  { id: "writeups", text: "What I learn from CTF challenges and projects, written up on Medium." },
  { id: "github", text: "Public repos for my projects, including Heads Up and CareCompare, with setup guides and no secrets in the history." },
  { id: "advai", text: "Research and demos on attacking and defending AI systems. First up: notebooks for FGSM evasion attacks and label-flipping data poisoning, each paired with a defence." },
  { id: "internships", text: "Looking for a summer 2027 internship in security, AI or fintech engineering." },
];

export function applyPublicNames(json) {
  const map = JSON.parse(json);
  const nodes = Array.isArray(map) ? map : map.nodes || [];
  for (const rule of PUBLIC_NAMES) {
    for (const node of nodes) {
      if (!node || typeof node !== "object") continue;
      if (node.id === rule.id) {
        if (rule.title) node.title = rule.title;
        if (rule.label) node.label = rule.label;
        if (rule.text) node.text = rule.text;
        if (rule.status) node.status = rule.status;
        if (rule.newId) node.id = rule.newId;
        if (rule.addFeeds) {
          node.feeds = Array.isArray(node.feeds) ? node.feeds : [];
          for (const f of rule.addFeeds) if (!node.feeds.includes(f)) node.feeds.push(f);
        }
      }
      if (rule.newId && Array.isArray(node.feeds)) node.feeds = node.feeds.map((f) => (f === rule.id ? rule.newId : f));
      for (const key of ["title", "text"]) {
        if (typeof node[key] !== "string" || !rule.was) continue;
        for (const old of rule.was) node[key] = node[key].split(old).join(rule.title || "");
      }
    }
  }
  return JSON.stringify(map, null, 2) + "\n";
}
