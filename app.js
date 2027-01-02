// 30 Days of Art planner. One video per day: a deeper thought, a painting that evokes it, a personal connection.
// The starting plan lives in data.js. Everything you edit saves in this browser straight away,
// and in Supabase (table brand_items, kinds art_day / art_ideas / art_shop / art_series) once you're signed in.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D = window.ART_DEFAULTS;
const TOTAL = 30;
const STATUSES = ["Not started", "Planned", "Painted", "Framed", "Filmed"];
const KINDS = ["art_day", "art_ideas", "art_shop", "art_series"];
const pad = (n) => String(n).padStart(2, "0");
const dayId = (n) => "art-day-" + pad(n);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const chapterOf = (n) => D.chapters.find((c) => n >= c.from && n <= c.to)?.name || "";

// ---------- storage ----------
const STORE_KEY = "art-series-v1";
const sync = { sb: null, user: null };
let items = load();
// Days that have traded places (2 Jan 2027): first 1 and 4, then 5 and 11. Anything saved before a trade moves with its painting, once.
// Records carry order, the number of the last trade they've been through, so they're never moved twice.
const TRADES = [{ 1: 4, 4: 1 }, { 5: 11, 11: 5 }], ORDER = TRADES.length + 1;
const nowOn = (n, order) => TRADES.slice((order || 1) - 1).reduce((at, t) => t[at] || at, n);
function reorder(map) {
  const out = { ...map }, moved = [];
  const old = (it) => it && (it.order || 1) < ORDER;
  const days = [1, 4, 5, 11].map((n) => map[dayId(n)]).filter((it) => old(it) && nowOn(+it.id.slice(-2), it.order) !== +it.id.slice(-2));
  for (const it of days) delete out[it.id];
  for (const it of days) {
    const n = nowOn(+it.id.slice(-2), it.order), id = dayId(n), there = out[id];
    if (there && (there.updated || "") >= (it.updated || "")) continue;
    out[id] = { ...it, id, n, order: ORDER }; moved.push(id);
  }
  const ideas = map["art-ideas"], lib = map["art-library"];
  if (old(ideas)) { out["art-ideas"] = { ...ideas, order: ORDER, list: (ideas.list || []).map((i) => ({ ...i, day: nowOn(i.day, ideas.order) })) }; moved.push("art-ideas"); }
  if (old(lib)) { out["art-library"] = { ...lib, order: ORDER, day: Object.fromEntries(Object.entries(lib.day || {}).map(([k, v]) => [k, nowOn(v, lib.order)])) }; moved.push("art-library"); }
  return { map: out, moved };
}
{ const r = reorder(items); if (r.moved.length) { items = r.map; saveLocal(); } }
function load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; } }
function saveLocal() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(items)); return true; }
  catch {
    // browser storage is full of photos: keep the text here, the photos stay in Supabase when signed in
    try {
      const lite = Object.fromEntries(Object.entries(items).map(([k, v]) => [k, v.images ? { ...v, images: v.images.map((im) => (im.src?.startsWith("data:") ? { ...im, src: "", cloudOnly: true } : im)) } : v]));
      localStorage.setItem(STORE_KEY, JSON.stringify(lite));
    } catch { /* storage unavailable */ }
    return false;
  }
}

