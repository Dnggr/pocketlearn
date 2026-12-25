import type { RunLang } from "./labRunner";

// What the last line of an error means, in words for someone meeting it for the first time.
// Only errors with one usual cause for a beginner; for anything else the error speaks for itself.
const PYTHON: [RegExp, string][] = [
  [/^EOFError/, "The program asked for input, but there was none left. Type its answers in the input box, one per line, then run it again."],
  [/^SyntaxError: '\(' was never closed/, "A bracket is opened and never closed. Count the ( and ) on the line it names."],
  [/^SyntaxError: unterminated string/, "Some text starts with a quote but has no quote at the end. Close it on the same line."],
  [/^SyntaxError: expected ':'/, "A line that starts a block (if, for, while, def, else) must end with a colon."],
  [/^SyntaxError: invalid syntax\. Maybe you meant '=='/, "One = stores a value. To compare two values, use ==."],
  [/^SyntaxError/, "Python could not read this line. Look for a missing bracket, quote, comma or colon, here or on the line just before it."],
  [/^IndentationError: expected an indented block/, "The line after a colon must be pushed in with spaces (Tab)."],
  [/^(IndentationError|TabError)/, "The spaces at the start of this line do not match the lines around it. Lines in the same block start at the same place."],
  [/^NameError: name '(.+?)' is not defined/, "Python does not know the name $1. Check the spelling and the capitals, and that it gets its value before this line. If it is meant to be text, put it in quotes."],
  [/^UnboundLocalError/, "Inside a function, this variable is used before the function gives it a value. Pass it in as a parameter."],
  [/^TypeError: can only concatenate str/, "+ cannot join text and a number. Turn the number into text with str(...), or use an f-string."],
  [/^TypeError: unsupported operand type\(s\) for .+'str'/, "One of the values is text, not a number. input() always gives text: turn it into a number with int(...) or float(...)."],
  [/^TypeError: '(<|>|<=|>=)' not supported/, "These two values cannot be compared. input() always gives text: turn it into a number with int(...) first."],
  [/^TypeError: .+ missing \d+ required positional argument/, "The function was called with too few values. Compare the call with the line that starts with def."],
  [/^ValueError: invalid literal for int\(\)/, "int(...) got text that is not a whole number. Check what was typed, or use float(...) for numbers with a point."],
  [/^IndexError/, "There is no item at that position. The first is 0, and the last is the length minus 1."],
  [/^KeyError/, "The dictionary has no such key. Check the spelling, or use .get(...)."],
  [/^AttributeError: '(.+?)' object has no attribute '(.+?)'/, "A value of type $1 has nothing called $2. Check the spelling and what kind of value the variable holds."],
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
  [/^ReferenceError: (\S+) is not defined/, "JavaScript does not know the name $1. Check the spelling and the capitals. If it is meant to be text, put it in quotes."],
  [/^TypeError: Assignment to constant variable/, "A const can never get a new value. Use let for something that changes."],
  [/^TypeError: Cannot read properties of (undefined|null)/, "Something before the dot is $1, so it has nothing inside. Print it with console.log just before this line."],
  [/^TypeError: (\S+) is not a function/, "$1 is not a function, so it cannot be called with ( ). Check the spelling."],
  [/^SyntaxError/, "JavaScript could not read the program. Look for a missing bracket, brace or quote."],
  [/^RangeError: Maximum call stack/, "The function keeps calling itself and never stops. It needs a case where it returns without calling itself."],
];

export function explain(lang: RunLang, stderr: string): string {
  const rules = lang === "python" ? PYTHON : lang === "javascript" ? JAVASCRIPT : [];
  const lines = stderr.trim().split("\n");
  // Python names the error on the last line, JavaScript on the first.
  for (const line of lang === "python" ? lines.slice(-1) : lines) {
    for (const [pattern, words] of rules) {
      const m = pattern.exec(line);
      if (m) return words.replace(/\$(\d)/g, (_, n) => m[Number(n)] ?? "");
    }
  }
  return "";
}
