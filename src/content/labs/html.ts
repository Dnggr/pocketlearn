import type { Lab } from "../types";

export const htmlLabs: Lab[] = [
  {
    id: "web-invitation",
    course: "html",
    title: "Party invitation",
    level: 1,
    brief: [
      "Make a web page that invites your friends to a party (a birthday, a merienda, a movie night: you choose).",
      "Write the **page skeleton** yourself: the `<!DOCTYPE html>` line at the top, an `<html>` tag with a `lang` **attribute**, a `<head>` with a `<title>` for the browser tab, and a `<body>`. In the body, put an `<h1>` heading and **three paragraphs**: what the party is, when and where, and what to bring.",
      { code: '<body>\n  <h1>You are invited!</h1>\n  <p>Come to my 13th birthday party.</p>\n  ...\n</body>', lang: "html" },
      { tip: "Check the tab after you save: the title shows there, not on the page." },
    ],
    file: "invite.html",
    starter:
      '<!-- 1. the doctype goes on the very first line -->\n<html>\n<head>\n  <meta charset="utf-8">\n  <!-- 2. a title for the browser tab -->\n</head>\n<body>\n  <!-- 3. a big heading -->\n\n  <!-- 4. three paragraphs: what, when and where, what to bring -->\n\n</body>\n</html>\n',
    tests: [
      { name: "the doctype", contains: "<!DOCTYPE\\s+html\\s*>", hint: "Put <!DOCTYPE html> on the first line of the file." },
      { name: "the page language", contains: "<html\\b[^>]*\\blang\\s*=\\s*[\"']?[a-z]", hint: 'Add the lang attribute to the html tag: <html lang="en">.' },
      { name: "a title in the head", contains: "<head\\b[^>]*>(?:(?!</head>).)*<title\\b[^>]*>[^<]*\\w[^<]*</title>(?:(?!</head>).)*</head>", hint: "Inside the <head>, write <title>Your party</title> with some text between the tags." },
      { name: "an h1 in the body", contains: "<body\\b[^>]*>(?:(?!</body>).)*<h1\\b[^>]*>(?:(?!</h1>).)*\\w(?:(?!</h1>).)*</h1>", hint: "Inside the <body>, add a heading: <h1>You are invited!</h1>." },
      { name: "three paragraphs in the body", contains: "<body\\b[^>]*>(?:(?:(?!</body>).)*<p\\b[^>]*>(?:(?!</p>).)*\\w(?:(?!</p>).)*</p>){3}", hint: "Add three paragraphs inside the <body>, each between <p> and </p>." },
    ],
    hints: [
      "The skeleton is always the same: <!DOCTYPE html>, then <html lang=\"en\">, then <head>...</head> and <body>...</body>, then </html>.",
      "The title goes in the head, next to the meta tag. Everything people should see on the page goes in the body.",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Mika\'s party</title>\n</head>\n<body>\n  <h1>You are invited!</h1>\n  <p>Come to my 13th birthday party. There will be games, music and lots of pancit.</p>\n  <p>It is on Saturday 14 June at 3 pm, at our house on Mabini Street.</p>\n  <p>Bring a friend and your best dance moves.</p>\n</body>\n</html>\n',
  },
  {
    id: "web-about-me",
    course: "html",
    title: "About me",
    level: 1,
    brief: [
      "Make a small page about yourself (or a made-up person).",
      "It needs a **title** for the browser tab, an `<h1>` heading with the name, and **at least two paragraphs**. In one of the paragraphs, mark an important word with `<strong>`.",
      { code: "<h1>Mika</h1>\n<p>I am 15 and I live in <strong>Cebu</strong>.</p>\n<p>I like football and drawing.</p>", lang: "html" },
      { tip: "Tap ▶ to open the page in your browser. It reloads by itself each time you save." },
    ],
    file: "about.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title></title>\n</head>\n<body>\n  <!-- 1. a heading with the name -->\n\n  <!-- 2. two paragraphs about the person; make one word strong -->\n\n</body>\n</html>\n',
    tests: [
      { name: "a title", contains: "<title\\b[^>]*>[^<]*\\w[^<]*</title>", hint: "Write some text between <title> and </title>." },
      { name: "an h1 heading", contains: "<h1\\b[^>]*>(?:(?!</h1>).)*\\w(?:(?!</h1>).)*</h1>", hint: "Add a heading: <h1>Your name</h1>." },
      { name: "two paragraphs", contains: "(?:<p\\b[^>]*>(?:(?!</p>).)*\\w(?:(?!</p>).)*</p>.*){2}", hint: "Add at least two paragraphs, each between <p> and </p>." },
      { name: "a strong word", contains: "<strong\\b[^>]*>(?:(?!</strong>).)*\\w(?:(?!</strong>).)*</strong>", hint: "Put one important word between <strong> and </strong>." },
    ],
    hints: ["Every paragraph is <p>...</p>, and the heading is <h1>...</h1>, inside <body>.", "<strong> goes inside a paragraph, around a word: <p>I live in <strong>Cebu</strong>.</p>"],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>About Mika</title>\n</head>\n<body>\n  <h1>Mika</h1>\n  <p>I am 15 and I live in <strong>Cebu</strong>.</p>\n  <p>I like football and drawing.</p>\n</body>\n</html>\n',
  },
  {
    id: "web-favourites",
    course: "html",
    title: "My favourites",
    level: 1,
    brief: [
      "Make a page listing three of your favourite things, with a link and a picture.",
      "It needs a bulleted list (`<ul>`) with **at least three** `<li>` items, a **link** to a web address that starts with `https://`, and an `<img>` with a `src` and an `alt` that describes the picture.",
      { code: '<ul>\n  <li>Mangoes</li>\n  ...\n</ul>\n<a href="https://en.wikipedia.org/wiki/Mango">About mangoes</a>', lang: "html" },
      { tip: "The picture can be any file in the same folder (copy one in with Import) or the address of a picture on the web. If it does not load, the alt text shows instead." },
    ],
    file: "favourites.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My favourites</title>\n</head>\n<body>\n  <h1>My favourite things</h1>\n\n  <!-- 1. a bulleted list with three things -->\n\n  <!-- 2. a link to a web page about one of them -->\n\n  <!-- 3. a picture, with alt text -->\n\n</body>\n</html>\n',
    tests: [
      { name: "a bulleted list of three", contains: "<ul\\b[^>]*>(?:(?:(?!</ul>).)*<li\\b){3}(?:(?!</ul>).)*</ul>", hint: "Put three <li> items inside one <ul> ... </ul>." },
      { name: "a link to a web address", contains: "<a\\b[^>]*\\bhref\\s*=\\s*[\"']?https://[^\"'\\s>]+[^>]*>(?:(?!</a>).)*\\w(?:(?!</a>).)*</a>", hint: 'A link looks like <a href="https://...">text to tap</a>.' },
      { name: "a picture", contains: "<img\\b[^>]*\\bsrc\\s*=", hint: 'Add a picture: <img src="..." alt="...">.' },
      { name: "the picture has alt text", contains: "<img\\b[^>]*\\balt\\s*=\\s*(?:\"[^\"]*\\w|'[^']*\\w|\\w)", hint: "Describe the picture in its alt attribute." },
    ],
    hints: ["Each list item is <li>...</li>, and all of them go between <ul> and </ul>.", '<img> has no closing tag: <img src="mango.jpg" alt="A ripe yellow mango">'],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My favourites</title>\n</head>\n<body>\n  <h1>My favourite things</h1>\n  <ul>\n    <li>Mangoes</li>\n    <li>Football</li>\n    <li>Rainy days</li>\n  </ul>\n  <p><a href="https://en.wikipedia.org/wiki/Mango">All about mangoes</a></p>\n  <img src="mango.jpg" alt="A ripe yellow mango">\n</body>\n</html>\n',
  },
  {
    id: "web-signup-form",
    course: "html",
    title: "Sign-up form",
    level: 2,
    brief: [
      "Make a sign-up form for a club. It needs two boxes and a button.",
      'A text box with `id="name"` and an email box (`type="email"`) with `id="email"`. Each box has a `<label>` whose `for` matches the box\'s id, and both boxes are `required`. End with a button that sends the form.',
      { code: '<label for="name">Name</label>\n<input type="text" id="name" name="name" required>', lang: "html" },
    ],
    file: "signup.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Join the club</title>\n</head>\n<body>\n  <h1>Join the club</h1>\n  <form>\n    <!-- 1. label and text box for the name -->\n\n    <!-- 2. label and email box -->\n\n    <!-- 3. a button that sends the form -->\n\n  </form>\n</body>\n</html>\n',
    tests: [
      { name: "a label for the name", contains: "<label\\b[^>]*\\bfor\\s*=\\s*[\"']?name[\"'\\s>]", hint: 'Add <label for="name">Name</label>.' },
      { name: "a box with id name", contains: "<input\\b[^>]*\\bid\\s*=\\s*[\"']?name[\"'\\s>/]", hint: 'Add <input type="text" id="name" name="name">.' },
      { name: "an email box with its label", contains: "(?=.*<label\\b[^>]*\\bfor\\s*=\\s*[\"']?email[\"'\\s>]).*<input\\b(?=[^>]*\\btype\\s*=\\s*[\"']?email[\"'\\s>/])[^>]*\\bid\\s*=\\s*[\"']?email[\"'\\s>/]", hint: 'Add <label for="email">Email</label> and <input type="email" id="email" name="email">.' },
      { name: "both boxes required", contains: "(?:<input\\b[^>]*\\brequired\\b.*){2}", hint: "Write required inside both <input> tags." },
      { name: "a send button", contains: "<button\\b[^>]*>(?:(?!</button>).)*\\w|<input\\b[^>]*\\btype\\s*=\\s*[\"']?submit", hint: 'Add <button type="submit">Join</button> before </form>.' },
    ],
    hints: ["Each box is a pair: a <label for=\"x\"> and an <input id=\"x\">, with the same word for x.", 'The email box: <input type="email" id="email" name="email" required>'],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Join the club</title>\n</head>\n<body>\n  <h1>Join the club</h1>\n  <form>\n    <label for="name">Name</label>\n    <input type="text" id="name" name="name" required>\n\n    <label for="email">Email</label>\n    <input type="email" id="email" name="email" required>\n\n    <button type="submit">Join</button>\n  </form>\n</body>\n</html>\n',
  },
  {
    id: "web-recipe-card",
    course: "html",
    title: "Recipe card",
    level: 2,
    brief: [
      "The starter is a recipe for champorado, with no style yet. Use CSS to turn it into a recipe card you would stick on the fridge.",
      "In the `<style>` tag:",
      "1. Give the `body` a `background` colour.",
      "2. Give the `h1` a `color`.",
      "3. Make a **class** rule `.tip` with a `padding`, a `border` and a `background`, and put `class=\"tip\"` on the cooking tip.",
      "4. Give the cooking time paragraph `id=\"time\"` and make an **id** rule `#time` that makes it stand out, for example with `font-weight: bold`.",
      { code: '.tip { padding: 10px; border: 2px dashed brown; background: #fff3d6; }\n\n<p class="tip">...</p>', lang: "html" },
      { tip: "A dot picks by class, a hash picks by id, and a plain name picks every tag of that kind." },
    ],
    file: "recipe.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Champorado</title>\n  <style>\n    body { font-family: sans-serif; }\n    /* 1. a background for the body */\n    /* 2. a colour for the h1 */\n    /* 3. the .tip box: padding, border, background */\n    /* 4. #time: make it stand out */\n  </style>\n</head>\n<body>\n  <h1>Champorado</h1>\n  <p>Cooking time: 30 minutes</p>\n  <h2>You need</h2>\n  <ul>\n    <li>1 cup glutinous rice</li>\n    <li>5 cups water</li>\n    <li>4 tablets of tablea chocolate</li>\n    <li>Half a cup of sugar</li>\n  </ul>\n  <h2>Steps</h2>\n  <ol>\n    <li>Boil the rice in the water, stirring often.</li>\n    <li>Add the tablea and stir until it melts.</li>\n    <li>Add the sugar and cook until thick.</li>\n  </ol>\n  <p>Tip: serve it warm with a swirl of evaporated milk.</p>\n</body>\n</html>\n',
    tests: [
      { name: "the body has a background", contains: "(?<![\\w.#-])body(?![\\w-])[^{}<>/]*\\{[^}]*\\bbackground(?:-color)?\\s*:", hint: "Add a background to the body rule: body { font-family: sans-serif; background: linen; }" },
      { name: "the h1 has a colour", contains: "(?<![\\w.#-])h1(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])color\\s*:", hint: "Add a rule h1 { color: saddlebrown; } in the style tag." },
      { name: "a .tip rule with padding, border and background", contains: "\\.tip(?![\\w-])[^{}<>/]*\\{(?=[^}]*\\bpadding\\s*:)(?=[^}]*\\bborder\\s*:)(?=[^}]*\\bbackground(?:-color)?\\s*:)", hint: "Make a rule .tip { padding: 10px; border: 2px dashed brown; background: #fff3d6; }" },
      { name: "the tip has the class", contains: "<[a-z][\\w-]*\\b[^>]*\\bclass\\s*=\\s*(?:\"(?:[^\"]*\\s)?tip[\\s\"]|'(?:[^']*\\s)?tip[\\s']|tip[\\s>/])", hint: 'Put the class on the tip paragraph: <p class="tip">Tip: ...</p>' },
      { name: "an id rule for the time", contains: "#([\\w-]+)\\s*\\{[^}]*[\\w-]\\s*:.*<[a-z][\\w-]*\\b[^>]*\\bid\\s*=\\s*[\"']?\\1(?![\\w-])", hint: 'Give the cooking time paragraph id="time" and add a rule #time { font-weight: bold; }' },
    ],
    hints: [
      "All four rules go between <style> and </style>. Each one is a selector, then properties in curly brackets: h1 { color: saddlebrown; }",
      "The class and the id go in the opening tags in the body: <p id=\"time\"> and <p class=\"tip\">. In the CSS, the class gets a dot and the id gets a hash.",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Champorado</title>\n  <style>\n    body { font-family: sans-serif; background: linen; }\n    h1 { color: saddlebrown; }\n    .tip { padding: 10px; border: 2px dashed brown; background: #fff3d6; }\n    #time { font-weight: bold; color: darkred; }\n  </style>\n</head>\n<body>\n  <h1>Champorado</h1>\n  <p id="time">Cooking time: 30 minutes</p>\n  <h2>You need</h2>\n  <ul>\n    <li>1 cup glutinous rice</li>\n    <li>5 cups water</li>\n    <li>4 tablets of tablea chocolate</li>\n    <li>Half a cup of sugar</li>\n  </ul>\n  <h2>Steps</h2>\n  <ol>\n    <li>Boil the rice in the water, stirring often.</li>\n    <li>Add the tablea and stir until it melts.</li>\n    <li>Add the sugar and cook until thick.</li>\n  </ol>\n  <p class="tip">Tip: serve it warm with a swirl of evaporated milk.</p>\n</body>\n</html>\n',
  },
  {
    id: "web-cards",
    course: "html",
    title: "Cards that fit a phone",
    level: 3,
    brief: [
      "The starter has three cards inside a `.cards` box, with no style yet. Make them look like cards and lay them out with flexbox, so they fit a phone.",
      "1. Add the **viewport** meta tag to the head.",
      "2. Give `.cards` `display: flex`, `flex-wrap: wrap` and a `gap`.",
      "3. Give `.card` some `padding`, a `border-radius` and a `background` colour.",
      { code: ".cards { display: flex; ... }\n.card { padding: 12px; ... }", lang: "html" },
      { tip: "Turn the phone sideways after saving: with wrap, the cards move up into one row when there is room." },
    ],
    file: "cards.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <!-- 1. the viewport meta tag -->\n  <title>Courses</title>\n  <style>\n    body { font-family: sans-serif; }\n    /* 2. the cards box: flex, wrap and a gap */\n\n    /* 3. each card: padding, rounded corners, a background */\n\n  </style>\n</head>\n<body>\n  <h1>My courses</h1>\n  <div class="cards">\n    <div class="card">Python</div>\n    <div class="card">SQL</div>\n    <div class="card">HTML and CSS</div>\n  </div>\n</body>\n</html>\n',
    tests: [
      { name: "viewport meta tag", contains: "<meta\\b(?=[^>]*\\bname\\s*=\\s*[\"']?viewport)(?=[^>]*\\bwidth\\s*=\\s*device-width)[^>]*>", hint: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.' },
      { name: ".cards uses flex", contains: "\\.cards\\s*\\{[^}]*\\bdisplay\\s*:\\s*flex\\b", hint: "Add a rule .cards { display: flex; } in the style tag." },
      { name: ".cards wraps", contains: "\\.cards\\s*\\{[^}]*\\bflex-(?:wrap\\s*:\\s*wrap|flow\\s*:[^;}]*\\bwrap)\\b", hint: "Add flex-wrap: wrap; to the .cards rule." },
      { name: ".cards has a gap", contains: "\\.cards\\s*\\{[^}]*\\bgap\\s*:\\s*\\d", hint: "Add gap: 12px; to the .cards rule." },
      { name: ".card is styled", contains: "\\.card\\s*\\{(?=[^}]*\\bpadding\\s*:)(?=[^}]*\\bborder-radius\\s*:)(?=[^}]*\\bbackground(?:-color)?\\s*:)[^}]*\\}", hint: "Give .card { } a padding, a border-radius and a background." },
    ],
    hints: [
      "Two rules in the style tag: one for .cards (the box around them) and one for .card (each card).",
      ".cards { display: flex; flex-wrap: wrap; gap: 12px; } and .card { flex: 1 1 140px; padding: 12px; border-radius: 8px; background: #e0f0ff; }",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Courses</title>\n  <style>\n    body { font-family: sans-serif; }\n    .cards { display: flex; flex-wrap: wrap; gap: 12px; }\n    .card { flex: 1 1 140px; padding: 12px; border-radius: 8px; background: #e0f0ff; }\n  </style>\n</head>\n<body>\n  <h1>My courses</h1>\n  <div class="cards">\n    <div class="card">Python</div>\n    <div class="card">SQL</div>\n    <div class="card">HTML and CSS</div>\n  </div>\n</body>\n</html>\n',
  },
  {
    id: "web-club-page",
    course: "html",
    title: "A club page",
    level: 2,
    brief: [
      "The starter is the home page of a hiking club, but everything sits loose in the `<body>`. Give the page its parts, and make the next trail stand out without breaking its line.",
      "1. Wrap the `<h1>` and the menu in a `<header>`, with the two links inside a `<nav>`.",
      "2. Wrap the two news paragraphs in a `<main>`.",
      "3. Put the last line in a `<footer>`.",
      "4. Wrap the name of the next trail in a `<span class=\"hot\">`, and give `.hot` a `color` in the style tag.",
      { code: '<header>\n  <h1>...</h1>\n  <nav>...two links...</nav>\n</header>\n<main>...</main>\n<footer>...</footer>', lang: "html" },
      { tip: "The page looks almost the same after steps 1 to 3: header, main and footer are blocks like a div. They say what each part is, for screen readers and for you." },
    ],
    file: "club.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Sunday Hikers</title>\n  <style>\n    body { font-family: sans-serif; }\n    /* 4. a colour for .hot */\n  </style>\n</head>\n<body>\n  <!-- 1. put the name and the menu in a header, and the links in a nav -->\n  <h1>Sunday Hikers</h1>\n  <a href="index.html">Home</a>\n  <a href="trails.html">Trails</a>\n\n  <!-- 2. put the news in main -->\n  <p>We walk a new trail every Sunday morning. Bring water, a hat and snacks to share.</p>\n  <p>Next walk: Mount Manalmon. We meet at the church at 6 am.</p>\n\n  <!-- 3. put this in a footer -->\n  <p>Made on my phone by the Sunday Hikers</p>\n</body>\n</html>\n',
    tests: [
      { name: "a header with the h1", contains: "<header\\b[^>]*>(?:(?!</header>).)*<h1\\b(?:(?!</header>).)*</header>", hint: "Put the <h1> between <header> and </header>." },
      { name: "a menu of two links in the header", contains: "<header\\b[^>]*>(?:(?!</header>).)*<nav\\b[^>]*>(?:(?:(?!</nav>).)*<a\\b[^>]*\\bhref\\s*=){2}(?:(?!</nav>).)*</nav>(?:(?!</header>).)*</header>", hint: "Wrap the two links in <nav> ... </nav>, and put the nav inside the header, under the h1." },
      { name: "main holds the two paragraphs", contains: "<main\\b[^>]*>(?:(?:(?!</main>).)*<p\\b[^>]*>(?:(?!</p>).)*\\w(?:(?!</p>).)*</p>){2}(?:(?!</main>).)*</main>", hint: "Put both news paragraphs between <main> and </main>." },
      { name: "a footer", contains: "<footer\\b[^>]*>(?:(?!</footer>).)*\\w(?:(?!</footer>).)*</footer>", hint: "Wrap the last line in <footer> ... </footer>, after </main>." },
      { name: "a coloured span in a paragraph", contains: "(?=.*\\.hot(?![\\w-])[^{}<>/]*\\{[^}]*(?<![\\w-])color\\s*:)(?=.*<p\\b[^>]*>(?:(?!</p>).)*<span\\b[^>]*\\bclass\\s*=\\s*(?:\"(?:[^\"]*\\s)?hot[\\s\"]|'(?:[^']*\\s)?hot[\\s']|hot[\\s>/]))", hint: 'Wrap the trail name in a paragraph in <span class="hot">...</span>, and add .hot { color: tomato; } to the style tag.' },
    ],
    hints: [
      "Each part is a pair of tags around what is already there: type <header> above the h1 and </header> after the links, and so on.",
      "A span is inline, so it stays in its line: <p>Next walk: <span class=\"hot\">Mount Manalmon</span>. We meet ...</p>",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Sunday Hikers</title>\n  <style>\n    body { font-family: sans-serif; }\n    .hot { color: tomato; font-weight: bold; }\n  </style>\n</head>\n<body>\n  <header>\n    <h1>Sunday Hikers</h1>\n    <nav>\n      <a href="index.html">Home</a>\n      <a href="trails.html">Trails</a>\n    </nav>\n  </header>\n  <main>\n    <p>We walk a new trail every Sunday morning. Bring water, a hat and snacks to share.</p>\n    <p>Next walk: <span class="hot">Mount Manalmon</span>. We meet at the church at 6 am.</p>\n  </main>\n  <footer>\n    <p>Made on my phone by the Sunday Hikers</p>\n  </footer>\n</body>\n</html>\n',
  },
  {
    id: "web-menu-every-screen",
    course: "html",
    title: "A menu for every screen",
    level: 3,
    brief: [
      "The starter is the menu of Aling Nena's carinderia: four dishes in a `.dishes` box. Right now they squash into one row, even on a phone held upright. Make the page **mobile first**: stacked on a phone, in a row on a wider screen.",
      "1. Add the **viewport** meta tag to the head.",
      "2. In the `.dishes` rule at the top, add `flex-direction: column` so the dishes stack.",
      "3. After the other rules, add a **media query** `@media (min-width: 600px) { ... }`.",
      "4. Inside it, give `.dishes` `flex-direction: row`, and give the `h1` a bigger `font-size`.",
      { code: "@media (min-width: 600px) {\n  .dishes { flex-direction: row; }\n  h1 { ... }\n}", lang: "html" },
      { tip: "Save, then turn your phone sideways: it is wider than 600px that way round, so the query switches on and the dishes line up." },
    ],
    file: "menu.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <!-- 1. the viewport meta tag -->\n  <title>Aling Nena\'s carinderia</title>\n  <style>\n    body { font-family: sans-serif; background: #fffaf0; }\n    h1 { color: darkred; font-size: 24px; }\n    .dishes { display: flex; gap: 12px; } /* 2. stack them on a phone */\n    .dish { flex: 1; padding: 12px; border-radius: 8px; background: #ffe4b5; }\n    .price { font-weight: bold; }\n    /* 3. a media query for screens at least 600px wide */\n  </style>\n</head>\n<body>\n  <h1>Aling Nena\'s carinderia</h1>\n  <p>Open every day, 6 am to 8 pm. Rice included.</p>\n  <div class="dishes">\n    <div class="dish">Adobo <span class="price">₱70</span></div>\n    <div class="dish">Sinigang <span class="price">₱80</span></div>\n    <div class="dish">Pinakbet <span class="price">₱60</span></div>\n    <div class="dish">Leche flan <span class="price">₱35</span></div>\n  </div>\n</body>\n</html>\n',
    tests: [
      { name: "viewport meta tag", contains: "<meta\\b(?=[^>]*\\bname\\s*=\\s*[\"']?viewport)(?=[^>]*\\bwidth\\s*=\\s*device-width)[^>]*>", hint: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>. Without it the phone pretends to be wide and the query is always on.' },
      { name: "stacked on a phone", contains: "<style\\b[^>]*>(?:(?!@media).)*?\\.dishes(?![\\w-])[^{}<>/]*\\{[^}]*\\bflex-(?:direction|flow)\\s*:\\s*column", hint: "Add flex-direction: column; to the .dishes rule at the top, before any @media." },
      { name: "a min-width media query", contains: "@media[^{]*\\(\\s*min-width\\s*:\\s*\\d+(?:\\.\\d+)?(?:px|r?em)\\s*\\)[^{]*\\{", hint: "After the other rules, add @media (min-width: 600px) { } and put the wide-screen rules between its brackets." },
      { name: "in a row on a wide screen", contains: "@media[^{]*\\bmin-width\\s*:[^{]*\\{(?:[^{}]*\\{[^{}]*\\})*?[^{}]*?\\.dishes(?![\\w-])[^{}<>/]*\\{[^}]*\\bflex-(?:direction|flow)\\s*:\\s*row", hint: "Inside the media query's brackets, add .dishes { flex-direction: row; }" },
      { name: "a bigger h1 on a wide screen", contains: "@media[^{]*\\bmin-width\\s*:[^{]*\\{(?:[^{}]*\\{[^{}]*\\})*?[^{}]*?(?<![\\w.#-])h1(?![\\w-])[^{}<>/]*\\{[^}]*\\bfont-size\\s*:", hint: "Inside the media query's brackets, add h1 { font-size: 36px; }" },
    ],
    hints: [
      "Mobile first: the rules at the top are for the phone. The media query goes last, so its rules win on a wide screen.",
      "The query is a pair of curly brackets around whole rules: @media (min-width: 600px) { .dishes { flex-direction: row; } h1 { font-size: 36px; } }",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Aling Nena\'s carinderia</title>\n  <style>\n    body { font-family: sans-serif; background: #fffaf0; }\n    h1 { color: darkred; font-size: 24px; }\n    .dishes { display: flex; flex-direction: column; gap: 12px; }\n    .dish { flex: 1; padding: 12px; border-radius: 8px; background: #ffe4b5; }\n    .price { font-weight: bold; }\n    @media (min-width: 600px) {\n      .dishes { flex-direction: row; }\n      h1 { font-size: 36px; }\n    }\n  </style>\n</head>\n<body>\n  <h1>Aling Nena\'s carinderia</h1>\n  <p>Open every day, 6 am to 8 pm. Rice included.</p>\n  <div class="dishes">\n    <div class="dish">Adobo <span class="price">₱70</span></div>\n    <div class="dish">Sinigang <span class="price">₱80</span></div>\n    <div class="dish">Pinakbet <span class="price">₱60</span></div>\n    <div class="dish">Leche flan <span class="price">₱35</span></div>\n  </div>\n</body>\n</html>\n',
  },
  {
    id: "web-portfolio",
    course: "html",
    title: "My portfolio",
    level: 3,
    brief: [
      "A project that combines **Headings, paragraphs, links and images**, **Forms and inputs**, **CSS: selectors, colours and boxes**, **Flexbox and fitting a phone**, **Block, inline and the parts of a page** and **Media queries**.",
      "Build a one-page **portfolio**: a page about you that shows the pages you made in this course and lets people get in touch. The page must have:",
      "1. The **viewport** meta tag in the head.",
      "2. A `<header>` with your name in an `<h1>` and a `<nav>` of at least two links.",
      "3. A `<main>` with at least two `<section>` parts, for example *About me*, *My projects* and *Contact*.",
      "4. A picture (an `<img>` with a `src` and an `alt`).",
      "5. A **card grid**: at least three elements with `class=\"card\"` inside a `.cards` box, and a `.cards` rule with `display: flex` and `flex-wrap: wrap`.",
      "6. A contact `<form>` with an email box (`type=\"email\"`), a `<label>` whose `for` matches the box's `id`, and a button that sends the form.",
      "7. A **media query** `@media (min-width: 600px) { ... }` with at least one rule inside, for the wider screen.",
      "8. A `<footer>` at the bottom.",
      { code: '<div class="cards">\n  <div class="card">Party invitation</div>\n  ...\n</div>', lang: "html" },
      { tip: "Make it yours: your colours, your words, the labs you liked best. Give `.card` some padding, round corners and a background so the cards look like cards." },
    ],
    file: "portfolio.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <!-- 1. the viewport meta tag -->\n  <title>My portfolio</title>\n  <style>\n    body { font-family: sans-serif; }\n    /* 5. the cards box: flex and wrap; then each card */\n\n    /* 7. a media query for screens at least 600px wide */\n\n  </style>\n</head>\n<body>\n  <!-- 2. a header: your name in a big heading, and a menu of links -->\n\n  <!-- 3. main, with an about section (4. a picture) and a projects section (5. the cards) -->\n\n  <!-- 6. a contact section with a form: an email box, its label and a button -->\n\n  <!-- 8. a footer -->\n\n</body>\n</html>\n',
    tests: [
      { name: "viewport meta tag", contains: "<meta\\b(?=[^>]*\\bname\\s*=\\s*[\"']?viewport)(?=[^>]*\\bwidth\\s*=\\s*device-width)[^>]*>", hint: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.' },
      { name: "a header with your name and a menu", contains: "<header\\b[^>]*>(?=(?:(?!</header>).)*<h1\\b)(?:(?!</header>).)*<nav\\b[^>]*>(?:(?:(?!</nav>).)*<a\\b[^>]*\\bhref\\s*=){2}(?:(?!</nav>).)*</nav>(?:(?!</header>).)*</header>", hint: "Put your <h1> and a <nav> with at least two <a href=\"...\"> links between <header> and </header>." },
      { name: "main with two sections", contains: "<main\\b[^>]*>(?:(?:(?!</main>).)*<section\\b){2}(?:(?!</main>).)*</main>", hint: "Put at least two <section> ... </section> parts between <main> and </main>, one for each topic." },
      { name: "a picture with alt text", contains: "<img\\b(?=[^>]*\\bsrc\\s*=)[^>]*\\balt\\s*=\\s*(?:\"[^\"]*\\w|'[^']*\\w|\\w)", hint: 'Add a picture with a description: <img src="me.jpg" alt="Me at the beach">.' },
      { name: "a card grid that wraps", contains: "(?=.*\\.cards(?![\\w-])[^{}<>/]*\\{(?=[^}]*\\bdisplay\\s*:\\s*flex\\b)[^}]*\\bflex-(?:wrap\\s*:\\s*wrap|flow\\s*:[^;}]*\\bwrap)\\b)(?=(?:.*?<[a-z][\\w-]*\\b[^>]*\\bclass\\s*=\\s*(?:\"(?:[^\"]*\\s)?card[\\s\"]|'(?:[^']*\\s)?card[\\s']|card[\\s>/])){3})", hint: 'Put three <div class="card"> boxes inside a <div class="cards">, and add .cards { display: flex; flex-wrap: wrap; gap: 12px; } to the style tag.' },
      { name: "a contact form", contains: "<form\\b(?=(?:(?!</form>).)*(?:<button\\b|<input\\b[^>]*\\btype\\s*=\\s*[\"']?submit))(?:(?!</form>).)*(?:<label\\b[^>]*\\bfor\\s*=\\s*[\"']?([\\w-]+)[\"'\\s>](?:(?!</form>).)*<input\\b(?=[^>]*\\btype\\s*=\\s*[\"']?email[\"'\\s>/])[^>]*\\bid\\s*=\\s*[\"']?\\1[\"'\\s>/]|<input\\b(?=[^>]*\\btype\\s*=\\s*[\"']?email[\"'\\s>/])[^>]*\\bid\\s*=\\s*[\"']?([\\w-]+)[\"'\\s>/](?:(?!</form>).)*<label\\b[^>]*\\bfor\\s*=\\s*[\"']?\\2[\"'\\s>])", hint: 'Inside a <form>, add <label for="email">Email</label>, <input type="email" id="email" name="email"> and <button type="submit">Send</button>.' },
      { name: "a min-width media query", contains: "@media[^{]*\\(\\s*min-width\\s*:\\s*\\d+(?:\\.\\d+)?(?:px|r?em)\\s*\\)[^{]*\\{[^{}]*\\{[^}]*[\\w-]\\s*:", hint: "After the other rules, add @media (min-width: 600px) { h1 { font-size: 40px; } } with at least one rule inside." },
      { name: "a footer", contains: "<footer\\b[^>]*>(?:(?!</footer>).)*\\w(?:(?!</footer>).)*</footer>", hint: "Add <footer> ... </footer> with a line of text at the bottom of the body, after </main>." },
    ],
    hints: [
      "Build it part by part, top to bottom, and save after each one: header, then main with its sections, then footer. Then add the style rules.",
      "The card grid is two rules: .cards { display: flex; flex-wrap: wrap; gap: 12px; } for the box, and .card { flex: 1 1 140px; padding: 12px; border-radius: 8px; background: #e0f0ff; } for each card.",
      "The label and the box are a pair: <label for=\"email\"> and <input type=\"email\" id=\"email\">, with the same word in for and id.",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Mika Reyes</title>\n  <style>\n    * { box-sizing: border-box; }\n    body { font-family: sans-serif; background: #f6f8fb; margin: 0; padding: 0 16px; }\n    header { padding: 16px 0; }\n    h1 { color: darkblue; font-size: 28px; }\n    nav a { margin-right: 12px; }\n    img { max-width: 100%; height: auto; border-radius: 8px; }\n    .cards { display: flex; flex-wrap: wrap; gap: 12px; }\n    .card { flex: 1 1 140px; padding: 12px; border-radius: 8px; background: #e0f0ff; }\n    footer { padding: 16px 0; color: gray; }\n    @media (min-width: 600px) {\n      body { max-width: 800px; margin: 0 auto; }\n      h1 { font-size: 40px; }\n    }\n  </style>\n</head>\n<body>\n  <header>\n    <h1>Mika Reyes</h1>\n    <nav>\n      <a href="index.html">Home</a>\n      <a href="https://github.com">My code</a>\n    </nav>\n  </header>\n  <main>\n    <section>\n      <h2>About me</h2>\n      <img src="me.jpg" alt="Mika smiling on a hill">\n      <p>I am 15, I live in <strong>Cebu</strong> and I make web pages on my phone.</p>\n    </section>\n    <section>\n      <h2>My projects</h2>\n      <div class="cards">\n        <div class="card"><h3>Party invitation</h3><p>My first web page.</p></div>\n        <div class="card"><h3>Recipe card</h3><p>Champorado, styled with CSS.</p></div>\n        <div class="card"><h3>Carinderia menu</h3><p>A menu for every screen.</p></div>\n      </div>\n    </section>\n    <section>\n      <h2>Contact</h2>\n      <form>\n        <label for="email">Your email</label>\n        <input type="email" id="email" name="email" required>\n        <label for="message">Message</label>\n        <textarea id="message" name="message"></textarea>\n        <button type="submit">Send</button>\n      </form>\n    </section>\n  </main>\n  <footer>\n    <p>Made on my phone by Mika Reyes</p>\n  </footer>\n</body>\n</html>\n',
  },
  {
    id: "web-bakery-page",
    course: "html",
    title: "A page for a bakery",
    level: 3,
    brief: [
      "A project that combines **Tags and the page skeleton**, **Headings, paragraphs, links and images**, **Lists and tables**, **Forms and inputs**, **CSS: selectors, colours and boxes**, **Flexbox and fitting a phone** and **Media queries**.",
      "Lola Pacing's panaderya wants a web page that people can open on their phones. Write the whole page yourself. It must have:",
      "1. The **page skeleton**: `<!DOCTYPE html>` on the first line and an `<html>` tag with a `lang` attribute.",
      "2. The **viewport** meta tag in the head.",
      "3. A **price table**: a `<table>` with a header row of `<th>` cells and at least three more rows, one for each kind of bread.",
      "4. A box for today's special offer: an element with `class=\"offer\"` and a `.offer` rule with a `padding`, a `border` and a `background`.",
      "5. A picture of the shop that fits the phone: an `<img>` with a `src` and an `alt`, and an `img` rule with `max-width: 100%`.",
      "6. An order form with a drop-down `<select>` of at least two `<option>` items, and a `<label>` whose `for` matches the select's `id`.",
      "7. A button that sends the form.",
      "8. A **media query** `@media (min-width: 600px) { ... }` with at least one rule inside, for the wider screen.",
      { code: '<table>\n  <tr><th>Bread</th><th>Price</th></tr>\n  <tr><td>Pandesal</td><td>₱5</td></tr>\n  ...\n</table>', lang: "html" },
      { tip: "On a wide screen, a page that fills the whole width is hard to read. In the media query, try `body { max-width: 600px; margin: 0 auto; }` to centre it." },
    ],
    file: "bakery.html",
    starter:
      '<!-- 1. the doctype, then the html tag with its language -->\n<html>\n<head>\n  <meta charset="utf-8">\n  <!-- 2. the viewport meta tag -->\n  <title>Panaderya ni Lola Pacing</title>\n  <style>\n    body { font-family: sans-serif; background: #fff8ee; }\n    /* 4. the offer box: padding, border, background */\n    /* 5. pictures no wider than the screen */\n    /* 8. a media query for screens at least 600px wide */\n  </style>\n</head>\n<body>\n  <h1>Panaderya ni Lola Pacing</h1>\n  <p>Fresh bread every morning from 5 am, on Rizal Street.</p>\n\n  <!-- 5. a picture of the shop -->\n\n  <!-- 4. today\'s special offer -->\n\n  <h2>Prices</h2>\n  <!-- 3. the price table -->\n\n  <h2>Order for tomorrow</h2>\n  <!-- 6. a form with a drop-down list and its label; 7. a send button -->\n\n</body>\n</html>\n',
    tests: [
      { name: "the page skeleton", contains: "<!DOCTYPE\\s+html\\s*>.*<html\\b[^>]*\\blang\\s*=\\s*[\"']?[a-z]", hint: 'Put <!DOCTYPE html> on the first line, and add the language to the html tag: <html lang="en">.' },
      { name: "viewport meta tag", contains: "<meta\\b(?=[^>]*\\bname\\s*=\\s*[\"']?viewport)(?=[^>]*\\bwidth\\s*=\\s*device-width)[^>]*>", hint: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> inside <head>.' },
      { name: "a price table", contains: "<table\\b[^>]*>(?=(?:(?!</table>).)*<th\\b)(?:(?:(?!</table>).)*<tr\\b){4}(?:(?!</table>).)*</table>", hint: "Make a <table> with a header row <tr><th>Bread</th><th>Price</th></tr> and at least three more <tr> rows of <td> cells." },
      { name: "a styled offer box", contains: "(?=.*\\.offer(?![\\w-])[^{}<>/]*\\{(?=[^}]*\\bpadding\\s*:)(?=[^}]*\\bborder\\s*:)[^}]*\\bbackground(?:-color)?\\s*:)(?=.*<[a-z][\\w-]*\\b[^>]*\\bclass\\s*=\\s*(?:\"(?:[^\"]*\\s)?offer[\\s\"]|'(?:[^']*\\s)?offer[\\s']|offer[\\s>/]))", hint: 'Add <p class="offer">Today: ...</p> and a rule .offer { padding: 12px; border: 2px dashed peru; background: #ffe9c7; } in the style tag.' },
      { name: "a picture that fits the phone", contains: "(?=.*(?<![\\w.#-])img(?![\\w-])[^{}<>/]*\\{[^}]*\\bmax-width\\s*:\\s*100%)(?=.*<img\\b(?=[^>]*\\bsrc\\s*=)[^>]*\\balt\\s*=\\s*(?:\"[^\"]*\\w|'[^']*\\w|\\w))", hint: 'Add <img src="shop.jpg" alt="..."> with a description, and the rule img { max-width: 100%; height: auto; } in the style tag.' },
      { name: "a drop-down with its label", contains: "(?=.*<select\\b[^>]*>(?:(?:(?!</select>).)*<option\\b){2})(?:<label\\b[^>]*\\bfor\\s*=\\s*[\"']?([\\w-]+)[\"'\\s>].*?<select\\b[^>]*\\bid\\s*=\\s*[\"']?\\1[\"'\\s>]|<select\\b[^>]*\\bid\\s*=\\s*[\"']?([\\w-]+)[\"'\\s>].*?<label\\b[^>]*\\bfor\\s*=\\s*[\"']?\\2[\"'\\s>])", hint: 'In the form, add <label for="bread">Bread</label> and <select id="bread" name="bread"> with at least two <option> items.' },
      { name: "a send button in the form", contains: "<form\\b(?:(?!</form>).)*(?:<button\\b[^>]*>(?:(?!</button>).)*\\w|<input\\b[^>]*\\btype\\s*=\\s*[\"']?submit)", hint: 'Add <button type="submit">Order</button> before </form>.' },
      { name: "a min-width media query", contains: "@media[^{]*\\(\\s*min-width\\s*:\\s*\\d+(?:\\.\\d+)?(?:px|r?em)\\s*\\)[^{]*\\{[^{}]*\\{[^}]*[\\w-]\\s*:", hint: "After the other rules, add @media (min-width: 600px) { body { max-width: 600px; margin: 0 auto; } } with at least one rule inside." },
    ],
    hints: [
      "Start from the skeleton, then fill the body from top to bottom. Save often and look at the page after each part.",
      "A table is rows of cells: <tr><td>Pandesal</td><td>₱5</td></tr>. The first row uses <th> instead of <td>, for the headings.",
      "A select is a list of options: <select id=\"bread\" name=\"bread\"><option>Pandesal</option><option>Ensaymada</option></select>. Its label says <label for=\"bread\">.",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Panaderya ni Lola Pacing</title>\n  <style>\n    body { font-family: sans-serif; background: #fff8ee; padding: 0 16px; }\n    h1 { color: saddlebrown; font-size: 28px; }\n    img { max-width: 100%; height: auto; border-radius: 8px; }\n    .offer { padding: 12px; border: 2px dashed peru; background: #ffe9c7; }\n    th, td { padding: 6px 12px; text-align: left; }\n    th { background: peru; color: white; }\n    label, select, button { display: block; margin-top: 8px; }\n    @media (min-width: 600px) {\n      body { max-width: 600px; margin: 0 auto; }\n      h1 { font-size: 40px; }\n    }\n  </style>\n</head>\n<body>\n  <h1>Panaderya ni Lola Pacing</h1>\n  <p>Fresh bread every morning from 5 am, on Rizal Street.</p>\n  <img src="shop.jpg" alt="The front of the bakery, with trays of warm pandesal">\n  <p class="offer">Today only: buy 10 pandesal and get <strong>2 free</strong>.</p>\n\n  <h2>Prices</h2>\n  <table>\n    <tr><th>Bread</th><th>Price</th></tr>\n    <tr><td>Pandesal</td><td>₱5</td></tr>\n    <tr><td>Ensaymada</td><td>₱25</td></tr>\n    <tr><td>Ube cheese pandesal</td><td>₱15</td></tr>\n  </table>\n\n  <h2>Order for tomorrow</h2>\n  <form>\n    <label for="bread">Bread</label>\n    <select id="bread" name="bread">\n      <option>Pandesal</option>\n      <option>Ensaymada</option>\n      <option>Ube cheese pandesal</option>\n    </select>\n    <label for="how-many">How many</label>\n    <input type="number" id="how-many" name="how-many" required>\n    <button type="submit">Order</button>\n  </form>\n</body>\n</html>\n',
  },
];
