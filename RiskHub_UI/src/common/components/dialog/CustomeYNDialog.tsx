import {  Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, DialogProps, Button} from "@mui/material";
import React from "react"
import { Delete } from "@mui/icons-material";
import "../../../global.css";

interface MuidialogProps extends DialogProps{
    open:boolean
    handleYesBtnClick:()=>void
    handleNoBtnClick:()=>void
}

export default function CustomeYNDialog(props: MuidialogProps){ 

    const {open, children, handleYesBtnClick, handleNoBtnClick} = props;

    return(
        <React.Fragment>
            <Dialog
                open={open}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                sx={{
                    "& .MuiDialog-paper": {
                        width: "400px",
                        padding: "2px",
                        borderRadius: "2px",
                        textAlign: "center",
                    },
                }}
            >
                <Delete sx={{ color: "red", fontSize: 40, margin: "auto", paddingTop: "6px" }} />
                <DialogTitle id="alert-dialog-title" sx={{fontWeight:'500'}}>
                    {"Confirm Delete"}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        {children}
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ justifyContent: "center", paddingBottom: 2 }}>
                    <Button variant='contained' onClick={handleYesBtnClick} color="success" size="small">
                        Delete
                    </Button>
                    <Button variant='contained' onClick={handleNoBtnClick} color="error" size="small">
                        Cancel
                    </Button>
                </DialogActions>
            </Dialog> 
        </React.Fragment>
    );
}
