// The Library page: browse, search, save, research and place ideas on a day.
const LIB_STAGES = ["Saved", "Researching", "Ready", "Made"];
// saved as one record, in a kind the sign-in already syncs
const getLibrary = () => ({ id: "art-library", kind: "art_ideas", stage: {}, notes: {}, day: {}, own: [], ...(items["art-library"] || {}) });
// the day an idea is on: your own choice first, then the one its script is built on
const libDay = (L, id) => L.day[id] || ((window.ART_NOTES?.days || []).findIndex((d) => d.concept?.id === id) + 1);
const libCats = () => [...window.ART_LIBRARY.cats, ["own", "Added by me"]];
const libAll = () => [...getLibrary().own.map((o) => ({ ...o, cat: "own" })), ...window.ART_LIBRARY.items];
const libCatName = (id) => (libCats().find(([c]) => c === id) || [])[1] || "";
const libState = { q: "", cat: "all", stage: "all" };
const libFold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").toLowerCase();

function libMatches() {
  const L = getLibrary(), words = libFold(libState.q).split(/\s+/).filter(Boolean);
  return libAll().filter((it) => (libState.cat === "all" || it.cat === libState.cat)
    && (libState.stage === "all" || L.stage[it.id] === libState.stage)
    && words.every((w) => libFold([it.name, it.from, it.what, it.ask, libCatName(it.cat), L.notes[it.id]].join(" ")).includes(w)));
}
function libCards() {
  const L = getLibrary(), list = libMatches();
  if (!list.length) return `<p class="muted">Nothing here yet. Try another word or clear the filters.</p>`;
  return list.map((it) => `<button class="glass lib-card" data-open="${esc(it.id)}">
    <span class="lib-top"><span class="small muted">${esc(libCatName(it.cat))}</span>${L.stage[it.id] ? `<em class="tag ${L.stage[it.id] === "Saved" ? "" : "alt"}">${esc(L.stage[it.id])}</em>` : ""}</span>
    <b>${esc(it.name)}</b>
    ${it.from ? `<span class="small muted">${esc(it.from)}</span>` : ""}
    <span class="lib-what">${esc(it.what)}</span>
    ${it.ask ? `<span class="lib-ask">${esc(it.ask)}</span>` : ""}
    ${libDay(L, it.id) ? `<span class="small">On day ${pad(libDay(L, it.id))}</span>` : ""}
  </button>`).join("");
}
function viewLibrary() {
  const L = getLibrary(), all = libAll(), count = (f) => all.filter(f).length;
  const chip = (kind, val, label, n) => `<button class="chip ${libState[kind] === val ? "on" : ""}" data-${kind}="${val}" aria-pressed="${libState[kind] === val}">${label} <span class="lib-n">${n}</span></button>`;
  return `
  <header class="hero">
    <p class="mono kicker">Library</p>
    <h1>Things worth <em>wondering</em> about.</h1>
    <p class="lede">${all.length} ideas from philosophy, science, art, books, myths and cultures all over the world. Find one that pulls you in, go and read everything about it, then paint it.</p>
  </header>
  <section class="glass card lib-tools">
    <div class="lib-search"><input id="lib-q" placeholder="Search for anything: time, Japan, dreams…" aria-label="Search the library" value="${esc(libState.q)}"><button class="btn" id="lib-random">Surprise me</button></div>
    <div class="lib-chips">${chip("cat", "all", "Everything", all.length)}${libCats().map(([id, n]) => { const c = count((i) => i.cat === id); return c ? chip("cat", id, n, c) : ""; }).join("")}</div>
    <div class="lib-chips">${chip("stage", "all", "Any stage", all.length)}${LIB_STAGES.map((s) => chip("stage", s, s, count((i) => L.stage[i.id] === s))).join("")}</div>
    <details class="lib-add"><summary>Add your own</summary>
      <form id="lib-form"><input name="name" placeholder="What is it?" aria-label="Name" required><input name="what" placeholder="What's it about?" aria-label="What it's about"><input name="ask" placeholder="What does it make you wonder?" aria-label="The question it asks"><button class="btn">Add</button></form>
    </details>
  </section>
  <p class="small muted" id="lib-count" aria-live="polite"></p>
  <div class="lib-grid" id="lib-grid"></div>
  <dialog id="lib-dialog" class="glass lib-dialog" aria-labelledby="lib-title"></dialog>`;
}
function openLibraryItem(id) {
  const it = libAll().find((i) => i.id === id), L = getLibrary(), dlg = $("#lib-dialog");
  if (!it) return;
  const wiki = `https://en.wikipedia.org/w/index.php?title=Special:Search&go=Go&search=${encodeURIComponent(it.wiki || it.name)}`;
  const about = `${it.name} ${it.from && it.cat !== "cultures" ? it.from : ""}`.trim();
  const ext = (url, t) => `<a class="btn ghost" href="${url}" target="_blank" rel="noopener">${t}</a>`;
  dlg.innerHTML = `
    <div class="card-head"><span class="small muted">${esc(libCatName(it.cat))}</span><button class="btn ghost small-btn" id="lib-close">Close</button></div>
    <h2 id="lib-title">${esc(it.name)}</h2>
    ${it.from ? `<p class="small muted">${esc(it.from)}</p>` : ""}
    <p>${esc(it.what)}</p>
    ${it.ask ? `<p class="lib-ask big">${esc(it.ask)}</p>` : ""}
    ${it.care ? `<p class="fact small"><b>Worth knowing:</b> ${esc(it.care)}</p>` : ""}
    <div class="lib-links">${ext(wiki, "Wikipedia")}${ext(`https://www.youtube.com/results?search_query=${encodeURIComponent(about)}`, "YouTube")}${ext(`https://www.google.com/search?q=${encodeURIComponent(about)}`, "Google")}</div>
    <p class="small muted lib-label">Where you're at</p>
    <div class="lib-chips">${LIB_STAGES.map((s) => `<button class="chip ${L.stage[id] === s ? "on" : ""}" data-set="${s}" aria-pressed="${L.stage[id] === s}">${s}</button>`).join("")}</div>
    <label class="lib-label small muted" for="lib-day">Use it on a day</label>
    <select id="lib-day"><option value="">Not placed yet</option>${Array.from({ length: TOTAL }, (_, i) => getDay(i + 1)).map((d) => `<option value="${d.n}" ${libDay(L, id) === d.n ? "selected" : ""}>Day ${pad(d.n)} · ${esc(d.place || d.title)}</option>`).join("")}</select>
    <label class="lib-label small muted" for="lib-note">My research</label>
    <textarea id="lib-note" rows="6" placeholder="What you've found, what surprised you, what you still don't get…">${esc(L.notes[id] || "")}</textarea>
    ${it.cat === "own" ? `<button class="btn ghost small-btn" id="lib-remove">Remove this idea</button>` : ""}`;
  const mark = () => { if (L.stage[id] === undefined) L.stage[id] = "Saved"; };
  const chips = () => $$("[data-set]", dlg).forEach((b) => { const on = L.stage[id] === b.dataset.set; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  $("#lib-close").addEventListener("click", () => dlg.close());
  $$("[data-set]", dlg).forEach((b) => b.addEventListener("click", () => { if (L.stage[id] === b.dataset.set) delete L.stage[id]; else L.stage[id] = b.dataset.set; chips(); put(L, true); }));
  $("#lib-day").addEventListener("change", (e) => { if (e.target.value) { L.day[id] = +e.target.value; mark(); } else delete L.day[id]; chips(); put(L, true); });
  $("#lib-note").addEventListener("input", (e) => { if (e.target.value.trim()) { L.notes[id] = e.target.value; if (!L.stage[id] || L.stage[id] === "Saved") L.stage[id] = "Researching"; } else delete L.notes[id]; chips(); put(L); });
  $("#lib-remove")?.addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Press again to remove it and its notes"; return; }
    L.own = L.own.filter((o) => o.id !== id); delete L.stage[id]; delete L.notes[id]; delete L.day[id]; put(L, true); dlg.close();
  });
  dlg.showModal(); dlg.scrollTop = 0;
}
function bindLibrary() {
  const draw = () => { const n = libMatches().length; $("#lib-grid").innerHTML = libCards(); $("#lib-count").textContent = `Showing ${n} ${n === 1 ? "idea" : "ideas"}`; };
  draw();
  $("#lib-q").addEventListener("input", (e) => { libState.q = e.target.value; draw(); });
  for (const k of ["cat", "stage"]) $$(`.lib-tools [data-${k}]`).forEach((b) => b.addEventListener("click", () => { libState[k] = b.dataset[k]; rerender(); }));
  $("#lib-grid").addEventListener("click", (e) => { const c = e.target.closest("[data-open]"); if (c) openLibraryItem(c.dataset.open); });
  $("#lib-random").addEventListener("click", () => { const L = getLibrary(), pool = libMatches(), fresh = pool.filter((i) => !L.stage[i.id]), from = fresh.length ? fresh : pool; if (from.length) openLibraryItem(from[Math.floor(Math.random() * from.length)].id); });
  $("#lib-dialog").addEventListener("close", () => rerender());
  $("#lib-dialog").addEventListener("click", (e) => { if (e.target.id === "lib-dialog") e.target.close(); });
  $("#lib-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target), v = (k) => String(f.get(k) || "").trim(), L = getLibrary();
    if (!v("name")) return;
    const id = "own-" + uid();
    L.own = [{ id, name: v("name"), from: "", what: v("what"), ask: v("ask") }, ...L.own]; L.stage[id] = "Saved"; put(L, true);
    Object.assign(libState, { q: "", cat: "own", stage: "all" }); rerender();
  });
}
// Ideas placed on a day, shown on that day's page
function libraryForDay(n) {
  const L = getLibrary(), list = libAll().filter((i) => libDay(L, i.id) === n && !(L.day[i.id] === undefined && !L.notes[i.id]));
  return list.length ? `<div class="from-lib"><span class="mono kicker">From the library</span>${list.map((i) => `<p class="small"><b>${esc(i.name)}.</b> ${esc(i.what)}${L.notes[i.id] ? `<br><span class="muted">${esc(L.notes[i.id])}</span>` : ""}</p>`).join("")}</div>` : "";
}
