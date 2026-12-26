import type { Lab } from "../types";

const HEAD = (title: string, style: string) =>
  `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${title}</title>\n  <style>\n${style}  </style>\n</head>\n`;

const GALLERY_BODY =
  '<body>\n  <h1>Our trip to Bohol</h1>\n  <div class="gallery">\n    <figure class="featured"><img src="hills.jpg" alt="The Chocolate Hills at sunrise"><figcaption>Chocolate Hills</figcaption></figure>\n    <figure><img src="tarsier.jpg" alt="A tiny tarsier holding a branch"><figcaption>A tarsier</figcaption></figure>\n    <figure><img src="river.jpg" alt="A green river between palm trees"><figcaption>Loboc River</figcaption></figure>\n    <figure><img src="beach.jpg" alt="White sand and clear water"><figcaption>Alona Beach</figcaption></figure>\n    <figure><img src="church.jpg" alt="An old stone church"><figcaption>Baclayon Church</figcaption></figure>\n    <figure><img src="lunch.jpg" alt="Grilled fish and rice on a banana leaf"><figcaption>Lunch on the boat</figcaption></figure>\n  </div>\n</body>\n</html>\n';

const THEME_BODY =
  '<body>\n  <h1>Kape Corner</h1>\n  <p>Small-batch coffee from the hills of Benguet, roasted every Monday.</p>\n  <div class="card">\n    <h2>This week</h2>\n    <p>Barako, dark and strong. Best with pandesal.</p>\n  </div>\n  <p><a class="button" href="order.html">Order a bag</a></p>\n</body>\n</html>\n';

const BUTTONS_BODY =
  '<body>\n  <h1>Plant shop <span class="badge">New</span></h1>\n  <p>Easy plants for a sunny window: snake plants, pothos and a little cactus.</p>\n  <p>\n    <a class="button" href="plants.html">See the plants</a>\n    <button class="button" type="button">Add to basket</button>\n  </p>\n</body>\n</html>\n';

const LIKE_BODY =
  '<body>\n  <h1>Mango float</h1>\n  <p>Layers of ripe mango, cream and graham crackers. No oven needed.</p>\n  <button id="like" type="button">Like</button>\n  <p id="likes">Likes: 0</p>\n';

const SHOP_CARD = (name: string, text: string) => `    <div class="card">\n      <span class="badge">Sale</span>\n      <h2>${name}</h2>\n      <p>${text}</p>\n    </div>\n`;

const SHOP_BODY =
  "<body>\n  <header><strong>Corner shop</strong></header>\n  <main>\n" +
  SHOP_CARD("Mango shake", "Sweet, cold and made while you wait.") +
  SHOP_CARD("Pandesal", "Ten warm rolls in a paper bag.") +
  SHOP_CARD("Coconut soap", "Three bars, made by hand in Quezon.") +
  SHOP_CARD("Rice", "Five kilos, from this year's harvest.") +
  SHOP_CARD("Candles", "For the next brownout. They burn for six hours.") +
  '  </main>\n  <div class="basket">Basket: 2 items, 145 pesos</div>\n</body>\n</html>\n';

const PHOTO_BODY = (first: string, boat: string, market: string) =>
  `<body>\n  <h1>A day at Taal Lake</h1>\n${first}  <p>We took the first bus from Manila and were at the lake before eight.</p>\n\n  <h2>On the water</h2>\n${boat}\n  <h2>Lunch</h2>\n${market}</body>\n</html>\n`;

const ICON_BODY = (logo: string, play: string, close: string) =>
  `<body>\n${logo}  <h1>Radio Kape</h1>\n  <p>Now playing: Morning songs</p>\n\n  <button class="play" type="button">\n${play}  </button>\n\n  <button class="close" type="button"${close}  </button>\n</body>\n</html>\n`;

