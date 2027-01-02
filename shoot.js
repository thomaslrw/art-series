// The filming page for a day: what to film in painting order, then the script matched to shots, captions and overlays.
// Lines are read from the day page, so the script always follows your own edits.
const SHOTS = [
  ["hook", "Opening close-up", "Both", "Super close", (s) => s.close, "Film the real first strokes. Three goes, 10 seconds each, with the knife or brush already moving when you press record."],
  ["wide", "You at the desk", "Both", "Pulled right out", () => "You painting, from behind or the side, with the whole desk in shot", "Two clips, 15 seconds each. Sit in the middle so it crops."],
  ["build", "The painting growing", "Both", "Medium, board fills the frame", () => "The board at the start, halfway and nearly done", "Three clips, 30 seconds each. These go under you in the split screen."],
  ["macro", "The satisfying one", "Both", "Super close", (s) => s.macro, "One long, unbroken 20 seconds. Get the sound of it too."],
  ["detail", "Hands and paint", "Both", "Super close", () => "Mixing a colour, loading the knife, rinsing the brush", "Three quick clips, 5 seconds each."],
  ["person", "The tiny person goes in", "Both", "Super close, then medium", (s) => s.person, "You can't redo this, so check both cameras are recording first."],
  ["reveal", "The finished painting", "Both", "Close, slowly pulling out", () => "Start on the tiny person and pull back until you see the whole board", "Two goes, 10 seconds each."],
  ["wall", "Onto the wall", "Both", "Pulled right out", () => "Hang it in the next space, step back, leave the frame", "Same camera spot every day, so all 30 cut together."],
  ["talk", "Your story to camera", "Osmo only", "Chest up, landscape", () => "Sit beside the painting and say the \"to camera\" lines below", "Three goes. Keep your head and shoulders in the middle three quarters of the frame."],
  ["voice", "The voiceover", "Sound only", "No picture", () => "Say the rest of the script straight after, same seat, same mic", "Three goes. Use the one where you stopped performing."],
];
const SHOT_YT = [
  ["yt-room", "The room, wide and still, for 15 seconds"],
  ["yt-answer", ""],
  ["yt-honest", "One minute, no script: what went wrong today, and how you feel about it"],
];
const LAYOUTS = { full: "Full screen", split: "Split screen" };
function scriptParts(d) {
  const parts = { "The idea": "", Them: "", Me: "", "The turn": "", "Still wondering": "" };
  let key = /^\s*The idea\s*:/im.test(d.thought || "") ? "The idea" : "Them";
  for (const line of String(d.thought || "").split("\n")) {
    const m = line.match(/^\s*(The idea|Them|Me|The turn|Still wondering|Something to use)\s*:\s*(.*)$/i);
    if (m) { if (/^something to use$/i.test(m[1])) m[1] = "Still wondering"; key = Object.keys(parts).find((k) => k.toLowerCase() === m[1].toLowerCase()); parts[key] += (parts[key] ? " " : "") + m[2].trim(); }
    else if (line.trim()) parts[key] += (parts[key] ? " " : "") + line.trim();
  }
  return parts;
}
function buildScript(n) {
  const d = getDay(n), s = (window.ART_SHOTS || [])[n - 1] || {}, p = scriptParts(d);
  const rows = [
    { part: "Opening line", line: d.hook, how: "Voiceover", layout: "full", shot: "Opening close-up", cap: "The whole line, big, in the middle", over: s.open || "Nothing. Let the paint and the line do it." },
    { part: p["The idea"] ? "The idea" : "Them", line: [p["The idea"], p.Them].filter(Boolean).join(" "), how: "Voiceover", layout: "full", shot: "You at the desk, then hands and paint", cap: "Small captions, one or two words at a time", over: s.them },
    { part: "Me", line: p.Me, how: "To camera", layout: "split", shot: "You talking on top, the painting growing underneath", cap: "Small captions along the join", over: s.me, mine: true },
    { part: "The turn", line: p["The turn"], how: "Voiceover", layout: "full", shot: "The satisfying one, held long", cap: `Big phrase: "${s.big || ""}"`, over: "Nothing. This is the breather." },
    { part: "Still wondering", line: p["Still wondering"], how: "Voiceover", layout: "full", shot: "The tiny person goes in", cap: "Small captions, kept off the person", over: s.use },
    { part: "Last line", line: `${d.ending} ${signOff(n)}`, how: "Voiceover", layout: "full", shot: "The finished painting, then onto the wall", cap: "The last line, big, then let it clear", over: "Nothing. They need to see the painting." },
  ];
  let t = 0;
  for (const r of rows) { const w = String(r.line || "").trim().split(/\s+/).filter(Boolean).length; r.from = Math.round(t); t += w / 2.5; r.to = Math.round(t); }
  return { d, s, rows, total: Math.round(t) };
}
const shotFrame = (layout) => `<span class="frame ${layout}" role="img" aria-label="${LAYOUTS[layout]}">${layout === "split" ? "<i>You</i><i class=\"art\">Painting</i>" : "<i class=\"art\">Painting</i>"}</span>`;

