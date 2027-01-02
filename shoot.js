// The filming page for a day: what to film in painting order, then the script matched to shots, captions and overlays.
// Lines are read from the day page, so the script always follows your own edits.
// way is how to hold the camera. Only what goes in the split screen is sideways.
const SHOT_GROUPS = [["start", "Before any paint goes on"], ["during", "While you paint"], ["end", "When it's finished"]];
const SHOTS = [
  { id: "blank", group: "start", name: "The blank board", way: "Upright", size: "Medium", what: () => "The empty board on the desk, then your pencil starting the sketch", tip: "10 seconds. It only exists once." },
  { id: "broll", group: "start", name: "One little moment", way: "Upright", size: "Close", what: () => "Lighting the candle, lining up the tubes, making a tea, filling the water", tip: "5 to 10 seconds. A different one each day, so you slowly build up a collection." },
  { id: "detail", group: "start", name: "Hands and paint", way: "Upright", size: "Super close", what: () => "Squeezing out paint, mixing a colour, loading the knife, rinsing the brush", tip: "Three clips, 5 seconds each." },
  { id: "hook", group: "during", name: "Opening close-up", way: "Upright", size: "Super close", what: (s) => s.close, tip: "Three goes, 10 seconds each, already moving when you press record. This is the first thing people see." },
  { id: "build1", group: "during", name: "The painting growing: start", way: "Sideways", size: "Board fills the frame", what: () => "You painting the first big area", tip: "A minute, camera fixed in place. Goes under you in the split screen." },
  { id: "build2", group: "during", name: "The painting growing: halfway", way: "Sideways", size: "Board fills the frame", what: () => "Same spot, same framing", tip: "A minute. Don't move the camera between these three." },
  { id: "wide", group: "during", name: "You at the desk", way: "Upright", size: "Pulled right out", what: () => "You painting, from behind or the side, with the whole desk in shot", tip: "Two clips, 15 seconds each." },
  { id: "macro", group: "during", name: "The satisfying one", way: "Upright", size: "Super close", what: (s) => s.macro, tip: "One long, unbroken 20 seconds. Get the sound of it too." },
  { id: "build3", group: "during", name: "The painting growing: nearly there", way: "Sideways", size: "Board fills the frame", what: () => "Same spot again, before the people go in", tip: "A minute." },
  { id: "person", group: "during", name: "The tiny person goes in", way: "Upright", size: "Super close", what: (s) => s.person, tip: "You can't redo this one, so check it's really recording." },
  { id: "thought", group: "during", name: "A thought, as it happens", way: "Sideways", size: "Chest up", what: () => "Stop, look at the camera and say what just popped into your head", tip: "Messy is good. Do as many as turn up." },
  { id: "reveal", group: "end", name: "The finished painting", way: "Upright", size: "Close, slowly pulling out", what: () => "Start on the tiny person and pull back until you see the whole board", tip: "Two goes, 10 seconds each." },
  { id: "photo", group: "end", name: "A proper photo of it", way: "Photo", size: "Straight on", what: () => "Flat, in daylight, no glare, the whole board in frame", tip: "For your website, and for the end of the reel. If it's dark, do it in the morning." },
  { id: "talk", group: "end", name: "Your story to camera", way: "Sideways", size: "Chest up", what: () => "Sit beside the painting and say the \"to camera\" lines from the filming page", tip: "Three goes. Keep your head and shoulders in the middle three quarters of the frame." },
  { id: "voice", group: "end", name: "The voiceover", way: "Sound only", size: "No picture", what: () => "Say the rest straight after, same seat, same mic", tip: "Three goes. Use the one where you stopped performing." },
  { id: "wall", group: "end", name: "Onto the wall", way: "Upright", size: "Pulled right out", what: () => "Put it in the next space, step back, leave the frame", tip: "Same camera spot every day, so all 30 cut together. If it's still wet, prop it on a shelf and hang it later." },
];
const shotTick = (x, s, done, cls = "") => `<label class="check shot-check ${cls}"><input type="checkbox" data-shot="${x.id}" ${done[x.id] ? "checked" : ""}><span><b>${cls ? { Photo: "Take: ", "Sound only": "Record: " }[x.way] || "Film: " : ""}${esc(x.name)}</b><em class="tag ${x.way === "Upright" ? "" : "alt"}">${x.way}</em><em class="tag plain">${x.size}</em><br>${esc(x.what(s))}<small>${esc(x.tip)}</small></span></label>`;
const saveShots = (d) => { d.shots = Object.fromEntries($$("[data-shot]").filter((x) => x.checked).map((x) => [x.dataset.shot, 1])); put(d, true); };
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
  const prev = n > 1 ? `<a class="btn ghost" href="#/shoot/${n - 1}">← Day ${pad(n - 1)}</a>` : "<span></span>";
  const next = n < TOTAL ? `<a class="btn ghost" href="#/shoot/${n + 1}">Day ${pad(n + 1)} →</a>` : "<span></span>";
  return `
  <div class="daynav">${prev}<a class="btn ghost" href="#/paint/${n}">Back to painting it</a>${next}</div>
  <header class="hero day-hero">
    <p class="mono kicker">Filming day ${pad(n)} of ${TOTAL}</p>
    <h1>${esc(d.place || d.title)}</h1>
    <p class="lede">Everything to film, the words to say, and how the reel goes together. The same ticks show on the painting page.</p>
  </header>

  <section class="glass card shoot">
    <div class="card-head"><h2>1. Film this, in this order</h2><span class="small muted" id="shot-count"></span></div>
    <p class="small muted">Hold it <b>upright</b> for everything, except the two things that go in the split screen: you talking, and the painting growing. Those are <b>sideways</b>.</p>
    ${SHOT_GROUPS.map(([g, t]) => `<h3>${t}</h3><div class="shot-list">${SHOTS.filter((x) => x.group === g).map((x) => shotTick(x, s, done)).join("")}</div>`).join("")}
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
    <h3>Do it in this order</h3>
    <ol class="pb-list">
      <li><b>Voice first.</b> Put your best voiceover and talking clips in, and cut the gaps. That's the length of your reel.</li>
      <li><b>Then the painting clips,</b> following the list above. Start each one where something's already moving.</li>
      <li><b>Then listen back and write down every picture it makes you think of.</b> Find those: your own photos first, free ones second.</li>
      <li><b>Captions, sounds, then music.</b> Music last, and quiet.</li>
      <li><b>Watch it once with the sound off</b> and once with your eyes shut. Fix whatever bores you.</li>
    </ol>
  </section>`;
}
function bindShoot(n) {
  const d = getDay(n);
  const count = () => { const c = $$("[data-shot]"); $("#shot-count").textContent = `${c.filter((x) => x.checked).length} of ${c.length} filmed`; };
  const save = () => { saveShots(d); count(); };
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
  return `<p>Every painting uses the same shots in the same order, so you never have to work it out on the day. Press <b>Paint this one</b> on any day and each clip shows up at the step where it happens. This is for reels only. YouTube is parked for now.</p>
  <div class="layouts">
    <div>${shotFrame("full")}<p><b>Full screen painting</b><br>For the thoughts about life. Voiceover only.</p></div>
    <div>${shotFrame("split")}<p><b>Split screen</b><br>For your own stories, and only the good ones. You on top, the painting underneath.</p></div>
  </div>
  <h3>Keeping it simple</h3>` + pbList([
    "<b>Upright for everything except the split screen.</b> You talking and the painting growing are sideways, because they get cropped to 4:3 and stacked.",
    "<b>If you use both cameras:</b> the Osmo stays fixed, sideways, on the board. The phone is upright for everything else.",
    "<b>Film in bits, not all day.</b> About a minute at each step is plenty, and there's far less to sort through after.",
    "<b>Split screen size:</b> two 1080 x 810 panels touching, with 150 pixels spare at the top and bottom.",
    "<b>Keep the action in the middle three quarters</b> of the sideways frame. That's the part that survives the crop.",
    "<b>24fps, 4K and matching white balance</b> if you use two cameras.",
  ]) + `<h3>Little moments to collect</h3><p>Film one or two a day. By the end of week one you'll have spares for any reel that needs them.</p>` + pbList([
    "Lighting the candle, and blowing it out", "Washing a brush and watching the colour swirl", "Opening the curtains, the light moving across the desk", "Tubes lined up, a lid coming off, paint squeezed out", "Making a tea or coffee, the steam", "Paint on your hands, wiping the knife", "Flicking through a book or your notes", "You looking at it from across the room, thinking", "The wall filling up, from the same spot every time", "A bit of outside: a walk, the sky, the rain on the window",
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
    "Make a folder for the day with <b>Painting, Talking, Voice, Photos and Exports</b> inside.",
    "Copy all the clips in before you open CapCut. Moving them later breaks the links.",
    "Edit the reel. Keep the best leftover clips, in case you ever want them for something longer.",
    "Delete the bad takes, check it's uploaded to iCloud, then wipe the card.",
  ], "ol");
}
