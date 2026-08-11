
import { useEffect, useRef } from "react";

import Editor, {
  type OnMount,
} from "@monaco-editor/react";

import {
  Box,
  Chip,
  Typography,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

import type * as Monaco from "monaco-editor";

interface CodeEditorProps {
  sourceCode: string;
  animatedCode: string;
  onChange?: (value: string) => void;
  currentLine: number;
  currentCharacter?: number;
  mode: "edit" | "animation";
}

function applyIncrementalText(
  editor: Monaco.editor.IStandaloneCodeEditor,
  monaco: typeof Monaco,
  target: string,
  appliedRef: { current: string }
): void {
  const applied = appliedRef.current;

  if (target === applied) {
    return;
  }

  const model = editor.getModel();

  if (!model) {
    return;
  }

  if (
    target.length < applied.length ||
    !target.startsWith(applied)
  ) {
    model.setValue(target);
    appliedRef.current = target;
    return;
  }

  const insert = target.slice(applied.length);

  if (!insert) {
    return;
  }

  const endLine = model.getLineCount();
  const endColumn =
    model.getLineMaxColumn(endLine);

  model.applyEdits([
    {
      range: new monaco.Range(
        endLine,
        endColumn,
        endLine,
        endColumn
      ),
      text: insert,
      forceMoveMarkers: true,
    },
  ]);

  appliedRef.current = target;
}

const MIN_LINES_BELOW_CURSOR = 3;

function scrollCursorIntoViewIfNeeded(
  editor: Monaco.editor.IStandaloneCodeEditor,
  monaco: typeof Monaco,
  lineNumber: number,
  column: number
): void {
  const position = {
    lineNumber,
    column,
  };

  const visiblePosition =
    editor.getScrolledVisiblePosition(
      position
    );

  if (visiblePosition === null) {
    editor.revealLine(
      lineNumber,
      monaco.editor.ScrollType.Smooth
    );
    return;
  }

  const lineHeight = editor.getOption(
    monaco.editor.EditorOption.lineHeight
  );

  const editorHeight =
    editor.getLayoutInfo().height;

  const cursorBottom =
    visiblePosition.top +
    visiblePosition.height;

  const bottomPadding =
    MIN_LINES_BELOW_CURSOR * lineHeight;

  if (
    cursorBottom >
    editorHeight - bottomPadding
  ) {
    editor.revealLine(
      lineNumber,
      monaco.editor.ScrollType.Smooth
    );
  }
}

export default function CodeEditor({
  sourceCode,
  animatedCode,
  onChange,
  currentLine,
  currentCharacter = 0,
  mode,
}: CodeEditorProps) {
  const editorRef =
    useRef<Monaco.editor.IStandaloneCodeEditor | null>(
      null
    );

  const monacoRef =
    useRef<typeof Monaco | null>(null);

  const appliedAnimatedCodeRef =
    useRef("");

  const isEditMode = mode === "edit";

  const handleEditorMount: OnMount = (
    editor,
    monaco
  ) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    if (mode === "animation") {
      appliedAnimatedCodeRef.current = "";
      editor.setValue("");
    }
  };

  /**
   * During animation, append characters incrementally
   * instead of replacing the whole document via the
   * controlled `value` prop (which causes scroll jumps).
   */
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;

    if (
      !editor ||
      !monaco ||
      mode !== "animation"
    ) {
      return;
    }

    applyIncrementalText(
      editor,
      monaco,
      animatedCode,
      appliedAnimatedCodeRef
    );

    const lineNumber = Math.max(
      1,
      currentLine
    );

    const column = Math.max(
      1,
      currentCharacter + 1
    );

    editor.setPosition({
      lineNumber,
      column,
    });

    editor.setSelection({
      startLineNumber: lineNumber,
      startColumn: column,
      endLineNumber: lineNumber,
      endColumn: column,
    });

    scrollCursorIntoViewIfNeeded(
      editor,
      monaco,
      lineNumber,
      column
    );
  }, [
    animatedCode,
    currentLine,
    currentCharacter,
    mode,
  ]);

  /**
   * When returning to edit mode, restore source and focus.
   */
  useEffect(() => {
    const editor = editorRef.current;

    if (!editor) {
      return;
    }

    if (!isEditMode) {
      return;
    }

    appliedAnimatedCodeRef.current = "";

    editor.updateOptions({
      readOnly: false,
    });

    editor.focus();
  }, [isEditMode]);

  const editorOptions: Monaco.editor.IStandaloneEditorConstructionOptions =
    {
      automaticLayout: true,
      fontSize: 14,
      fontFamily:
        "Consolas, 'Courier New', monospace",
      lineHeight: 21,
      lineNumbers: "on",
      wordWrap: "on",
      tabSize: 2,
      insertSpaces: true,
      minimap: {
        enabled: false,
      },
      scrollBeyondLastLine: false,
      smoothScrolling: !isEditMode,
      readOnly: !isEditMode,
      cursorStyle: "line",
      cursorWidth: 2,
      cursorBlinking: "blink",
      selectionHighlight: false,
      occurrencesHighlight: "off",
      suggestOnTriggerCharacters: isEditMode,
      quickSuggestions: isEditMode,
      parameterHints: {
        enabled: isEditMode,
      },
      padding: {
        top: 12,
        bottom: 24,
      },
      scrollbar: {
        vertical: "auto",
        horizontal: "auto",
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10,
        useShadows: false,
      },
      renderLineHighlight: isEditMode
        ? "line"
        : "all",
      renderWhitespace: "selection",
      guides: {
        indentation: true,
        bracketPairs: true,
      },
      bracketPairColorization: {
        enabled: true,
      },
      accessibilitySupport: "auto",
    };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        bgcolor: "#1e1e1e",
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          borderBottom: "1px solid #333",
          bgcolor: "#252526",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: "#fff",
            fontWeight: 600,
          }}
        >
          HTML / CSS
        </Typography>

        {isEditMode ? (
          <Chip
            size="small"
            icon={<EditIcon />}
            label="Edit Mode"
            sx={{
              color: "#fff",
              bgcolor: "#2563eb",
            }}
          />
        ) : (
          <Chip
            size="small"
            icon={<AutoAwesomeIcon />}
            label="AI Typing"
            sx={{
              color: "#fff",
              bgcolor: "#7c3aed",
              "& .MuiChip-icon": {
                animation:
                  "aiIconPulse 1.2s ease-in-out infinite",
              },
              "@keyframes aiIconPulse": {
                "0%, 100%": {
                  opacity: 0.5,
                  transform: "scale(0.9)",
                },
                "50%": {
                  opacity: 1,
                  transform: "scale(1.1)",
                },
              },
            }}
          />
        )}
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          position: "relative",
        }}
      >
        {isEditMode ? (
          <Editor
            key="edit"
            height="100%"
            defaultLanguage="html"
            theme="vs-dark"
            value={sourceCode}
            onMount={handleEditorMount}
            onChange={(newValue) => {
              if (onChange) {
                onChange(newValue ?? "");
              }
            }}
            options={editorOptions}
          />
        ) : (
          <Editor
            key="animation"
            height="100%"
            defaultLanguage="html"
            theme="vs-dark"
            defaultValue=""
            onMount={handleEditorMount}
            options={editorOptions}
          />
        )}
      </Box>

      <Box
        sx={{
          px: 2,
          py: 0.7,
          borderTop: "1px solid #333",
          bgcolor: "#252526",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: "#aaa",
          }}
        >
          {isEditMode
            ? "Write or paste your HTML/CSS"
            : "AI is typing your code..."}
        </Typography>

        {!isEditMode && (
          <Typography
            variant="caption"
            sx={{
              color: "#7c3aed",
              fontFamily: "monospace",
            }}
          >
            Ln {currentLine}, Col{" "}
            {currentCharacter + 1}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
