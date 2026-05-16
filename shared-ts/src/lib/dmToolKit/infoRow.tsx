import React from "react";
import { Grid, Typography, Box } from "@mui/material";

interface InfoRowProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

function InfoRow({ label, value, icon }: InfoRowProps) {
  return (
    <Grid
      item
      xs={12}
      sm={6}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        paddingTop: "8px !important",
      }}
    >
      {icon && (
        <Box
          sx={{
            color: "text.secondary",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>
      )}
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="caption"
        fontWeight="bold"
        sx={{
          flex: 1,
          textAlign: "right",
          color: "text.primary",
        }}
      >
        {value}
      </Typography>
    </Grid>
  );
}

export default InfoRow;
