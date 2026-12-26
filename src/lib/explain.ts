import type { RunLang } from "./labRunner";

// What the last line of an error means, in words for someone meeting it for the first time.
// Only errors with one usual cause for a beginner; for anything else the error speaks for itself.
const PYTHON: [RegExp, string][] = [
  [/^EOFError/, "The program asked for input, but there was none left. Type its answers in the input box, one per line, then run it again."],
  [/^SyntaxError: '\(' was never closed/, "A bracket is opened and never closed. Count the ( and ) on the line it names."],
  [/^SyntaxError: unterminated string/, "Some text starts with a quote but has no quote at the end. Close it on the same line."],
  [/^SyntaxError: expected ':'/, "A line that starts a block (if, for, while, def, else) must end with a colon."],
  [/^SyntaxError: invalid syntax\. Maybe you meant '=='/, "One = stores a value. To compare two values, use ==."],
  [/^SyntaxError: invalid character '[\u201c\u201d\u2018\u2019]'/, "These are curly quotes, which a phone or a chat app puts in by itself. Type them again as straight quotes: \" or '."],
  [/^SyntaxError: Missing parentheses in call to 'print'/, "print needs brackets: print(...)."],
  [/^SyntaxError: f-string/, "Something is wrong inside the f-string. Every { needs a } after it, around a name or a sum."],
  [/^SyntaxError/, "Python could not read this line. Look for a missing bracket, quote, comma or colon, here or on the line just before it."],
  [/^IndentationError: expected an indented block/, "The line after a colon must be pushed in with spaces (Tab)."],
  [/^(IndentationError|TabError)/, "The spaces at the start of this line do not match the lines around it. Lines in the same block start at the same place."],
  [/^NameError: name '(true|false|none|null)' is not defined/, "In Python these words start with a capital: True, False and None."],
  [/^NameError: name '(.+?)' is not defined\. Did you mean: '(?=\1')(.+?)'/i, "Capitals count: write $2, not $1."],
  [/^NameError: name '(.+?)' is not defined/, "Python does not know the name $1. Check the spelling and the capitals, and that it gets its value before this line. If it is meant to be text, put it in quotes."],
  [/^UnboundLocalError/, "Inside a function, this variable is used before the function gives it a value. Pass it in as a parameter."],
  [/^TypeError: can only concatenate str/, "+ cannot join text and a number. Turn the number into text with str(...), or use an f-string."],
  [/^TypeError: can only concatenate list/, "+ joins a list only to another list. To add one item, use append(...)."],
  [/'NoneType'/, "One of the values is None: nothing. Often it comes from a function without return, or from a method that changes the list itself and gives nothing back, such as sort() or append()."],
  [/^TypeError: unsupported operand type\(s\) for .+'str'/, "One of the values is text, not a number. input() always gives text: turn it into a number with int(...) or float(...)."],
  [/^TypeError: '(<|>|<=|>=)' not supported/, "These two values cannot be compared. input() always gives text: turn it into a number with int(...) first."],
  [/^TypeError: .+ missing \d+ required positional argument/, "The function was called with too few values. Compare the call with the line that starts with def."],
  [/^TypeError: .+ takes .+ positional arguments? but .+ given/, "The function was called with too many values. Compare the call with the line that starts with def. In a class, the first parameter must be self."],
  [/^TypeError: '(.+?)' object is not callable/, "Only a function can be followed by ( ). Here it is a value of type $1. Perhaps a variable has the same name as a function, or a * is missing before the bracket."],
  [/^TypeError: list indices must be integers/, "The place in a list is a whole number: items[0]. If the number was typed in, turn it into one with int(...)."],
  [/^TypeError: '(int|float|bool)' object is not iterable/, "A loop needs several values to go through, and this is one number. To count, use range(...)."],
  [/^TypeError: '(str|tuple)' object does not support item assignment/, "A $1 cannot be changed once it is made. Make a new one, or use a list."],
  [/^TypeError: object of type '(int|float|bool|NoneType)' has no len/, "len(...) counts the items of a list or the characters of a text. A number has no length: turn it into text with str(...) first."],
  [/^TypeError: 'float' object cannot be interpreted as an integer/, "A whole number is needed here, and this one has a point. / always gives such a number: use // or int(...)."],
  [/^ValueError: invalid literal for int\(\)/, "int(...) got text that is not a whole number. Check what was typed, or use float(...) for numbers with a point."],
  [/^ValueError: could not convert string to float/, "float(...) got text that is not a number. Check what was typed: a point, not a comma, and no other signs."],
  [/^ValueError: (too many|not enough) values to unpack/, "The names on the left of = and the values on the right must be equally many."],
  [/^ValueError: .*not in list/, "The list does not hold this value. Check first with: if value in items."],
  [/^(json\.decoder\.)?JSONDecodeError/, "The text is not correct JSON. Names and text go in double quotes, and there is no comma after the last item."],
  [/^FileNotFoundError/, "There is no file with this name in the folder where the program runs. Check the spelling, the capitals and the ending."],
  [/^AssertionError/, "An assert was not true: the line it names says what was expected. Print the values just before it."],
  [/^IndexError/, "There is no item at that position. The first is 0, and the last is the length minus 1."],
  [/^KeyError/, "The dictionary has no such key. Check the spelling, or use .get(...)."],
  [/^AttributeError: '(.+?)' object has no attribute '(.+?)'/, "A value of type $1 has nothing called $2. Check the spelling and what kind of value the variable holds."],
  [/^AttributeError: module '(.+?)' has no attribute '(.+?)'/, "The module $1 has nothing called $2. Check the spelling. If one of your own files is called $1.py, give it another name."],
  [/^ZeroDivisionError/, "The program divided by zero. Check the number before dividing."],
  [/^ModuleNotFoundError/, "This module is not here. In the browser only Python's own library works; use PocketCode for others."],
  [/^Python stopped: .*(call stack|recursion)/i, "The function called itself so many times that Python ran out of room. It needs a case where it returns without calling itself."],
  [/^RuntimeError: can't start new thread/, "Threads do not work in the browser. Run this program in PocketCode."],
  [/^OSError: .*emscripten does not support processes/, "A program in the browser cannot start other programs. Run this one in PocketCode."],
  [/^RecursionError/, "The function keeps calling itself and never stops. It needs a case where it returns without calling itself."],
];
const JAVASCRIPT: [RegExp, string][] = [
  [/^ReferenceError: (document|window|alert|prompt) is not defined/, "$1 exists only in a web page. This program runs like in Node.js: print with console.log."],
  [/^ReferenceError: Cannot access '(.+?)' before initialization/, "$1 is used above the line that creates it with let or const. Move that line up."],
  [/^ReferenceError: print is not defined/, "In JavaScript you print with console.log(...)."],
  [/^ReferenceError: (True|False|None) is not defined/, "In JavaScript these words are written small: true, false and null."],
  [/^ReferenceError: (\S+) is not defined/, "JavaScript does not know the name $1. Check the spelling and the capitals. If it is meant to be text, put it in quotes."],
  [/^TypeError: Assignment to constant variable/, "A const can never get a new value. Use let for something that changes."],
  [/^TypeError: Cannot read properties of (undefined|null)/, "Something before the dot is $1, so it has nothing inside. Print it with console.log just before this line."],
  [/^TypeError: (\S+) is not a function/, "$1 is not a function, so it cannot be called with ( ). Check the spelling."],
  [/^TypeError: (.+?) is not iterable/, "Only a list, a text, a Map or a Set can be gone through or spread out. For an object, use Object.keys(...) or Object.entries(...)."],
  [/^TypeError: Class constructor (\S+) cannot be invoked without 'new'/, "To make an object of a class, write new: new $1(...)."],
  [/^TypeError: Reduce of empty array/, "The array is empty, so reduce has nothing to start from. Give it a start value: reduce(..., 0)."],
  [/^SyntaxError: .*\bJSON\b/, "The program is fine, but the text given to JSON.parse is not correct JSON. Names and text go in double quotes, and there is no comma after the last item."],
  [/^SyntaxError: Identifier '(.+?)' has already been declared/, "$1 is made twice. Write let or const only the first time, and after that just $1 = ..."],
  [/^SyntaxError: await is only valid/, "await only works inside a function that starts with async."],
  [/^SyntaxError/, "JavaScript could not read the program. Look for a missing bracket, brace or quote."],
  [/^Error( \[ERR_MODULE_NOT_FOUND\])?: Cannot find (module|package)/, "This module is not here. In the browser only a few parts of Node.js itself work; use PocketCode for others."],
  [/^RangeError: Maximum call stack/, "The function keeps calling itself and never stops. It needs a case where it returns without calling itself."],
];

// Python says "invalid syntax" for habits from other languages; the line it shows tells which.
const HABITS: [RegExp, string][] = [
  [/^\s*else if\b/m, "Python writes else if as one word: elif."],
  [/^\s*[\w.]+(\+\+|--)\s*;?\s*$/m, "Python has no ++ and --. Write += 1 or -= 1."],
  [/&&|\|\|/, "Python writes these as words: and, or."],
  [/^\s*(def|if|for|while|class|else)\b.*\{\s*$/m, "Python does not use { }. End the line with a colon and push the next lines in with spaces."],
];

export function explain(lang: RunLang, stderr: string): string {
  const rules = lang === "python" ? PYTHON : lang === "javascript" ? JAVASCRIPT : [];
  const lines = stderr.trim().split("\n");
  if (lang === "python" && /^SyntaxError: (invalid syntax|expected ':')$/.test(lines.at(-1) ?? "")) {
    const shown = lines.slice(-3, -1).filter((l) => !/^\s*[\^~]+\s*$/.test(l)).join("\n");
    for (const [pattern, words] of HABITS) if (pattern.test(shown)) return words;
  }
  // Python names the error on the last line, JavaScript on the first.
  for (const line of lang === "python" ? lines.slice(-1) : lines) {
    for (const [pattern, words] of rules) {
      const m = pattern.exec(line);
      if (m) return words.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? "");
    }
  }
  return "";
}