function viewShoot(n) {
  const { d, s, rows, total } = buildScript(n), done = d.shots || {};
  const tick = (id, html) => `<label class="check shot-check"><input type="checkbox" data-shot="${id}" ${done[id] ? "checked" : ""}><span>${html}</span></label>`;
  const prev = n > 1 ? `<a class="btn ghost" href="#/shoot/${n - 1}">← Day ${pad(n - 1)}</a>` : "<span></span>";
  const next = n < TOTAL ? `<a class="btn ghost" href="#/shoot/${n + 1}">Day ${pad(n + 1)} →</a>` : "<span></span>";
  return `
  <div class="daynav">${prev}<a class="btn ghost" href="#/day/${n}">Back to the notes</a>${next}</div>
  <header class="hero day-hero">
    <p class="mono kicker">Filming day ${pad(n)} of ${TOTAL}</p>
    <h1>${esc(d.place || d.title)}</h1>
    <p class="lede">Film the list in order while you paint. Then sit down and record the script.</p>
  </header>

  <section class="glass card shoot">
    <div class="card-head"><h2>1. Film this, in this order</h2><span class="small muted" id="shot-count"></span></div>
    <p class="small muted">"Both" means the iPhone upright for the reel and the Osmo sideways for YouTube, recording at the same time.</p>
    <div class="shot-list">${SHOTS.map(([id, name, cam, size, what, tip]) => tick(id, `<b>${name}</b><em class="tag ${cam === "Both" ? "" : "alt"}">${cam}</em><em class="tag plain">${size}</em><br>${esc(what(s))}<small>${esc(tip)}</small>`)).join("")}</div>
    <h3>Extra for YouTube <span class="muted small">Osmo, sideways</span></h3>
    <div class="shot-list">${SHOT_YT.map(([id, text]) => tick(id, id === "yt-answer" ? `<b>Answer this to camera:</b> ${esc(s.yt)}` : esc(text))).join("")}</div>
    <button class="btn ghost small-btn" id="shot-clear">Clear ticks</button>
  </section>

  <section class="glass card shoot">
    <div class="card-head"><h2>2. Say this</h2><div class="row"><a class="small" href="#/day/${n}">Change the words →</a><button class="btn ghost small-btn" id="copy-script">Copy script</button></div></div>
    <div class="say">
      <div><span class="mono kicker">To camera</span>${rows.filter((r) => r.how === "To camera").map((r) => `<p class="cam">${esc(r.line)}</p>`).join("")}</div>
      <div><span class="mono kicker">Voiceover</span>${rows.filter((r) => r.how !== "To camera").map((r) => `<p>${esc(r.line)}</p>`).join("")}</div>
    </div>
  </section>

  <section class="glass card shoot">
    <div class="card-head"><h2>3. Cut it together</h2><span class="small muted">About ${total} seconds at a calm pace</span></div>
    <div class="cuts">${rows.map((r) => `<article class="cut ${r.layout}">
      ${shotFrame(r.layout)}
      <div>
        <p class="mono kicker">${r.from} to ${r.to}s · ${r.part} · ${r.how}</p>
        <p class="line">${esc(r.line)}</p>
        <dl><dt>On screen</dt><dd>${esc(r.shot)}</dd><dt>Captions</dt><dd>${esc(r.cap)}</dd><dt>${r.mine ? "Your photos" : "Overlays"}</dt><dd>${esc(r.over)}</dd></dl>
      </div></article>`).join("")}</div>
    <h3>The YouTube chapter</h3>
    <p class="small">Same script and order, using the Osmo clips. Open on the room, show yourself full screen where the reel was split, and put the photos beside you. Add your answer to camera after "Me", and the honest minute before the reveal.</p>
  </section>`;
}
function bindShoot(n) {
  const d = getDay(n);
  const count = () => { const c = $$("[data-shot]"); $("#shot-count").textContent = `${c.filter((x) => x.checked).length} of ${c.length} filmed`; };
  const save = () => { d.shots = Object.fromEntries($$("[data-shot]").filter((x) => x.checked).map((x) => [x.dataset.shot, 1])); put(d, true); count(); };
  $$("[data-shot]").forEach((c) => c.addEventListener("change", save));
  $("#shot-clear").addEventListener("click", () => { $$("[data-shot]").forEach((c) => { c.checked = false; }); save(); });
  $("#copy-script").addEventListener("click", async (e) => {
    const { rows } = buildScript(n), btn = e.currentTarget;
    const text = ["To camera", "Voiceover"].map((h) => `${h.toUpperCase()}\n\n${rows.filter((r) => r.how === h).map((r) => r.line).join("\n\n")}`).join("\n\n\n");
    try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; } catch { btn.textContent = "Couldn't copy"; }
    setTimeout(() => { btn.textContent = "Copy script"; }, 1500);
  });
  count();
}