function getDay(n) {
  const saved = items[dayId(n)] || {};
  const seed = (window.ART_DAYS || [])[n - 1] || {};
  const look = (window.ART_DAY_STYLES || [])[n - 1] || {};
  const pics = ((window.ART_DAY_IMAGES || [])[n - 1] || []).map((im, i) => ({ id: "ex" + n + "-" + i, ...im }));
  const d = {
    id: dayId(n), kind: "art_day", n,
    title: "", when: "", story: "", feeling: "", themes: [], thought: "", scene: "", takeaway: "",
    talk: "", status: "Not started",
    ...seed, themes: [...(seed.themes || [])],
    style: look.style || "", how: look.how || "", materials: [...(look.materials || [])], images: pics,
    ...saved,
  };
  // the first version of the planner was style-first; those style picks are dropped, the rest is kept
  if (saved.style && !saved.v2) { d.style = ""; d.how = ""; d.materials = []; }
  // a day saved before the drafted styles and example images existed picks them up where its own are still empty
  if (!saved.v3) {
    if (!d.style) d.style = look.style || "";
    if (!d.how) d.how = look.how || "";
    if (!d.materials.length) d.materials = [...(look.materials || [])];
    if (!d.images.length) d.images = pics;
  }
  // a rewritten draft (higher rev) replaces that day's drafted text and example images, keeping your style, status and notes
  if (seed.rev && (saved.rev || 0) < seed.rev) {
    for (const k of ["title", "story", "feeling", "scene", "thought", "takeaway"]) d[k] = seed[k] ?? d[k];
    d.themes = [...(seed.themes || d.themes)];
    d.images = [...pics, ...d.images.filter((im) => !String(im.id).startsWith("ex"))];
    d.rev = seed.rev;
  }
  if (look.rev && (saved.styleRev || 0) < look.rev) {
    d.style = look.style; d.how = look.how; d.materials = [...(look.materials || [])];
    d.images = [...pics, ...d.images.filter((im) => !String(im.id).startsWith("ex"))];
    d.styleRev = look.rev;
  }
  // people in places: swaps in the new painting for the day, and keeps the painting plan that was there before
  const P = window.ART_PLACES, place = P?.days[n - 1];
  const PEOPLE = "\n\nThe people: once it's dry, paint them small and dark with your finest brush or a fine paint pen.";
  const people = PEOPLE + " Keep the outline crisp: hair, hands, the fold of a jacket.";
  const placeRev = place?.rev || P?.rev;
  if (place && (!place.rev || place.prev) && saved.placeRev === 1 && P.rev > 1) {
    // same painting, new look: only wording you haven't changed yourself is updated
    const was = place.was || place;
    if (d.style === was.style) d.style = place.style;
    if (d.how === was.how + PEOPLE) d.how = place.how + people;
    if (JSON.stringify(d.materials) === JSON.stringify(P.prevMaterials)) d.materials = [...P.materials, ...(place.extra || [])];
    d.placeRev = placeRev;
  } else if (place?.prev && saved.placeRev && saved.placeRev < placeRev) {
    // same idea, reworked picture: the picture always changes, the wording only where you haven't edited it
    const old = place.prev, hows = [old.how + people, old.how + PEOPLE, (place.was?.how || "") + PEOPLE];
    if (d.scene === old.scene) d.scene = place.scene;
    if (d.colours === old.colours) d.colours = place.colours;
    if (hows.includes(d.how)) d.how = place.how + people;
    d.images = [{ id: "place" + n, src: place.src }, ...d.images.filter((im) => !/^(ex|place)/.test(String(im.id)))];
    d.placeRev = placeRev;
  } else if (place && (saved.placeRev || 0) < placeRev) {
    if (!d.placeRev && d.scene) d.before = { scene: d.scene, style: d.style, how: d.how, materials: d.materials, images: d.images.filter((im) => String(im.id).startsWith("ex")) };
    d.place = place.name; d.scene = place.scene; d.question = place.question;
    d.style = place.style; d.how = place.how + people;
    d.colours = place.colours; d.materials = [...P.materials, ...(place.extra || [])];
    d.images = [{ id: "place" + n, src: place.src }, ...d.images.filter((im) => !/^(ex|place)/.test(String(im.id)))];
    if (n === 28) d.images.push({ id: "place28b", src: "img/day28-striding-edge.jpg" });
    d.placeRev = placeRev;
  }
  // voiceover notes written to the Playbook: handed out once per rev, and whatever was there before is kept on the page
  const N = window.ART_NOTES, note = N?.days[n - 1];
  const rev = note?.rev || N?.rev;
  if (note?.replace && (saved.notesRev || 0) < note.replace) {
    // a whole new topic for this day: the script that was here moves to "Your earlier notes"
    const was = saved.notesRev ? { hook: saved.hook || "", thought: saved.thought || "", ending: saved.ending || "" } : note.parked;
    d.notesBefore = [...(d.notesBefore || []), was];
    for (const k of ["hook", "thought", "ending", "takeaway"]) d[k] = note[k];
    Object.assign(d, note.set);
    d.notesRev = rev;
  } else if (note && saved.notesRev && saved.notesRev < rev) {
    // reworded since: swap it only if the words are still the ones handed out, so your own edits stay put
    for (const k of ["hook", "thought", "ending"]) if ((note.was || []).some((w) => w[k] === d[k])) d[k] = note[k];
    d.notesRev = rev;
  } else if (note && !saved.notesRev) {
    if ((d.thought || "").trim()) d.notesBefore = [...(d.notesBefore || []), { hook: d.hook || "", thought: d.thought, ending: d.ending || "" }];
    d.hook = note.hook; d.thought = note.thought; d.ending = note.ending;
    d.notesRev = rev;
  }
  if (note?.takeaway && [].concat(note.takeawayWas).includes(d.takeaway)) d.takeaway = note.takeaway;
  d.hook ||= ""; d.ending ||= "";
  d.v2 = true; d.v3 = true;
  return d;
}
const getIdeas = () => ({ id: "art-ideas", kind: "art_ideas", list: D.ideas.map((text, i) => ({ id: "seed" + i, text, day: 0 })), ...(items["art-ideas"] || {}) });
const getShop = () => ({ id: "art-shop", kind: "art_shop", got: {}, notes: {}, extraKit: [], ...(items["art-shop"] || {}) });
const getSeries = () => ({ id: "art-series", kind: "art_series", concept: "", arc: "", filming: "", buying: "", ...(items["art-series"] || {}) });

