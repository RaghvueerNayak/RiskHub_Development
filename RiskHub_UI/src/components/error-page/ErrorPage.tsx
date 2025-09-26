import { Dialog } from "@mui/material";
import React from "react";
import { FallbackProps } from "react-error-boundary";
import { useNavigate } from "react-router-dom";
import "../../global.css";
import './ErrorPage.css';


export default function ErrorPage({error, resetErrorBoundary} : FallbackProps){ 

    const navigate = useNavigate(); // Initialize navigate

    const handleNavigate = () => {
        navigate('/');
        resetErrorBoundary();
    };

    return(
        <React.Fragment>
          <Dialog
              fullScreen
              open={true}
              aria-labelledby="alert-dialog-title"
              aria-describedby="alert-dialog-description"
          >
            <div>
              <h2 id="ErrorTitle">Oops !!!</h2>
              <div id="ErrorBox">
                <div id="ErrorboxInner">
                  <h4>Following error(s) occurred in the application</h4>
                  <div className="ErrorPageTable">
                    <div className="ErrorPageTableRow">
                      <div className="ErrorPageTableCell_Header">Error</div>
                      <div className="ErrorPageTableCell">{error.Stack}</div>
                    </div>
                    <div className="ErrorPageTableRow">
                      <div className="ErrorPageTableCell_Header">Description</div>
                      <div className="ErrorPageTableCell">{error.message}</div>
                    </div>
                    <div className="ErrorPageTableRow">
                      <div className="ErrorPageTableCell_Header">Possible Solution&nbsp;&nbsp;&nbsp;&nbsp;</div>
                      <div className="ErrorPageTableCell">Please check the URL or reach out to the application Support.</div>
                      
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Dialog> 
        </React.Fragment>
    );
}