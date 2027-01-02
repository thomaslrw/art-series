# 30 Days of Art

Planner for my 30-day art series: one happy memory a day, from early childhood to now. Each day has the memory, how it felt, the deeper thought behind it, the composition, a style picked to fit, what I'll say while painting, a mood board and the materials it needs. Ideas holds every memory before it's given a day; Styles lists the artists and techniques to borrow from.

## How it saves
- Everything is edited on the site itself and saves as you type.
- It saves in the browser straight away, and in Supabase once signed in (same project and sign-in as the 2027 dashboard, table `brand_items`, kinds `art_day`, `art_ideas`, `art_shop`, `art_series`). No extra SQL needed.
- Mood board images: drag them in from Pinterest, Google or the desktop, paste a copied image with Cmd/Ctrl+V, upload, or paste a link. Images are shrunk before saving. If a site won't let the image be copied, its link is saved instead.

## Files
`index.html`, `styles.css`, `app.js`, `data.js` (chapters, starting memory ideas, the style library, the everyday kit and the frame materials), `days.js` (the 30 stories and talking points), `places.js` (the 30 paintings: people in places, with the pictures in `img/days`), `notes.js` (each day's concept, opening line, talking points, last line and background notes), `library.js` (every idea in the Library: add new ones here, no business or self-help), `libpage.js` (the Library page), `steps.js` (how to paint each day, step by step, and which step each close-up belongs to), `paintpage.js` (the painting page, `#/paint/N`), `shots.js` (what to film and overlay each day), `shoot.js` (the filming page for each day), `playbook.js` (the Playbook page: how to film, voice and post each reel), `config.js`.
