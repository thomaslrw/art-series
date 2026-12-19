// 30 Days of Art planner.
// The starting plan lives in data.js. Everything you edit saves in this browser straight away,
// and in Supabase (table brand_items, kinds art_day / art_shop / art_series) once you're signed in.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D = window.ART_DEFAULTS;
const TOTAL = D.days.length;
const STATUSES = ["Not started", "Planned", "Painted", "Framed", "Filmed"];
const KINDS = ["art_day", "art_shop", "art_series"];
const pad = (n) => String(n).padStart(2, "0");
const dayId = (n) => "art-day-" + pad(n);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- storage ----------
const STORE_KEY = "art-series-v1";
const sync = { sb: null, user: null };
let items = load();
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
  const base = D.days[n - 1] || { style: "", how: "", materials: [] };
  const saved = items[dayId(n)];
  return {
    id: dayId(n), kind: "art_day", n,
    style: base.style, how: base.how, story: base.story || "", scene: "", talk: "",
    materials: [...base.materials], images: [], status: "Not started",
    ...(saved || {}),
  };
}
const getShop = () => ({ id: "art-shop", kind: "art_shop", got: {}, notes: {}, extraKit: [], ...(items["art-shop"] || {}) });
const getSeries = () => ({ id: "art-series", kind: "art_series", concept: "", arc: "", filming: "", buying: "", ...(items["art-series"] || {}) });

