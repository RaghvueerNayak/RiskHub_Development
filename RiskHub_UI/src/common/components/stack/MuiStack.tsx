import React from "react"
import { Stack, StackProps} from "@mui/material"


export const MuiStack: React.FC<StackProps> = (props: StackProps) => {
    const {children} = props;
    return(
        <Stack {...props}>
            {children}
        </Stack>
    )
}