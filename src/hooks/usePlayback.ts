import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { PlaybackStatus } from "../types/editor";

export type EditorMode = "edit" | "animation";

interface UsePlaybackProps {
  code: string;
}

const BASE_CHARACTER_DELAY = 45;
const BASE_LINE_DELAY = 180;

const SYNTAX_PAUSE_CHARACTERS = new Set([
  "{",
  "}",
  ";",
  ":",
  "<",
  ">",
  "(",
  ")",
]);

const AFTER_SYNTAX_CHARACTERS = new Set([
  ";",
  "{",
  "}",
  ":",
]);

function getTypingDelay(
  character: string,
  previousCharacter: string,
  speed: number
): number {
  let delay = BASE_CHARACTER_DELAY;

  const variation =
    0.65 + Math.random() * 0.8;

  delay *= variation;

  if (character === " ") {
    delay *= 0.45;
  }

  if (character === "\n") {
    delay = BASE_LINE_DELAY;
  }

  if (
    SYNTAX_PAUSE_CHARACTERS.has(character)
  ) {
    delay += 35;
  }

  if (
    AFTER_SYNTAX_CHARACTERS.has(
      previousCharacter
    )
  ) {
    delay += 20;
  }

  return Math.max(10, delay / speed);
}

export function usePlayback({
  code,
}: UsePlaybackProps) {
  const lines = useMemo(() => {
    return code.split("\n");
  }, [code]);

  const [currentLine, setCurrentLine] =
    useState(0);

  const [currentCharacter, setCurrentCharacter] =
    useState(0);

  const [status, setStatus] =
    useState<PlaybackStatus>("idle");

  const [mode, setMode] =
    useState<EditorMode>("edit");

  const [speed, setSpeed] = useState(1);

  const timerRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  const statusRef = useRef(status);

  statusRef.current = status;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const animatedCode = useMemo(() => {
    if (!lines.length) {
      return "";
    }

    const completedLines = lines.slice(
      0,
      currentLine
    );

    const currentText =
      lines[currentLine] ?? "";

    const visibleCurrentLine =
      currentText.slice(
        0,
        currentCharacter
      );

    return [
      ...completedLines,
      visibleCurrentLine,
    ].join("\n");
  }, [
    lines,
    currentLine,
    currentCharacter,
  ]);

  const play = useCallback(() => {
    if (!code.trim()) {
      return;
    }

    clearTimer();

    if (
      statusRef.current === "completed" ||
      statusRef.current === "idle"
    ) {
      setCurrentLine(0);
      setCurrentCharacter(0);
    }

    setMode("animation");
    setStatus("playing");
  }, [code, clearTimer]);

  const pause = useCallback(() => {
    clearTimer();
    setStatus("paused");
  }, [clearTimer]);

  const stop = useCallback(() => {
    clearTimer();

    setCurrentLine(0);
    setCurrentCharacter(0);

    setStatus("idle");
    setMode("edit");
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();

    setCurrentLine(0);
    setCurrentCharacter(0);

    setStatus("idle");
    setMode("edit");
  }, [clearTimer]);

  const next = useCallback(() => {
    clearTimer();

    const currentText =
      lines[currentLine] ?? "";

    if (
      currentCharacter <
      currentText.length
    ) {
      setCurrentCharacter(
        (value) => value + 1
      );

      setMode("animation");
      setStatus("paused");

      return;
    }

    if (
      currentLine <
      lines.length - 1
    ) {
      setCurrentLine(
        (value) => value + 1
      );

      setCurrentCharacter(0);

      setMode("animation");
      setStatus("paused");

      return;
    }

    setStatus("completed");
  }, [
    clearTimer,
    lines,
    currentLine,
    currentCharacter,
  ]);

  useEffect(() => {
    if (status !== "playing") {
      return;
    }

    const currentText =
      lines[currentLine] ?? "";

    if (
      currentCharacter <
      currentText.length
    ) {
      const character =
        currentText[currentCharacter] ?? "";

      const previousCharacter =
        currentCharacter > 0
          ? currentText[currentCharacter - 1]
          : "";

      const delay = getTypingDelay(
        character,
        previousCharacter,
        speed
      );

      timerRef.current = setTimeout(() => {
        setCurrentCharacter(
          (value) => value + 1
        );
      }, delay);

      return clearTimer;
    }

    if (
      currentLine <
      lines.length - 1
    ) {
      timerRef.current = setTimeout(() => {
        setCurrentLine(
          (value) => value + 1
        );

        setCurrentCharacter(0);
      }, BASE_LINE_DELAY / speed);

      return clearTimer;
    }

    setStatus("completed");

    return clearTimer;
  }, [
    status,
    lines,
    currentLine,
    currentCharacter,
    speed,
    clearTimer,
  ]);

  const previousCodeRef =
    useRef(code);

  useEffect(() => {
    if (
      previousCodeRef.current === code
    ) {
      return;
    }

    previousCodeRef.current = code;

    clearTimer();

    setCurrentLine(0);
    setCurrentCharacter(0);

    setStatus("idle");
    setMode("edit");
  }, [code, clearTimer]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return {
    currentLine,
    currentCharacter,
    totalLines: lines.length,

    status,
    mode,
    speed,

    sourceCode: code,

    animatedCode,

    play,
    pause,
    stop,
    reset,
    next,

    setSpeed,
  };
}
