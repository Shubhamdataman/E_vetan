import React from "react";
import { Box, Skeleton } from "@mui/material";

function LoadingIndicator() {
  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-around",
        alignItems: "center",
        padding: 2,
        backgroundColor: "#f4f6f8",
      }}
    >
      <Skeleton variant="rectangular" animation="wave" width="90%" height="20%" />
      <Skeleton variant="rectangular" animation="wave" width="90%" height="20%" />
      <Skeleton variant="rectangular" animation="wave" width="90%" height="20%" />
      <Skeleton variant="rectangular" animation="wave" width="90%" height="20%" />
    </Box>
  );
}

export default LoadingIndicator;
