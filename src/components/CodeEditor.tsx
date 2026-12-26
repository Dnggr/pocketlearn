"use client";
import { useImperativeHandle, useRef, type KeyboardEvent, type Ref } from "react";
import type { RunLang } from "@/lib/labRunner";
import { straightenEdit } from "@/lib/typed";

// The code box of the lab pages and the playground: a plain textarea (so the phone's own selection,
// copy and undo work) that indents, keeps indentation on Enter, turns a phone keyboard's curly
// quotes back into straight ones, and on a touch screen has a row of the keys a phone keyboard
// hides or does not have at all (Tab).
const KEYS: Record<RunLang, string[]> = {
  python: ["(", ")", ":", '"', "'", "=", "[", "]", "{", "}", "_", "#", "+", "-", "*", "/", "%", "<", ">", "!", "\\"],
  javascript: ["(", ")", "{", "}", ";", '"', "`", "=", ">", "[", "]", "$", "'", "+", "-", "*", "/", "%", "<", "!", "&", "|", ":", "?"],
  sql: ["(", ")", "'", ";", ",", "=", "*", "<", ">", "_", "%", "-", "+", "/", "|", '"'],
};

export type EditorHandle = { focus(): void };

export function CodeEditor({ ref, id, lang, value, onChange, onRun, readOnly = false, minRows = 10 }: {
  ref?: Ref<EditorHandle>;
  id: string;
  lang: RunLang;
  value: string;
  onChange: (code: string) => void;
  onRun: () => void;
  readOnly?: boolean;
  minRows?: number;
}) {
  const box = useRef<HTMLTextAreaElement>(null);
  const escaped = useRef(false);
  const indent = lang === "python" ? "    " : "  ";
  useImperativeHandle(ref, () => ({ focus: () => box.current?.focus() }), []);

  // Puts text in the box with the cursor where it belongs, at once: waiting for the next frame would
  // let a fast typist's next letter land in the wrong place.
  const put = (area: HTMLTextAreaElement, text: string, caret: number) => {
    area.value = text;
    area.setSelectionRange(caret, caret);
    onChange(text);
  };

  // Types text at the cursor through the browser, so Undo still works; otherwise sets the value.
  const insert = (text: string, from?: number, to?: number) => {
    const area = box.current;
    if (!area) return;
    if (from !== undefined && to !== undefined) area.setSelectionRange(from, to);
    if (!document.execCommand?.("insertText", false, text)) {
      const start = area.selectionStart;
      put(area, area.value.slice(0, start) + text + area.value.slice(area.selectionEnd), start + text.length);
    }
  };

  // Indent or unindent every line the selection touches.
  const shiftLines = (out: boolean) => {
    const area = box.current;
    if (!area) return;
    const { value: text, selectionStart: start, selectionEnd: end } = area;
    if (!out && start === end) return insert(indent);
    const lineStart = text.lastIndexOf("\n", start - 1) + 1;
    const block = text.slice(lineStart, end);
    const lines = block.split("\n");
    const changed = lines.map((l) => (out ? l.replace(new RegExp(`^( {1,${indent.length}}|\\t)`), "") : indent + l)).join("\n");
    if (changed === block) return;
    insert(changed, lineStart, end);
    // One line and no selection: leave the cursor where it was in the text, not a selected line.
    const caret = Math.max(lineStart, start - (block.length - changed.length));
    if (start === end) area.setSelectionRange(caret, caret);
    else area.setSelectionRange(lineStart, lineStart + changed.length);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const area = e.currentTarget;
    if (e.nativeEvent.isComposing) return; // a word the phone keyboard is still suggesting
    if (e.key === "Escape") {
      escaped.current = true;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun();
      return;
    }
    if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Esc, then Tab, leaves the editor: Tab is not a trap.
      if (escaped.current) {
        escaped.current = false;
        return;
      }
      e.preventDefault();
      shiftLines(e.shiftKey);
      return;
    }
    escaped.current = false;
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Keep the line's indentation, one more after a ":" (Python) or an opening bracket.
      const { value: text, selectionStart: start } = area;
      const line = text.slice(text.lastIndexOf("\n", start - 1) + 1, start);
      const lead = line.match(/^[ \t]*/)?.[0] ?? "";
      const more = lang === "python" ? /:\s*(#.*)?$/.test(line) : /[{[(]\s*$/.test(line);
      e.preventDefault();
      insert("\n" + lead + (more ? indent : ""));
    }
  };

  return (
    <div className="overflow-hidden rounded-md border-[1.5px] border-line bg-[var(--code-bg)] text-[var(--code-ink)] focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-pair-blue">
      <textarea
        id={id}
        ref={box}
        value={value}
        onChange={(e) => {
          const area = e.currentTarget;
          const typed = area.value;
          const fixed = straightenEdit(value, typed);
          const after = typed.length - area.selectionStart;
          if (fixed === typed) onChange(typed);
          else put(area, fixed, fixed.length - after);
        }}
        onKeyDown={onKey}
        onFocus={() => (escaped.current = false)}
        readOnly={readOnly}
        aria-describedby={`${id}-keys`}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        wrap="off"
        rows={Math.min(22, Math.max(minRows, value.split("\n").length + 1))}
        className="block w-full resize-y bg-transparent p-3 font-mono text-base leading-snug outline-none [tab-size:4]"
      />
      <SymbolKeys
        lang={lang}
        disabled={readOnly}
        onKey={(what) => {
          if (readOnly) return;
          box.current?.focus();
          if (what === "in" || what === "out") shiftLines(what === "out");
          else insert(what);
        }}
      />
      <p id={`${id}-keys`} className="border-t border-white/10 px-3 py-1.5 text-sm text-[#a3acbf] pointer-coarse:sr-only">
        Tab indents. To leave the editor with the keyboard, press Esc, then Tab. Ctrl+Enter runs.
      </p>
    </div>
  );
}

function SymbolKeys({ lang, disabled, onKey }: { lang: RunLang; disabled: boolean; onKey: (what: string) => void }) {
  return (
    <div role="group" aria-label="Keys for code" className="hidden gap-1.5 overflow-x-auto border-t border-white/10 p-1.5 pointer-coarse:flex">
      {["in", "out", ...KEYS[lang]].map((k) => (
        <button
          key={k}
          type="button"
          tabIndex={-1}
          aria-label={k === "in" ? "Indent" : k === "out" ? "Unindent" : undefined}
          className="h-10 min-w-10 flex-none cursor-pointer rounded border border-white/15 px-2 font-mono text-base hover:bg-white/10"
          aria-disabled={disabled} // not `disabled`: a row that scrolls needs something in it that can take the focus
          // The text box keeps the focus, so the phone's keyboard stays open.
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onKey(k)}
        >
          {k === "in" ? "⇥" : k === "out" ? "⇤" : k}
        </button>
      ))}
    </div>
  );
}
