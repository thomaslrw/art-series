// The painting page for a day: one list to follow from blank board to finished, with each clip slotted in where it happens.
// The filming ticks are the same ones as on the filming page (d.shots). The painting ticks are kept in d.painted.
const PAINT_BASICS = [
  ["How thick?", "Brushed bits: thin it with a little water, like single cream. Knife bits: straight from the tube."],
  ["Drying", "Brushed paint is usually touch-dry in about 20 minutes, and a hairdryer on cool speeds it up. Thick knife paint can take hours, or overnight, so the waits here are a guide. Touch a corner to check."],
  ["Made a mistake?", "Let it dry and paint over it. That's the best thing about acrylic. Trying to fix it while it's half dry is what makes a mess."],
  ["The people", "On smooth paint, use the fine pen. On bumpy knife paint, use your smallest brush with the paint thinned like ink, because the pen will skip. Practise at the real size on paper first."],
  ["Brushes", "Keep them in water between steps and wash them before you take a break. Dried acrylic doesn't come out."],
  ["Varnish", "Not today. Check the bottle, but the thick parts usually need a couple of weeks to dry right through."],
];
function paintShots(n) {
  const g = window.ART_STEPS[n - 1], at = g.steps.map(() => []), last = g.steps.length - 1, people = ["person"];
  at[0].push("build1"); at[Math.ceil(last / 2)].push("build2", "wide"); at[last].push("build3");
  at[g.hookAt].unshift("hook"); (g.macroAt > last ? people : at[g.macroAt]).push("macro");
  return { at, people };
}
function viewPaint(n) {
  const d = getDay(n), g = window.ART_STEPS[n - 1], s = window.ART_SHOTS[n - 1] || {}, { at, people } = paintShots(n);
  const pic = (window.ART_PLACES?.days[n - 1] || {}).src, done = d.painted || {}, filmed = d.shots || {};
  const film = (ids) => ids.map((id) => shotTick(SHOTS.find((x) => x.id === id), s, filmed, "film-cue")).join("");
  const box = (id, html) => `<label class="check paint-check"><input type="checkbox" data-paint="${id}" ${done[id] ? "checked" : ""}><span>${html}</span></label>`;
  const prev = n > 1 ? `<a class="btn ghost" href="#/paint/${n - 1}">← Day ${pad(n - 1)}</a>` : "<span></span>";
  const next = n < TOTAL ? `<a class="btn ghost" href="#/paint/${n + 1}">Day ${pad(n + 1)} →</a>` : "<span></span>";
  return `
  <div class="daynav">${prev}<a class="btn ghost" href="#/day/${n}">Back to the notes</a>${next}</div>
  <header class="hero day-hero">
    <p class="mono kicker">Painting day ${pad(n)} of ${TOTAL}</p>
    <h1>${esc(d.place || d.title)}</h1>
    <p class="lede">Work down the page. The orange boxes are clips to film, sitting right where they happen, so you only need this one list.</p>
  </header>
  <div class="paint-cols">
    <aside class="paint-side">
      ${pic ? `<section class="glass card"><div class="paint-pic"><img src="${esc(pic)}" alt="Reference picture for day ${n}"><div class="grid-lines" id="grid-lines" hidden></div></div>
        <button class="btn ghost small-btn" id="grid-btn" aria-pressed="false">Show 5cm grid</button></section>` : ""}
      <section class="glass card"><h3>Mix these</h3><dl class="mixes">${g.mix.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl></section>
      <details class="glass card"><summary>Good to know while you paint</summary><dl class="mixes">${PAINT_BASICS.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></details>
    </aside>
    <div class="paint-main">
      <section class="glass card shoot">
        <div class="card-head"><h2>Before you start</h2><span class="small muted" id="paint-count"></span></div>
        ${box("read", `<b>Read the script once.</b> Your opening line is: "${esc(d.hook)}"`)}
        ${box("desk", "<b>Set the desk up.</b> Board upright, two jars of water, paper towel, this page open. Phone on silent.")}
        ${box("cam", "<b>Set the cameras up.</b> Wipe the lenses, check charge and storage, light on one side, lock the exposure. Film 5 seconds and watch it back.")}
        ${film(["blank", "broll"])}
      </section>
      <section class="glass card shoot">
        <h2>Sketch and mix</h2>
        ${box("sketch", `<b>Sketch it lightly.</b> ${esc(g.sketch)}<small>Measurements are for the board held upright: 20cm across, 25cm down. Near enough is fine.</small>`)}
        ${box("mix", "<b>Mix your colours.</b> Make more than you think, and keep a clean bit of palette for white.")}
        ${film(["detail"])}
      </section>
      <section class="glass card shoot">
        <h2>Paint it</h2>
        ${g.steps.map((x, i) => `<div class="paint-step">
          ${box("s" + i, `<span class="step-t">${i + 1}. ${esc(x.t)}</span><em class="tag plain">${esc(x.tool)}</em><br>${esc(x.do)}`)}
          ${film(at[i])}
          ${x.wait ? `<p class="wait small"><b>Let it dry:</b> ${esc(x.wait)}</p>` : ""}</div>`).join("")}
        <div class="paint-step">
          ${box("people", `<span class="step-t">${g.steps.length + 1}. ${n === 1 ? "The tiny person" : "The people"}</span><em class="tag plain">Smallest brush or fine pen</em><br>${esc(g.person)}<small>Make sure the paint underneath is dry first.</small>`)}
          ${film(people)}
        </div>
        <p class="fact small"><b>The tricky bit:</b> ${esc(g.tricky)}</p>
      </section>
      <section class="glass card shoot">
        <h2>Any time today</h2>
        <p class="small">When a thought turns up, stop and say it straight away, messy and half finished. Then jot it down here.</p>
        ${film(["thought"])}
        <label class="lib-label small muted" for="paint-notes">Thoughts that came up</label>
        <textarea id="paint-notes" rows="4" placeholder="Saved to this day's notes too">${esc(d.talk || "")}</textarea>
      </section>
      <section class="glass card shoot">
        <h2>Before you pack up</h2>
        ${box("sign", "<b>Sign it.</b> Small, in a bottom corner. On the back: the name, the day number and the date.")}
        ${film(["reveal", "photo", "talk", "voice", "wall"])}
        ${box("check", "<b>Watch every clip back</b> before you move the lights. In focus? Sound on? Nothing missing above?")}
        ${box("save", "<b>Copy it all into today's folder.</b> Then wash your brushes.")}
        <a class="btn" href="#/shoot/${n}">Now put the reel together →</a>
      </section>
    </div>
  </div>`;
}
function bindPaint(n) {
  const d = getDay(n);
  const count = () => { const c = $$("[data-shot]"); $("#paint-count").textContent = `${c.filter((x) => x.checked).length} of ${c.length} clips filmed`; };
  $$("[data-shot]").forEach((c) => c.addEventListener("change", () => { saveShots(d); count(); }));
  $$("[data-paint]").forEach((c) => c.addEventListener("change", () => { d.painted = Object.fromEntries($$("[data-paint]").filter((x) => x.checked).map((x) => [x.dataset.paint, 1])); put(d, true); }));
  $("#paint-notes").addEventListener("input", (e) => { d.talk = e.target.value; put(d); });
  $("#grid-btn")?.addEventListener("click", (e) => { const g = $("#grid-lines"); g.hidden = !g.hidden; e.currentTarget.textContent = g.hidden ? "Show 5cm grid" : "Hide grid"; e.currentTarget.setAttribute("aria-pressed", !g.hidden); });
  count();
}
