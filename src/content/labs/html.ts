import type { Lab } from "../types";

export const htmlLabs: Lab[] = [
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
    id: "web-cards",
    course: "html",
    title: "Cards that fit a phone",
    level: 3,
    brief: [
      "The starter has three cards inside a `.cards` box, with no style yet. Make them look like cards and lay them out with flexbox, so they fit a phone.",
      "1. Add the **viewport** meta tag to the head. 2. Give `.cards` `display: flex`, `flex-wrap: wrap` and a `gap`. 3. Give `.card` some `padding`, a `border-radius` and a `background` colour.",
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
];