const pending = {};
function put(it, now = false) {
  it.updated = new Date().toISOString();
  it.order = ORDER;
  items[it.id] = it;
  const okLocal = saveLocal();
  setSync("Saving", false);
  clearTimeout(pending[it.id]);
  const push = async () => {
    if (!sync.sb || !sync.user) { setSync(okLocal ? "Saved on this device" : "Storage full: sign in to keep photos", okLocal); return; }
    // a copy missing photos (trimmed for space) waits for loadCloud to merge it, so photos are never overwritten
    if ((items[it.id].images || []).some((im) => im.cloudOnly)) { setSync("Syncing", false); return; }
    const { error } = await sync.sb.from("brand_items").upsert({ id: it.id, kind: it.kind, data: items[it.id], updated_at: it.updated }, { onConflict: "id" });
    setSync(error ? "Sync failed, saved here" : "Saved", !error);
  };
  if (now) push(); else pending[it.id] = setTimeout(push, 700);
}

async function loadCloud() {
  const { data: rows, error } = await sync.sb.from("brand_items").select("id, data, updated_at").in("kind", KINDS);
  if (error) { setSync("Sync failed, saved here", false); return; }
  const cloud = {};
  for (const r of rows) cloud[r.id] = r.data;
  const re = reorder(cloud);
  for (const k of Object.keys(cloud)) delete cloud[k];
  Object.assign(cloud, re.map);
  const up = Object.values(items).filter((it) => KINDS.includes(it.kind) && (!cloud[it.id] || (it.updated || "") > (cloud[it.id].updated || "")));
  for (const id of re.moved) if (!up.some((it) => it.id === id)) up.push(cloud[id]);
  // a copy whose photos were trimmed for space keeps its newer text but takes the photos from the cloud
  const safe = up.map((it) => (it.images || []).some((im) => im.cloudOnly)
    ? { ...it, images: cloud[it.id]?.images || it.images.filter((im) => !im.cloudOnly) }
    : it);
  if (safe.length) {
    await sync.sb.from("brand_items").upsert(safe.map((it) => ({ id: it.id, kind: it.kind, data: it, updated_at: it.updated || new Date().toISOString() })), { onConflict: "id" });
    for (const it of safe) cloud[it.id] = it;
  }
  items = cloud;
  saveLocal();
  setSync("Saved", true);
}
function setSync(text, ok) { const s = $("#sync-status"); if (!s) return; s.textContent = text; s.classList.toggle("ok", !!ok); }
async function initSync() {
  const cfg = window.ART_CONFIG || {};
  const lib = window.supabase;
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !lib?.createClient) return;
  const btn = $("#sync-btn");
  btn.hidden = false;
  sync.sb = lib.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  const onAuth = async (session) => {
    sync.user = session?.user || null;
    btn.textContent = sync.user ? "Sign out" : "Sign in";
    if (sync.user) { setSync("Syncing", false); await loadCloud(); } else setSync("Saved on this device", false);
    route();
  };
  const { data: s } = await sync.sb.auth.getSession();
  await onAuth(s.session);
  sync.sb.auth.onAuthStateChange((_e, session) => { if ((session?.user?.id || null) !== (sync.user?.id || null)) onAuth(session); });
  btn.addEventListener("click", async () => { if (sync.user) await sync.sb.auth.signOut(); else { $("#login-msg").textContent = ""; $("#login").showModal(); } });
  $("#login-cancel").addEventListener("click", () => $("#login").close());
  $("#login-form").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const msg = $("#login-msg");
    msg.textContent = "Sending...";
    const { error } = await sync.sb.auth.signInWithOtp({ email: $("#login-email").value.trim(), options: { emailRedirectTo: location.origin + location.pathname } });
    msg.textContent = error ? "Couldn't send the link: " + error.message : "Check your email for the sign-in link.";
  });
}

