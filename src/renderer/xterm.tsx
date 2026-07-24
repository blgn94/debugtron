import { CanvasAddon } from "@xterm/addon-canvas";
import { FitAddon } from "@xterm/addon-fit";
import { type ITerminalOptions, Terminal } from "@xterm/xterm";
import "@xterm/xterm/css/xterm.css";
import { type FC, useEffect, useRef } from "react";

export const Xterm: FC<{ content: string; options?: ITerminalOptions }> = ({
  content,
  options,
}) => {
  const domRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  // The content already written to the terminal, to diff against on updates.
  const writtenRef = useRef("");
  // Capture the options at mount; they must not be a terminal-recreation
  // trigger (the caller passes a fresh object every render).
  const optionsRef = useRef(options);

  // Create the terminal exactly once, on mount. Recreating it whenever the
  // `options` object identity changes would wipe the terminal, and the content
  // effect would not re-run (its own deps are unchanged), leaving it blank.
  useEffect(() => {
    const term = new Terminal(optionsRef.current);
    term.loadAddon(new FitAddon());
    term.loadAddon(new CanvasAddon());
    if (domRef.current) term.open(domRef.current);
    termRef.current = term;
    writtenRef.current = "";

    return () => {
      term.dispose();
      termRef.current = null;
      writtenRef.current = "";
    };
  }, []);

  // Sync content into the terminal. `content` is the full accumulated log, so
  // normally we only append the new suffix. If it no longer starts with what we
  // already wrote (log was reset/replaced), clear and rewrite from scratch.
  useEffect(() => {
    const term = termRef.current;
    if (!term) return;

    const written = writtenRef.current;
    if (content.startsWith(written)) {
      const delta = content.slice(written.length);
      if (delta) term.write(delta);
    } else {
      term.clear();
      term.write(content);
    }
    writtenRef.current = content;
  }, [content]);

  return <div ref={domRef} />;
};
