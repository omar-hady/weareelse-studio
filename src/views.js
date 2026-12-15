import {
  attention,
  cashSum,
  client,
  contributions,
  entries,
  files,
  kinds,
  kindLabel,
  people,
  person,
  project,
  projects,
  tasks,
  voteDeskId,
  votes,
  entry,
  lineSum,
} from "./data.js";
import { esc, formatDate, formatMarks } from "./format.js";
import { href, hrefLens } from "./route.js";

const NAV = [
  ["now", "Now"],
  ["work", "Work"],
  ["people", "People"],
  ["money", "Money"],
  ["decisions", "Decisions"],
];

function canonical(page) {
  return { today: "now", jobs: "work", books: "money", votes: "decisions" }[page] || page;
}

function spark() {
  return `<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#e6ff00" stroke="#1a1a1a" stroke-width="2" stroke-linejoin="round" d="M12 1.2 14.4 9.6 22.8 12 14.4 14.4 12 22.8 9.6 14.4 1.2 12 9.6 9.6Z"/></svg>`;
}

function wordmark(className) {
  return `<img class="${className}" src="brand/wordmark.svg" alt="we are else.">`;
}

function lensOf(route) {
  if (route.lens && person(route.lens)) return route.lens;
  if (route.page === "person" && person(route.rest[0])) return route.rest[0];
  return "rio";
}

function pointsFor(personId) {
  return contributions.filter((row) => row.personId === personId).reduce((sum, row) => sum + row.points, 0);
}

export function render(route) {
  const view = { ...route, page: canonical(route.page) };
  if (view.page === "door" || view.page === "") return door();
  const pages = { now, work, people: peopleIndex, person: personPage, money, decisions };
  const screen = pages[view.page];
  if (!screen) {
    return shell(view, `<section class="card"><h1>That page is not in the prototype.</h1><p><a class="pill is-on" href="${href(view, "now")}">Back to Now</a></p></section>`);
  }
  return shell(view, screen(view));
}

function shell(route, main) {
  const lens = lensOf(route);
  const section = route.page === "person" ? "people" : route.page;
  const links = NAV.map(([page, label]) => {
    const on = section === page;
    return `<a class="nav-link ${on ? "is-on" : ""}" href="${href(route, page)}" ${on ? 'aria-current="page"' : ""}>${on ? spark() : `<span class="nav-dot" aria-hidden="true"></span>`}<span>${esc(label)}</span></a>`;
  }).join("");
  const crew = people.map((member) => {
    const on = member.id === lens;
    return `<a class="face ${on ? "is-on" : ""}" href="${hrefLens(member.id, "now")}" aria-pressed="${on}" title="${esc(member.name)}, fictional">${esc(member.initials)}</a>`;
  }).join("");
  return `
    <div class="app">
      <div class="scrim" data-close-menu></div>
      <aside class="sidebar">
        <a class="brand-link" href="${href(route, "now")}">${wordmark("logo")}</a>
        <nav class="rail" aria-label="Primary">${links}</nav>
        <div class="scrap" aria-hidden="true">
          <span class="scrap-check"></span>
          ${spark()}
          <span class="scrap-pill">Build</span>
          <span class="scrap-blob"></span>
        </div>
        <div class="lens">
          <p class="eyebrow">Desk lens</p>
          <div class="crew" role="group" aria-label="Fictional desk lens">${crew}</div>
          <p class="quiet">${esc(person(lens).name)}. Not a sign-in.</p>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <button class="menu" type="button" data-menu aria-label="Open navigation">Menu</button>
          <a class="brand-link" href="${href(route, "now")}">${wordmark("logo logo-bar")}</a>
        </header>
        <p class="truth">Prototype only. The door did not sign anyone in. Figures are fictional sample marks.</p>
        <div class="stage">${main}</div>
      </div>
    </div>`;
}

function door() {
  return `
    <div class="door">
      <div class="checker checker-door" aria-hidden="true"></div>
      <div class="blob blob-violet blob-door" aria-hidden="true"></div>
      <div class="door-inner">
        <p class="stack" aria-label="Design, build, secure">
          <span>Design</span><span class="stack-lime">Build</span><span class="stack-violet">Secure</span>
        </p>
        ${wordmark("door-logo")}
        <p class="door-kicker">Private internal workspace</p>
        <h1>For the people of WE ARE ELSE. only.</h1>
        <form class="door-card" id="door-form">
          <label>Work email
            <input name="email" type="email" autocomplete="off" placeholder="name@example.test">
          </label>
          <label>Password
            <input name="password" type="password" autocomplete="new-password">
          </label>
          <button class="pill is-on door-go" type="submit">Step inside</button>
          <p class="fine">This door is a prototype. The fields are not checked. The password is discarded in the browser and never stored. Stepping inside does not create an account, a session, or an identity.</p>
        </form>
      </div>
    </div>`;
}

