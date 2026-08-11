import { Box, LinearProgress, Typography } from "@mui/material";

interface TimelineProps {
  currentLine: number;
  totalLines: number;
}

export default function Timeline({
  currentLine,
  totalLines,
}: TimelineProps) {
  const progress =
    totalLines === 0
      ? 0
      : (currentLine / totalLines) * 100;

  return (
    <Box
      sx={{
        px: 2,
        py: 1,
        bgcolor: "#fafafa",
        borderTop: "1px solid #eee",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mb: 0.5,
        }}
      >
        <Typography variant="caption">
          Playback Timeline
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          {currentLine} / {totalLines}
        </Typography>
      </Box>

      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 6,
          borderRadius: 5,
        }}
      />
    </Box>
  );
}