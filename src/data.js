/** Fictional sample only. Not the company, its founders, or its books. */

export const people = [
  { id: "rio", name: "Rio Vale", initials: "RV" },
  { id: "nia", name: "Nia Okonkwo", initials: "NO" },
  { id: "ellis", name: "Ellis Park", initials: "EP" },
  { id: "samir", name: "Samir Haddad", initials: "SH" },
];

export const clients = [
  { id: "northwind", name: "Northwind Radio", stage: "client" },
  { id: "kite", name: "Paper Kite", stage: "client" },
  { id: "lumen", name: "Lumen Ferry", stage: "lead" },
];

export const projects = [
  { id: "signal", clientId: "northwind", name: "Signal site", state: "In motion" },
  { id: "kiosk", clientId: "kite", name: "Kiosk flow", state: "In motion" },
  { id: "hello", clientId: "lumen", name: "First conversation", state: "Lead" },
];

export const tasks = [
  { id: "t1", projectId: "kiosk", title: "Sketch the empty state", assigneeId: "rio", state: "Open" },
  { id: "t2", projectId: "signal", title: "Check the contact form copy", assigneeId: "nia", state: "Open" },
  { id: "t3", projectId: "hello", title: "Answer the sample inquiry", assigneeId: "samir", state: "Open" },
  { id: "t4", projectId: "signal", title: "Note the sample login threat", assigneeId: "ellis", state: "Noted" },
];

export const files = [
  { id: "f1", projectId: "kiosk", name: "sample-brief.pdf" },
  { id: "f2", projectId: "signal", name: "sample-sitemap.pdf" },
];

export const contributions = [
  { id: "c1", personId: "rio", projectId: "kiosk", points: 5, note: "Sample count for sketches" },
  { id: "c2", personId: "nia", projectId: "signal", points: 8, note: "Sample count for build work" },
  { id: "c3", personId: "ellis", projectId: "signal", points: 2, note: "Sample count for a security pass" },
  { id: "c4", personId: "samir", projectId: "hello", points: 3, note: "Sample count for the introduction" },
  { id: "c5", personId: "rio", projectId: "signal", points: 1, note: "Sample count for a review" },
];

export const kinds = [
  ["payment", "Payment"],
  ["expense", "Expense"],
  ["reimbursement", "Reimbursement"],
  ["loan", "Loan"],
  ["capital", "Capital"],
  ["reserve", "Reserve"],
  ["distribution", "Distribution"],
];

function pair(cashMinor) {
  return [
    { label: "Cash", minor: cashMinor, role: "cash" },
    { label: "Opposite line (sample only)", minor: -cashMinor, role: "other" },
  ];
}

export const entries = [
  { id: "e1", date: "2026-11-02", kind: "payment", memo: "Sample payment for the Signal site", party: "Northwind Radio", cashMinor: 180000, lines: pair(180000) },
  { id: "e2", date: "2026-11-18", kind: "payment", memo: "Sample payment for the kiosk", party: "Paper Kite", cashMinor: 95000, lines: pair(95000) },
  { id: "e3", date: "2026-11-20", kind: "expense", memo: "Sample hosting bill", party: "Fictional host", cashMinor: -24000, lines: pair(-24000) },
  { id: "e4", date: "2026-11-21", kind: "expense", memo: "Sample paper and ink", party: "Fictional shop", cashMinor: -8000, lines: pair(-8000) },
  { id: "e5", date: "2026-12-01", kind: "reimbursement", memo: "Sample train fare", party: "Nia Okonkwo", cashMinor: -6400, lines: pair(-6400) },
  { id: "e6", date: "2026-12-02", kind: "loan", memo: "Sample loan from a founder to the company", party: "Ellis Park", cashMinor: 50000, lines: pair(50000) },
  { id: "e7", date: "2026-12-03", kind: "capital", memo: "Sample capital contributed", party: "Samir Haddad", cashMinor: 100000, lines: pair(100000) },
  { id: "e8", date: "2026-12-04", kind: "reserve", memo: "Sample amount labeled reserve", party: "The company", cashMinor: -20000, lines: pair(-20000) },
  { id: "e9", date: "2026-12-05", kind: "distribution", memo: "Sample distribution", party: "Four fictional founders", cashMinor: -15000, lines: pair(-15000) },
];

