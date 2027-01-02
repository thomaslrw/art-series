// The Playbook page: how to film, voice and post each reel. From research on 1 January 2027.
// The 30-day table at the bottom reads each day's own opening and last line, so it stays in step with the day pages.
const PB_YT = [469125,637581,507099,466302,6137070,3522405,1025258,518498,5191252,446519,448081,389786,577055,637523,1271323,385314,370913,587132,506381,488406,611772,693869,594370,1513040,924622,337607,1566665,433116,578511,554775];
const PB_CHECKS = {
  "Before the voiceover": ["I can say the idea in one sentence", "The first line makes sense to a stranger", "The idea is named, with one line on where it's from", "My experience is in there, and it's true", "Nothing in it tells anyone what to do or how to live", "I haven't answered the question for them", "Nothing in it explains or teaches", "I know what I want them to feel", "It feels curious and hopeful all the way through", "The last line leaves something open", "It's 125 words or fewer"],
  "Before posting": ["Voice and movement both start on the first frame", "Hook shows as text for the first three seconds", "The finished painting isn't given away early", "Captions are on and easy to read", "The day number comes after the hook", "The caption adds a new thought", "I'm free to reply for the first half hour"],
};
const pbTable = (head, rows) => `<div class="pb-scroll"><table class="pb-table"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-label="${head[i]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const pbList = (items, tag = "ul") => `<${tag} class="pb-list">${items.map((i) => `<li>${i}</li>`).join("")}</${tag}>`;
const pbLink = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
function pbTicks() { try { return JSON.parse(localStorage.getItem("art-playbook-ticks")) || {}; } catch { return {}; } }

function viewPlaybook() {
  const ticks = pbTicks();
  const sec = (id, title, body) => `<section class="glass card pb-sec" id="pb-${id}"><h2>${title}</h2>${body}</section>`;
  const nav = [["short", "Short version"], ["balance", "Them and me"], ["loops", "Open loops"], ["structure", "Structure"], ["filming", "Filming"], ["hooks", "Hooks"], ["voice", "Voiceover"], ["comments", "Comments"], ["series", "30 days"], ["proof", "What worked"], ["checks", "Checklists"], ["days", "All 30 lines"]];
  const top = Math.max(...PB_YT);
  return `
  <header class="hero">
    <p class="mono kicker">Playbook</p>
    <h1>Make them <em>feel</em> something.</h1>
    <p class="lede">Ask the question, share a bit of you, and leave them to answer it. Based on videos that beat their own creator's usual views. Check it before you film and before you record.</p>
    <div class="pb-nav">${nav.map(([id, t]) => `<button class="chip" data-jump="pb-${id}">${t}</button>`).join("")}</div>
  </header>

  ${sec("short", "The short version", pbList([
    "<b>Open on a thought that stands alone.</b> No \"welcome back\", no \"day 4\". The day number comes second.",
    "<b>One big idea a day.</b> Name it, give it one line on where it's from, and get back to them.",
    "<b>Use things people can picture.</b> \"Suddenly you're 25, making your morning coffee\" beats \"life moves so fast\".",
    "<b>Ask something they can answer with a person, a place or a day.</b> Abstract questions get views. Specific ones get comments.",
    "<b>Leave the thought slightly unfinished.</b> If you wrap it up perfectly, there's nothing left to add.",
    "<b>Hold back one visual.</b> Save the tiny person, or the full painting, for the last few seconds.",
    "<b>Make each day work for someone who has never seen you.</b>",
    "<b>Zero advice, zero teaching.</b> No \"you should\", no explaining an idea, no \"here's why\". If you read something, one line is plenty, then wonder about it.",
    "<b>Be curious about everything,</b> including your own past. Say \"I wonder why\" instead of \"I used to struggle with\".",
    "<b>Ask it, never answer it.</b> The question, maybe a bit of your own life, then silence. What they think next is the video.",
  ], "ol") + `<p>Aim for <b>35 to 50 seconds</b>, roughly 90 to 125 spoken words.</p>`)}

  ${sec("balance", "Them and me: the balance", `<p>The hook is about them. The idea gives them something to chew on. Your experience makes it human. Then it goes back to them. Every day's talking points are laid out in these four parts.</p>` + pbTable(["Part", "What it does", "Ask yourself"], [
    ["<b>The idea</b>", "The concept in a line or two, with one line on where it's from", "Is this a story, or have I started a lesson?"],
    ["<b>Me</b>", "Your own experience of it. Go deep here, with a place and a detail", "Would I tell a friend this?"],
    ["<b>The turn</b>", "The question that turns it back on them", "Have I answered it? If so, cut the answer."],
    ["<b>Still wondering</b>", "A thought you're stuck on and haven't solved", "Would this keep someone awake, in a good way?"],
  ]) + pbList([
    "<b>Your story earns the question.</b> Admit something first, then wonder about it out loud.",
    "<b>Swap \"I learned that\" for \"have you noticed\".</b> Same point, but now it's theirs.",
    "<b>If the \"Me\" part runs past two or three sentences, cut it</b> and save the rest for another day.",
    "<b>Your past is a mystery to explore, not a problem to confess.</b> \"Why did that stick with me?\" works. \"I've been struggling\" doesn't belong here.",
  ]))}

  ${sec("loops", "Open loops: giving them a reason to stay", `<p>The loop here isn't a fact you're holding back. It's a question about their own life, and each part takes them a bit deeper into it. Here's how day 14 does it.</p>` + pbTable(["Part", "What it says", "Why they stay"], [
    ["<b>Opening line</b>", "You were an extra in a hundred lives today.", "It's strange, and it's about them"],
    ["<b>The idea</b>", "Sonder. Every stranger you pass has a life as full and messy as yours.", "It gives a name to something they've already felt"],
    ["<b>Me</b>", "I was at the Amsterdam marathon. I was cheering for whole lives I'll never hear about.", "You go first, so it feels safe to be honest"],
    ["<b>The turn</b>", "How many people's best day have you walked straight through?", "Turns it back on them, and nobody answers it"],
    ["<b>Still wondering</b>", "You might be in the back of somebody's favourite photo.", "A picture they'll still have tomorrow"],
    ["<b>Last line</b>", "Who's in the background of yours?", "Left open, so they carry on thinking"],
  ]) + pbList([
    "<b>Don't tease a fact you won't share.</b> \"I know why\" promises an answer. \"Have you ever noticed\" doesn't, so leaving it open never feels like a trick.", "<b>The painting is what pays off.</b> They get the finished piece. The thought stays theirs.",
    "<b>The painting is a loop too.</b> Don't show the finished piece or the tiny person early.",
    "<b>Get them playing along.</b> \"Whose laugh have you got?\" \"Which mornings would you take again?\"",
    "<b>The idea gets one line of history.</b> Who said it or where it's from, then straight back to the feeling. The rest is in your background notes.",
    "<b>Be a bit playful.</b> If a line makes you smile when you read it, keep it.",
  ]))}

  ${sec("structure", "The structure of a 45 second reel", `<p>Two open loops run at once. The voice asks a question and leaves it open. The painting hides its last detail until the end.</p>` + pbTable(["Time", "On screen", "Voice"], [
    ["0 to 3s", "Knife or brush already moving, close up. Hook as text.", "<b>Opening line</b>, first word on frame one"],
    ["3 to 10s", "You at the desk, pulled out, then hands and paint. Pictures pop in.", "<b>The idea</b>, as voiceover"],
    ["10 to 22s", "Split screen: you talking on top, the painting growing underneath. Your photos pop in.", "<b>Me</b>, to camera"],
    ["22 to 30s", "One slow, satisfying close-up, with one big phrase", "<b>The turn</b>, as voiceover"],
    ["30 to 38s", "The tiny person goes in", "<b>Still wondering</b>, as voiceover"],
    ["38 to 45s", "Pull back to the finished piece, then hang it on the wall", "<b>Last line</b>, then \"That's four. Twenty-six to go.\""],
  ]) + `<p class="small muted">Read straight through, each day's notes come to about 90 to 125 words, so they fit one reel. Say them your way rather than word for word.</p>`)}

  ${sec("filming", "Filming: the same shots, every painting", playbookFilming())}

  ${sec("hooks", "Hooks", `<p>Every strong hook opened a question in the viewer's head, whether or not it was phrased as one.</p>` + pbTable(["Type", "Seen in", "Your version"], [
    ["A question with a personal answer", "that1sarcasticgirl, 124x her usual views", "When did you last stare at nothing?"],
    ["A belief flipped", "makewithbrandon day 5, 6.1M views", "You could know everything about the sea and still not know the sea."],
    ["You, in an ordinary moment", "mind.observatory, 482x", "You'll never have this exact coffee again."],
    ["A strange fact about being human", "wisdoomer, 1,058x", "You've never seen the sky as it is right now."],
    ["Something to find", "werner_bronkhorst, 20x", "There are 29 paintings hidden in this one. What's hidden in you?"],
    ["A scene only they can fill in", "An extra idea, not from the research", "Who would you be if you'd never met anyone?"],
  ]))}

  ${sec("voice", "Voiceover", `<p>Talk to one friend who's sitting next to you while you paint.</p>` + pbList([
    "<b>Pace:</b> about 150 words a minute.",
    "<b>Work it out as you talk.</b> \"I don't know, maybe it's...\" sounds like thinking. \"The truth is...\" sounds like a lecture.",
    "<b>Start and finish on them.</b> The idea and your experience sit in the middle.",
    "<b>One idea per video.</b> If you need \"also\", that's another day.",
    "<b>Mix sentence lengths.</b> Leave a beat of brush sound after the line that matters most.",
    "<b>Leave small stumbles in.</b> foltzstudio's video kept its \"ums\" and got 42x his usual views.",
    "<b>Say it three times.</b> Use the take where you stopped performing.",
    "<b>Keep music underneath,</b> quiet enough to hear the knife on the board.",
  ]) + pbTable(["Sounds like a quote page", "Sounds like you"], [
    ["Boredom is the birthplace of creativity.", "What if something's been trying to reach you all day?"],
    ["Everything happens for a reason.", "Could you love the thing that's pushing against you?"],
    ["Try being more present this week.", "What if you're in one of those right now, and you don't know it?"],
    ["We must learn to be present.", "When did every gap in the day start needing something in it?"],
  ]))}

  ${sec("comments", "Comments without asking", `<p>On Instagram, specific questions got about eight times more comments per view than quotes read over a painting.</p>` + pbTable(["Format", "Comments per 1,000 views (middle video)"], [
    ["Direct question to the viewer", "1.96"], ["Artist telling their own story", "0.73"], ["Painting with music only", "0.60"], ["Observation about life", "0.43"], ["Quote or reflection over art", "0.17"],
  ]) + pbList([
    "<b>Let them place themselves.</b> Exact ages, years and days of the week. \"Suddenly you're 25\" filled up with people giving their birth year.",
    "<b>Start a list and leave it unfinished.</b> People add their own.",
    "<b>Ask about a person or a day.</b> \"Who would be looking for you?\" gets \"my mum\".",
    "<b>Say something people can disagree with.</b>",
    "<b>Leave a detail to spot,</b> and don't point it out.",
    "<b>Reply with a real follow-up,</b> like \"what was it about that day?\" The best comment can open a later video.",
    "<b>Skip \"comment below\", \"tag a friend\" and \"which is your favourite?\".</b> You want stories, not votes.",
  ], "ol"))}

  ${sec("series", "Keeping people coming back for 30 days", `<p>In the closest series to yours, ${pbLink("https://www.instagram.com/reel/DL-AQg1xtLq/", "30 art styles in 30 days by makewithbrandon")}, three days drew almost half the views. Day 1 wasn't one of them.</p>
    <div class="pb-chart" role="img" aria-label="Views per day across 30 days. Day 5 had 6.1 million, day 9 had 5.2 million and day 6 had 3.5 million. Most other days had about 0.4 to 0.7 million.">${PB_YT.map((v, i) => `<div title="Day ${i + 1}: ${v.toLocaleString("en-GB")} views"><span>${v > 1200000 ? (v / 1e6).toFixed(1) + "M" : ""}</span><i class="${v > 3e6 ? "hot" : ""}" style="height:${(v / top * 150).toFixed(1)}px"></i><b>${[1, 5, 10, 15, 20, 25, 30].includes(i + 1) ? i + 1 : ""}</b></div>`).join("")}</div>` + pbList([
    "<b>Finish all 30.</b> Two of his hits came on days 24 and 27.",
    "<b>A wall that fills up.</b> An empty space tomorrow is a better tease than \"follow for part 2\".",
    "<b>The countdown line.</b> Same words, same place, every day. It's on each day's page.",
    "<b>A hidden link.</b> Put one small repeated detail in every painting and never mention it.",
    "<b>A bigger question over the whole series:</b> can you feel fully alive again without going anywhere? Return to it on days 1, 10, 20 and 30.",
    "<b>\"I saw it, I painted it\" carousel.</b> Your photo, then the painting. Made for Striding Edge.",
    "<b>A 10 to 15 second version.</b> The finished painting and one question, nothing else.",
  ]) + `<h3>What to check after 48 hours</h3>` + pbTable(["Number", "If it's weak", "Change"], [
    ["Viewers still there at 3 seconds", "They didn't get the hook", "Opening line and first shot"],
    ["Average watch time", "The middle sags", "Cut your story by a third, move the turn earlier"],
    ["Sends per reach", "Nobody thought of a friend", "Make it about a relationship"],
    ["Comments per 1,000 views", "You answered it for them", "Cut the answer, keep the question"],
  ]))}

  ${sec("proof", "Videos that beat their creator's normal", `<p>"Times usual" compares each video with that creator's own middle video.</p>` + pbTable(["Video", "Views", "Times usual", "What to take"], [
    [pbLink("https://www.instagram.com/reel/DecyvTdoT5V/", "alice.tillack"), "119K", "22x", "Your exact format: painting in the studio over a life question"],
    [pbLink("https://www.instagram.com/reel/Df49meuJP0F/", "bloombybarkha"), "1.9M", "73x", "Only three shots. Satisfying strokes can hold longer."],
    [pbLink("https://www.instagram.com/reel/Dcld2kLxy82/", "foltzstudio"), "3.9M", "42x", "His own unpolished voice"],
    [pbLink("https://www.tiktok.com/@mercipourlalumiere/video/7698469536168693025", "mercipourlalumiere"), "1.0M", "143x", "\"I saw it, I painted it\": photo, then painting"],
    [pbLink("https://www.instagram.com/reel/DYSM8J5yzSj/", "werner_bronkhorst"), "111M", "276x", "Tiny people give viewers something to find. It looks like a collab post, so some reach was borrowed."],
    [pbLink("https://www.tiktok.com/@wisdoomer/video/7438630467584183585", "wisdoomer"), "78.2M", "1,058x", "A new thought about yourself, shown through quick examples"],
    [pbLink("https://www.tiktok.com/@mind.observatory/video/7692515033414192398", "mind.observatory"), "12.0M", "482x", "An exact age and an ordinary day you can picture"],
    [pbLink("https://www.tiktok.com/@cw.tapes/video/7719229918646701342", "cw.tapes"), "1.4M", "1,709x", "Bob Ross on looking but never seeing. Your theme exactly."],
  ]) + `<p class="small muted">Views as of 1 January 2027. Other creators' retention graphs are private, so your own graphs should overrule anything here. The ${pbLink("https://claude.ai/artifact/8bnxWcw3xqwRNCDGAHyAQ8", "full research doc")} has every video and how they were scored.</p>`)}

  ${sec("checks", "Checklists", `<p>The filming list is on each day's own page, under "Paint this one" and "Film this one".</p><div class="pb-checks">${Object.entries(PB_CHECKS).map(([name, list]) => `<div><h3>${name}</h3>${list.map((t) => `<label class="check"><input type="checkbox" data-tick="${esc(t)}" ${ticks[t] ? "checked" : ""}><span>${esc(t)}</span></label>`).join("")}</div>`).join("")}</div><button class="btn ghost small-btn pad-top" id="pb-clear">Clear ticks for the next painting</button>`)}

  ${sec("days", "All 30 opening and last lines", `<p>These come straight from your day pages, so edits there show up here.</p>` + pbTable(["Day", "Painting", "Open with", "Leave them with"], Array.from({ length: TOTAL }, (_, i) => getDay(i + 1)).map((d) => [`<a href="#/day/${d.n}">${pad(d.n)}</a>`, esc(d.place || d.title), `<b>${esc(d.hook)}</b>`, esc(d.ending)])))}`;
}
function bindPlaybook() {
  $$("[data-jump]").forEach((b) => b.addEventListener("click", () => document.getElementById(b.dataset.jump).scrollIntoView({ behavior: "smooth", block: "start" })));
  const save = (t) => { try { localStorage.setItem("art-playbook-ticks", JSON.stringify(t)); } catch { /* storage unavailable */ } };
  $$("[data-tick]").forEach((c) => c.addEventListener("change", () => { const t = pbTicks(); if (c.checked) t[c.dataset.tick] = 1; else delete t[c.dataset.tick]; save(t); }));
  $("#pb-clear").addEventListener("click", () => { save({}); $$("[data-tick]").forEach((c) => { c.checked = false; }); });
}