export const html2Labs: Lab[] = [
  {
    id: "web2-gallery",
    course: "html-2",
    title: "A photo gallery",
    level: 2,
    brief: [
      "The starter is a page of six photos from a trip, each in a `<figure>` inside a `.gallery` box. Right now they are stacked one under the other. Turn the gallery into a **grid** that fits any screen.",
      "1. Give `.gallery` `display: grid`.",
      "2. Give it columns with `grid-template-columns: repeat(auto-fill, minmax(140px, 1fr))`, so a phone gets two columns and a wide screen more.",
      "3. Give it a `gap`.",
      "4. The first photo has `class=\"featured\"`. Make a `.featured` rule with `grid-column: span 2`.",
      "5. Make the pictures fill their cells: an `img` rule with `width: 100%` (or `max-width: 100%`).",
      { code: ".gallery {\n  display: grid;\n  ...\n}\n.featured { grid-column: span 2; }", lang: "html" },
      { tip: "The photos will show their alt text until you copy pictures with those names into the folder. That is fine: the grid works the same." },
    ],
    file: "gallery.html",
    starter:
      HEAD(
        "Our trip to Bohol",
        "    body { font-family: sans-serif; padding: 0 16px; }\n    figure { margin: 0; }\n    figcaption { font-size: 14px; color: #444; }\n    /* 1 to 3: the gallery box */\n\n    /* 4. the featured photo, two columns wide */\n\n    /* 5. pictures as wide as their cell */\n\n",
      ) + GALLERY_BODY,
    tests: [
      { name: "the gallery is a grid", contains: "\\.gallery(?![\\w-])[^{}<>/]*\\{[^}]*\\bdisplay\\s*:\\s*grid\\b", hint: "Add a rule .gallery { display: grid; } in the style tag." },
      { name: "columns that fit the screen", contains: "\\.gallery(?![\\w-])[^{}<>/]*\\{[^}]*\\bgrid-template-columns\\s*:\\s*repeat\\(\\s*auto-(?:fill|fit)\\s*,\\s*minmax\\(", hint: "Add grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); to the .gallery rule." },
      { name: "a gap", contains: "\\.gallery(?![\\w-])[^{}<>/]*\\{[^}]*\\bgap\\s*:\\s*\\d", hint: "Add gap: 8px; to the .gallery rule." },
      { name: "the featured photo spans two columns", contains: "\\.featured(?![\\w-])[^{}<>/]*\\{[^}]*\\bgrid-column\\s*:[^;}]*\\bspan\\s+2\\b", hint: "Add a rule .featured { grid-column: span 2; }" },
      { name: "pictures fill their cells", contains: "(?<![\\w.#-])img(?![\\w-])[^{}<>/]*\\{[^}]*\\b(?:max-)?width\\s*:\\s*100%", hint: "Add a rule img { width: 100%; } so each picture is as wide as its cell." },
    ],
    hints: [
      "Three of the rules go in one block: .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }",
      "minmax(140px, 1fr) means each column is at least 140px, and the columns share whatever room is left.",
      "img { width: 100%; height: auto; display: block; } makes each picture fit its cell exactly.",
    ],
    solution:
      HEAD(
        "Our trip to Bohol",
        "    body { font-family: sans-serif; padding: 0 16px; }\n    figure { margin: 0; }\n    figcaption { font-size: 14px; color: #444; }\n    .gallery {\n      display: grid;\n      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));\n      gap: 8px;\n    }\n    .featured { grid-column: span 2; }\n    img { width: 100%; height: auto; display: block; border-radius: 6px; }\n",
      ) + GALLERY_BODY,
  },
  {
    id: "web2-fix-the-page",
    course: "html-2",
    title: "Fix the page",
    level: 2,
    brief: [
      "The starter is the page of a club that explores tide pools. It looks fine, but it only really works for people who can see it and tap it. Fix it so everyone can use it:",
      "1. Give the `<html>` tag a `lang` attribute.",
      "2. Give the photo an `alt` that says what it shows.",
      "3. The two `<h3>` headings come straight after the `<h1>`: make them `<h2>`.",
      "4. Put everything after the `<h1>` in a `<main>` landmark.",
      "5. Give the email box a `<label>` whose `for` matches its `id`.",
      "6. The Subscribe `<div>` is not a real button: make it a `<button>` (keep `class=\"btn\"`).",
      "7. Change the link text *click here* to words that say where the link goes.",
      "8. The note is light grey (`#bbb`) on white, which is hard to read: give `.note` a dark grey, such as `#555`.",
      { code: '<label for="email">Your email</label>\n<input type="email" id="email" placeholder="you@example.com">', lang: "html" },
      { tip: "After the fixes, the page looks almost the same. The difference is for screen readers, keyboards and anyone reading in bright sun." },
    ],
    file: "fix.html",
    starter:
      '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Tide Pool Club</title>\n  <style>\n    body { font-family: sans-serif; padding: 0 16px; }\n    .note { color: #bbb; }\n    .btn { display: inline-block; padding: 8px 16px; border: 0; border-radius: 6px; background: teal; color: white; font-size: 16px; }\n  </style>\n</head>\n<body>\n  <h1>Tide Pool Club</h1>\n  <img src="crab.jpg">\n  <h3>Next trip</h3>\n  <p>We meet at the pier on Saturday at 7 am, when the tide is lowest.</p>\n  <p class="note">Bring water shoes, a hat and sun cream.</p>\n  <p>To see the tide times for the month, <a href="tides.html">click here</a>.</p>\n  <h3>Get the newsletter</h3>\n  <input type="email" id="email" placeholder="Your email">\n  <div class="btn">Subscribe</div>\n</body>\n</html>\n',
    tests: [
      { name: "the page language", contains: "<html\\b[^>]*\\blang\\s*=\\s*[\"']?[a-z]", hint: 'Add the language to the html tag: <html lang="en">.' },
      { name: "the photo has alt text", contains: "^(?!.*<img\\b(?![^>]*\\balt\\s*=))(?=.*<img\\b[^>]*\\balt\\s*=\\s*(?:\"[^\"]*\\w|'[^']*\\w|\\w))", hint: 'Describe the photo: <img src="crab.jpg" alt="A small red crab in a rock pool">.' },
      { name: "headings in order", contains: "^(?!.*<h[3-6]\\b)(?=.*<h2\\b)", hint: "Change both <h3> ... </h3> to <h2> ... </h2>: they come straight after the h1." },
      { name: "a main landmark", contains: "<main\\b[^>]*>(?=(?:(?!</main>).)*Next trip)(?:(?!</main>).)*Subscribe(?:(?!</main>).)*</main>", hint: "Put <main> after the h1 and </main> before </body>, around everything else." },
      { name: "the email box has a label", contains: "(?=.*<input\\b[^>]*\\bid\\s*=\\s*[\"']?email[\"'\\s>/]).*<label\\b[^>]*\\bfor\\s*=\\s*[\"']?email[\"'\\s>]", hint: 'Add <label for="email">Your email</label> just before the input.' },
      { name: "a real button", contains: "^(?!.*<div\\b[^>]*\\bclass\\s*=\\s*[\"']?btn\\b)(?=.*<button\\b[^>]*>(?:(?!</button>).)*Subscribe)", hint: 'Change <div class="btn">Subscribe</div> to <button class="btn" type="submit">Subscribe</button>.' },
      { name: "link text that makes sense", contains: "^(?!.*click\\s+here)(?=.*<a\\b[^>]*\\bhref\\s*=\\s*[\"']?tides\\.html[^>]*>(?:(?!</a>).)*\\w(?:(?!</a>).)*</a>)", hint: 'Make the link text say where it goes: <a href="tides.html">the tide times for the month</a>.' },
      { name: "the note is easy to read", contains: "^(?!.*#bbb)(?=.*\\.note(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])color\\s*:)", hint: "Change the colour in the .note rule to a dark grey: .note { color: #555; }" },
    ],
    hints: [
      "Go down the page from the top and fix one thing at a time. Save after each fix.",
      "The link can keep its sentence: <p>See <a href=\"tides.html\">the tide times for the month</a>.</p>",
      "The button keeps its look because it keeps class=\"btn\": <button class=\"btn\" type=\"submit\">Subscribe</button>",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Tide Pool Club</title>\n  <style>\n    body { font-family: sans-serif; padding: 0 16px; }\n    .note { color: #555; }\n    .btn { display: inline-block; padding: 8px 16px; border: 0; border-radius: 6px; background: teal; color: white; font-size: 16px; }\n  </style>\n</head>\n<body>\n  <h1>Tide Pool Club</h1>\n  <main>\n    <img src="crab.jpg" alt="A small red crab in a rock pool">\n    <h2>Next trip</h2>\n    <p>We meet at the pier on Saturday at 7 am, when the tide is lowest.</p>\n    <p class="note">Bring water shoes, a hat and sun cream.</p>\n    <p>See <a href="tides.html">the tide times for the month</a>.</p>\n    <h2>Get the newsletter</h2>\n    <label for="email">Your email</label>\n    <input type="email" id="email" placeholder="you@example.com">\n    <button class="btn" type="submit">Subscribe</button>\n  </main>\n</body>\n</html>\n',
  },
  {
    id: "web2-theme",
    course: "html-2",
    title: "Light and dark theme",
    level: 2,
    brief: [
      "The starter is the page of a small coffee shop. Its colours are typed into the rules one by one, and the red `#c0392b` three times. Move them into **custom properties**, then add a dark theme.",
      "1. Make a `:root` rule that sets `--bg`, `--text` and `--accent`, with the colours the page uses now.",
      "2. In the `body` rule, use `var(--bg)` for the background and `var(--text)` for the colour.",
      "3. Use `var(--accent)` in the `h1`, `.card` and `.button` rules, instead of `#c0392b`.",
      "4. Add `@media (prefers-color-scheme: dark) { ... }` with a `:root` rule inside that changes `--bg` and `--text` to dark-mode colours, for example `#1e1b18` and `#f2ede4`.",
      { code: ":root {\n  --bg: #fffdf7;\n  ...\n}\nbody { background: var(--bg); ... }", lang: "html" },
      { tip: "Switch your phone to dark mode after saving: only the variables change, and the whole page follows." },
    ],
    file: "theme.html",
    starter:
      HEAD(
        "Kape Corner",
        "    /* 1. the colours, as custom properties on :root */\n\n    body { font-family: sans-serif; padding: 0 16px; background: #fffdf7; color: #222; }\n    h1 { color: #c0392b; }\n    .card { border: 2px solid #c0392b; padding: 12px; border-radius: 8px; }\n    .button { display: inline-block; padding: 8px 16px; border-radius: 8px; background: #c0392b; color: white; text-decoration: none; }\n    /* 4. dark mode: change only the variables */\n\n",
      ) + THEME_BODY,
    tests: [
      { name: "the colours on :root", contains: ":root\\s*\\{(?=[^}]*--bg\\s*:)(?=[^}]*--text\\s*:)[^}]*--accent\\s*:", hint: "Add :root { --bg: #fffdf7; --text: #222; --accent: #c0392b; } at the top of the style tag." },
      { name: "the body uses the variables", contains: "(?<![\\w.#-])body(?![\\w-])[^{}<>/]*\\{(?=[^}]*\\bbackground(?:-color)?\\s*:\\s*var\\(\\s*--bg\\s*\\))[^}]*(?<![\\w-])color\\s*:\\s*var\\(\\s*--text\\s*\\)", hint: "In the body rule: background: var(--bg); color: var(--text);" },
      { name: "the accent is used three times", contains: "(?:var\\(\\s*--accent\\s*[),].*){3}", hint: "Write var(--accent) in the h1, .card and .button rules, where #c0392b is now." },
      { name: "the red is typed only once", contains: "^(?!(?:.*#c0392b){2})", hint: "Keep #c0392b only in :root, and use var(--accent) everywhere else." },
      { name: "a dark theme", contains: "@media[^{]*prefers-color-scheme\\s*:\\s*dark[^{]*\\{(?:[^{}]*\\{[^{}]*\\})*?[^{}]*?:root\\s*\\{(?=[^}]*--bg\\s*:)[^}]*--text\\s*:", hint: "Add @media (prefers-color-scheme: dark) { :root { --bg: #1e1b18; --text: #f2ede4; } } after the other rules." },
    ],
    hints: [
      "A custom property is set like any property, with two dashes in front of its name: --accent: #c0392b;",
      "var(--accent) can go anywhere a colour can, also inside a border: border: 2px solid var(--accent);",
      "In the dark query, set only the variables. The body rule does not change at all.",
    ],
    solution:
      HEAD(
        "Kape Corner",
        "    :root {\n      --bg: #fffdf7;\n      --text: #222;\n      --accent: #c0392b;\n    }\n    body { font-family: sans-serif; padding: 0 16px; background: var(--bg); color: var(--text); }\n    h1 { color: var(--accent); }\n    .card { border: 2px solid var(--accent); padding: 12px; border-radius: 8px; }\n    .button { display: inline-block; padding: 8px 16px; border-radius: 8px; background: var(--accent); color: white; text-decoration: none; }\n    @media (prefers-color-scheme: dark) {\n      :root {\n        --bg: #1e1b18;\n        --text: #f2ede4;\n      }\n    }\n",
      ) + THEME_BODY,
  },
  {
    id: "web2-buttons",
    course: "html-2",
    title: "Buttons that respond",
    level: 3,
    brief: [
      "The starter is the top of a plant shop's page: a heading with a New badge, and two things styled as buttons with `class=\"button\"`. Make them feel alive, gently, and keep them still for people who asked for less motion.",
      "1. In the `.button` rule, add a `transition`, for example for `background-color` and `transform`.",
      "2. Add a rule for `.button:hover` and `.button:focus-visible` that changes the `background` (and, if you like, `transform: translateY(-2px)`).",
      "3. Make `@keyframes` that pop or wiggle, and play them on `.badge` with `animation`, using the keyframes' name.",
      "4. Add `@media (prefers-reduced-motion: reduce) { ... }` that sets `transition: none` on `.button` and `animation: none` on `.badge`.",
      { code: "@keyframes pop {\n  from { transform: scale(0.6); }\n  to { transform: scale(1); }\n}\n.badge { animation: pop 0.4s ease-out; }", lang: "html" },
      { tip: "To see the reduced-motion version, switch on *Remove animations* (or *Reduce motion*) in your phone's accessibility settings and reload." },
    ],
    file: "buttons.html",
    starter:
      HEAD(
        "Plant shop",
        "    body { font-family: sans-serif; padding: 0 16px; }\n    .button { display: inline-block; padding: 10px 18px; border: 0; border-radius: 8px; background: #1e7a46; color: white; font-size: 16px; text-decoration: none; }\n    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; background: gold; font-size: 14px; }\n    /* 2. a darker green on hover and on keyboard focus */\n\n    /* 3. keyframes for the badge */\n\n    /* 4. less motion for people who ask for it */\n\n",
      ) + BUTTONS_BODY,
    tests: [
      { name: "the buttons have a transition", contains: "\\.button(?![\\w-])[^{}<>/:]*\\{[^}]*\\btransition(?:-property)?\\s*:(?!\\s*none\\b)", hint: "Add transition: background-color 0.2s, transform 0.2s; to the .button rule." },
      { name: "a hover style", contains: "\\.button:hover[^{]*\\{[^}]*\\bbackground(?:-color)?\\s*:", hint: "Add a rule .button:hover, .button:focus-visible { background: darkgreen; }" },
      { name: "a keyboard focus style", contains: "\\.button:focus(?:-visible)?(?![\\w-])[^{}<>/]*\\{", hint: "Add .button:focus-visible to the hover rule, with a comma: .button:hover, .button:focus-visible { ... }" },
      { name: "the badge plays keyframes", contains: "@keyframes\\s+([\\w-]+).*\\.badge(?![\\w-])[^{}<>/]*\\{[^}]*\\banimation(?:-name)?\\s*:[^;}]*(?<![\\w-])\\1(?![\\w-])|\\.badge(?![\\w-])[^{}<>/]*\\{[^}]*\\banimation(?:-name)?\\s*:[^;}]*(?<![\\w-])([\\w-]+)(?![\\w-]).*@keyframes\\s+\\2(?![\\w-])", hint: "Write @keyframes pop { from { ... } to { ... } } and add animation: pop 0.4s ease-out; to the .badge rule, with the same name." },
      { name: "less motion when asked", contains: "@media[^{]*prefers-reduced-motion\\s*:\\s*reduce[^{]*\\{(?=(?:[^{}]*\\{[^{}]*\\})*?[^{}]*\\{[^}]*\\btransition\\s*:\\s*none)(?=(?:[^{}]*\\{[^{}]*\\})*?[^{}]*\\{[^}]*\\banimation\\s*:\\s*none)", hint: "Add @media (prefers-reduced-motion: reduce) { .button { transition: none; } .badge { animation: none; } } at the end." },
    ],
    hints: [
      "The transition goes on .button itself, not on the hover rule, so the button also eases back when you move away.",
      "Keyframes are a name and steps: @keyframes pop { from { transform: scale(0.6); } to { transform: scale(1); } }",
      "The reduced-motion query goes last, so its rules win over the ones above with the same selector.",
    ],
    solution:
      HEAD(
        "Plant shop",
        "    body { font-family: sans-serif; padding: 0 16px; }\n    .button { display: inline-block; padding: 10px 18px; border: 0; border-radius: 8px; background: #1e7a46; color: white; font-size: 16px; text-decoration: none; transition: background-color 0.2s, transform 0.2s; }\n    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; background: gold; font-size: 14px; animation: pop 0.5s ease-out; }\n    .button:hover,\n    .button:focus-visible {\n      background: #0f5530;\n      transform: translateY(-2px);\n    }\n    @keyframes pop {\n      from { transform: scale(0.6); opacity: 0; }\n      to { transform: scale(1); opacity: 1; }\n    }\n    @media (prefers-reduced-motion: reduce) {\n      .button { transition: none; }\n      .badge { animation: none; }\n    }\n",
      ) + BUTTONS_BODY,
  },
  {
    id: "web2-like-button",
    course: "html-2",
    title: "A like button",
    level: 2,
    brief: [
      "The starter is a recipe page with a Like button and a paragraph that says `Likes: 0`. Nothing happens yet when you tap the button. Write a `<script>` at the end of the body so that every tap:",
      "1. Adds 1 to the number of likes, and shows it in the paragraph with `textContent`, as `Likes: 1`, `Likes: 2` and so on.",
      "2. Adds the class `liked` to the button, with `classList.add`.",
      "Then give `.liked` a style in the `<style>` tag, for example a pink background, so the button shows it has been liked.",
      { code: '<script>\n  const button = document.querySelector("#like");\n  ...\n  button.addEventListener("click", () => {\n    ...\n  });\n</script>', lang: "html" },
      { tip: "Keep the count in a variable made with `let`, outside the listener, so it is not reset to 0 on every tap." },
    ],
    file: "like.html",
    starter:
      HEAD("Mango float", "    body { font-family: sans-serif; padding: 0 16px; }\n    #like { font-size: 18px; padding: 8px 16px; border-radius: 8px; }\n    /* a style for the button once it has been liked */\n\n") +
      LIKE_BODY +
      "  <!-- your script goes here, after the button and the paragraph -->\n\n</body>\n</html>\n",
    tests: [
      { name: "a script after the button", contains: "<p\\b[^>]*\\bid\\s*=\\s*[\"']?likes[\"'\\s>].*<script\\b", hint: "Write <script> ... </script> at the end of the body, after the paragraph with id likes." },
      { name: "finds the button", contains: "querySelector\\s*\\(\\s*[\"'`]#like[\"'`]|getElementById\\s*\\(\\s*[\"'`]like[\"'`]", hint: 'Find the button: const button = document.querySelector("#like");' },
      { name: "listens for a tap", contains: "addEventListener\\s*\\(\\s*[\"'`]click[\"'`]", hint: 'Listen for taps: button.addEventListener("click", () => { ... });' },
      { name: "shows the count", contains: "<script\\b(?:(?!</script>).)*\\.(?:textContent|innerText)\\s*=(?!=)", hint: "Show the count: likes.textContent = `Likes: ${count}`;" },
      { name: "a liked class with a style", contains: "(?=.*classList\\.(?:add|toggle)\\s*\\(\\s*[\"'`]liked[\"'`])(?=.*\\.liked(?![\\w-])[^{}<>/]*\\{[^}]*[\\w-]\\s*:)", hint: 'In the listener: button.classList.add("liked"); and in the style tag: .liked { background: pink; }' },
    ],
    hints: [
      'Find both elements first: const button = document.querySelector("#like"); and const likes = document.querySelector("#likes");',
      "Then let count = 0; and in the listener: count = count + 1; likes.textContent = `Likes: ${count}`;",
      "Adding a class that is already there does nothing, so classList.add(\"liked\") is safe on every tap.",
    ],
    solution:
      HEAD("Mango float", "    body { font-family: sans-serif; padding: 0 16px; }\n    #like { font-size: 18px; padding: 8px 16px; border-radius: 8px; }\n    .liked { background: hotpink; color: white; }\n") +
      LIKE_BODY +
      '  <script>\n    const button = document.querySelector("#like");\n    const likes = document.querySelector("#likes");\n    let count = 0;\n    button.addEventListener("click", () => {\n      count = count + 1;\n      likes.textContent = `Likes: ${count}`;\n      button.classList.add("liked");\n    });\n  </script>\n</body>\n</html>\n',
  },
  {
    id: "web2-sticky-shop",
    course: "html-2",
    title: "Badges and a sticky header",
    level: 2,
    brief: [
      "The starter is the page of a small online shop: a header, five cards with a *Sale* badge, and a basket bar. Nothing is positioned yet, so the badges sit in the text and the header scrolls away.",
      "1. Give `.card` `position: relative`, so its badge can be measured from it.",
      "2. Give `.badge` `position: absolute`, with a `top` and a `right`.",
      "3. Make the `header` sticky: `position: sticky` with `top: 0`.",
      "4. Give the `header` a `z-index` of 1 or more, so the cards go under it.",
      "5. Keep `.basket` at the bottom of the screen: `position: fixed` with `left`, `right` and `bottom` at 0.",
      "6. Give the `body` a `padding-bottom` of about 80px, so the bar never hides the last card.",
      { code: ".card { position: relative; }\n.badge {\n  position: absolute;\n  ...\n}", lang: "html" },
      { tip: "Open the page and scroll to the very end. Can you read the whole last card? If not, make the padding bigger." },
    ],
    file: "shop.html",
    starter:
      HEAD(
        "Corner shop",
        "    body { font-family: sans-serif; margin: 0; }\n    header { background: #14532d; color: white; padding: 12px 16px; }\n    main { padding: 0 16px; }\n    .card { border: 1px solid #ccc; border-radius: 8px; padding: 16px; margin: 16px 0; background: white; }\n    .badge { background: crimson; color: white; padding: 2px 8px; border-radius: 999px; font-size: 14px; }\n    .basket { background: #fef3c7; padding: 16px; }\n    /* write your rules here, or add to the ones above */\n\n",
      ) + SHOP_BODY,
    tests: [
      { name: "each card is a box to measure from", contains: "\\.card(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])position\\s*:\\s*relative", hint: "Add position: relative; to the .card rule." },
      { name: "the badge is in the corner", contains: "^(?=.*\\.badge(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])position\\s*:\\s*absolute)(?=.*\\.badge(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])(?:top|inset)\\s*:)(?=.*\\.badge(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])(?:right|inset)\\s*:)", hint: "In the .badge rule: position: absolute; top: 8px; right: 8px;" },
      { name: "a sticky header", contains: "^(?=.*(?<![\\w.#-])header(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])position\\s*:\\s*(?:-webkit-)?sticky)(?=.*(?<![\\w.#-])header(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])top\\s*:\\s*0)", hint: "In the header rule: position: sticky; top: 0;" },
      { name: "the header is over the cards", contains: "(?<![\\w.#-])header(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])z-index\\s*:\\s*\\+?0*[1-9]", hint: "Add z-index: 10; to the header rule." },
      { name: "the basket stays at the bottom", contains: "^(?=.*\\.basket(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])position\\s*:\\s*fixed)(?=.*\\.basket(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])(?:bottom\\s*:\\s*0|inset\\s*:\\s*auto\\s+0(?:px)?\\s+0))", hint: "In the .basket rule: position: fixed; left: 0; right: 0; bottom: 0;" },
      { name: "room for the bar at the end", contains: "(?<![\\w.#-])(?:body|main)(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])(?:padding-bottom\\s*:\\s*(?:0?\\.?[1-9]|calc|var)|padding\\s*:\\s*[^\\s;}]+\\s+[^\\s;}]+\\s+(?:0?\\.?[1-9]|calc|var))", hint: "Add padding-bottom: 80px; to the body rule." },
    ],
    hints: [
      "Start with .card { position: relative; }. Nothing seems to change, but the badge needs it.",
      "Then .badge { position: absolute; top: 8px; right: 8px; } and header { position: sticky; top: 0; z-index: 10; }. You can add these to the rules that are already there.",
      "The bar is .basket { position: fixed; left: 0; right: 0; bottom: 0; } and the room for it is body { padding-bottom: 80px; }.",
    ],
    solution:
      HEAD(
        "Corner shop",
        "    body { font-family: sans-serif; margin: 0; padding-bottom: 80px; }\n    header { position: sticky; top: 0; z-index: 10; background: #14532d; color: white; padding: 12px 16px; }\n    main { padding: 0 16px; }\n    .card { position: relative; border: 1px solid #ccc; border-radius: 8px; padding: 16px; margin: 16px 0; background: white; }\n    .badge { position: absolute; top: 8px; right: 8px; background: crimson; color: white; padding: 2px 8px; border-radius: 999px; font-size: 14px; }\n    .basket { position: fixed; left: 0; right: 0; bottom: 0; background: #fef3c7; padding: 16px; }\n",
      ) + SHOP_BODY,
  },
  {
    id: "web2-order-form",
    course: "html-2",
    title: "An order form that helps",
    level: 3,
    brief: [
      "The starter is an order form for rice cakes. Every box is a plain text box with no rules, and the form accepts anything. Make it help people.",
      "1. The box `email`: the right `type`, `autocomplete=\"email\"` and `required`.",
      "2. The box `phone`: `type=\"tel\"`, `autocomplete=\"tel\"`, `required`, and a `pattern` for exactly 11 digits.",
      "3. The box `qty`: `type=\"number\"`, from 1 to 20 with `min` and `max`, and `required`.",
      "4. In the CSS, give a box a red border with `:user-invalid`.",
      "5. Turn the browser's own messages off with `novalidate` on the form. Then write a `<script>` at the end of the body that listens for `submit`. When `form.checkValidity()` is not true, stop the form with `preventDefault` and put a helpful text in the paragraph with id `message`.",
      { code: 'form.addEventListener("submit", (event) => {\n  if (form.checkValidity()) {\n    ...\n  } else {\n    ...\n  }\n});', lang: "html" },
      { tip: "Say what to fix: *Check your email, a phone number with 11 digits, and 1 to 20 boxes.* Then try it: an empty form, a phone number that is too short, 0 boxes, and an order that is right." },
    ],
    file: "order.html",
    starter:
      HEAD(
        "Order rice cakes",
        "    body { font-family: sans-serif; padding: 0 16px; }\n    label { display: block; margin-top: 12px; }\n    input { font-size: 16px; padding: 8px; width: 100%; box-sizing: border-box; }\n    button { font-size: 16px; padding: 10px 18px; margin-top: 16px; }\n    #message { color: #b00020; }\n    /* 4. a red border for a box with a mistake */\n\n",
      ) +
      '<body>\n  <h1>Order rice cakes</h1>\n  <form id="order">\n    <label for="email">Email</label>\n    <input type="text" id="email" name="email">\n\n    <label for="phone">Phone (11 digits, like 09171234567)</label>\n    <input type="text" id="phone" name="phone">\n\n    <label for="qty">How many boxes? (1 to 20)</label>\n    <input type="text" id="qty" name="qty">\n\n    <button type="submit">Order</button>\n    <p id="message"></p>\n  </form>\n  <!-- 5. your script goes here -->\n\n</body>\n</html>\n',
    tests: [
      { name: "the email box", contains: "<input\\b(?=[^>]*\\sid\\s*=\\s*[\"']?email[\"'\\s>/])(?=[^>]*\\stype\\s*=\\s*[\"']?email[\"'\\s>/])(?=[^>]*\\sautocomplete\\s*=\\s*[\"']?[^\"'>]*\\bemail\\b)(?=[^>]*\\srequired(?![\\w-]))", hint: 'The email box: <input type="email" id="email" name="email" autocomplete="email" required>' },
      { name: "the phone box", contains: "<input\\b(?=[^>]*\\sid\\s*=\\s*[\"']?phone[\"'\\s>/])(?=[^>]*\\stype\\s*=\\s*[\"']?tel[\"'\\s>/])(?=[^>]*\\sautocomplete\\s*=\\s*[\"']?[^\"'>]*\\btel\\b)(?=[^>]*\\srequired(?![\\w-]))", hint: 'The phone box needs type="tel" autocomplete="tel" and required.' },
      { name: "exactly 11 digits", contains: "<input\\b(?=[^>]*\\sid\\s*=\\s*[\"']?phone[\"'\\s>/])[^>]*\\spattern\\s*=\\s*[\"']?\\^?\\(?(?:0?9)?(?:\\[0-9\\]|\\[\\\\d\\]|\\\\d)(?:\\{\\s*(?:9|1[01])\\s*\\}|(?:\\[0-9\\]|\\\\d){8,10})", hint: 'Add pattern="[0-9]{11}" to the phone box.' },
      { name: "from 1 to 20 boxes", contains: "<input\\b(?=[^>]*\\sid\\s*=\\s*[\"']?qty[\"'\\s>/])(?=[^>]*\\stype\\s*=\\s*[\"']?number[\"'\\s>/])(?=[^>]*\\smin\\s*=\\s*[\"']?1[\"'\\s>/])(?=[^>]*\\smax\\s*=\\s*[\"']?20[\"'\\s>/])(?=[^>]*\\srequired(?![\\w-]))", hint: 'The qty box: type="number" min="1" max="20" required.' },
      { name: "a border for mistakes", contains: ":user-invalid(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])(?:border|outline|box-shadow)(?:-[\\w-]+)?\\s*:", hint: "In the style tag: input:user-invalid { border: 2px solid #b00020; }" },
      { name: "the browser's messages are off", contains: "<form\\b[^>]*\\snovalidate(?![\\w-])|\\.noValidate\\s*=\\s*true", hint: 'Add novalidate to the form tag: <form id="order" novalidate>' },
      { name: "the form is checked when it is sent", contains: "<script\\b(?=(?:(?!</script>).)*(?:addEventListener\\s*\\(\\s*[\"'`]submit[\"'`]|\\.onsubmit\\s*=))(?=(?:(?!</script>).)*\\b(?:check|report)Validity\\s*\\()(?:(?!</script>).)*\\.preventDefault\\s*\\(", hint: "In the submit listener, test form.checkValidity(), and call event.preventDefault(); when it is not true." },
      { name: "a message on the page", contains: "<script\\b(?=(?:(?!</script>).)*\\bmessage\\b)(?:(?!</script>).)*\\.(?:textContent|innerText)\\s*=(?!=)\\s*[^;]*\\w\\s+\\w", hint: 'In the else: message.textContent = "Check your email, a phone number with 11 digits, and 1 to 20 boxes.";' },
    ],
    hints: [
      "Do the three boxes first and try them before you add novalidate: the browser shows its own messages, so you can see that your rules work.",
      'In the script, find the form and the paragraph: const form = document.querySelector("#order"); and const message = document.querySelector("#message");',
      "In the listener: if (form.checkValidity()) { message.textContent = \"\"; } else { event.preventDefault(); message.textContent = \"...\"; }. To put the cursor in the first wrong box, add form.querySelector(\":invalid\").focus(); in the else.",
    ],
    solution:
      HEAD(
        "Order rice cakes",
        "    body { font-family: sans-serif; padding: 0 16px; }\n    label { display: block; margin-top: 12px; }\n    input { font-size: 16px; padding: 8px; width: 100%; box-sizing: border-box; }\n    button { font-size: 16px; padding: 10px 18px; margin-top: 16px; }\n    #message { color: #b00020; }\n    input:user-invalid { border: 2px solid #b00020; }\n",
      ) +
      '<body>\n  <h1>Order rice cakes</h1>\n  <form id="order" novalidate>\n    <label for="email">Email</label>\n    <input type="email" id="email" name="email" autocomplete="email" required>\n\n    <label for="phone">Phone (11 digits, like 09171234567)</label>\n    <input type="tel" id="phone" name="phone" autocomplete="tel" pattern="[0-9]{11}" required>\n\n    <label for="qty">How many boxes? (1 to 20)</label>\n    <input type="number" id="qty" name="qty" min="1" max="20" required>\n\n    <button type="submit">Order</button>\n    <p id="message"></p>\n  </form>\n  <script>\n    const form = document.querySelector("#order");\n    const message = document.querySelector("#message");\n    form.addEventListener("submit", (event) => {\n      if (form.checkValidity()) {\n        message.textContent = "";\n      } else {\n        event.preventDefault();\n        message.textContent = "Check your email, a phone number with 11 digits, and 1 to 20 boxes.";\n        form.querySelector(":invalid").focus();\n      }\n    });\n  </script>\n</body>\n</html>\n',
  },
  {
    id: "web2-photo-page",
    course: "html-2",
    title: "A fast photo page",
    level: 2,
    brief: [
      "The starter is a page about a day trip, with three photos. They are too wide for a phone, the text jumps while they load, and nobody knows what is on them. The photo files are not there, so the browser shows the alt text in their place. That is fine for this lab.",
      "1. In the CSS, let pictures shrink: `max-width: 100%` and `height: auto` on `img`.",
      "2. Give each `<img>` its real `width` and `height`. `lake-800.jpg` is 800 by 450, and `boat.jpg` and `market.jpg` are 600 by 400.",
      "3. Give each `<img>` an `alt` that says what you could see on it.",
      "4. The lake exists in three widths: `lake-400.jpg`, `lake-800.jpg` and `lake-1600.jpg`. Offer all three with `srcset`, and say with `sizes` how wide the picture is.",
      "5. On screens from 700px, the boat should be another picture: `boat-wide.jpg`. Use `<picture>` with a `<source>`.",
      '6. Load the boat and the market with `loading="lazy"`, but not the lake: it is at the top.',
      "7. Put the boat and the market each in a `<figure>` with a `<figcaption>`.",
      { code: '<figure>\n  <picture>\n    <source media="..." srcset="...">\n    <img ...>\n  </picture>\n  <figcaption>...</figcaption>\n</figure>', lang: "html" },
      { tip: 'The page is at most 800px wide, so for the lake `sizes="(min-width: 800px) 800px, 100vw"` fits well.' },
    ],
    file: "trip.html",
    starter: HEAD("A day at Taal Lake", "    body { font-family: sans-serif; padding: 0 16px; max-width: 800px; }\n    figure { margin: 0; }\n    figcaption { color: #555; font-size: 14px; }\n    /* 1. pictures that shrink */\n\n") + PHOTO_BODY('  <img src="lake-800.jpg">\n', '  <img src="boat.jpg">\n', '  <img src="market.jpg">\n'),
    tests: [
      { name: "pictures shrink on a small screen", contains: "^(?=.*(?<![\\w.#-])img(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])(?:max-)?width\\s*:\\s*100%)(?=.*(?<![\\w.#-])img(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])height\\s*:\\s*auto)", hint: "In the style tag: img { max-width: 100%; height: auto; }" },
      { name: "every picture has its size", contains: "^(?=.*<img\\b)(?!.*<img\\b(?![^>]*\\swidth\\s*=\\s*[\\\"']?\\d))(?!.*<img\\b(?![^>]*\\sheight\\s*=\\s*[\\\"']?\\d))", hint: 'Add width="800" height="450" to the lake and width="600" height="400" to the other two.' },
      { name: "every picture has alt text", contains: "^(?=.*<img\\b)(?!.*<img\\b(?![^>]*\\salt\\s*=\\s*(?:\\\"[^\\\"]*\\w|'[^']*\\w)))", hint: 'Say what is on each photo: alt="Blue water and a small volcano behind it".' },
      { name: "three widths of the lake", contains: "<img\\b(?=[^>]*\\ssrcset\\s*=\\s*[\\\"'][^\\\"']*lake-400\\.jpg\\s+400w)(?=[^>]*\\ssrcset\\s*=\\s*[\\\"'][^\\\"']*lake-800\\.jpg\\s+800w)(?=[^>]*\\ssrcset\\s*=\\s*[\\\"'][^\\\"']*lake-1600\\.jpg\\s+1600w)(?=[^>]*\\ssizes\\s*=\\s*[\\\"'][^\\\"']*\\d\\s*(?:vw|px|r?em)\\b)", hint: 'srcset="lake-400.jpg 400w, lake-800.jpg 800w, lake-1600.jpg 1600w" and sizes="(min-width: 800px) 800px, 100vw"' },
      { name: "another boat on wide screens", contains: "<picture\\b[^>]*>(?:(?!</picture>).)*<source\\b(?=(?:[^>\\\"']|\\\"[^\\\"]*\\\"|'[^']*')*\\smedia\\s*=\\s*[\\\"'][^\\\"']*width)(?=(?:[^>\\\"']|\\\"[^\\\"]*\\\"|'[^']*')*\\ssrcset\\s*=\\s*[\\\"'][^\\\"']*boat)(?:(?!</picture>).)*<img\\b[^>]*boat", hint: 'Inside <picture>, before the img: <source media="(min-width: 700px)" srcset="boat-wide.jpg">' },
      { name: "only the pictures below are lazy", contains: "^(?=.*<img\\b(?=[^>]*\\bboat[\\w-]*\\.jpg)[^>]*\\sloading\\s*=\\s*[\\\"']?lazy)(?=.*<img\\b(?=[^>]*\\bmarket\\.jpg)[^>]*\\sloading\\s*=\\s*[\\\"']?lazy)(?!.*<img\\b(?=[^>]*\\blake-\\d+\\.jpg)[^>]*\\sloading\\s*=\\s*[\\\"']?lazy)", hint: 'Add loading="lazy" to the boat and the market, and leave it off the lake.' },
      { name: "two figures with captions", contains: "(?:<figure\\b[^>]*>(?=(?:(?!</figure>).)*<img\\b)(?=(?:(?!</figure>).)*<figcaption\\b[^>]*>(?:(?!</figcaption>).)*\\w)(?:(?!</figure>).)*</figure>.*){2}", hint: "Put each of the two in <figure> ... </figure>, with <figcaption>Our boat for the morning</figcaption> after the picture." },
    ],
    hints: [
      "Begin with the CSS rule, then give each img its width, height and alt. Every attribute is separated from the next by a space, and the order does not matter.",
      "The lake keeps its src and gets srcset and sizes. In srcset, a file name and its width such as 400w stand together, with a comma between the pairs.",
      "The boat: <figure>, inside it <picture> with the source first and the img last, then </picture>, then <figcaption>. The market needs no <picture>: just figure, img and figcaption.",
    ],
    solution: HEAD("A day at Taal Lake", "    body { font-family: sans-serif; padding: 0 16px; max-width: 800px; }\n    figure { margin: 0; }\n    figcaption { color: #555; font-size: 14px; }\n    img { max-width: 100%; height: auto; }\n") + PHOTO_BODY(
        '  <img src="lake-800.jpg"\n    srcset="lake-400.jpg 400w, lake-800.jpg 800w, lake-1600.jpg 1600w"\n    sizes="(min-width: 800px) 800px, 100vw"\n    width="800" height="450" alt="Blue water with a small volcano behind it">\n',
        '  <figure>\n    <picture>\n      <source media="(min-width: 700px)" srcset="boat-wide.jpg">\n      <img src="boat.jpg" width="600" height="400" loading="lazy" alt="A narrow wooden boat with an orange roof">\n    </picture>\n    <figcaption>Our boat for the morning</figcaption>\n  </figure>\n',
        '  <figure>\n    <img src="market.jpg" width="600" height="400" loading="lazy" alt="Grilled fish on banana leaves">\n    <figcaption>The market in Talisay</figcaption>\n  </figure>\n',
      ),
  },
  {
    id: "web2-icon-buttons",
    course: "html-2",
    title: "Icon buttons",
    level: 2,
    brief: [
      "The starter is the page of a small radio, with a button that says Play and one with the letter X. Draw proper icons for them, and a logo.",
      '1. In the button `play`, put an inline `<svg>` with a `viewBox` in front of the word. Draw a triangle with a `<path>`. The word Play stays, so hide the icon from screen readers with `aria-hidden="true"`.',
      "2. In the button `close`, replace the letter X with an `<svg>` that has two crossing lines, as `<line>` or `<path>`. Hide it from screen readers too.",
      "3. The close button now has no text. Give the **button** the name `Close` with `aria-label`.",
      "4. Draw both icons in `currentColor`. In the CSS, give `button` a `color`, and another `color` on `:hover`.",
      '5. Above the heading, draw a logo with at least one `<circle>` and one `<rect>`. It is a picture of its own, so give its svg `role="img"` and an `aria-label` that says what it is.',
      { code: '<svg viewBox="0 0 24 24" width="24" height="24" ...>\n  <path d="M6 4 L... L... Z" />\n</svg>', lang: "html" },
      { tip: 'On a sheet of 24 by 24, keep 3 or 4 free on every side. Lines need a stroke and a stroke-width, and a shape made of lines needs fill="none".' },
    ],
    file: "radio.html",
    starter: HEAD("Radio Kape", "    body { font-family: sans-serif; padding: 0 16px; }\n    button { font-size: 18px; padding: 10px 16px; border: 1px solid #ccc; border-radius: 8px; background: white; }\n    /* 4. a color for the buttons, and another one on hover */\n\n") + ICON_BODY("  <!-- 5. the logo -->\n", "    Play\n", ">\n    X\n"),
    tests: [
      { name: "a play icon", contains: "<button\\b[^>]*\\bplay\\b[^>]*>(?:(?!</button>).)*<svg\\b(?=[^>]*\\sviewBox\\s*=\\s*[\\\"']\\s*-?[\\d.]+(?:[\\s,]+-?[\\d.]+){3})(?:(?!</svg>).)*<(?:path\\b[^>]*\\sd\\s*=\\s*[\\\"']\\s*M|polygon\\b[^>]*\\spoints\\s*=)", hint: 'In the play button: <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M6 4 L20 12 L6 20 Z" /></svg>' },
      { name: "the word Play, and a hidden icon", contains: "<button\\b[^>]*\\bplay\\b[^>]*>(?=(?:(?!</button>).)*<svg\\b[^>]*\\saria-hidden\\s*=\\s*[\\\"']?true)(?=(?:(?:(?!</button>).)*>)?[^<]*\\bPlay\\b)", hint: 'Keep the word Play in the button, and add aria-hidden="true" to the svg.' },
      { name: "a cross made of lines", contains: "<button\\b[^>]*\\bclose\\b[^>]*>(?!\\s*X\\s*<)(?:(?!</button>).)*<svg\\b(?=[^>]*\\sviewBox\\s*=)(?=[^>]*\\saria-hidden\\s*=\\s*[\\\"']?true)(?:(?!</svg>).)*(?:<line\\b(?:(?!</svg>).)*<line\\b|<path\\b(?:(?!</svg>).)*(?:\\d\\s*M|<path\\b)|<path\\b[^>]*z)", hint: 'Replace the X: <path d="M5 5 L19 19 M19 5 L5 19" /> in an svg with fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true".' },
      { name: "the close button has a name", contains: "<button\\b(?=[^>]*\\bclass\\s*=\\s*[\\\"']?[^\\\"'>]*\\bclose\\b)[^>]*\\saria-label\\s*=\\s*[\\\"'][^\\\"']*\\bclose\\b", hint: '<button class="close" type="button" aria-label="Close">' },
      { name: "icons in the colour of the text", contains: "^(?=.*<button\\b[^>]*\\bplay\\b[^>]*>(?:(?!</button>).)*currentColor)(?=.*<button\\b[^>]*\\bclose\\b[^>]*>(?:(?!</button>).)*currentColor)|\\{[^}]*(?<![\\w-])(?:fill|stroke)\\s*:\\s*currentColor", hint: 'Use fill="currentColor" for the triangle and stroke="currentColor" for the cross.' },
      { name: "another colour on hover", contains: "^(?=.*(?:(?<![\\w.#-])button|\\.play|\\.close)(?![\\w-])(?!:)[^{}<>/]*\\{[^}]*(?<![\\w-])color\\s*:)(?=.*(?:(?<![\\w.#-])button|\\.play|\\.close)?:hover[^{}<>/]*\\{[^}]*(?<![\\w-])color\\s*:)", hint: "Add color: #14532d; to the button rule, and button:hover { color: #b45309; } below it." },
      { name: "a logo with a name", contains: "<svg\\b(?=[^>]*\\srole\\s*=\\s*[\\\"']?img)(?=[^>]*\\saria-label\\s*=\\s*[\\\"'][^\\\"']*\\w|[^>]*>\\s*<title\\b[^>]*>\\s*\\w)(?=[^>]*\\sviewBox\\s*=)[^>]*>(?=(?:(?!</svg>).)*<circle\\b)(?:(?!</svg>).)*<rect\\b", hint: 'The logo: <svg viewBox="0 0 100 100" width="80" height="80" role="img" aria-label="A small radio"> with a <rect> and a <circle> in it.' },
    ],
    hints: [
      'The triangle: put the pen at M6 4, draw to L20 12 and L6 20, and close it with Z. fill="currentColor" goes on the svg or on the path.',
      'The cross is one path with two lines: M5 5 L19 19 M19 5 L5 19. It needs fill="none", stroke="currentColor" and stroke-width="2". The aria-label belongs on the button, and the aria-hidden on the svg.',
      "The logo can be simple: a <rect> with round corners for the radio, and one or two <circle> for the speakers. Draw the rect first, because later shapes lie on top.",
    ],
    solution: HEAD("Radio Kape", "    body { font-family: sans-serif; padding: 0 16px; }\n    button { font-size: 18px; padding: 10px 16px; border: 1px solid #ccc; border-radius: 8px; background: white; color: #14532d; }\n    button:hover { color: #b45309; }\n") + ICON_BODY(
        '  <svg viewBox="0 0 100 100" width="80" height="80" role="img" aria-label="A small radio with two speakers">\n    <rect x="5" y="25" width="90" height="55" rx="10" fill="#14532d" />\n    <circle cx="30" cy="52" r="16" fill="#fef3c7" />\n    <circle cx="70" cy="52" r="16" fill="#fef3c7" />\n  </svg>\n',
        '    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">\n      <path d="M6 4 L20 12 L6 20 Z" />\n    </svg>\n    Play\n',
        ' aria-label="Close">\n    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">\n      <path d="M5 5 L19 19 M19 5 L5 19" />\n    </svg>\n',
      ),
  },
  {
    id: "web2-festival",
    course: "html-2",
    title: "A festival page",
    level: 3,
    brief: [
      "A project that combines **CSS grid**, **Pages everyone can use**, **CSS variables and themes**, **Transitions and animations** and **A little JavaScript on a page**.",
      "Your town is holding a weekend festival, with music, food and dance. Build its page, for phones first. The page must have:",
      "1. The skeleton with a `lang` attribute, and the **viewport** meta tag.",
      "2. Its colours in **custom properties** on `:root`, used with `var()` in at least two places.",
      "3. A `<header>` holding the `<h1>`, a `<main>`, and a `<footer>`.",
      "4. A **grid** of at least three acts: elements with `class=\"act\"` inside an `.acts` box, and an `.acts` rule with `display: grid` and `grid-template-columns`.",
      "5. At least one picture, and every `<img>` with an `alt`.",
      "6. A sign-up box for the newsletter: an email `<input>` with a `<label>` whose `for` matches its `id`.",
      "7. A `transition` on something that changes on hover, and a `prefers-reduced-motion: reduce` query that turns it off.",
      "8. A `<script>` at the end of the body with a button that changes the page when tapped: its `textContent` or a class, set from an `addEventListener(\"click\", ...)`.",
      { code: '<div class="acts">\n  <div class="act">Banda Kalye</div>\n  <div class="act">Tinikling</div>\n  ...\n</div>', lang: "html" },
      { tip: "Ideas for the button: a *Show tomorrow* button that swaps the day's programme, a *Dark mode* button that toggles a class on the body, or a *Going* button that counts people." },
    ],
    file: "festival.html",
    starter:
      '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <!-- 1. the viewport meta tag, and the page language on the html tag -->\n  <title>Fiesta weekend</title>\n  <style>\n    /* 2. the colours, as custom properties */\n    body { font-family: sans-serif; padding: 0 16px; }\n    /* 4. the acts in a grid */\n    /* 7. a transition on hover, and less motion when asked */\n  </style>\n</head>\n<body>\n  <!-- 3. a header with the h1, then main, then a footer -->\n  <h1>Fiesta weekend</h1>\n  <p>Two days of music, food and dance in the plaza.</p>\n\n  <!-- 4. the acts; 5. a picture with alt text -->\n\n  <!-- 6. the newsletter: an email box with its label -->\n\n  <!-- 8. a button, and a script at the end of the body -->\n\n</body>\n</html>\n',
    tests: [
      { name: "language and viewport", contains: "^(?=.*<html\\b[^>]*\\blang\\s*=\\s*[\"']?[a-z]).*<meta\\b(?=[^>]*\\bname\\s*=\\s*[\"']?viewport)(?=[^>]*\\bwidth\\s*=\\s*device-width)[^>]*>", hint: 'Write <html lang="en">, and add <meta name="viewport" content="width=device-width, initial-scale=1"> to the head.' },
      { name: "colours in custom properties", contains: "^(?=.*:root\\s*\\{[^}]*--[\\w-]+\\s*:)(?=(?:.*?var\\(\\s*--[\\w-]+){2})", hint: "Add :root { --main: #d35400; --bg: #fffaf2; } and use var(--main) and var(--bg) in your rules." },
      { name: "header, main and footer", contains: "<header\\b[^>]*>(?:(?!</header>).)*<h1\\b.*<main\\b[^>]*>.*</main>.*<footer\\b[^>]*>(?:(?!</footer>).)*\\w(?:(?!</footer>).)*</footer>", hint: "Put the h1 in <header> ... </header>, the content in <main> ... </main>, then a <footer> with a line of text." },
      { name: "a grid of acts", contains: "(?=.*\\.acts(?![\\w-])[^{}<>/]*\\{(?=[^}]*\\bdisplay\\s*:\\s*grid\\b)[^}]*\\bgrid-template-columns\\s*:)(?=(?:.*?<[a-z][\\w-]*\\b[^>]*\\bclass\\s*=\\s*(?:\"(?:[^\"]*\\s)?act[\\s\"]|'(?:[^']*\\s)?act[\\s']|act[\\s>/])){3})", hint: 'Put three <div class="act"> inside a <div class="acts">, and add .acts { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }' },
      { name: "pictures with alt text", contains: "^(?!.*<img\\b(?![^>]*\\balt\\s*=))(?=.*<img\\b(?=[^>]*\\bsrc\\s*=)[^>]*\\balt\\s*=\\s*(?:\"[^\"]*\\w|'[^']*\\w|\\w))", hint: 'Add a picture with a description, <img src="plaza.jpg" alt="Dancers in the plaza at night">, and check every img has an alt.' },
      { name: "a labelled email box", contains: "<label\\b[^>]*\\bfor\\s*=\\s*[\"']?([\\w-]+)[\"'\\s>].*<input\\b(?=[^>]*\\btype\\s*=\\s*[\"']?email)[^>]*\\bid\\s*=\\s*[\"']?\\1[\"'\\s>/]|<input\\b(?=[^>]*\\btype\\s*=\\s*[\"']?email)[^>]*\\bid\\s*=\\s*[\"']?([\\w-]+)[\"'\\s>/].*<label\\b[^>]*\\bfor\\s*=\\s*[\"']?\\2[\"'\\s>]", hint: 'Add <label for="email">Your email</label> and <input type="email" id="email" name="email">.' },
      { name: "a transition, and less motion when asked", contains: "^(?=.*\\btransition\\s*:\\s*(?!none)[a-z]).*@media[^{]*prefers-reduced-motion\\s*:\\s*reduce[^{]*\\{(?:[^{}]*\\{[^{}]*\\})*?[^{}]*\\{[^}]*\\btransition\\s*:\\s*none", hint: "Add transition: transform 0.2s; to the acts or the button, and @media (prefers-reduced-motion: reduce) { .act { transition: none; } } at the end." },
      { name: "a button that changes the page", contains: "<button\\b.*<script\\b(?=(?:(?!</script>).)*addEventListener\\s*\\(\\s*[\"'`]click[\"'`])(?:(?!</script>).)*(?:\\.(?:textContent|innerText)\\s*=(?!=)|classList\\.(?:add|remove|toggle)\\s*\\()", hint: 'After the button, at the end of the body: <script> document.querySelector("#go").addEventListener("click", () => { ... }); </script>' },
    ],
    hints: [
      "Build it in the order of the list and save after each part. Start with the skeleton and the landmarks, then the grid, then the colours, then the motion, then the script.",
      "The grid is one rule: .acts { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }",
      "For a dark mode button: body.dark { --bg: #1b1b1f; --text: #eee; } in the style tag, and document.body.classList.toggle(\"dark\") in the listener.",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Fiesta weekend</title>\n  <style>\n    :root {\n      --main: #c0392b;\n      --bg: #fffaf2;\n      --text: #222;\n      --card: #ffe8cc;\n    }\n    body.dark {\n      --bg: #1b1b1f;\n      --text: #eeeeee;\n      --card: #3a2f28;\n    }\n    body { font-family: sans-serif; padding: 0 16px; background: var(--bg); color: var(--text); }\n    h1 { color: var(--main); }\n    img { max-width: 100%; height: auto; border-radius: 8px; }\n    .acts { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }\n    .act { padding: 12px; border-radius: 8px; background: var(--card); transition: transform 0.2s; }\n    .act:hover { transform: translateY(-4px); }\n    button { padding: 8px 16px; border: 0; border-radius: 8px; background: var(--main); color: white; font-size: 16px; }\n    @media (prefers-reduced-motion: reduce) {\n      .act { transition: none; }\n    }\n  </style>\n</head>\n<body>\n  <header>\n    <h1>Fiesta weekend</h1>\n    <p>Two days of music, food and dance in the plaza.</p>\n    <button id="theme" type="button">Dark mode</button>\n  </header>\n  <main>\n    <img src="plaza.jpg" alt="Dancers in bright costumes in the plaza at night">\n    <h2>Saturday</h2>\n    <div class="acts">\n      <div class="act"><h3>Banda Kalye</h3><p>Brass band, 4 pm</p></div>\n      <div class="act"><h3>Tinikling</h3><p>Bamboo dance, 6 pm</p></div>\n      <div class="act"><h3>Lechon contest</h3><p>Food stalls, 7 pm</p></div>\n    </div>\n    <h2>Newsletter</h2>\n    <form>\n      <label for="email">Your email</label>\n      <input type="email" id="email" name="email" required>\n      <button type="submit">Sign up</button>\n    </form>\n  </main>\n  <footer>\n    <p>Made on my phone for the town fiesta</p>\n  </footer>\n  <script>\n    const themeButton = document.querySelector("#theme");\n    themeButton.addEventListener("click", () => {\n      document.body.classList.toggle("dark");\n      themeButton.textContent = document.body.classList.contains("dark") ? "Light mode" : "Dark mode";\n    });\n  </script>\n</body>\n</html>\n',
  },
  {
    id: "web2-help-desk",
    course: "html-2",
    title: "Help desk",
    level: 2,
    brief: [
      "The starter is the page of a small shop. Everything is on it at once. Make it calm: things should open only when somebody taps.",
      "1. Give the box `#menu` the attribute **`popover`**, and put a button **Menu** in front of it that opens it with `popovertarget`.",
      "2. Turn the three questions into three **`<details>`**, each with the question in its `<summary>`.",
      '3. Add a **`<dialog>`** with the question *Empty the basket?* In it goes a `<form method="dialog">` with two buttons: one to keep the things, and one with `id="yes"` to empty the basket.',
      "4. In the script: a tap on `#clear` opens the dialog with **`showModal()`**.",
      "5. A tap on `#yes` changes the text of the basket to `Your basket is empty`.",
      "6. Make the layer behind the dialog darker, with a rule for **`dialog::backdrop`**.",
      {
        code: "<details>\n  <summary>Do you deliver?</summary>\n  <p>Yes, in the whole town, from 100 pesos.</p>\n</details>",
        lang: "html",
      },
      { tip: "Try your page without the mouse: Tab moves on, Enter opens, and Esc closes. All of it works without a single line for it in your script." },
    ],
    file: "shop.html",
    starter: HEAD("Aling Nena's shop", "    body { font-family: sans-serif; padding: 0 16px; }\n    button { font-size: 16px; padding: 8px 14px; }\n    /* 6. the layer behind the dialog */\n") + "<body>\n  <h1>Aling Nena's shop</h1>\n\n  <!-- 1. a Menu button, and a box with two links that is a popover -->\n  <div id=\"menu\">\n    <a href=\"order.html\">Order</a>\n    <a href=\"contact.html\">Contact</a>\n  </div>\n\n  <h2>Questions</h2>\n  <!-- 2. turn each question into a details with a summary -->\n  <h3>Do you deliver?</h3>\n  <p>Yes, in the whole town, from 100 pesos.</p>\n  <h3>Can I pay by phone?</h3>\n  <p>Yes, with GCash or Maya.</p>\n  <h3>When are you open?</h3>\n  <p>Every day from 8 to 5.</p>\n\n  <h2>Basket</h2>\n  <p id=\"basket\">3 things in your basket</p>\n  <button id=\"clear\" type=\"button\">Empty the basket</button>\n\n  <!-- 3. a dialog that asks, with two buttons in a form with method=\"dialog\" -->\n\n  <script>\n    const basket = document.querySelector(\"#basket\");\n    // 4. tap on #clear: open the dialog\n    // 5. tap on #yes: write \"Your basket is empty\" into basket\n  </script>\n</body>\n</html>\n",
    tests: [
      { name: "the menu is a popover", contains: "<[a-z]+\\b(?=[^>]*\\sid\\s*=\\s*[\\\"']?menu\\b)[^>]*\\spopover(?![\\w-])(?!\\s*=\\s*[\\\"']?manual)", hint: 'Write <div id="menu" popover>.' },
      { name: "a button opens the menu", contains: "<button\\b[^>]*\\spopovertarget\\s*=\\s*[\\\"']?menu\\b[^>]*>\\s*\\w", hint: 'Put <button type="button" popovertarget="menu">Menu</button> in front of the box.' },
      { name: "three questions with a summary", contains: "(?:<details\\b[^>]*>\\s*<summary\\b[^>]*>(?:(?!</summary>).)*\\w(?:(?!</summary>).)*</summary>(?:(?!</details>).)*\\w(?:(?!</details>).)*</details>.*?){3}", hint: "Each question is <details>, then <summary>the question</summary>, then the answer in a <p>, then </details>." },
      { name: "a dialog with a form that closes it", contains: "<dialog\\b[^>]*>(?=(?:(?!</dialog>).)*<form\\b[^>]*\\smethod\\s*=\\s*[\\\"']?dialog\\b)(?=(?:(?!</dialog>).)*<button\\b[^>]*\\sid\\s*=\\s*[\\\"']?yes\\b)(?=(?:(?!</dialog>).)*<button\\b(?:(?!</dialog>).)*<button\\b)", hint: 'In the dialog: <form method="dialog"> with a button to keep the things and <button id="yes">Empty it</button>.' },
      { name: "the dialog opens as a modal", contains: "<script\\b(?:(?!</script>).)*#clear[\\\"'`](?:(?!</script>).)*\\.showModal\\s*\\(\\s*\\)", hint: 'document.querySelector("#clear").addEventListener("click", () => { sure.showModal(); });' },
      { name: "yes empties the basket", contains: "<script\\b(?:(?!</script>).)*#yes[\\\"'`](?:(?!</script>).)*Your basket is empty", hint: 'In a listener for #yes: basket.textContent = "Your basket is empty";' },
      { name: "a darker layer behind it", contains: "::backdrop\\s*\\{[^}]*\\b(?:background(?:-color)?|backdrop-filter)\\s*:\\s*[a-z#]", hint: "Add dialog::backdrop { background: rgb(0 0 0 / 50%); } to the style tag." },
    ],
    hints: [
      "Start with the two that need no script: the attribute popover on the menu box with its button, and the three details. Save, and try them.",
      "The dialog can stand anywhere in the body, for example above the script. Give it an id, such as sure, so that the script can find it.",
      "The script needs two listeners. One on #clear with sure.showModal(), and one on #yes that changes basket.textContent. You do not have to close the dialog: the form does that.",
    ],
    solution: HEAD("Aling Nena's shop", "    body { font-family: sans-serif; padding: 0 16px; }\n    button { font-size: 16px; padding: 8px 14px; }\n    summary { cursor: pointer; padding: 8px 0; font-weight: bold; }\n    dialog { border: 0; border-radius: 12px; }\n    dialog::backdrop { background: rgb(0 0 0 / 50%); }\n") + "<body>\n  <h1>Aling Nena's shop</h1>\n\n  <button type=\"button\" popovertarget=\"menu\">Menu</button>\n  <div id=\"menu\" popover>\n    <a href=\"order.html\">Order</a>\n    <a href=\"contact.html\">Contact</a>\n  </div>\n\n  <h2>Questions</h2>\n  <details>\n    <summary>Do you deliver?</summary>\n    <p>Yes, in the whole town, from 100 pesos.</p>\n  </details>\n  <details>\n    <summary>Can I pay by phone?</summary>\n    <p>Yes, with GCash or Maya.</p>\n  </details>\n  <details>\n    <summary>When are you open?</summary>\n    <p>Every day from 8 to 5.</p>\n  </details>\n\n  <h2>Basket</h2>\n  <p id=\"basket\">3 things in your basket</p>\n  <button id=\"clear\" type=\"button\">Empty the basket</button>\n\n  <dialog id=\"sure\">\n    <h2>Empty the basket?</h2>\n    <form method=\"dialog\">\n      <button>Keep my things</button>\n      <button id=\"yes\">Empty it</button>\n    </form>\n  </dialog>\n\n  <script>\n    const basket = document.querySelector(\"#basket\");\n    const sure = document.querySelector(\"#sure\");\n    document.querySelector(\"#clear\").addEventListener(\"click\", () => {\n      sure.showModal();\n    });\n    document.querySelector(\"#yes\").addEventListener(\"click\", () => {\n      basket.textContent = \"Your basket is empty\";\n    });\n  </script>\n</body>\n</html>\n",
  },
];