/** Open votes sit on Rio's sample desk. A hypothesis, not a rule. */
export const voteDeskId = "rio";

export const votes = [
  {
    id: "v1",
    state: "open",
    title: "Record the sample train fare?",
    body: "The fixture asks whether the reimbursement row should stand. This screen cannot post or reject it.",
    raisedBy: "nia",
    entryId: "e5",
  },
  {
    id: "v2",
    state: "open",
    title: "Keep the sample reserve row labeled reserve?",
    body: "A label in the sample. Not a reserve policy, a percentage, or a sweep of cash.",
    raisedBy: "ellis",
    entryId: "e8",
  },
  {
    id: "v3",
    state: "closed",
    outcome: "Written into the fixture as already closed, yes.",
    title: "Accept the fictional paper-and-ink expense",
    body: "History only. The outcome was authored with the sample. It cannot be changed from this screen.",
    raisedBy: "rio",
    entryId: "e4",
  },
];

export function person(id) {
  return people.find((p) => p.id === id) || null;
}

export function kindLabel(id) {
  return kinds.find((k) => k[0] === id)?.[1] || id;
}

export function client(id) {
  return clients.find((c) => c.id === id) || null;
}

export function project(id) {
  return projects.find((p) => p.id === id) || null;
}

export function entry(id) {
  return entries.find((e) => e.id === id) || null;
}

export function lineSum(row) {
  return row.lines.reduce((sum, line) => sum + line.minor, 0);
}

export function cashSum(rows) {
  return rows.reduce((sum, row) => sum + row.cashMinor, 0);
}

export function attention(personId) {
  const items = [];
  for (const vote of votes) {
    if (vote.state !== "open") continue;
    if (vote.raisedBy === personId) {
      items.push({
        id: `note-${vote.id}`,
        tone: "note",
        kicker: "Raised in the sample",
        title: vote.title,
        detail: "The raiser's desk does not offer a vote preview. That is a prototype hint on this screen, not an enforced control, because nothing is recorded.",
        page: "decisions",
        rest: [],
      });
    } else if (personId === voteDeskId) {
      items.push({
        id: `act-${vote.id}`,
        tone: "act",
        kicker: "Vote",
        title: vote.title,
        detail: "Opens a confirmation preview. The preview does not record a vote.",
        page: "decisions",
        rest: ["preview", vote.id],
      });
    }
  }
  for (const task of tasks) {
    if (task.assigneeId !== personId || task.state !== "Open") continue;
    items.push({
      id: `task-${task.id}`,
      tone: "act",
      kicker: "Task",
      title: task.title,
      detail: "Opens the sample job. There is no control to mark it done.",
      page: "work",
      rest: ["project", task.projectId],
    });
  }
  items.push({
    id: "news-e1",
    tone: "note",
    kicker: "News",
    title: "A sample payment from Northwind Radio is in the books",
    detail: "Informational. No action is attached.",
    page: "money",
    rest: ["entry", "e1"],
  });
  return items;
}

export function checkSample() {
  const problems = [];
  for (const row of entries) {
    if (lineSum(row) !== 0) problems.push(`${row.id} lines do not sum to 0`);
    const cash = row.lines.find((line) => line.role === "cash");
    if (!cash || cash.minor !== row.cashMinor) problems.push(`${row.id} cash line mismatch`);
  }
  const ids = new Set(entries.map((row) => row.id));
  for (const vote of votes) {
    if (!ids.has(vote.entryId)) problems.push(`${vote.id} missing entry`);
    if (!person(vote.raisedBy)) problems.push(`${vote.id} missing person`);
  }
  return problems;
}