// ---------- images ----------
// Photos are shrunk to a sensible size before saving, so 30 mood boards stay light.
async function toDataUrl(blob, max = 1100) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  } finally { URL.revokeObjectURL(url); }
}
// An image dragged from another site: keep a copy when the site allows it, otherwise keep its link.
async function fromUrl(src) {
  try {
    const r = await fetch(src, { mode: "cors" });
    if (!r.ok) throw new Error();
    const b = await r.blob();
    if (!b.type.startsWith("image/")) throw new Error();
    return await toDataUrl(b);
  } catch { return src; }
}
function urlsFromDrop(dt) {
  const html = dt.getData("text/html");
  if (html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const srcs = $$("img", doc).map((i) => i.getAttribute("src")).filter((s) => s && /^https:\/\//.test(s));
    if (srcs.length) return srcs.slice(0, 1);
  }
  const list = (dt.getData("text/uri-list") || dt.getData("text/plain") || "").split("\n").map((s) => s.trim()).filter((s) => /^https:\/\//.test(s));
  return list.slice(0, 1);
}

// ---------- shared bits ----------
const statusPill = (s) => `<span class="pill s-${STATUSES.indexOf(s)}">${esc(s)}</span>`;
function autoGrow(el) { el.style.height = "auto"; el.style.height = el.scrollHeight + 2 + "px"; }
function field(key, label, value, placeholder, rows = 3) {
  return `<label class="field">${label ? `<span class="mono kicker">${esc(label)}</span>` : ""}<textarea data-key="${key}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
}
function allMaterials() {
  const map = new Map();
  for (let n = 1; n <= TOTAL; n++) for (const m of getDay(n).materials) {
    const k = m.trim(); if (!k) continue;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(n);
  }
  return map;
}
function bindTextareas(obj, save) {
  $$("textarea[data-key], input[data-key]").forEach((el) => {
    if (el.tagName === "TEXTAREA") autoGrow(el);
    el.addEventListener("input", () => { obj[el.dataset.key] = el.value; if (el.tagName === "TEXTAREA") autoGrow(el); save(); });
  });
}

// ---------- overview ----------
function viewHome() {
  const days = Array.from({ length: TOTAL }, (_, i) => getDay(i + 1));
  const stat = (n, label) => `<div class="glass stat"><b>${n}<small>/${TOTAL}</small></b><span>${label}</span></div>`;
  const tile = (d) => {
    const cover = d.images.find((im) => im.src);
    return `<a class="glass tile" href="#/day/${d.n}">
      <div class="thumb">${cover ? `<img src="${esc(cover.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="num">${pad(d.n)}</span>`}</div>
      <div class="tile-body">
        <div class="tile-top"><span class="mono">Day ${pad(d.n)}</span>${statusPill(d.status)}</div>
        <h3 class="${d.title ? "" : "muted"}">${esc(d.title || "Topic not chosen")}</h3>
        <p class="small muted">${esc(d.place || d.style || "Style not chosen")}</p>
      </div>
    </a>`;
  };
  return `
  <header class="hero">
    <p class="mono kicker">Planning · 30 days, 30 paintings, 30 thoughts</p>
    <h1>Getting my <em>spark</em> back.</h1>
    <p class="lede">One painting a day. Each one starts with an idea worth wondering about, from philosophy, science and cultures all over the world, painted as tiny people in big places.</p>
    <div class="stats">
      ${stat(days.filter((d) => d.scene.trim()).length, "Paintings planned")}
      ${stat(days.filter((d) => (d.question || "").trim()).length, "Questions asked")}
      ${stat(days.filter((d) => STATUSES.indexOf(d.status) >= 2).length, "Painted")}
    </div>
  </header>
  ${D.chapters.map((c) => `
    <section class="chapter">
      <div class="chapter-head"><h2>${esc(c.name)}</h2><span class="mono muted">Day ${pad(c.from)}${c.to > c.from ? "–" + pad(c.to) : ""}</span></div>
      <div class="grid">${days.filter((d) => d.n >= c.from && d.n <= c.to).map(tile).join("")}</div>
    </section>`).join("")}`;
}

// ---------- a day ----------
const WORDS = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split(" ");
const inWords = (n) => n < 20 ? WORDS[n] : (n === 30 ? "Thirty" : "Twenty" + (n % 20 ? "-" + WORDS[n % 20].toLowerCase() : ""));
const signOff = (n) => n === TOTAL ? "That's thirty." : `That's ${inWords(n).toLowerCase()}. ${inWords(TOTAL - n)} to go.`;
function viewDay(n) {
  const d = getDay(n);
  const { fact, dig, concept } = window.ART_NOTES?.days[n - 1] || {};
  const prev = n > 1 ? `<a class="btn ghost" href="#/day/${n - 1}">← Day ${pad(n - 1)}</a>` : `<span></span>`;
  const next = n < TOTAL ? `<a class="btn ghost" href="#/day/${n + 1}">Day ${pad(n + 1)} →</a>` : `<span></span>`;
  return `
  <div class="daynav">${prev}<a class="btn ghost" href="#/">All 30</a>${next}</div>
  <header class="hero day-hero">
    <p class="mono kicker">Day ${pad(n)} of ${TOTAL} · ${esc(chapterOf(n))}</p>
    <textarea class="title-input" data-key="title" rows="1" placeholder="Name the topic" aria-label="Topic">${esc(d.title)}</textarea>
    ${concept ? `<p class="concept">${concept.name.toLowerCase() === d.title.trim().toLowerCase() ? "" : `<b>${esc(concept.name)}</b> · `}${esc(concept.from)}</p>` : ""}
    <div class="status-row">${STATUSES.map((s) => `<button class="chip ${s === d.status ? "on" : ""}" data-status="${esc(s)}">${esc(s)}</button>`).join("")}<a class="btn film-btn" href="#/paint/${n}">Paint this one →</a><a class="btn ghost" href="#/shoot/${n}">Film this one</a></div>
  </header>
  <div class="cols">
    <div class="col">
      <section class="glass card">
        ${d.place ? `<h3 class="place">${esc(d.place)}</h3>` : ""}
        ${field("scene", "The painting", d.scene, "What's on the board? Foreground, background, colours, light. It doesn't have to show the memory literally, just the feeling.", 3)}
        ${field("question", "The question it asks", d.question || "", "One question people take away. It can be the hook for the reel too.", 1)}
        ${field("story", "Personal connection", d.story, "The memory, place or time this comes from. How it felt then, and how it compares to now.", 3)}
        ${field("feeling", "The feeling", d.feeling, "Free, safe, excited, proud, completely present…", 1)}
      </section>
      <section class="glass card">
        <div class="card-head"><span class="mono kicker">The voiceover</span><a class="small" href="#/playbook">Playbook →</a></div>
        <div class="themes">${D.themes.map((t) => `<button class="chip ${d.themes.includes(t) ? "on" : ""}" data-theme="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        ${libraryForDay(n)}
        <div class="hook-field">${field("hook", "Opening line", d.hook, "The first thing they hear. It should make sense to a stranger.", 1)}</div>
        ${field("thought", "Talking points", d.thought, "The idea in a line or two, then you, then the question. Ask it, never answer it.", 8)}
        ${fact ? `<p class="fact small"><b>If you say this bit:</b> ${esc(fact.text)} <a href="${esc(fact.url)}" target="_blank" rel="noopener">Source</a></p>` : ""}
        ${dig ? `<details class="dig"><summary class="mono kicker">${esc(dig.title)}</summary><p class="small">${esc(dig.note)}</p><ul class="pb-list">${dig.ask.map((q) => `<li>${esc(q)}</li>`).join("")}</ul><dl>${dig.points.map(([t, x]) => `<dt>${esc(t)}</dt><dd>${esc(x)}</dd>`).join("")}</dl><p class="small">${dig.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p></details>` : ""}
        ${field("ending", "Last line", d.ending, "Leave the thought a little open. Don't ask for a comment.", 1)}
        <p class="signoff small muted">Then sign off: "${signOff(n)}"</p>
        ${field("takeaway", "The question underneath", d.takeaway, "What you're really curious about here. Keep it in mind while you talk.", 1)}
        ${field("talk", "My own notes", d.talk, "Anything else: stories to tell, lines that came to you, links to other days.", 3)}
        ${d.notesBefore?.length ? `<details class="old-notes"><summary class="mono kicker">Your earlier notes</summary>${d.notesBefore.map((b) => `<p class="small">${esc([b.hook, b.thought, b.ending].filter(Boolean).join("\n\n"))}</p>`).join("")}</details>` : ""}
      </section>
    </div>
    <div class="col">
      <section class="glass card">
        <div class="card-head"><span class="mono kicker">Style · technique</span><a class="small" href="#/styles">All 30 →</a></div>
        <input class="style-input" data-key="style" value="${esc(d.style)}" placeholder="Type the style or technique" aria-label="Style">
        <div class="pad-top">${field("how", "How it's done", d.how, "How this technique works, step by step.", 3)}</div>
        <p class="small"><a href="#/paint/${n}">Full step-by-step guide →</a></p>
        ${field("colours", "Colours", d.colours || "", "The tubes you need for this one.", 1)}
      </section>
      <section class="glass card">
        <div class="card-head"><span class="mono kicker">Mood board</span><span class="small muted">${d.images.length} image${d.images.length === 1 ? "" : "s"}</span></div>
        <div class="drop" id="drop" tabindex="0">
          <p><b>Drag images here</b> from Pinterest, Google or your desktop.</p>
          <p class="small muted">Old family photos work well too. Or copy an image and press Ctrl/Cmd+V.</p>
          <div class="row center">
            <label class="btn ghost small-btn">Upload<input type="file" id="file" accept="image/*" multiple hidden></label>
            <button class="btn ghost small-btn" id="add-url">Paste link</button>
          </div>
        </div>
        <div class="board">${d.images.map((im) => `<figure data-img="${esc(im.id)}">${im.src ? `<img src="${esc(im.src)}" data-credit="${esc(im.credit || "")}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="missing small muted">Sign in to see this photo</div>`}<button class="x" data-del="${esc(im.id)}" aria-label="Remove image">×</button></figure>`).join("")}</div>
      </section>
      <section class="glass card">
        <div class="card-head"><span class="mono kicker">Materials for this one</span><a class="small" href="#/materials">Full list →</a></div>
        <p class="small muted">On top of the everyday kit (paints, brushes, knife, gesso, boards).</p>
        <ul class="mats">${d.materials.map((m, i) => `<li><span>${esc(m)}</span><button class="x inline" data-mat="${i}" aria-label="Remove">×</button></li>`).join("") || `<li class="muted small">Nothing extra yet.</li>`}</ul>
        <form class="add-row" id="add-mat"><input placeholder="Add a material" aria-label="Add a material"><button class="btn small-btn">Add</button></form>
      </section>
      ${d.before ? `<details class="glass card"><summary class="mono kicker">The earlier idea</summary>
        <p class="pad-top">${esc(d.before.scene)}</p><p class="small muted pad-top"><b>${esc(d.before.style)}</b> ${esc(d.before.how)}</p>
        ${d.before.images?.length ? `<div class="board">${d.before.images.map((im) => `<figure><img src="${esc(im.src)}" data-credit="${esc(im.credit || "")}" alt="" loading="lazy" referrerpolicy="no-referrer"></figure>`).join("")}</div>` : ""}</details>` : ""}
    </div>
  </div>`;
}

function bindDay(n) {
  const d = getDay(n);
  const save = (now) => put(d, now);
  bindTextareas(d, save);
  $$("[data-status]").forEach((b) => b.addEventListener("click", () => { d.status = b.dataset.status; save(true); $$("[data-status]").forEach((x) => x.classList.toggle("on", x === b)); }));
  $$("[data-theme]").forEach((b) => b.addEventListener("click", () => {
    const t = b.dataset.theme;
    d.themes = d.themes.includes(t) ? d.themes.filter((x) => x !== t) : [...d.themes, t];
    b.classList.toggle("on"); save(true);
  }));

  $("#add-mat").addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", e.target).value.trim(); if (!v) return; d.materials.push(v); save(true); rerender(); });
  $$("[data-mat]").forEach((b) => b.addEventListener("click", () => { d.materials.splice(+b.dataset.mat, 1); save(true); rerender(); }));
  $$("[data-del]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); d.images = d.images.filter((im) => im.id !== b.dataset.del); save(true); rerender(); }));
  $$(".board img").forEach((im) => im.addEventListener("click", () => {
    const lb = $("#lightbox");
    $("img", lb).src = im.src;
    const c = $("#lb-credit", lb);
    c.hidden = !im.dataset.credit; c.href = im.dataset.credit || "#";
    lb.showModal();
  }));

  const addImages = async (srcs) => {
    $("#drop").classList.add("busy");
    for (const s of srcs) { const src = await s; if (src) d.images.push({ id: uid(), src }); }
    save(true); rerender();
  };
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith("image/"));
    if (files.length) return addImages(files.map((f) => toDataUrl(f)));
    const urls = urlsFromDrop(e.dataTransfer);
    if (urls.length) addImages(urls.map(fromUrl));
  });
  $("#file").addEventListener("change", (e) => addImages([...e.target.files].map((f) => toDataUrl(f))));
  $("#add-url").addEventListener("click", () => {
    const u = prompt("Paste an image link (starts with https://)");
    if (u && /^https:\/\//.test(u.trim())) addImages([fromUrl(u.trim())]);
  });
  pasteHandler = (e) => {
    if (e.target.closest("textarea, input")) return;
    const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith("image/"));
    if (files.length) { e.preventDefault(); addImages(files.map((f) => toDataUrl(f))); return; }
    const t = (e.clipboardData?.getData("text/plain") || "").trim();
    if (/^https:\/\/\S+$/.test(t)) { e.preventDefault(); addImages([fromUrl(t)]); }
  };
}

// ---------- memory ideas ----------
function viewIdeas() {
  const ideas = getIdeas();
  const open = ideas.list.filter((i) => !i.day);
  const used = ideas.list.filter((i) => i.day).sort((a, b) => a.day - b.day);
  const dayOpts = (cur) => `<option value="0">Use for day…</option>` + Array.from({ length: TOTAL }, (_, k) => k + 1)
    .map((n) => { const t = getDay(n).title; return `<option value="${n}" ${n === cur ? "selected" : ""}>Day ${pad(n)} · ${esc(chapterOf(n))}${t ? " · " + esc(t.slice(0, 30)) : ""}</option>`; }).join("");
  const row = (i) => `<li>
    <textarea data-idea="${esc(i.id)}" rows="1" aria-label="Memory idea">${esc(i.text)}</textarea>
    <select data-assign="${esc(i.id)}" aria-label="Use for day">${dayOpts(i.day)}</select>
    ${i.day ? `<a class="btn ghost small-btn" href="#/day/${i.day}">Open</a>` : ""}
    <button class="x inline" data-drop-idea="${esc(i.id)}" aria-label="Remove">×</button>
  </li>`;
  return `
  <header class="hero">
    <p class="mono kicker">Brain dump</p>
    <h1>Every idea, <em>written down</em> first.</h1>
    <p class="lede">Thoughts, memories, feelings, places. Anything that could become a painting. Swap them into a day whenever one feels stronger than what's there.</p>
  </header>
  <section class="glass card">
    <form class="add-row" id="add-idea"><input placeholder="A thought, memory or feeling… (press Enter to add)" aria-label="Add an idea"><button class="btn small-btn">Add</button></form>
    <p class="small muted pad-top">Prompts: when did you last feel completely alive? What did you love as a kid before anyone told you what it was for? What small thing still makes you happy? What do you believe now that you didn't a year ago? What would you tell someone your age who's lost their spark?</p>
  </section>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Not placed yet</span><span class="small muted">${open.length}</span></div>
    <ul class="ideas">${open.map(row).join("") || `<li class="muted small">Nothing waiting. Add more above.</li>`}</ul>
  </section>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Placed on a day</span><span class="small muted">${used.length}/${TOTAL}</span></div>
    <ul class="ideas">${used.map(row).join("") || `<li class="muted small">None yet.</li>`}</ul>
  </section>`;
}
function bindIdeas() {
  const ideas = getIdeas();
  const find = (id) => ideas.list.find((i) => i.id === id);
  $("#add-idea").addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", e.target).value.trim(); if (!v) return; ideas.list.push({ id: uid(), text: v, day: 0 }); put(ideas, true); rerender(); $("#add-idea input").focus(); });
  $$("[data-idea]").forEach((t) => { autoGrow(t); t.addEventListener("input", () => { find(t.dataset.idea).text = t.value; autoGrow(t); put(ideas); }); });
  $$("[data-drop-idea]").forEach((b) => b.addEventListener("click", () => { ideas.list = ideas.list.filter((i) => i.id !== b.dataset.dropIdea); put(ideas, true); rerender(); }));
  $$("[data-assign]").forEach((s) => s.addEventListener("change", () => {
    const idea = find(s.dataset.assign);
    const n = +s.value;
    idea.day = n;
    if (n) {
      // one memory per day: free up any other idea on that day, and name the day after the memory if it has no name yet
      for (const o of ideas.list) if (o !== idea && o.day === n) o.day = 0;
      const d = getDay(n);
      if (!d.title.trim()) { d.title = idea.text; put(d, true); }
    }
    put(ideas, true); rerender();
  }));
}

// ---------- styles ----------
function viewStyles() {
  const days = Array.from({ length: TOTAL }, (_, i) => getDay(i + 1));
  const counts = {};
  for (const d of days) if (d.style.trim()) counts[d.style.trim().toLowerCase()] = (counts[d.style.trim().toLowerCase()] || 0) + 1;
  const repeats = Object.values(counts).filter((c) => c > 1).length;
  return `
  <header class="hero">
    <p class="mono kicker">Styles</p>
    <h1>A knife, a brush, <em>30 ways</em> to use them.</h1>
    <p class="lede">How each painting is made. Knife for anything solid, soft brush for anything that moves, tiny detailed people on top. How you mix the two is what keeps all 30 different. Change any of them on its day page.</p>
    <div class="stats"><div class="glass stat"><b>${Object.keys(counts).length}<small>/${TOTAL}</small></b><span>Different ways</span></div>${repeats ? `<div class="glass stat"><b>${repeats}</b><span>Used more than once</span></div>` : ""}</div>
  </header>
  ${D.chapters.map((c) => `<section class="chapter">
    <div class="chapter-head"><h2>${esc(c.name)}</h2><span class="mono muted">Day ${pad(c.from)}${c.to > c.from ? "–" + pad(c.to) : ""}</span></div>
    <div class="style-grid">${days.filter((d) => d.n >= c.from && d.n <= c.to).map((d) => `<a class="glass card style-card" href="#/day/${d.n}">
      <span class="mono kicker">Day ${pad(d.n)} · ${esc(d.title)}</span>
      <h3>${esc(d.style || "Not chosen")}${counts[d.style.trim().toLowerCase()] > 1 ? ` <span class="pill s-2">Repeated</span>` : ""}</h3><p class="small">${esc(d.how)}</p>
    </a>`).join("")}</div>
  </section>`).join("")}`;
}

// ---------- materials ----------
function viewMaterials() {
  const shop = getShop();
  const map = allMaterials();
  const row = (name, days, removable = false) => `<li class="${shop.got[name] ? "got" : ""}">
    <label class="check"><input type="checkbox" data-got="${esc(name)}" ${shop.got[name] ? "checked" : ""}><span>${esc(name)}</span></label>
    ${days ? `<span class="mono days">${days.length > 6 ? days.length + " days" : "Day " + days.map(pad).join(", ")}</span>` : "<span></span>"}
    <input class="note" data-note="${esc(name)}" value="${esc(shop.notes[name] || "")}" placeholder="Price, shop or link">
    ${removable ? `<button class="x inline" data-unkit="${esc(name)}" aria-label="Remove">×</button>` : ""}
  </li>`;
  const sorted = [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const names = [...D.kit, ...shop.extraKit, ...sorted.map((x) => x[0]), ...D.frames];
  const got = names.filter((nm) => shop.got[nm]).length;
  return `
  <header class="hero">
    <p class="mono kicker">Materials</p>
    <h1>Everything you <em>need</em>, in one list.</h1>
    <p class="lede">Built from every day's page, so it grows as you pick styles. Tick things off as you buy them.</p>
    <div class="stats"><div class="glass stat"><b>${got}<small>/${names.length}</small></b><span>Got</span></div></div>
  </header>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Everyday kit</span></div>
    <ul class="shop">${D.kit.map((k) => row(k)).join("")}${shop.extraKit.map((k) => row(k, null, true)).join("")}</ul>
    <form class="add-row" id="add-kit"><input placeholder="Add to the everyday kit" aria-label="Add to the everyday kit"><button class="btn small-btn">Add</button></form>
  </section>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">For the styles you've picked</span><span class="small muted">Most-used first</span></div>
    <ul class="shop">${sorted.map(([k, days]) => row(k, days)).join("") || `<li class="muted small">Nothing yet. Pick a style on a day and what it needs shows up here.</li>`}</ul>
  </section>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Frames (30, slot design)</span></div>
    <ul class="shop">${D.frames.map((k) => row(k)).join("")}</ul>
  </section>`;
}
function bindMaterials() {
  const shop = getShop();
  $$("[data-got]").forEach((c) => c.addEventListener("change", () => { if (c.checked) shop.got[c.dataset.got] = true; else delete shop.got[c.dataset.got]; put(shop, true); rerender(); }));
  $$("[data-note]").forEach((i) => i.addEventListener("input", () => { shop.notes[i.dataset.note] = i.value; put(shop); }));
  $("#add-kit").addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", e.target).value.trim(); if (!v) return; shop.extraKit.push(v); put(shop, true); rerender(); });
  $$("[data-unkit]").forEach((b) => b.addEventListener("click", () => { shop.extraKit = shop.extraKit.filter((k) => k !== b.dataset.unkit); put(shop, true); rerender(); }));
}

// ---------- series ----------
function viewSeries() {
  const s = getSeries();
  return `
  <header class="hero">
    <p class="mono kicker">The series</p>
    <h1>Why I'm <em>doing this</em>.</h1>
    <p class="lede">The big picture that ties all 30 together. Come back here when a day's story won't come.</p>
  </header>
  <section class="glass card">
    ${field("concept", "The concept", s.concept, "What this series is really about, in a few lines.", 4)}
    ${field("arc", "The arc", s.arc, "From the earliest memory to now. What runs through all of them? What do you realise by day 30?", 4)}
    ${field("filming", "Filming notes", s.filming, "Shots, setup, how the long-form and the reels fit together.", 4)}
    ${field("buying", "Selling the pieces", s.buying, "Prices, the drop date, prints, which pieces to auction.", 3)}
  </section>`;
}
function bindSeries() { const s = getSeries(); bindTextareas(s, () => put(s)); }

// ---------- routing ----------
let pasteHandler = null;
document.addEventListener("paste", (e) => pasteHandler && pasteHandler(e));
let current = "";
const PAGES = { library: [viewLibrary, bindLibrary], playbook: [viewPlaybook, bindPlaybook], ideas: [viewIdeas, bindIdeas], styles: [viewStyles, null], materials: [viewMaterials, bindMaterials], series: [viewSeries, bindSeries] };
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  const m = h.match(/^(day|shoot|paint)\/(\d+)$/);
  const app = $("#app");
  pasteHandler = null;
  let nav = "home";
  if (m && +m[2] >= 1 && +m[2] <= TOTAL) {
    const n = +m[2], [view, bind] = { day: [viewDay, bindDay], shoot: [viewShoot, bindShoot], paint: [viewPaint, bindPaint] }[m[1]];
    app.innerHTML = view(n); bind(n); nav = "";
  }
  else if (PAGES[h]) { app.innerHTML = PAGES[h][0](); PAGES[h][1]?.(); nav = h; }
  else app.innerHTML = viewHome();
  $$("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === nav));
  if (current !== h) window.scrollTo(0, 0);
  current = h;
}
function rerender() { const y = window.scrollY; route(); window.scrollTo(0, y); }
window.addEventListener("hashchange", route);
$("#lb-close").addEventListener("click", () => $("#lightbox").close());
$("#lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") $("#lightbox").close(); });
route();
initSync();
