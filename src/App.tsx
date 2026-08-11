import { useMemo, useState } from "react";

import {
  AppBar,
  Box,
  CssBaseline,
  IconButton,
  Paper,
  Toolbar,
  Typography,
} from "@mui/material";

import CodeIcon from "@mui/icons-material/Code";

import CodeEditor from "./components/CodeEditor";
import Preview from "./components/Preview";
import PlaybackControls from "./components/PlaybackControls";
import Timeline from "./components/Timeline";

import { createPreviewDocument } from "./engine/previewRenderer";
import { usePlayback } from "./hooks/usePlayback";
import { useRecorder } from "./hooks/useRecorder";

const DEFAULT_CODE = `<div class="card">
  <h1>Hello World</h1>
  <p>
    This UI is being created
    line by line.
  </p>
  <button>Get Started</button>
</div>

<style>
  body {
    background: #f4f4f5;
  }

  .card {
    width: 320px;
    margin: 60px auto;
    padding: 30px;
    border-radius: 16px;
    background: #18181b;
    color: white;
    text-align: center;
    box-shadow: 0 20px 50px rgba(0,0,0,0.2);
  }

  h1 {
    margin-bottom: 12px;
  }

  p {
    color: #d4d4d8;
    line-height: 1.6;
  }

  button {
    margin-top: 15px;
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background: #6366f1;
    color: white;
    cursor: pointer;
  }
</style>`;

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE);

  const recorder = useRecorder();

  const playback = usePlayback({
    code,
  });

  const previewCode =
    playback.mode === "edit"
      ? code
      : playback.animatedCode;

  const previewDocument = useMemo(() => {
    return createPreviewDocument(previewCode);
  }, [previewCode]);

  return (
    <>
      <CssBaseline />

      <Box
        sx={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          bgcolor: "#f5f5f5",
          overflow: "hidden",
        }}
      >
        {/* HEADER */}

        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: "#111827",
          }}
        >
          <Toolbar
            sx={{
              minHeight: "56px !important",
            }}
          >
            <IconButton
              edge="start"
              sx={{
                color: "white",
                mr: 1,
              }}
            >
              <CodeIcon />
            </IconButton>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
              }}
            >
              Code Animator
            </Typography>

            <Box sx={{ flex: 1 }} />

            <Typography
              variant="caption"
              sx={{
                opacity: 0.7,
              }}
            >
              HTML / CSS Playground
            </Typography>
          </Toolbar>
        </AppBar>

        {/* MAIN */}

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            p: 1.5,
            gap: 1.5,
          }}
        >
          {/* CODE EDITOR */}

          <Paper
            elevation={0}
            sx={{
              flex: 1,
              minWidth: 0,
              overflow: "hidden",
              border: "1px solid #ddd",
            }}
          >
            <CodeEditor
              sourceCode={code}
              animatedCode={playback.animatedCode}
              onChange={setCode}
              currentLine={playback.currentLine + 1}
              currentCharacter={playback.currentCharacter}
              mode={playback.mode}
            />
          </Paper>

          {/* PREVIEW */}

          <Paper
            elevation={0}
            sx={{
              flex: 1,
              minWidth: 0,
              overflow: "hidden",
              border: "1px solid #ddd",
            }}
          >
            <Preview html={previewDocument} />
          </Paper>
        </Box>

        {/* TIMELINE */}

        <Timeline
          currentLine={playback.currentLine}
          totalLines={playback.totalLines}
        />

        {/* CONTROLS */}

        <PlaybackControls
          status={playback.status}
          speed={playback.speed}
          currentLine={playback.currentLine}
          totalLines={playback.totalLines}
          onPlay={playback.play}
          onPause={playback.pause}
          onStop={playback.stop}
          onReset={playback.reset}
          onNext={playback.next}
          onSpeedChange={playback.setSpeed}
          isRecording={recorder.isRecording}
          onStartRecording={recorder.startRecording}
          onStopRecording={recorder.stopRecording}
        />
      </Box>
    </>
  );
}