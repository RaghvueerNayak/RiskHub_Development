import React from "react";
import MuiFab  from "@mui/material/Fab"; // Ensure correct import
import MuiAddIcon from "@mui/icons-material/Add";
import { muiFloatingButtonProps } from "../../types/buttonType";


const MuiFloatingButton: React.FC<muiFloatingButtonProps> = (props) => {
  
  const { onClick, children} = props;
  return (
    <MuiFab 
      color="primary"
      aria-label="add"
      size='small'
      sx={{
        position: "absolute", // No need for !important in sx
        top: 4,
        right: 8,
        width:'25px',
        height:'25px',
        minHeight:'20px'
      }}
      onClick={onClick}
    >
      <MuiAddIcon sx={{color:'white'}}/>
    </MuiFab >
  );
};

export default MuiFloatingButton;
