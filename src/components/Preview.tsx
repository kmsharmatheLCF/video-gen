import { Box, Typography } from "@mui/material";

interface PreviewProps {
  html: string;
}

export default function Preview({ html }: PreviewProps) {
  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#f5f5f5",
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          bgcolor: "#fff",
          borderBottom: "1px solid #ddd",
        }}
      >
        <Typography
          variant="body2"
            sx={{ fontWeight:600 , textAlign:"center"}}
        >
          Live Preview
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          p: 2,
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            bgcolor: "#fff",
            borderRadius: 1,
            overflow: "hidden",
            border: "1px solid #ddd",
          }}
        >
          <iframe
            title="Live Preview"
            srcDoc={html}
            sandbox="allow-scripts"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}