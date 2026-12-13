import type { Course } from "../types";

export const html: Course = {
  slug: "html",
  lang: "html",
  title: "HTML and CSS",
  badge: "WEB",
  summary: "Build web pages that work on a phone: tags, text, links, pictures, lists, tables and forms in HTML, then colours, boxes and layout in CSS.",
  lessons: [
    {
      slug: "first-page",
      title: "Tags and the page skeleton",
      body: [
        "**HTML** describes what is on a web page: headings, text, pictures, links. It is written with **tags** in angle brackets. Most tags come in pairs: `<p>` opens a paragraph and `</p>`, with a slash, closes it. The two tags and everything between them make an **element**.",
        {
          code: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>My page</title>\n</head>\n<body>\n  <h1>Hello!</h1>\n  <p>This is my first web page.</p>\n</body>\n</html>',
          lang: "html",
          caption: "index.html",
        },
        "`<!DOCTYPE html>` says *this is a modern HTML page*. Everything else sits inside `<html>`. The `<head>` holds facts about the page, such as the `<title>` shown on the browser tab. The `<body>` holds everything you see on the page.",
        "Extra settings inside an opening tag are **attributes**, written `name=\"value\"`. In `<html lang=\"en\">`, the attribute `lang` says the page is in English.",
        {
          widget: {
            kind: "order",
            lang: "html",
            prompt: "Put the lines of this page in order.",
            lines: ["<!DOCTYPE html>", "<html>", "<head>", "  <title>Notes</title>", "</head>", "<body>", "  <p>Buy milk</p>", "</body>", "</html>"],
            why: "The doctype comes first. Inside html, the head comes before the body, and each element is closed before the one around it.",
          },
        },
        { tip: "In PocketCode, tap +, pick HTML and tap ▶. The page opens in your phone's browser, and that tab reloads by itself every time you save the file." },
      ],
      check: {
        q: "Which tag closes a paragraph?",
        options: ["</p>", "<p/>", "<\\p>", "<end p>"],
        answer: 0,
        why: "A closing tag is the same name as the opening tag, with a forward slash after the <.",
      },
      tricks: [
        "Close tags in the opposite order to how you opened them: `<p><strong>hi</strong></p>`, not `<p><strong>hi</p></strong>`.",
        "Browsers ignore extra spaces and new lines in HTML. Indent freely so you can see which element is inside which.",
      ],
    },
    {
      slug: "text-links-images",
      title: "Headings, paragraphs, links and images",
      body: [
        "`<h1>` to `<h6>` are **headings**, from most important to least. Use one `<h1>` for the title of the page. `<p>` is a **paragraph**. Inside text, `<strong>` marks important words (shown bold) and `<em>` stresses them (shown in italics).",
        {
          code: '<h1>My cat</h1>\n<p>Her name is <strong>Luna</strong>. She is <em>very</em> lazy.</p>\n<img src="luna.jpg" alt="A grey cat asleep on a sofa">\n<p>Read more about cats on <a href="https://en.wikipedia.org/wiki/Cat">Wikipedia</a>.</p>',
          lang: "html",
        },
        "`<a>` makes a **link**. Its `href` attribute says where it goes, and the text between the tags is what you tap. `<img>` shows the picture named in `src`, and has no closing tag. `alt` describes the picture for people who cannot see it, and is shown when the picture does not load.",
        "Step through this page as the browser builds it, one line at a time.",
        {
          widget: {
            kind: "trace",
            lang: "html",
            code: '<h1>Recipes</h1>\n<p>My favourite is pancakes.</p>\n<a href="pancakes.html">Read the recipe</a>\n<img src="pancakes.jpg" alt="A stack of pancakes">',
            steps: [
              { line: 1, vars: { h1: "Recipes" }, note: "A big, bold heading on its own line." },
              { line: 2, vars: { h1: "Recipes", p: "My favourite is pancakes." }, note: "A paragraph starts on a new line, with a little space above and below." },
              { line: 3, vars: { h1: "Recipes", p: "My favourite is pancakes.", a: "Read the recipe → pancakes.html" }, note: "The link text is blue and underlined. Tapping it opens pancakes.html." },
              { line: 4, vars: { h1: "Recipes", p: "My favourite is pancakes.", a: "Read the recipe → pancakes.html", img: "pancakes.jpg" }, note: "Links and pictures sit in a line of text, so the picture appears right after the link, on the same line. Put each in its own <p> to stack them." },
            ],
          },
        },
        { tip: "A picture in the same folder as the page needs only its file name: `src=\"luna.jpg\"`. Use **Import** in PocketCode's files drawer to copy a photo from your phone into the folder." },
      ],
      check: {
        q: "Which attribute says where a link goes?",
        options: ["href", "src", "alt", "link"],
        answer: 0,
        why: "href holds the address of a link. src is where a picture comes from, and alt describes a picture.",
      },
      tricks: [
        "`<br>` breaks a line inside a paragraph, but a new `<p>` is usually what you want.",
        "`target=\"_blank\"` on a link opens it in a new tab.",
      ],
    },
    {
      slug: "lists-tables",
      title: "Lists and tables",
      body: [
        "`<ul>` is a list with bullets (an **unordered list**) and `<ol>` is a numbered list (an **ordered list**). Each item in either one is an `<li>`.",
        { code: "<ul>\n  <li>Milk</li>\n  <li>Eggs</li>\n</ul>\n<ol>\n  <li>Mix</li>\n  <li>Bake</li>\n</ol>", lang: "html", caption: "Two bullets, then 1. Mix and 2. Bake" },
        {
          widget: {
            kind: "predict",
            lang: "html",
            code: "<ol>\n  <li>Wake up</li>\n  <li>Brush teeth</li>\n</ol>\n<ol>\n  <li>Eat</li>\n</ol>",
            options: ["1. Wake up\n2. Brush teeth\n1. Eat", "1. Wake up\n2. Brush teeth\n3. Eat", "• Wake up\n• Brush teeth\n• Eat", "Wake up Brush teeth Eat"],
            answer: 0,
            why: "Each <ol> is its own list and starts counting at 1. To keep counting, put all three items in one <ol>.",
          },
        },
        "A **table** shows data in rows and columns. `<table>` holds the rows, `<tr>` is one table row, `<th>` is a heading cell and `<td>` is a normal cell.",
        { code: "<table>\n  <tr><th>Name</th><th>Score</th></tr>\n  <tr><td>Ana</td><td>82</td></tr>\n  <tr><td>Ben</td><td>74</td></tr>\n</table>", lang: "html" },
        { real: "Use tables for data, like a timetable or a list of scores, not to place things on the page. Wide tables are hard to read on a phone, so keep them to a few columns." },
      ],
      check: {
        q: "Which tag is one cell in a table row?",
        options: ["<td>", "<tr>", "<li>", "<table>"],
        answer: 0,
        why: "<td> is a table cell (table data). <tr> is the row that holds the cells, and <li> is a list item.",
      },
      tricks: ["A list can go inside a list: put a new `<ul>` inside an `<li>`.", "`<ol start=\"5\">` starts counting at 5."],
    },
    {
      slug: "forms",
      title: "Forms and inputs",
      body: [
        "A **form** collects what the user types. `<input>` is a box to type in, and its `type` says what kind: `text`, `email`, `number`, `password`, `checkbox`. A `<label>` is the text that says what goes in the box.",
        {
          code: '<form>\n  <label for="name">Your name</label>\n  <input type="text" id="name" name="name" required>\n\n  <label for="age">Age</label>\n  <input type="number" id="age" name="age" min="1">\n\n  <button type="submit">Send</button>\n</form>',
          lang: "html",
        },
        "The label's `for` matches the input's `id`, so tapping the label puts the cursor in its box. `name` is what the value is called when the form is sent. `required` stops the form from being sent while the box is empty. For longer text use `<textarea>`, and for a choice from a list use `<select>` with `<option>` items.",
        {
          widget: {
            kind: "fill",
            lang: "html",
            prompt: "Complete the form so the label belongs to the box and the phone shows its email keyboard.",
            code: '<label [[0]]="mail">Email</label>\n<input type="[[1]]" id="mail" name="mail">\n<button type="submit">Join</button>',
            answers: [["for"], ["email"]],
            why: "for=\"mail\" links the label to the input with id=\"mail\". type=\"email\" gives the keyboard with @ and checks the address looks like one.",
          },
        },
        { real: "On a phone, `type=\"email\"` brings up a keyboard with @ and `type=\"number\"` one with digits. The right type saves your users a lot of typing." },
        { tip: "With nowhere to send it, a form just reloads the page with the answers added to the address after a `?`. That is fine for practice; a server program or JavaScript can use the answers later." },
      ],
      check: {
        q: "Which input type hides the letters as you type them?",
        options: ["password", "hidden", "secret", "text"],
        answer: 0,
        why: "type=\"password\" shows dots instead of the letters. type=\"hidden\" is not shown at all and cannot be typed into.",
      },
      tricks: [
        "`placeholder=\"e.g. Mika\"` shows grey example text in an empty box.",
        "Radio buttons that share one `name` are a single choice: `<input type=\"radio\" name=\"size\" value=\"S\">`. Only one of them can be picked.",
      ],
    },
    {
      slug: "css-basics",
      title: "CSS: selectors, colours and boxes",
      body: [
        "**CSS** sets how the page looks. Put it in a `<style>` tag inside `<head>`. A **rule** is a **selector**, which picks the elements, then **properties** with their values in curly brackets.",
        {
          code: '<style>\n  body { font-family: sans-serif; background: #f4f4f4; }\n  h1 { color: darkblue; }\n  .note { color: white; background: tomato; }\n  #top { font-size: 24px; }\n</style>\n\n<h1 id="top">Shopping</h1>\n<p class="note">Remember the milk.</p>',
          lang: "html",
        },
        "`h1` picks every `<h1>`. `.note`, with a dot, picks every element with `class=\"note\"`: many elements can share a class. `#top` picks the one element with `id=\"top\"`. Colours can be names (`tomato`), hex codes (`#ff6347`) or `rgb(255, 99, 71)`.",
        {
          widget: {
            kind: "predict",
            lang: "html",
            code: '<style>\n  p { color: blue; }\n  .warn { color: red; }\n  p { color: green; }\n</style>\n<p class="warn">Careful!</p>',
            options: ["red", "blue", "green", "black"],
            answer: 0,
            why: "A class selector is more specific than a tag name, so .warn wins even though a p rule comes after it. Between the two p rules alone, the later one (green) would win.",
          },
        },
        "Every element is a **box**. From the inside out: the **content**, then **padding** (space inside the border), the **border**, and **margin** (space outside, between this box and the next).",
        { code: ".box {\n  width: 100px;\n  padding: 10px;\n  border: 2px solid black;\n  margin: 20px;\n}", lang: "html", caption: "On screen the box is 10 + 2 + 100 + 2 + 10 = 124px wide" },
        { tip: "`* { box-sizing: border-box; }` at the top of your CSS makes `width` include the padding and border. The sums get much easier." },
      ],
      check: {
        q: "A box has width: 100px, padding: 10px and border: 2px solid. How wide is it on screen, border included?",
        options: ["124px", "100px", "112px", "144px"],
        answer: 0,
        why: "Padding and border are added on both sides: 100 + 10 + 10 + 2 + 2 = 124. Margin is outside the border, so it does not count.",
      },
      tricks: ["`margin: 0 auto;` on a box with a width centres it on the page.", "A rule can pick several selectors at once, with commas: `h1, h2 { color: darkblue; }`."],
    },
    {
      slug: "flexbox-phone",
      title: "Flexbox and fitting a phone",
      body: [
        "A phone browser pretends to be a wide computer screen unless you tell it otherwise, so the text comes out tiny. This line in the `<head>` tells it to use the phone's real width. Put it in every page.",
        { code: '<meta name="viewport" content="width=device-width, initial-scale=1">', lang: "html" },
        "**Flexbox** lines boxes up. Give the **container** `display: flex` and its children sit side by side in a row. `gap` puts space between them, `flex-wrap: wrap` lets them move to the next line when there is no room, and `justify-content` spreads them along the row.",
        {
          code: '<!DOCTYPE html>\n<html>\n<head>\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <style>\n    .cards { display: flex; flex-wrap: wrap; gap: 12px; }\n    .card { flex: 1 1 140px; padding: 12px; border-radius: 8px; background: #e0f0ff; }\n  </style>\n</head>\n<body>\n  <div class="cards">\n    <div class="card">Python</div>\n    <div class="card">SQL</div>\n    <div class="card">HTML</div>\n  </div>\n</body>\n</html>',
          lang: "html",
          caption: "cards.html",
        },
        "`flex: 1 1 140px` means *start about 140px wide, grow into spare room, shrink if needed*. On most phones held upright, two cards fit on a line and the third wraps to the next one; turn the phone sideways and all three fit in one row. A `<div>` is a plain box with no meaning of its own, made for grouping and styling.",
        {
          widget: {
            kind: "fill",
            lang: "html",
            prompt: "Make the menu links sit side by side in a row, with 10px of space between them.",
            code: "nav {\n  display: [[0]];\n  [[1]]: 10px;\n}",
            answers: [["flex"], ["gap"]],
            why: "display: flex lines the children of nav up in a row, and gap puts the space between them, not at the edges.",
          },
        },
        { tip: "Test the page both ways round: turn the phone sideways and the browser tab lays the page out again." },
      ],
      check: {
        q: "What does `<meta name=\"viewport\" content=\"width=device-width\">` do?",
        options: [
          "Makes the page as wide as the phone's screen, so text is a normal size",
          "Hides the page on computers",
          "Turns the page sideways",
          "Makes every picture smaller",
        ],
        answer: 0,
        why: "Without it, phone browsers lay the page out as if on a wide screen and then shrink it to fit, so everything looks tiny.",
      },
      tricks: [
        "`flex-direction: column` stacks the children under each other instead of in a row.",
        "`display: flex; justify-content: center; align-items: center;` centres the children both ways.",
      ],
    },
  ],
  quiz: [
    { q: "What does HTML describe?", options: ["How fast a page loads", "What is on a web page: text, links, pictures", "Only the colours of a page", "The phone's settings"], answer: 1, why: "HTML says what is on the page. CSS says how it looks." },
    { q: "Where does the text you see on the page go?", options: ["In <head>", "In <body>", "In <title>", "Before <!DOCTYPE html>"], answer: 1, why: "The body holds everything shown on the page. The head holds facts about it, like the title on the tab." },
    { q: "Which makes a link to example.com?", options: ['<a href="https://example.com">Example</a>', '<link>https://example.com</link>', '<a src="https://example.com">Example</a>', '<href>https://example.com</href>'], answer: 0, why: "A link is an <a> element, and href holds where it goes." },
    { q: "What is the alt of an image for?", options: ["Its size", "A description for people who cannot see it, shown if it does not load", "The file name", "A second picture"], answer: 1, why: "alt is read aloud by screen readers and shown when the picture is missing." },
    { q: "Which list shows numbers instead of bullets?", options: ["<ul>", "<ol>", "<li>", "<nl>"], answer: 1, why: "<ol> is an ordered list, numbered 1, 2, 3. <ul> uses bullets." },
    { q: "How do you link a <label> to an <input>?", options: ["Put them on the same line", "Give the label for=\"x\" and the input id=\"x\"", "Give both the same class", "Use name on the label"], answer: 1, why: "The label's for matches the input's id. Tapping the label then puts the cursor in the box." },
    { q: "Which CSS selector picks every element with class=\"big\"?", options: ["big", "#big", ".big", "class.big"], answer: 2, why: "A dot means class. A hash (#) means id, and a plain name means a tag." },
    { q: "Which property makes the children of a box sit side by side?", options: ["display: flex", "float: row", "position: side", "align: row"], answer: 0, why: "display: flex on the container lines its children up in a row." },
  ],
  tips: [
    "Save often: the browser tab PocketCode opened reloads every time you save, so you see each change at once.",
    "Put the viewport meta tag in every page, or it will look tiny on a phone.",
    "Something not showing? Look for a tag that was never closed, or a missing `>`. One missing character can swallow the rest of the page.",
    "Give classes names that say what a thing is, like `.card` or `.price`, not what it looks like, like `.blue`.",
  ],
};