const pending = {};
function put(it, now = false) {
  it.updated = new Date().toISOString();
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
  const up = Object.values(items).filter((it) => KINDS.includes(it.kind) && (!cloud[it.id] || (it.updated || "") > (cloud[it.id].updated || "")));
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
  return `<label class="field"><span class="mono kicker">${esc(label)}</span><textarea data-key="${key}" rows="${rows}" placeholder="${esc(placeholder)}">${esc(value)}</textarea></label>`;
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

// ---------- views ----------
function viewHome() {
  const days = Array.from({ length: TOTAL }, (_, i) => getDay(i + 1));
  const withStory = days.filter((d) => d.story.trim()).length;
  const painted = days.filter((d) => STATUSES.indexOf(d.status) >= 2).length;
  return `
  <header class="hero">
    <p class="mono kicker">Planning · 30 styles, 30 stories</p>
    <h1>Every piece <em>means</em> something.</h1>
    <p class="lede">One page per day. Pick the memory, fill the mood board, write what you'll talk about while you paint.</p>
    <div class="stats">
      <div class="glass stat"><b>${withStory}<small>/${TOTAL}</small></b><span>Stories written</span></div>
      <div class="glass stat"><b>${days.filter((d) => d.images.length).length}<small>/${TOTAL}</small></b><span>Mood boards started</span></div>
      <div class="glass stat"><b>${painted}<small>/${TOTAL}</small></b><span>Painted</span></div>
    </div>
  </header>
  <section class="grid">
    ${days.map((d) => {
      const cover = d.images.find((im) => im.src);
      return `<a class="glass tile" href="#/day/${d.n}">
        <div class="thumb">${cover ? `<img src="${esc(cover.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="num">${pad(d.n)}</span>`}</div>
        <div class="tile-body">
          <div class="tile-top"><span class="mono">Day ${pad(d.n)}</span>${statusPill(d.status)}</div>
          <h3>${esc(d.style || "Untitled style")}</h3>
          <p class="small ${d.story.trim() ? "" : "muted"}">${esc(d.story.trim() ? d.story.trim().slice(0, 110) + (d.story.trim().length > 110 ? "…" : "") : "No story yet")}</p>
        </div>
      </a>`;
    }).join("")}
  </section>`;
}

function viewDay(n) {
  const d = getDay(n);
  const prev = n > 1 ? `<a class="btn ghost" href="#/day/${n - 1}">← Day ${pad(n - 1)}</a>` : `<span></span>`;
  const next = n < TOTAL ? `<a class="btn ghost" href="#/day/${n + 1}">Day ${pad(n + 1)} →</a>` : `<span></span>`;
  return `
  <div class="daynav">${prev}<a class="btn ghost" href="#/">All 30</a>${next}</div>
  <header class="hero day-hero">
    <p class="mono kicker">Day ${pad(n)} of ${TOTAL}</p>
    <input class="title-input" data-key="style" value="${esc(d.style)}" placeholder="Style name" aria-label="Style name">
    <div class="status-row">${STATUSES.map((s) => `<button class="chip ${s === d.status ? "on" : ""}" data-status="${esc(s)}">${esc(s)}</button>`).join("")}</div>
  </header>
  <div class="cols">
    <div class="col">
      <section class="glass card">
        ${field("how", "The style · how it's done", d.how, "How this technique works.", 3)}
      </section>
      <section class="glass card">
        ${field("story", "The story · why this piece", d.story, "Which memory, place, person or passion is this about? Why does this style fit it?", 4)}
        ${field("scene", "What's in the painting", d.scene, "What will actually be on the board? Colours, subject, composition.", 3)}
        ${field("talk", "Narration · what you'll talk about", d.talk, "The deeper thought you'll talk through while painting. Where you were then, where you are now, what you've learned.", 5)}
      </section>
    </div>
    <div class="col">
      <section class="glass card">
        <div class="card-head"><span class="mono kicker">Mood board</span><span class="small muted">${d.images.length} image${d.images.length === 1 ? "" : "s"}</span></div>
        <div class="drop" id="drop" tabindex="0">
          <p><b>Drag images here</b> from Pinterest, Google or your desktop.</p>
          <p class="small muted">Or copy an image and press Ctrl/Cmd+V on this page.</p>
          <div class="row center">
            <label class="btn ghost small-btn">Upload<input type="file" id="file" accept="image/*" multiple hidden></label>
            <button class="btn ghost small-btn" id="add-url">Paste link</button>
          </div>
        </div>
        <div class="board">${d.images.map((im) => `<figure data-img="${esc(im.id)}">${im.src ? `<img src="${esc(im.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<div class="missing small muted">Sign in to see this photo</div>`}<button class="x" data-del="${esc(im.id)}" aria-label="Remove image">×</button></figure>`).join("")}</div>
      </section>
      <section class="glass card">
        <div class="card-head"><span class="mono kicker">Materials for this one</span><a class="small" href="#/materials">Full list →</a></div>
        <p class="small muted">On top of the everyday kit (paints, brushes, knife, gesso, boards).</p>
        <ul class="mats">${d.materials.map((m, i) => `<li><span>${esc(m)}</span><button class="x inline" data-mat="${i}" aria-label="Remove">×</button></li>`).join("") || `<li class="muted small">Nothing extra.</li>`}</ul>
        <form class="add-row" id="add-mat"><input placeholder="Add a material" aria-label="Add a material"><button class="btn small-btn">Add</button></form>
      </section>
    </div>
  </div>`;
}

function bindDay(n) {
  const d = getDay(n);
  const save = (now) => put(d, now);
  $$("textarea[data-key], input[data-key]").forEach((el) => {
    if (el.tagName === "TEXTAREA") autoGrow(el);
    el.addEventListener("input", () => { d[el.dataset.key] = el.value; if (el.tagName === "TEXTAREA") autoGrow(el); save(); });
  });
  $$("[data-status]").forEach((b) => b.addEventListener("click", () => { d.status = b.dataset.status; save(true); $$("[data-status]").forEach((x) => x.classList.toggle("on", x === b)); }));
  $("#add-mat").addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", e.target).value.trim(); if (!v) return; d.materials.push(v); save(true); rerender(); });
  $$("[data-mat]").forEach((b) => b.addEventListener("click", () => { d.materials.splice(+b.dataset.mat, 1); save(true); rerender(); }));
  $$("[data-del]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); d.images = d.images.filter((im) => im.id !== b.dataset.del); save(true); rerender(); }));
  $$(".board img").forEach((im) => im.addEventListener("click", () => { const lb = $("#lightbox"); $("img", lb).src = im.src; lb.showModal(); }));

  const addImages = async (srcs) => {
    const drop = $("#drop");
    drop.classList.add("busy");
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

function viewMaterials() {
  const shop = getShop();
  const map = allMaterials();
  const row = (name, days, removable = false) => `<li class="${shop.got[name] ? "got" : ""}">
    <label class="check"><input type="checkbox" data-got="${esc(name)}" ${shop.got[name] ? "checked" : ""}><span>${esc(name)}</span></label>
    ${days ? `<span class="mono days">${days.length > 6 ? days.length + " days" : "Day " + days.map(pad).join(", ")}</span>` : "<span></span>"}
    <input class="note" data-note="${esc(name)}" value="${esc(shop.notes[name] || "")}" placeholder="Price, shop or link">
    ${removable ? `<button class="x inline" data-unkit="${esc(name)}" aria-label="Remove">×</button>` : ""}
  </li>`;
  const kit = [...D.kit, ...shop.extraKit];
  const sorted = [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const total = kit.length + sorted.length + D.frames.length;
  const got = [...kit, ...sorted.map((x) => x[0]), ...D.frames].filter((n) => shop.got[n]).length;
  return `
  <header class="hero">
    <p class="mono kicker">Materials</p>
    <h1>Everything you <em>need</em>, in one list.</h1>
    <p class="lede">Built from every day's page, so it updates when you change a style. Tick things off as you buy them.</p>
    <div class="stats"><div class="glass stat"><b>${got}<small>/${total}</small></b><span>Got</span></div></div>
  </header>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Everyday kit</span></div>
    <ul class="shop">${D.kit.map((k) => row(k)).join("")}${shop.extraKit.map((k) => row(k, null, true)).join("")}</ul>
    <form class="add-row" id="add-kit"><input placeholder="Add to the everyday kit" aria-label="Add to the everyday kit"><button class="btn small-btn">Add</button></form>
  </section>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Style extras</span><span class="small muted">Most-used first</span></div>
    <ul class="shop">${sorted.map(([k, days]) => row(k, days)).join("") || `<li class="muted">No extras yet.</li>`}</ul>
  </section>
  <section class="glass card">
    <div class="card-head"><span class="mono kicker">Frames (30, slot design)</span></div>
    <ul class="shop">${D.frames.map((k) => row(k)).join("")}</ul>
  </section>`;
}
function bindMaterials() {
  const shop = getShop();
  $$("[data-got]").forEach((c) => c.addEventListener("change", () => { shop.got[c.dataset.got] = c.checked; if (!c.checked) delete shop.got[c.dataset.got]; put(shop, true); rerender(); }));
  $$("[data-note]").forEach((i) => i.addEventListener("input", () => { shop.notes[i.dataset.note] = i.value; put(shop); }));
  $("#add-kit").addEventListener("submit", (e) => { e.preventDefault(); const v = $("input", e.target).value.trim(); if (!v) return; shop.extraKit.push(v); put(shop, true); rerender(); });
  $$("[data-unkit]").forEach((b) => b.addEventListener("click", () => { shop.extraKit = shop.extraKit.filter((k) => k !== b.dataset.unkit); put(shop, true); rerender(); }));
}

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
    ${field("arc", "The arc", s.arc, "Where it starts (day 1) and where it ends (day 30). How you change along the way.", 4)}
    ${field("filming", "Filming notes", s.filming, "Shots, setup, how the long-form and the reels fit together.", 4)}
    ${field("buying", "Selling the pieces", s.buying, "Prices, the drop date, prints, which pieces to auction.", 3)}
  </section>`;
}
function bindSeries() {
  const s = getSeries();
  $$("textarea[data-key]").forEach((el) => { autoGrow(el); el.addEventListener("input", () => { s[el.dataset.key] = el.value; autoGrow(el); put(s); }); });
}

// ---------- routing ----------
let pasteHandler = null;
document.addEventListener("paste", (e) => pasteHandler && pasteHandler(e));
let current = "";
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  const m = h.match(/^day\/(\d+)$/);
  const app = $("#app");
  pasteHandler = null;
  let nav = "home";
  if (m && +m[1] >= 1 && +m[1] <= TOTAL) { app.innerHTML = viewDay(+m[1]); bindDay(+m[1]); nav = ""; }
  else if (h === "materials") { app.innerHTML = viewMaterials(); bindMaterials(); nav = "materials"; }
  else if (h === "series") { app.innerHTML = viewSeries(); bindSeries(); nav = "series"; }
  else { app.innerHTML = viewHome(); }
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
