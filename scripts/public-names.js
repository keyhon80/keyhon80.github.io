// Names the site always shows for some flight-plan nodes, whatever public-map.json says.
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

export const PUBLIC_NAMES = [
  { id: "bot", title: "Telegram Personal Assistant Bot", label: "Telegram bot", was: ["FlowState Bot", "FlowState bot"] },
  {
    id: "itsa10but",
    newId: "applications",
    text: "I check every application against the job post with a résumé evidence checker that a friend built.",
    was: ["itsa10but"],
  },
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
        if (rule.newId) node.id = rule.newId;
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
