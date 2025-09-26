import React from "react";
import Grid , { Grid2Props } from '@mui/material/Grid2';

export const MuiGrid: React.FC<Grid2Props> = (props: Grid2Props) => (
    <Grid {...props} />
);
