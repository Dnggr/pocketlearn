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
];
