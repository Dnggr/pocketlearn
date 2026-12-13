import type { InterviewQuestion } from "../types";

export const htmlInterview: InterviewQuestion[] = [
  {
    id: "tag-element-attribute",
    level: 1,
    lesson: "first-page",
    q: "What is the difference between a **tag**, an **element** and an **attribute**?",
    code: { code: '<a href="menu.html">Menu</a>', lang: "html" },
    listen: [
      "A tag is the part in angle brackets",
      "An element is the opening tag, the closing tag and everything between",
      "An attribute is a setting inside the opening tag, written name=\"value\"",
    ],
    answer: [
      "A **tag** is the bit in angle brackets: `<a>` opens and `</a>` closes. The **element** is the whole thing: both tags and everything between them, so here the element is the link with the text Menu.",
      "An **attribute** is an extra setting inside the opening tag, written `name=\"value\"`. Here `href` is the attribute and `menu.html` is its value: it says where the link goes. Some elements, like `<img>`, have no closing tag, so the element is just the one tag.",
    ],
    trap: "Using tag and element as if they mean the same thing. The interviewer wants to hear that the element is the tags plus the content between them.",
    followUp: {
      q: "Which attribute would you put on `<html>`, and why?",
      answer: "`lang`, as in `<html lang=\"en\">`. It says what language the page is in, so a screen reader can read it out in the right language.",
    },
  },
  {
    id: "headings-not-sizes",
    level: 1,
    lesson: "text-links-images",
    q: "Why shouldn't you choose a heading tag, `<h1>` to `<h6>`, by how big it looks?",
    listen: [
      "The number is how important the heading is, not its size",
      "One `<h1>` for the title of the page, then `<h2>` for its main parts",
      "Change the size with CSS, not by picking another tag",
    ],
    answer: [
      "The number says how important a heading is, not how big it should be. `<h1>` is the title of the page, and there should be one of them. `<h2>` headings are the main parts under it, `<h3>` the parts inside those, and so on. Together they make an outline of the page.",
      "Screen readers use that outline to jump from heading to heading, so using `<h4>` just because it is small makes the page harder to follow. If I want a heading bigger or smaller, I change it in CSS with `font-size`.",
    ],
    trap: "Saying `<h1>` is just the biggest text. The size is only how the browser shows it by default; CSS can change the size, but not what the heading means.",
  },
  {
    id: "class-vs-id",
    level: 1,
    lesson: "css-basics",
    q: "What is the difference between a **class** and an **id**, and how do you pick each one in CSS?",
    listen: [
      "Many elements can share a class; an id belongs to one element",
      "A dot picks a class, a hash picks an id",
      "Use classes for most styling",
    ],
    answer: [
      "A **class** is a label that many elements can share, like `class=\"price\"` on every price. An **id** names one element and must be unique on the page, like `id=\"total\"`. In CSS a dot picks a class, `.price`, and a hash picks an id, `#total`.",
      "I use classes for most styling, because a style usually applies to more than one thing. An id is for the one thing that really is one of a kind, like the input a label's `for` points at.",
    ],
    trap: "Saying they are the same apart from the symbol. An id must be unique, and an id rule beats a class rule when they disagree.",
    followUp: {
      q: "What goes wrong if two elements share an id?",
      answer: "The HTML is no longer valid. A CSS rule like `#total` still styles both, but a label's `for` only finds the first one, so the second box has no label.",
    },
  },
  {
    id: "div-vs-span",
    level: 1,
    lesson: "page-structure",
    q: "What is the difference between a `<div>` and a `<span>`?",
    listen: [
      "Neither has a meaning of its own: both are for grouping and styling",
      "A div is block: a new line, the full width",
      "A span is inline: it stays in the line of text",
    ],
    answer: [
      "Both are plain boxes with no meaning of their own; they are there so I can group things and style them. The difference is that a `<div>` is a **block** element: it starts on a new line and is as wide as the space it sits in. A `<span>` is **inline**: it sits inside a line of text, like a word.",
      "So I wrap a card or a part of the layout in a `<div>`, and use a `<span>` with a class to colour a word or two without breaking the line.",
      { code: '<p>Price: <span class="sale">£4</span></p>', lang: "html" },
    ],
    trap: "Saying a span is a small div. The real difference is block against inline: a div breaks the line, a span does not.",
    followUp: {
      q: "Can you make a span behave like a block?",
      answer: "Yes, with CSS: `display: block` makes it start a new line and take the full width. CSS changes how an element is laid out, not what it means.",
    },
  },
  {
    id: "when-to-use-a-table",
    level: 2,
    lesson: "lists-tables",
    q: "When is a `<table>` the right choice, and when is it the wrong one?",
    listen: [
      "Right for data in rows and columns",
      "Heading cells in `<th>`, data cells in `<td>`",
      "Wrong for placing things on the page; that is CSS's job",
      "A plain list of things belongs in `<ul>` or `<ol>`",
    ],
    answer: [
      "A table is right when the data really is a grid: each row is one thing and each column is one fact about it, like names and scores, or a timetable. I put the headings in `<th>` cells so it is clear what each column means, and the data in `<td>` cells.",
      { code: "<table>\n  <tr><th>Name</th><th>Score</th></tr>\n  <tr><td>Ana</td><td>82</td></tr>\n</table>", lang: "html" },
      "It is the wrong choice for placing things on the page, like putting a menu beside an article: that is what CSS, such as flexbox, is for. And a simple list with no columns fits better in a `<ul>` or `<ol>`. On a phone I also keep tables to a few columns, because wide ones are hard to read.",
    ],
    trap: "Saying tables are old-fashioned and you should never use them. Tables are still exactly right for data in rows and columns; it is using them for layout that is wrong.",
    followUp: {
      q: "Why use `<th>` instead of a `<td>` with bold text?",
      answer: "A `<th>` says *this cell is a heading*, and screen readers use that to tell the listener which column a cell is in. Bold text only looks like a heading.",
    },
  },
  {
    id: "form-value-not-sent",
    level: 2,
    lesson: "forms",
    q: "Someone fills in both boxes and taps Send, but the address only ends in `?age=15`. Where has the email gone?",
    code: {
      code: '<form>\n  <label for="mail">Email</label>\n  <input type="email" id="mail">\n  <label for="age">Age</label>\n  <input type="number" id="age" name="age">\n  <button type="submit">Send</button>\n</form>',
      lang: "html",
    },
    listen: [
      "The email input has no `name`",
      "Only inputs with a name are sent, under that name",
      "`id` is for the page itself, such as the label's `for`; `name` is for sending",
    ],
    answer: [
      "The email input has no `name`. When a form is sent, only inputs with a `name` are included, and the name is what each value is called. The `id` is only used inside the page: it is how the label finds its box.",
      "The fix is to add the name:",
      { code: '<input type="email" id="mail" name="mail">', lang: "html" },
      "Then the address ends in `?mail=mika%40example.com&age=15`. The @ is written as `%40` because it has a special meaning in web addresses.",
    ],
    trap: "Blaming the label. The label is linked properly, since `for=\"mail\"` matches `id=\"mail\"`. Labels never decide what is sent; the missing `name` does.",
  },
  {
    id: "which-rule-wins",
    level: 2,
    lesson: "css-basics",
    q: "What colour is the text, is it bold, and why?",
    code: {
      code: '<style>\n  .note { color: red; }\n  p { color: green; font-weight: bold; }\n  .note { color: blue; }\n</style>\n<p class="note">Sale</p>',
      lang: "html",
    },
    listen: [
      "A class is more specific than a tag name, so `p` loses the colour",
      "Between equally specific rules, the later one wins",
      "Each property is settled on its own, so the bold from `p` stays",
    ],
    answer: [
      "It is blue and bold. For the colour, a class is more specific than a tag name, so both `.note` rules beat `p`, even though `p` sits between them. The two `.note` rules are equally specific, so the later one wins: blue.",
      "The bold comes from the `p` rule, because no other rule sets `font-weight`. The browser settles each property on its own, so one element can take its colour from one rule and its weight from another.",
    ],
    trap: "Saying the last rule always wins, or that the losing `p` rule is thrown away completely. Order only settles a tie between equally specific selectors, and a rule that loses on colour still gives the bold.",
  },
  {
    id: "flex-on-wrong-box",
    level: 2,
    lesson: "flexbox-phone",
    q: "The cards should sit side by side, but they are stacked. Spot the bug.",
    code: {
      code: '<style>\n  .card {\n    display: flex;\n    gap: 12px;\n  }\n</style>\n<div class="cards">\n  <div class="card">Tea</div>\n  <div class="card">Cake</div>\n</div>',
      lang: "html",
    },
    listen: [
      "`display: flex` goes on the container, not the items",
      "It lines up the children of the element it is on",
      "Each card still behaves like a block, so it takes its own line",
      "`gap` belongs on the container too",
    ],
    answer: [
      "`display: flex` is on the wrong element. Flexbox works on the **container**: it lines up the children of the element it is on. Here it is on each `.card`, so it only lines up what is inside a card, which is just the text. Each card on the outside still behaves like a block, so each one takes its own line.",
      "The fix is to move it to `.cards`. The `gap` has to move too, because it is the space between a flex container's children:",
      { code: ".cards {\n  display: flex;\n  gap: 12px;\n}", lang: "html" },
    ],
    trap: "Adding `display: flex` to every element until it works. That hides the rule: put it on the parent of the boxes you want in a row.",
    followUp: {
      q: "How would you let the cards move onto a new line when the screen is narrow?",
      answer: "Add `flex-wrap: wrap` to `.cards`, and give each card a starting width, such as `flex: 1 1 140px`.",
    },
  },
  {
    id: "why-semantic-tags",
    level: 2,
    lesson: "page-structure",
    q: "Why use `<header>`, `<nav>`, `<main>` and `<footer>` when a `<div>` looks exactly the same?",
    listen: [
      "They look like divs but say what each part of the page is",
      "Screen readers use them to jump to the menu or the main content",
      "The code is easier to read",
      "Only one `<main>` per page",
    ],
    answer: [
      "They do show up just like divs, but they say what each part of the page is. A div only says *here is a box*. `<nav>` says *these are the menu links*, and `<main>` says *this is the content of this page*. There is only one `<main>`, because it is the part that is different on every page.",
      { code: "<body>\n  <header>\n    <h1>Bake Club</h1>\n    <nav>...</nav>\n  </header>\n  <main>...</main>\n  <footer>...</footer>\n</body>", lang: "html" },
      "That meaning gets used. Screen readers let people jump straight to the menu or the main content, which matters a lot when you cannot see the page. It also makes my own code easier to read: `</main>` tells me what is closing, where a row of `</div>` tags does not.",
    ],
    trap: "Saying they are just newer, nicer divs, or that they change how the page looks. They change what the page means, not how it looks.",
    followUp: {
      q: "So when would you still use a `<div>`?",
      answer: "When a box is only there for styling or layout, like a flex container around some cards, and has no meaning of its own.",
    },
  },
  {
    id: "box-wider-than-screen",
    level: 3,
    lesson: "css-basics",
    q: "On a phone, this banner sticks out past the right edge of the screen and the page scrolls sideways. Why, and how would you fix it?",
    code: {
      code: '<style>\n  .banner {\n    width: 100%;\n    padding: 20px;\n    border: 2px solid;\n  }\n</style>\n<div class="banner">Sale!</div>',
      lang: "html",
    },
    listen: [
      "By default `width` is the content only",
      "Padding and border are added on both sides: 44px too wide",
      "`box-sizing: border-box` makes width include padding and border",
      "A block already fills its width, so `width: 100%` is not needed",
    ],
    answer: [
      "By default `width` sets only the **content** of the box. The padding and border are added on top, on both sides: 20 + 20 of padding and 2 + 2 of border. So the banner is the full width plus 44px, wider than the space it sits in, and it spills off the screen.",
      "The fix is `box-sizing: border-box`, which makes `width` include the padding and the border. Then `width: 100%` really means the full width, and the content gets narrower to make room. I put it on everything at the top of the CSS:",
      { code: "* { box-sizing: border-box; }", lang: "html" },
      "Here I could also just delete `width: 100%`. A div is a block, so it already fills the width it sits in, and with no width set, the padding and border fit inside that.",
    ],
    trap: "Guessing a smaller width, like `width: 90%`, until it fits. That only hides the sum; knowing that padding and border are added to the width is the real answer.",
    followUp: {
      q: "With `border-box`, does the margin count as part of the width too?",
      answer: "No. `border-box` covers the content, padding and border; the margin is always outside the box.",
    },
  },
  {
    id: "query-on-for-small-phone",
    level: 3,
    lesson: "media-queries",
    q: "On a phone held upright, about 380px wide, the rules inside `@media (min-width: 600px)` are switched on. What is the likely cause?",
    listen: [
      "The viewport meta tag is missing",
      "Without it the phone pretends to be about 980px wide",
      "The media query measures that pretend width",
      "Another clue: the whole page looks tiny",
    ],
    answer: [
      "The page is probably missing the **viewport meta tag**. Without it, a phone browser pretends its screen is about 980px wide, lays the page out at that size, then shrinks it to fit. The media query sees the pretend width, and 980 is at least 600, so the rules count.",
      "The fix is this line in the `<head>`:",
      { code: '<meta name="viewport"\n  content="width=device-width, initial-scale=1">', lang: "html" },
      "Now the browser uses the phone's real width. The query sees about 380px and skips the rules, until the phone is turned sideways or the page is opened on a wider screen. That is what makes mobile first work: phone styles outside any query, wider screens added with `min-width`.",
    ],
    trap: "Blaming the query, or the order of the rules. The query is working; it is just measuring the wrong width.",
    followUp: {
      q: "What else would you notice on the page without that tag?",
      answer: "Everything looks tiny, like a computer page shrunk to fit, so you have to zoom in to read it.",
    },
  },
  {
    id: "required-is-not-enough",
    level: 3,
    lesson: "forms",
    q: "Your form uses `required` and `type=\"email\"`. Is that enough to be sure you only ever receive a real email address?",
    listen: [
      "No: these checks run in the user's browser and can be got around",
      "They are for the user's convenience, catching mistakes early",
      "The program that receives the data must check it again",
      "`type=\"email\"` only checks the shape, not that the address exists",
    ],
    answer: [
      "No. Those checks run in the user's own browser, and they are there to help honest users catch a mistake before the form is sent. Anything that runs on the user's side can be got around.",
      "For example, the form's values just travel in the address, as `?mail=...`. Anyone can type that address themselves, with any value, without going near the form, so the checks never run. That is why the program that receives the data, usually on a server, has to check it again; that check is the one that counts.",
      "Also, `type=\"email\"` only checks that the text looks like an address. `a@b` passes, and so does an address for a mailbox that does not exist. The only way to know an address is real is to send it an email.",
    ],
    trap: "Saying yes, because the browser will not send the form. That is true for someone filling in the form, but not for someone who sends the data another way.",
    followUp: {
      q: "So why bother with `required` at all?",
      answer: "It gives the user instant feedback before anything is sent, with a clear message next to the box, and that is a much better experience than an error from the server.",
    },
  },
];
