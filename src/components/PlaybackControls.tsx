import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";

import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import StopIcon from "@mui/icons-material/Stop";
import ReplayIcon from "@mui/icons-material/Replay";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import StopCircleIcon from "@mui/icons-material/StopCircle";

import { PLAYBACK_SPEEDS } from "../engine/playbackEngine";
import type { PlaybackStatus } from "../types/editor";

interface PlaybackControlsProps {
  status: PlaybackStatus;
  speed: number;
  currentLine: number;
  totalLines: number;

  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onReset: () => void;
  onNext: () => void;

  onSpeedChange: (speed: number) => void;

  isRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

export default function PlaybackControls({
  status,
  speed,
  currentLine,
  totalLines,
  onPlay,
  onPause,
  onStop,
  onReset,
  onNext,
  onSpeedChange,
  isRecording,
  onStartRecording,
  onStopRecording,
}: PlaybackControlsProps) {
  return (
    <Box
      sx={{
        px: 2,
        py: 1,
        borderTop: "1px solid #ddd",
        bgcolor: "#fff",
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        useFlexGap
        sx={{
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {/* PLAY / RESUME */}
        <Tooltip title={status === "paused" ? "Resume" : "Play"}>
          <span>
            <IconButton
              onClick={onPlay}
              disabled={
                status === "playing" ||
                totalLines === 0
              }
              color="primary"
            >
              <PlayArrowIcon />
            </IconButton>
          </span>
        </Tooltip>

        {/* PAUSE */}
        <Tooltip title="Pause">
          <span>
            <IconButton onClick={onPause} disabled={status !== "playing"}>
              <PauseIcon />
            </IconButton>
          </span>
        </Tooltip>

        {/* STOP */}
        <Tooltip title="Stop">
          <span>
            <IconButton onClick={onStop} disabled={status === "idle"}>
              <StopIcon />
            </IconButton>
          </span>
        </Tooltip>

        {/* RESET */}
        <Tooltip title="Reset">
          <span>
            <IconButton onClick={onReset} disabled={status === "idle"}>
              <ReplayIcon />
            </IconButton>
          </span>
        </Tooltip>

        {/* NEXT */}
        <Tooltip title="Next Character">
          <span>
            <IconButton
              onClick={onNext}
              disabled={status === "completed" || totalLines === 0}
            >
              <SkipNextIcon />
            </IconButton>
          </span>
        </Tooltip>

        {/* DIVIDER */}
        <Box
          sx={{
            height: 28,
            width: "1px",
            bgcolor: "#ddd",
            mx: 1,
          }}
        />

        {/* SPEED */}
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            whiteSpace: "nowrap",
          }}
        >
          Speed
        </Typography>

        <Select
          size="small"
          value={speed}
          onChange={(event) => onSpeedChange(Number(event.target.value))}
          sx={{
            minWidth: 90,
            height: 36,
          }}
        >
          {PLAYBACK_SPEEDS.map((item) => (
            <MenuItem key={item} value={item}>
              {item}x
            </MenuItem>
          ))}
        </Select>

        {/* CURRENT POSITION */}
        <Typography
          variant="body2"
          sx={{
            ml: 1,
            color: "text.secondary",
            whiteSpace: "nowrap",
          }}
        >
          Line {totalLines === 0 ? 0 : Math.min(currentLine + 1, totalLines)} /{" "}
          {totalLines}
        </Typography>

        {/* FLEX SPACE */}
        <Box sx={{ flex: 1 }} />

        {/* RECORDING */}
        {!isRecording ? (
          <Button
            variant="contained"
            color="error"
            startIcon={<FiberManualRecordIcon />}
            onClick={onStartRecording}
            disabled={totalLines === 0}
          >
            Record
          </Button>
        ) : (
          <Button
            variant="contained"
            color="error"
            startIcon={<StopCircleIcon />}
            onClick={onStopRecording}
          >
            Stop Recording
          </Button>
        )}
      </Stack>
    </Box>
  );
}
