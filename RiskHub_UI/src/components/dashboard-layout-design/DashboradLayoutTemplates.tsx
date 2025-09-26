import { Card, CardActions, CardContent } from "@mui/material";
import { useState } from "react";
import { MuiButton } from "../../common/components/button/MuiButton";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import { templateLayout } from "../constants/dashboard-layout-design-constant";
import { dashboardLayoutTemplateProps } from "../types/dashboard-layout-design-type";

export default function DashboardLayoutTemplates({ handleConfigureCardClick }: dashboardLayoutTemplateProps){

        const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState<boolean>(false);
    const [selectedTemplateLayoutForPreview, setSelectedTemplateLayoutForPreview] = useState<any | null>(null);
    
    
    const handleLayoutPreviewClick = (layout: any) => {
        setIsPreviewDialogOpen(true);
        setSelectedTemplateLayoutForPreview(layout.layoutConfig)
    };
    
    return(
        <>
            <MuiGrid container spacing={2} sx={{ padding: 2 }}>
                {
                    templateLayout.map( (cardDet, index) => (
                    <MuiGrid 
                        key={index} 
                        size={{xs:12, sm:12, md:6, lg:4, xl:3}}
                    >
                        <Card sx={{ width: '100%',}} key={index} >
                            <CardContent>
                                <MuiTypography gutterBottom sx={{ fontWeight: 550 }}>
                                    {cardDet.layoutName}
                                </MuiTypography>
                                <img 
                                    src={cardDet.image} alt={`${cardDet.layoutName} image`} style={{ width: '100%', height: '100px' }} 
                                />
                            </CardContent>
                            <CardActions sx={{display:'flex', justifyContent:'right', paddingTop:'0px'}}>
                                <MuiButton size="small" 
                                    onClick={()=>handleLayoutPreviewClick(cardDet)}
                                >
                                    Preview
                                </MuiButton>
                                <MuiButton 
                                    size="small" 
                                    onClick={()=>handleConfigureCardClick(cardDet)}
                                >
                                    Configure
                                </MuiButton>
                            </CardActions>
                        </Card>
                    </MuiGrid>
                    ))
                }
            </MuiGrid>
          
        </>
    )
}