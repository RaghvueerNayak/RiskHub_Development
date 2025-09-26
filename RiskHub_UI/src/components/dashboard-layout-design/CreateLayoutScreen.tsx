import { MenuItem, Select, TextField, useTheme } from "@mui/material";
import { FC, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { MuiBox } from "../../common/components/box/MuiBox";
import { MuiButton } from "../../common/components/button/MuiButton";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import { updateRowColCount } from "../../slices/dashboardLayoutSlice";
import { AppDispatch, RootState } from "../../store/store";

type createLayoutFormData = {
    [key: string]: string;
};
interface createLayoutScreenProps{
    handleLayoutConfigurationClick: () => void;
}

const CreateLayoutScreen: FC<createLayoutScreenProps> = (props) => {
    
    const dispatch = useDispatch<AppDispatch>();
    const theme = useTheme();
    const {handleLayoutConfigurationClick} = props;

    const {rowColCount, layout} = useSelector( (state: RootState) => state.dashboardLayout);


    const {register, handleSubmit, control, formState: { errors }, reset} = useForm<createLayoutFormData>();

    useEffect(()=>{
        if (rowColCount.length > 0) {
            const resetData = {
                rowCount: String(rowColCount.length), // First key-value pair
                ...rowColCount.reduce((acc, item) => {
                    acc[item.rowName] = String(item.colCount); // Convert colCount to string
                    acc[item.rowName+'Height'] = String(item.rowHeight);
                    return acc;
                }, {})
            };
    
            reset(resetData);
        }
    },[]);

    const handleRowsCount = (rowCount: number) => {
        console.log("rowCount ", rowCount, rowColCount.length);
        var rowCountArray;
        
        if(rowCount===0){
            return;
        }
        if(rowColCount.length === 0){
            rowCountArray = [...Array(rowCount)].map((_,index)=>{
                const val = index+1;
                return({
                    rowName: "Row " + val,
                    colCount: null,
                    rules: {
                        required: 'Please enter count.',
                    },
                    containerDetails:[],
                    rowHeight:null
                })
            });
        }
        else if(rowColCount.length === rowCount){
            return;
        }
        else if(rowCount < rowColCount.length){
            rowCountArray=rowColCount.filter((_, index) => index < rowCount);
        }
        else if(rowCount > rowColCount.length){
            rowCountArray = [
                ...rowColCount,
                ...[...Array(rowCount - rowColCount.length)].map((_, index) => ({
                  rowName: "Row " + (index + 1 + rowColCount.length),
                  colCount: null,
                  rules: { required: "Please enter count." },
                  containerDetails: [],
                  rowHeight:null
                })),
            ];
        }

        dispatch(updateRowColCount(rowCountArray));
    }

    const handleContainerPerRowCount = (containerCount: number, rowDetail: any) => {
        var newRowColCount = rowColCount;
        var newLayout=[];
        
        const minColumnPerContainer = Math.floor(12/containerCount);
        var remainingCol = 12;
        [...Array(containerCount)].map((_,index)=>{

            containerCount!=index+1 ?
            newLayout.push(
            {
                name: "Container", xs: minColumnPerContainer
            })
            :
            newLayout.push(
            {
                name: "Container", xs: remainingCol
            })

            remainingCol = remainingCol-minColumnPerContainer;
        })

        newRowColCount = newRowColCount.map(
            (rowData)=>
            rowData.rowName===rowDetail.rowName
            ?
            {...rowData, containerDetails:newLayout}
            :
            rowData
        )
        dispatch(updateRowColCount(newRowColCount));
    }

    const handleRowHeight = (varRowHeight: number, rowName:string) => {
        var newRowColCount = rowColCount;
        newRowColCount = newRowColCount.map(
            (rowData)=>
            rowData.rowName===rowName
            ?
            {...rowData, rowHeight:varRowHeight}
            :
            rowData
        )
        dispatch(updateRowColCount(newRowColCount));

    }
    const handleRowColSubmit = async (layoutDetails: createLayoutFormData) => {
        handleLayoutConfigurationClick();
    }

    return(
        <MuiGrid container  style={{margin:'10px'}}>
            <MuiGrid size={3.5}  style={{ padding:'5px', borderRight:'1px solid lightgrey'}}>
                <MuiTypography style={{marginBottom:'10px'}}>Layout</MuiTypography>
                <MuiBox 
                    sx={{border:'1px solid lightgrey', margin:'5px', height:rowColCount.length>0?'auto':'150px'}}
                >
                    <MuiGrid container style={{margin:'10px'}}  >
                        {
                            rowColCount.map( (rowDetail, index) =>
                                rowDetail.containerDetails &&
                                rowDetail.containerDetails.map((contDetails, index) => (
                                    <MuiGrid 
                                        key={index} 
                                        size={contDetails['xs']} 
                                        style={{ backgroundColor: theme.palette.secondary.light,
                                            border:'1px solid rgb(226,226,226)'
                                        }}
                                        
                                    >
                                        <MuiButton 
                                            className="muiButtonCss"
                                            style={{
                                                minWidth:'5px',
                                                width:'100%', 
                                                backgroundColor:'transparent', 
                                                color:'black'
                                            }}
                                        >
                                            {index+1}
                                        </MuiButton>
                                    </MuiGrid> 
                                ))
                            )
                        }
                    </MuiGrid>
                </MuiBox>
            </MuiGrid>
            
            <MuiGrid size={8.5} style={{ padding:'5px', borderLeft:'1px solid lightgrey'}}>
                <form onSubmit={handleSubmit(handleRowColSubmit)}>
                    <MuiGrid container spacing={1} style={{marginLeft:'10px', marginBottom:'10px'}}>
                        <MuiGrid size={2.5} style={{ padding:'5px',}}>
                            <MuiTypography variant='body1'>
                                Row count
                            </MuiTypography>
                        </MuiGrid>
                        <MuiGrid size={3.5} style={{ padding:'5px',}}>
                        <>
                            <Controller
                                name={'rowCount'}
                                control={control}
                                defaultValue=""
                                rules={{required: 'Please enter row count.'}}
                                render={({ field: {onChange,...controllerField} }) => (
                                    <TextField
                                        size='small'
                                        margin="dense"
                                        id={'rowCount'}
                                        {...controllerField}
                                        type='number'
                                        fullWidth
                                        placeholder={'Enter row count'}
                                        error={!!errors['rowCount']}
                                        variant="outlined"
                                        onChange={(event) => {
                                            const newValue = event.target.value;
                                            onChange(newValue);
                                            handleRowsCount(Number(newValue));
                                        }}
                                        inputProps={{
                                            min: 1
                                        }}
                                        InputProps={{
                                            sx: {
                                            height: "25px", // Adjust height for the input box
                                            padding: "0",   // Adjust padding for a more compact look
                                            },
                                        }}
                                        FormHelperTextProps={{
                                            sx: {
                                                marginTop: "1px", // Adjust spacing for helper text
                                                fontSize: "0.75rem", // Optional: reduce the font size of helper text
                                                marginLeft:"0px",
                                                marginRight:"0px"
                                            },
                                        }}
                                        sx={{
                                            ".MuiInputBase-root": {
                                                fontSize: "0.75rem", 
                                            },
                                            margin:"0px !important"
                                        }}
                                    />
                                )}
                            />
                            {
                                !!errors['rowCount'] && 
                                <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                    {errors['rowCount']?.message}
                                </p>
                            }
                        </>
                        </MuiGrid>
                    </MuiGrid>
                    {
                        rowColCount.length > 0 && (
                            <>
                                <MuiTypography variant="body1">Container in each rows</MuiTypography>
                                <MuiGrid container spacing={1} sx={{ margin: '10px' }} >
                                    {
                                        rowColCount.map((row, index) => (
                                            < >
                                            <MuiGrid  size={2.5} sx={{ padding: '5px' }} key={index}>
                                                <MuiTypography variant="body1">
                                                    {row.rowName}
                                                </MuiTypography>
                                            </MuiGrid>
                                            <MuiGrid  size={3.5} sx={{ padding: '5px' }}>
                                                <>
                                                    <Controller
                                                        name={row.rowName}
                                                        control={control}
                                                        defaultValue=""
                                                        rules={{required: 'Please enter column count.'}}
                                                        render={({ field: { onChange, value, ...controllerField } }) => (
                                                            <Select
                                                                size="small"
                                                                margin="dense"
                                                                id={row.rowName}
                                                                fullWidth
                                                                {...controllerField}
                                                                value={value || ""}
                                                                onChange={(event) => {
                                                                    onChange(event.target.value);
                                                                    handleContainerPerRowCount(
                                                                        Number(event.target.value), row
                                                                    );
                                                                }}
                                                                error={!!errors[row.rowName]}
                                                                renderValue={(selected) => {
                                                                    if (!selected) {
                                                                    return <em>Placeholder</em>;
                                                                    }
                                                                    return selected;
                                                                }}
                                                                sx={{
                                                                    ".MuiInputBase-root": {
                                                                    height: "25px !important",
                                                                    },
                                                                    ".MuiSelect-select": {
                                                                    padding: "4px 8px",
                                                                    fontSize: "0.75rem",
                                                                    height: "10px !important",
                                                                    paddingLeft: "14px",
                                                                    minHeight: "1.31em !important",
                                                                    },
                                                                    margin: "0px !important",
                                                                }}
                                                            >
                                                            <MenuItem disabled value="">
                                                                <em>{row.rowName}</em>
                                                            </MenuItem>
                                                            {[...Array(12)].map((_, index) => (
                                                                <MenuItem value={index + 1} key={index}>
                                                                {index + 1}
                                                                </MenuItem>
                                                            ))}
                                                            </Select>
                                                        )}
                                                    />
                                                    {
                                                        !!errors[row.rowName] && 
                                                        <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                            {errors[row.rowName]?.message}
                                                        </p>
                                                    }
                                                </>
                                            </MuiGrid>
                                            <MuiGrid  size={2.5} sx={{ padding: '5px' }} key={index}>
                                                <MuiTypography variant="body1">
                                                    Row Height (%)
                                                </MuiTypography>
                                            </MuiGrid>
                                            <MuiGrid  size={3.5} sx={{ padding: '5px' }}>
                                            <>
                                                <Controller
                                                    name={row.rowName+'Height'}
                                                    control={control}
                                                    defaultValue=""
                                                    rules={{required: 'Please enter row height.'}}
                                                    render={({ field: {onChange,...controllerField} }) => (
                                                        <TextField
                                                            size='small'
                                                            margin="dense"
                                                            id={row.rowName+'Height'}
                                                            {...controllerField}
                                                            type='number'
                                                            fullWidth
                                                            placeholder={'Enter row height'}
                                                            error={!!errors[row.rowName+'Height']}
                                                            variant="outlined"
                                                            onChange={(event) => {
                                                                const newValue = event.target.value;
                                                                onChange(newValue);
                                                                handleRowHeight(
                                                                    Number(event.target.value), row.rowName
                                                                );
                                                            }}
                                                            inputProps={{
                                                                min: 1,
                                                                max:100
                                                            }}
                                                            InputProps={{
                                                                sx: {
                                                                height: "25px", // Adjust height for the input box
                                                                padding: "0",   // Adjust padding for a more compact look
                                                                },
                                                            }}
                                                            FormHelperTextProps={{
                                                                sx: {
                                                                    marginTop: "1px", // Adjust spacing for helper text
                                                                    fontSize: "0.75rem", // Optional: reduce the font size of helper text
                                                                    marginLeft:"0px",
                                                                    marginRight:"0px"
                                                                },
                                                            }}
                                                            sx={{
                                                                ".MuiInputBase-root": {
                                                                    fontSize: "0.75rem", 
                                                                },
                                                                margin:"0px !important"
                                                            }}
                                                        />
                                                    )}
                                                />
                                                {
                                                    !!errors[row.rowName+'Height'] && 
                                                    <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                        {errors[row.rowName+'Height']?.message}
                                                    </p>
                                                }
                                            </>
                                            </MuiGrid>
                                        </>
                                    ))}
                                </MuiGrid>
                            </>
                        )
                    }
                    <div style={{display:'flex', justifyContent:'right', width:'100%'}}>
                        <MuiButton className="muiButtonCss" type='submit'>
                            Configure
                        </MuiButton>
                    </div>
                </form>
            </MuiGrid>
        </MuiGrid>
    );
}

export default CreateLayoutScreen;