function now(route) {
  const lens = lensOf(route);
  const who = person(lens);
  const clear = route.rest[0] === "clear";
  const items = clear ? [] : attention(lens);
  const acts = items.filter((item) => item.tone === "act");
  const notes = items.filter((item) => item.tone === "note");
  const openVotes = votes.filter((vote) => vote.state === "open");
  const net = cashSum(entries);
  const next = openVotes.find((vote) => vote.raisedBy !== lens) || openVotes[0];
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Now · fictional desk</p>
        <h1>Today, as ${esc(who.name)}</h1>
      </div>
      <div class="switch" role="group" aria-label="Queue preview">
        <a class="pill ${clear ? "" : "is-on"}" href="${href(route, "now")}" aria-pressed="${!clear}">Sample queue</a>
        <a class="pill ${clear ? "is-on" : ""}" href="${href(route, "now", "clear")}" aria-pressed="${clear}">Clear day</a>
      </div>
    </header>
    <section class="strip" aria-label="Summary">
      ${metric("On this desk", clear ? "0" : String(acts.length), "lime")}
      ${metric("Open decisions", String(openVotes.length), "white")}
      ${metric("Jobs in motion", String(projects.length), "white")}
      ${metric("Sample net", formatMarks(net), "paper")}
    </section>
    <div class="dash">
      <section class="card">
        <header class="card-head">
          <h2>Needs a person</h2>
          ${spark()}
        </header>
        ${clear ? `<div class="empty"><h3>Nothing is waiting.</h3><p>The sample queue is hidden. A quiet desk is a real outcome.</p><a class="pill" href="${href(route, "now")}">Show the sample queue</a></div>` : `
          ${acts.length ? itemList(route, acts) : `<p class="quiet">Nothing on ${esc(who.name)}'s sample desk needs a decision or a task.</p>`}
          <h3 class="subhead">For the record</h3>
          ${notes.length ? itemList(route, notes) : `<p class="quiet">No news in this sample.</p>`}
        `}
      </section>
      <div class="stack-col">
        <section class="card card-money">
          <header class="card-head"><h2>Money</h2><a class="text-link" href="${href(route, "money")}">Open books</a></header>
          <div class="mini-sums">
            <p><span>In</span><strong>${esc(formatMarks(cashSum(entries.filter((row) => row.cashMinor > 0))))}</strong></p>
            <p><span>Out</span><strong>${esc(formatMarks(cashSum(entries.filter((row) => row.cashMinor < 0))))}</strong></p>
            <p><span>Net</span><strong>${esc(formatMarks(net))}</strong></p>
          </div>
          <p class="footnote">Sums of the sample cash column. Not an editable balance.</p>
        </section>
        <section class="card card-decide">
          <p class="eyebrow">Next decision</p>
          ${next ? `<h2>${esc(next.title)}</h2><p>${esc(next.body)}</p>${next.raisedBy === lens
            ? `<p class="quiet">Raised in the sample by ${esc(who.name)}. This desk does not offer that person a vote preview.</p><a class="pill" href="${href(route, "decisions")}">See decisions</a>`
            : `<a class="pill is-on" href="${href(route, "decisions", "preview", next.id)}">Preview a yes</a>`}` : `<p class="quiet">No open decision in the sample.</p>`}
        </section>
      </div>
    </div>
    <section class="card">
      <header class="card-head"><h2>Recent activity</h2><span class="tag">Sample</span></header>
      <ul class="activity">${[...entries].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((row) => `
        <li><a href="${href(route, "money", "entry", row.id)}"><span>${esc(formatDate(row.date))}</span><strong>${esc(kindLabel(row.kind))}</strong><em>${esc(row.memo)}</em><b>${esc(formatMarks(row.cashMinor))}</b></a></li>
      `).join("")}</ul>
    </section>`;
}

function metric(label, value, tone) {
  return `<article class="metric metric-${tone}"><span>${esc(label)}</span><strong>${esc(value)}</strong></article>`;
}

function itemList(route, items) {
  return `<ul class="queue">${items.map((item) => `
    <li><a class="queue-card" href="${href(route, item.page, ...item.rest)}">
      <span class="tag ${item.tone === "act" ? "tag-act" : "tag-note"}">${item.tone === "act" ? "Act" : "Note"}</span>
      <span class="tag">${esc(item.kicker)}</span>
      <span class="queue-copy"><strong>${esc(item.title)}</strong><small>${esc(item.detail)}</small></span>
    </a></li>`).join("")}</ul>`;
}

function work(route) {
  const filter = ["lead", "client", "paused"].includes(route.rest[0]) ? route.rest[0] : "all";
  const openId = route.rest[0] === "project" ? route.rest[1] : null;
  const fileId = route.rest[2] === "file" ? route.rest[3] : null;
  const visible = projects.filter((item) => {
    if (filter === "all") return true;
    if (filter === "paused") return false;
    return client(item.clientId).stage === filter;
  });
  const filters = [["all", "All"], ["client", "Clients"], ["lead", "Leads"], ["paused", "Paused"]];
  const leads = clients.filter((item) => item.stage === "lead").length;
  const activeClients = clients.filter((item) => item.stage === "client").length;
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Work · fictional</p>
        <h1>Jobs</h1>
        <p class="lede">Leads, clients, projects, tasks, and file names stay together so we can see whether they need to split.</p>
      </div>
    </header>
    <section class="strip" aria-label="Work summary">
      ${metric("Clients", String(activeClients), "lime")}
      ${metric("Leads", String(leads), "white")}
      ${metric("Open tasks", String(tasks.filter((task) => task.state === "Open").length), "white")}
      ${metric("Named files", String(files.length), "paper")}
    </section>
    <div class="switch" role="group" aria-label="Work filter">
      ${filters.map(([id, label]) => `<a class="pill ${filter === id && !openId ? "is-on" : ""}" href="${id === "all" ? href(route, "work") : href(route, "work", id)}" aria-pressed="${filter === id && !openId}">${esc(label)}</a>`).join("")}
    </div>
    ${visible.length === 0 ? `<section class="card empty"><h2>No paused work in the sample.</h2><p>The filter is real. The fixture has no paused project.</p></section>` : openId && project(openId) ? `
      <div class="dash">
        <div class="card-grid one">${visible.map((item) => jobCard(route, item, item.id === openId)).join("")}</div>
        <aside class="card">${jobDetail(route, project(openId), fileId)}</aside>
      </div>` : `<div class="card-grid">${visible.map((item) => jobCard(route, item, false)).join("")}</div>`}
  `;
}

function jobCard(route, item, on) {
  const company = client(item.clientId);
  const count = tasks.filter((task) => task.projectId === item.id).length;
  return `<a class="job-card ${on ? "is-selected" : ""}" href="${href(route, "work", "project", item.id)}" ${on ? 'aria-current="true"' : ""}>
    <span class="tag">${esc(company.stage)}</span>
    <h3>${esc(item.name)}</h3>
    <p>${esc(company.name)}</p>
    <p class="quiet">${esc(item.state)} · ${count} sample task${count === 1 ? "" : "s"}</p>
  </a>`;
}

function jobDetail(route, item, fileId) {
  const company = client(item.clientId);
  const jobTasks = tasks.filter((task) => task.projectId === item.id);
  const jobFiles = files.filter((file) => file.projectId === item.id);
  const shown = jobFiles.find((file) => file.id === fileId);
  return `
    <p class="eyebrow">${esc(company.stage)} · fictional</p>
    <h2>${esc(item.name)}</h2>
    <p>${esc(company.name)}. ${esc(item.state)}.</p>
    <h3>Tasks</h3>
    <ul class="plain">${jobTasks.map((task) => `<li><strong>${esc(task.title)}</strong><br><span class="quiet">${esc(person(task.assigneeId).name)} · ${esc(task.state)}</span></li>`).join("")}</ul>
    <h3>Files</h3>
    ${jobFiles.length ? `<ul class="plain">${jobFiles.map((file) => `<li><a href="${href(route, "work", "project", item.id, "file", file.id)}">${esc(file.name)}</a></li>`).join("")}</ul>` : `<p class="quiet">No sample file on this job.</p>`}
    ${shown ? `<div class="preview-box"><p class="eyebrow">File preview</p><p><strong>${esc(shown.name)}</strong></p><p>Prototype. No file is stored, and nothing will download.</p><a class="pill" href="${href(route, "work", "project", item.id)}">Close preview</a></div>` : ""}`;
}

function peopleIndex(route) {
  const total = contributions.reduce((sum, row) => sum + row.points, 0);
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">People · fictional</p>
        <h1>Four sample founders</h1>
        <p class="lede">Contribution counts live with the person. They are not pay, and no rate is applied.</p>
      </div>
    </header>
    <section class="strip" aria-label="People summary">
      ${metric("People", String(people.length), "lime")}
      ${metric("Sample points", String(total), "paper")}
      ${metric("Records", String(contributions.length), "white")}
      ${metric("Open tasks", String(tasks.filter((task) => task.state === "Open").length), "white")}
    </section>
    <div class="card-grid">
      ${people.map((member) => `
        <a class="job-card" href="${href(route, "person", member.id)}">
          <span class="face static-face">${esc(member.initials)}</span>
          <h3>${esc(member.name)}</h3>
          <p class="quiet">${pointsFor(member.id)} sample points · sum of their records</p>
        </a>`).join("")}
    </div>`;
}

function personPage(route) {
  const who = person(route.rest[0]);
  if (!who) return `<section class="card"><h1>That person is not in the sample.</h1></section>`;
  const rows = contributions.filter((row) => row.personId === who.id);
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">People · fictional</p>
        <h1>${esc(who.name)}</h1>
        <p class="lede">A founder in the sample, not a signed-in user. The point total is the sum of the rows below.</p>
      </div>
      <a class="pill" href="${href(route, "people")}">All four</a>
    </header>
    <section class="strip">
      ${metric("Sample points", String(pointsFor(who.id)), "lime")}
      ${metric("Records", String(rows.length), "white")}
    </section>
    <section class="card">
      <ul class="queue">${rows.map((row) => {
        const job = project(row.projectId);
        return `<li><a class="queue-card" href="${hrefLens(who.id, "work", "project", job.id)}">
          <span class="tag tag-act">${row.points}</span>
          <span class="queue-copy"><strong>${esc(job.name)}</strong><small>${esc(row.note)}</small></span>
        </a></li>`;
      }).join("")}</ul>
      <p><a class="pill is-on" href="${hrefLens(who.id, "now")}">See this desk</a></p>
    </section>`;
}

function money(route) {
  const kind = route.rest[0] === "kind" ? route.rest[1] : "all";
  const openId = route.rest[0] === "entry" ? route.rest[1] : null;
  const preview = route.rest[2] === "preview";
  const activeKind = kinds.some((item) => item[0] === kind) ? kind : "all";
  const rows = activeKind === "all" ? entries : entries.filter((row) => row.kind === activeKind);
  const net = cashSum(rows);
  const inbound = cashSum(rows.filter((row) => row.cashMinor > 0));
  const outbound = cashSum(rows.filter((row) => row.cashMinor < 0));
  const current = entry(openId);
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Money · fictional sample marks</p>
        <h1>Movements</h1>
        <p class="lede">Payments, expenses, reimbursements, loans, capital, reserve, and distributions stay in separate rows. Totals are the sum of the cash column.</p>
      </div>
    </header>
    <div class="switch wrap" role="group" aria-label="Movement type">
      <a class="pill ${activeKind === "all" ? "is-on" : ""}" href="${href(route, "money")}" aria-pressed="${activeKind === "all"}">All</a>
      ${kinds.map(([id, label]) => `<a class="pill ${activeKind === id ? "is-on" : ""}" href="${href(route, "money", "kind", id)}" aria-pressed="${activeKind === id}">${esc(label)}</a>`).join("")}
    </div>
    <section class="strip" aria-live="polite">
      ${metric("Rows", String(rows.length), "white")}
      ${metric("In", formatMarks(inbound), "lime")}
      ${metric("Out", formatMarks(outbound), "white")}
      ${metric("Net of this list", formatMarks(net), "paper")}
    </section>
    <p class="footnote">Net = in + out, from the visible sample rows. Filter the list and the net changes because it is calculated, not typed.</p>
    <div class="dash">
      <div class="card table-card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Type</th><th>What happened</th><th>With</th><th class="num">Cash</th></tr></thead>
            <tbody>
              ${rows.map((row) => {
                const on = row.id === openId;
                return `<tr class="${on ? "is-selected" : ""}">${["date", "kind", "memo", "party", "cash"].map((key) => {
                  const text = key === "date" ? formatDate(row.date) : key === "kind" ? kindLabel(row.kind) : key === "cash" ? formatMarks(row.cashMinor) : row[key];
                  const cls = key === "cash" ? "num" : "";
                  return `<td class="${cls}"><a href="${href(route, "money", "entry", row.id)}">${esc(text)}</a></td>`;
                }).join("")}</tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <aside class="card">
        ${current ? entryDetail(route, current) : `<h2>Select a row</h2><p class="quiet">The lines sit here. The net above does not depend on opening a row.</p>`}
      </aside>
    </div>
    ${preview && current ? reversalDialog(route, current) : ""}`;
}

function entryDetail(route, row) {
  const sum = lineSum(row);
  return `
    <p class="eyebrow">${esc(kindLabel(row.kind))} · sample</p>
    <h2>${esc(row.memo)}</h2>
    <p>${esc(formatDate(row.date))} · ${esc(row.party)}</p>
    <table class="lines">
      <thead><tr><th>Line</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${row.lines.map((line) => `<tr><td>${esc(line.label)}</td><td class="num">${esc(formatMarks(line.minor))}</td></tr>`).join("")}
        <tr class="sum-row"><td>Lines sum to</td><td class="num">${esc(formatMarks(sum))}</td></tr>
      </tbody>
    </table>
    <p class="footnote">The lines sum to zero. That illustrates a balanced entry. It is not an approved chart of accounts.</p>
    <a class="pill" href="${href(route, "money", "entry", row.id, "preview")}">Preview a reversal</a>`;
}

function reversalDialog(route, row) {
  return dialog("Reversal preview", `<p>If this were the real books, a reversal would be a new entry pointing at <strong>${esc(row.memo)}</strong>. The original row would stay. This preview does not create that entry.</p><p>Nothing is posted, stored, or sent.</p>`, href(route, "money", "entry", row.id));
}

function decisions(route) {
  const previewId = route.rest[0] === "preview" ? route.rest[1] : null;
  const open = votes.filter((vote) => vote.state === "open");
  const closed = votes.filter((vote) => vote.state === "closed");
  const current = votes.find((vote) => vote.id === previewId && vote.state === "open");
  const lead = open[0];
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Decisions · fictional</p>
        <h1>Votes</h1>
        <p class="lede">A decision is not a number. History in the fixture cannot be edited.</p>
      </div>
    </header>
    <section class="strip">
      ${metric("Open", String(open.length), "lime")}
      ${metric("In the fixture", String(closed.length), "paper")}
    </section>
    <section class="card card-decide">
      <p class="eyebrow">Next decision</p>
      <h2>${esc(lead.title)}</h2>
      <p>${esc(lead.body)} Raised in the sample by ${esc(person(lead.raisedBy).name)}.</p>
      <div class="row-actions">
        <a class="pill is-on" href="${href(route, "decisions", "preview", lead.id)}">Preview a yes</a>
        <a class="text-link" href="${href(route, "money", "entry", lead.entryId)}">See the sample row</a>
      </div>
    </section>
    <section class="card">
      <h2>Also open</h2>
      <ul class="queue">${open.filter((vote) => vote.id !== lead.id).map((vote) => `
        <li class="queue-card static">
          <span class="tag tag-act">Open</span>
          <span class="queue-copy">
            <strong>${esc(vote.title)}</strong>
            <small>${esc(vote.body)}</small>
            <span class="row-actions"><a class="pill" href="${href(route, "decisions", "preview", vote.id)}">Preview a yes</a></span>
          </span>
        </li>`).join("") || `<li class="quiet">No other open item in the sample.</li>`}</ul>
    </section>
    <section class="card">
      <h2>Already in the fixture</h2>
      <ul class="queue">${closed.map((vote) => `
        <li class="queue-card static">
          <span class="tag">History</span>
          <span class="queue-copy"><strong>${esc(vote.title)}</strong><small>${esc(vote.outcome)} Raised by ${esc(person(vote.raisedBy).name)}.</small></span>
        </li>`).join("")}</ul>
    </section>
    ${current ? dialog("Vote preview", `<p><strong>${esc(current.title)}</strong></p><p>A future desk would record one vote per person and would refuse a vote from ${esc(person(current.raisedBy).name)}, who raised it in this sample. This prototype does not record a yes, a no, or a refusal.</p><p>Nothing is stored.</p>`, href(route, "decisions")) : ""}`;
}

function dialog(title, body, closeHref) {
  return `
    <div class="backdrop">
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <p class="eyebrow">Prototype preview</p>
        <h2 id="dialog-title">${esc(title)}</h2>
        ${body}
        <a class="pill is-on" href="${closeHref}">Close preview</a>
      </div>
    </div>`;
}
