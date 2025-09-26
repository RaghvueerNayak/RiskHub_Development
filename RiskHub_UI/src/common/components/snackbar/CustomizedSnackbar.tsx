import * as React from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export type snackbarBgColorType = '#CCF7CF' | '#F7CCCC' | '#F7F4CC'|'#1a8922'| '#89e86b';

type MuiSnackbarProps={
  open:boolean;
  message: string;
  bgColor: snackbarBgColorType;
  handleClose:()=>void;
}

const CustomizedSnackbar = React.memo((props: MuiSnackbarProps) => {
  const {open, message, bgColor, handleClose} = props;
  //console.log("bgColor",bgColor);
  return (
    <div>
        <Snackbar 
          open={open} 
          autoHideDuration={1500} 
          onClose={handleClose}
          anchorOrigin={{vertical: 'top', horizontal: 'right'}}
        >
          <Alert
            elevation={6}
            onClose={handleClose}
            variant="filled"
            sx={{ width: '100%', backgroundColor:String(bgColor), color:'black'}}
          >
            {message}
          </Alert>
        </Snackbar>
    </div>
  );
});

export default  React.memo(CustomizedSnackbar);