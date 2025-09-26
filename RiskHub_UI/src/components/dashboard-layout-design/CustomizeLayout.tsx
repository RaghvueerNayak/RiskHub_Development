import { useTheme } from '@mui/material';
import React from "react";
import { useSelector } from 'react-redux';
import { MuiBox } from '../../common/components/box/MuiBox';
import { MuiButton } from '../../common/components/button/MuiButton';
import { MuiGrid } from '../../common/components/grid/MuiGrid';
import { MuiTypography } from '../../common/components/typography/MuiTypography';
import { RootState } from '../../store/store';
import ContainerDetailsForm from './ContainerDetailsForm';



export default function CustomizeLayout(props){

    const theme = useTheme();
    const {selectedContainer, handleContainerClick, isTemplateInUsed} = props;

    const { layout} = useSelector( (state: RootState) => state.dashboardLayout);
    
    const [expanded, setExpanded] = React.useState<string | false>('');
    const [screenSize, setScreenSize] = React.useState(["Desktop", "Laptop"]);
    

    return(
        <>
            <MuiGrid container  style={{margin:'10px'}}>
                <MuiGrid size={3.5}  style={{ padding:'5px', borderRight:'1px solid lightgrey'}}>
                    <MuiGrid container direction="column" spacing={3}>
                        {
                            screenSize.map((scrSize, index) => (
                                <MuiGrid key={index} size={{ xs: 12}}>
                                    <MuiBox>
                                        <MuiTypography style={{marginBottom:'10px'}}>{scrSize}</MuiTypography>
                                        <MuiGrid container style={{margin:'15px'}}>
                                            {
                                                layout.map((lay, index) => (
                                                    <MuiGrid 
                                                        key={index} 
                                                        size={scrSize==='Desktop' ? lay.lg : lay.md} 
                                                        style={{ backgroundColor: theme.palette.secondary.light,
                                                            border:'1px solid rgb(226,226,226)'
                                                        }}
                                                        
                                                    >
                                                        <MuiButton 
                                                            className="muiButtonCss"
                                                            style={{width:'100%', backgroundColor:'transparent', color:'black'}}
                                                            onClick={()=>handleContainerClick(lay.name)}
                                                        >
                                                            {index+1}{" "} {lay.content!=null && " - "+lay.content}
                                                        </MuiButton>
                                                    </MuiGrid> 
                                                ))
                                            }
                                        </MuiGrid>
                                    </MuiBox>
                                </MuiGrid>
                                )
                            )
                        }
                    </MuiGrid>
                </MuiGrid>
                <MuiGrid size={8.5} style={{ padding:'5px', borderLeft:'1px solid lightgrey'}}>
                  
                    <ContainerDetailsForm selectedContainer={selectedContainer} isTemplateInUsed={isTemplateInUsed}/>
                </MuiGrid>
            </MuiGrid>
        </>
    )
}