// The Filming section on the Playbook page
function playbookFilming() {
  return `<p>Every painting uses the same ten shots in the same order, so you never have to work it out on the day. Each day's own page has its list, script and overlays.</p>
  <div class="layouts">
    <div>${shotFrame("full")}<p><b>Full screen painting</b><br>For the thoughts about life. Voiceover only.</p></div>
    <div>${shotFrame("split")}<p><b>Split screen</b><br>For your own stories, and only the good ones. You on top, the painting underneath.</p></div>
  </div>
  <h3>Why this isn't double the filming</h3>` + pbList([
    "<b>Both cameras run at once.</b> iPhone upright for the reel, Osmo sideways for YouTube.",
    "<b>The split screen is all sideways footage.</b> Crop each clip to 4:3 for the reel, and use the same clips uncropped on YouTube.",
    "<b>Split screen size:</b> two 1080 x 810 panels touching, with 150 pixels spare at the top and bottom.",
    "<b>Keep the action in the middle three quarters</b> of the sideways frame. That's the part that survives the crop.",
    "<b>24fps, 4K and matching white balance</b> on both.",
  ]) + `<h3>Shot sizes</h3>` + pbList([
    "<b>Alternate close and far.</b> Super close, pulled out, medium, super close. Two the same in a row feels slow.",
    "<b>Change something every 2 to 3 seconds</b> during \"The idea\" and \"Me\": a cut, a photo or a caption.",
    "<b>Hold \"The turn\" on one shot.</b> Leave a beat of silence after the question, so they have time to think about their own answer.",
  ]) + `<h3>Captions and photos</h3><p>The idea comes from ${pbLink("https://www.instagram.com/reel/Dg-TPySOb_e/", "@isabelrdfrd")}: layered like a scrapbook, always moving. Make the fonts, colours and textures your own.</p>` + pbList([
    "<b>Two caption styles.</b> Small, clean and white for what you're saying. Big and full of character for one key phrase.",
    "<b>Move the big phrase around.</b> Put it in the sky, along a ridge or down one side. Never over the tiny person.",
    "<b>Photos pop in on the exact word,</b> stay 1 to 2 seconds, and sit slightly tilted with a paper or white edge.",
    "<b>Your photos go with your stories.</b> General pictures go with the thoughts about life.",
    "<b>Two or three overlays per section, at most.</b> The painting is still the star.",
    "<b>A soft paper sound or pop</b> on each one, quieter than your voice.",
    "<b>Use your own photos, or free ones</b> from Pexels, Unsplash or a museum's open collection. Pinterest pictures usually belong to someone.",
    "<b>Ask family and friends</b> before you put their faces in a video.",
  ]) + `<h3>Every evening</h3>` + pbList([
    "Make a folder for the day with <b>Landscape, Portrait, Voice, Photos and Exports</b> inside.",
    "Copy both cameras' clips in before you open CapCut. Moving them later breaks the links.",
    "Edit the reel, then drop the best sideways clips into your YouTube project.",
    "Delete the bad takes, check it's uploaded to iCloud, then wipe the card.",
  ], "ol");
}
