// Starting plan. Everything here is a first draft: every field can be edited on the site,
// and your edits are what get saved.
// Each day is one video: a deeper thought, a painting that evokes it and a personal connection.
// The 30 drafted videos live in days.js. The style is picked afterwards, to fit the feeling.

window.ART_DEFAULTS = {
  chapters: [
    { name: "Waking up", from: 1, to: 6 },
    { name: "Curiosity", from: 7, to: 12 },
    { name: "Connection", from: 13, to: 18 },
    { name: "Letting go", from: 19, to: 24 },
    { name: "Becoming", from: 25, to: 30 },
  ],

  ideas: [
    "Simple joys: golf, cars, singing, coffee",
    "Growing up going to Portugal",
    "Disney trips as a kid",
    "Building bad habits, and building good ones back",
    "Making something of myself vs overthinking and doing nothing",
  ],

  themes: ["Connection", "Freedom", "Presence", "Gratitude", "Curiosity", "Belonging", "Play", "Courage", "Simplicity", "Wonder"],

  // Artists and movements to borrow a technique from. Pick one per memory, or type your own.
  styles: [
    { name: "Van Gogh", group: "Thick paint and texture", how: "Heavy swirling impasto: every stroke follows the movement of the scene, laid on thick with a stiff brush or knife.", materials: ["Heavy body white", "Stiff hog brushes"] },
    { name: "Wayne Thiebaud", group: "Thick paint and texture", how: "Thick, buttery paint with bright coloured outlines glowing round every shape, and strong shadows.", materials: ["Heavy body white", "Gel medium"] },
    { name: "Frank Auerbach", group: "Thick paint and texture", how: "Paint applied, scraped off and rebuilt again and again until it's centimetres thick.", materials: ["Heavy body white", "Gel medium"] },
    { name: "Anselm Kiefer", group: "Thick paint and texture", how: "Sand, cracked paste and rough surfaces worked into the paint for a heavy, raw landscape.", materials: ["Modelling paste", "Fine sand", "Crackle medium"] },
    { name: "Antoni Tàpies", group: "Thick paint and texture", how: "A surface built up like an old wall, with marks and symbols scratched into it.", materials: ["Modelling paste", "Wooden skewer or clay tool"] },
    { name: "Gerhard Richter", group: "Thick paint and texture", how: "Layers of wet colour pulled across the board with a squeegee. Every pull is a gamble.", materials: ["Squeegee or old card", "Slow-drying medium"] },
    { name: "Edward Hopper", group: "Painting masters", how: "Quiet scenes held together by strong light and long shadows. Simple shapes, careful light.", materials: ["Fine detail brush"] },
    { name: "Caravaggio", group: "Painting masters", how: "Figures lit dramatically out of near-total darkness (chiaroscuro).", materials: ["Fine detail brush", "Glazing medium"] },
    { name: "Vermeer", group: "Painting masters", how: "Soft window light built up in thin glazes over a careful underpainting.", materials: ["Glazing medium", "Fine detail brush"] },
    { name: "Monet", group: "Painting masters", how: "Painted in one sitting with broken, flickering colour to catch the light before it changes.", materials: [] },
    { name: "Seurat", group: "Painting masters", how: "A full scene built entirely from small dots of pure colour that mix in the eye.", materials: ["Cotton buds", "Fine detail brush"] },
    { name: "Cézanne", group: "Painting masters", how: "The scene broken into blocky planes of colour, built with parallel strokes.", materials: [] },
    { name: "Trompe-l'œil", group: "Painting masters", how: "An object, such as an old photo, painted so realistically it looks taped onto the board.", materials: ["Fine detail brush", "Reference photo printout"] },
    { name: "Lawren Harris (Group of Seven)", group: "Landscape and place", how: "Smooth, simplified, monumental mountains and skies in cool clean colour.", materials: ["Soft blending brush", "Masking tape (low tack)"] },
    { name: "Tom Thomson", group: "Landscape and place", how: "Wild lakes and wind-bent pines in bold, chunky strokes on a coloured ground.", materials: ["Stiff hog brushes"] },
    { name: "Peter Doig", group: "Landscape and place", how: "Dreamy, hazy scenes with drips, soft washes and odd colour, like a half-remembered memory.", materials: ["Slow-drying medium", "Glazing medium"] },
    { name: "David Hockney", group: "Landscape and place", how: "Saturated, sunny colour with flat shapes and squiggly water patterns.", materials: ["Masking tape (low tack)"] },
    { name: "Hiroshi Nagai (city pop)", group: "Landscape and place", how: "Crisp 80s look: smooth gradient skies, hard-edged palms, pools and buildings.", materials: ["Masking tape (low tack)", "Soft blending brush"] },
    { name: "Japanese woodblock (Hokusai)", group: "Landscape and place", how: "Flat areas of colour, fine dark outlines and stylised waves and clouds.", materials: ["Fine detail brush"] },
    { name: "Magritte", group: "Mind and meaning", how: "A realistic scene with one impossible, dreamlike twist.", materials: ["Fine detail brush", "Soft blending brush"] },
    { name: "Hilma af Klint", group: "Mind and meaning", how: "Symbols, spirals and soft geometric diagrams in pastel and gold.", materials: ["Metallic gold acrylic", "Ruler and pencil"] },
    { name: "Kandinsky", group: "Mind and meaning", how: "Painting a piece of music: shapes, lines and colours that follow the sound.", materials: [] },
    { name: "Rothko", group: "Mind and meaning", how: "Soft glowing blocks of colour built from dozens of thin layers.", materials: ["Glazing medium", "Large flat brush"] },
    { name: "Frida Kahlo", group: "Mind and meaning", how: "A self-portrait surrounded by the symbols, places and things of a story.", materials: ["Fine detail brush", "Mirror or reference photo"] },
    { name: "Basquiat", group: "Mind and meaning", how: "Raw and layered: words, crowns and crossings-out painted straight in.", materials: ["Paint pens"] },
    { name: "Klimt", group: "Pattern, graphic and bold", how: "A figure or scene wrapped in dense gold pattern.", materials: ["Metallic gold acrylic", "Fine detail brush"] },
    { name: "Bridget Riley", group: "Pattern, graphic and bold", how: "Precise lines and curves that seem to move: an optical illusion painted by hand.", materials: ["Masking tape (low tack)", "Ruler and pencil"] },
    { name: "Yayoi Kusama", group: "Pattern, graphic and bold", how: "Obsessive dots and nets covering everything.", materials: ["Cotton buds"] },
    { name: "Roy Lichtenstein", group: "Pattern, graphic and bold", how: "A comic-book panel with bold outlines and hand-painted halftone dots.", materials: ["Fine detail brush", "Card for stencils"] },
    { name: "Jackson Pollock", group: "Pattern, graphic and bold", how: "Drips and pours from above, moving round the board with the whole body.", materials: ["Pouring medium", "Drop cloth or old sheet"] },
    { name: "Shepard Fairey", group: "Pattern, graphic and bold", how: "A layered stencil poster with a limited palette and collage texture.", materials: ["Card for stencils", "Craft knife", "Cutting mat"] },
    { name: "Raised azulejo tiles", group: "Pattern, graphic and bold", how: "Portuguese blue and white tiles built up in modelling paste and finished with a glossy varnish.", materials: ["Modelling paste", "Gloss varnish", "Ruler and pencil"] },
  ],

  // Used every day, so listed once on the Materials page.
  kit: [
    "8x10 inch canvas boards (30)",
    "Acrylic paint set",
    "Titanium white (large tube)",
    "Brush set (flat, round, fan)",
    "Palette knife set",
    "Mini palette knives",
    "Fine black paint pen or size 0 / 00 brush",
    "Palette or old plate",
    "Gesso",
    "Water jar and paper towel",
    "Matte varnish",
    "Ruler, pencil and cocktail sticks",
  ],
  frames: [
    "Pine stripwood 12 x 25mm, 2.4m (about 20)",
    "PVA wood glue",
    "Flat metal corner plates",
    "Sawtooth hangers",
    "Sandpaper",
    "Dark wood stain",
    "Mitre box and saw",
    "Corner clamps",
    "3mm slot cut in the strips (table saw or timber merchant)",
  ],
};
