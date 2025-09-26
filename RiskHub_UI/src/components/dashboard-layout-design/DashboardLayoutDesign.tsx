import * as Icons from "@mui/icons-material";
import { Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, ListItemIcon, ListItemText, MenuItem, Select, Step, StepLabel, Stepper, TextField, ToggleButton, ToggleButtonGroup, useTheme } from "@mui/material";
import { ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { MuiBox } from "../../common/components/box/MuiBox";
import { MuiButton } from "../../common/components/button/MuiButton";
import CommonGrid from "../../common/components/commonGrid/CommonGrid";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import CustomizedSnackbar, { snackbarBgColorType } from "../../common/components/snackbar/CustomizedSnackbar";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import { addModuleDetail, addNewLayout, deleteContentDefinedContainers, deleteModuleDetail, editModuleDetail, getAppIcon, getModulesDetail, updateAddModuleDetailVar, updateContentDefinedContainers, updateDeleteModuleDetailVar, updateEditModuleDetailVar, updateIsTemplateInUsed, updateModuleDetail, updateRowColCount, updateSelectedTab } from "../../slices/dashboardLayoutSlice";
import { getDataSourceDetails } from "../../slices/dataSourceDetailsSlice";
import { AppDispatch, RootState } from "../../store/store";
import { formFieldType } from "../types/dashboard-type";
import CreateLayoutScreen from "./CreateLayoutScreen";
import CustomizeLayout from "./CustomizeLayout";
import DashboardLayoutTemplates from "./DashboradLayoutTemplates";

type moduleDetailForm = {
    [key: string]: string;
};

const moduleCreationSteps = [
    'Module Details',
    'Layout Details',
    'Layout Configuration',
];

export default function DashboardLayoutDesign(){

    const dispatch = useDispatch<AppDispatch>();
    const theme = useTheme();
    const gridRef = React.useRef<AgGridReact>(null);

    const {isTemplateInUsed, selectedTab, rowColCount, contentDefinedContainers, layout, moduleInfo, modulesDetailsForGrid, modulesDetail, getModulesDetailLoading, addModuleDetailLoading, addModuleDetailSuccess, deleteModuleDetailSuccess, editModuleDetailSuccess, deleteModuleDetailLoading, editModuleDetailLoading, appIconList} = useSelector((state:RootState)=>state.dashboardLayout);
    const {lookupValues} = useSelector((state:RootState)=>state.lookupReference);

    const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
    const [moduleTypeSelectValue, setModuleTypeSelectValue] = useState<object[] | null>(null);
    const [supportedSecuritySelectValue, setSupportedSecuritySelectValue] = useState<object[] | null>(null);
    const [selectedContainer, setSelectedContainer] = useState<string | null>('Container1');
    const [screenSize, setScreenSize] = useState<number>(0);
    const [isModuleConfigDialogBoxOpen, setIsModuleConfigDialogBoxOpen] = useState<boolean>(false);
    const [switchScreen , setSwitchScreen] = useState<string>('Module');
    const [isApplyBtnDisable, setIsApplyBtnDisable] = useState<boolean>(true);
    const [isModuleAddOrUpdate, setIsModuleAddOrUpdate] = useState<'Add' | 'Edit'>('Add');
    const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
    const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
    const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();
    //const [isTemplateInUsed, setIsTemplateInUsed] = useState<boolean>(false);

    const {handleSubmit, control, formState: { errors }, reset} = useForm<moduleDetailForm>();
    const moduleDetailFormFields: formFieldType[] =[
        {
          id: 'moduleName',
          label: 'Module Name',
          type: 'text',
          rules: {
            required: 'Module name is required',
          },
          helpText:'',
          visible:true,
          selectValues: [],
          labelGridSize:2.5,
          fieldGridSize:3.5,
        },
        {
            id: 'userFriendlyName',
            label: 'User Friendly Name',
            type: 'text',
            rules: {
              required: 'User friendly name is required',
            },
            helpText:'',
            visible:true,
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
        },
        {
            id: 'screenTitle',
            label: 'Screen Title',
            type: 'text',
            rules: {
                required: 'Screen title is required',
            },
            helpText:'',
            visible:true,
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
        },
        {
          id: 'screenSubtitle',
          label: 'Screen Subtitle',
          type: 'text',
          rules: {},
          helpText:'',
          visible:true,
          selectValues: [],
          labelGridSize:2.5,
          fieldGridSize:3.5,
        },
        {
          id: 'screenTitleIcon',
          label: 'Screen Title Icon',
          type: 'select',
          rules: {
            required: 'Screen title icon is required',
          },
          helpText:'',
          visible:true,
          selectValues: appIconList,
          labelGridSize:2.5,
          fieldGridSize:3.5,
        },
        {
          id: 'screenSequence',
          label: 'Screen Sequence',
          type: 'number',
          rules: {
            required: 'Screen sequence is required',
            pattern:{
                value: /^[0-9]*[1-9][0-9]*$/,
                message: 'Input must be a number greater than 0.'
            }
          },
          helpText:'',
          visible:true,
          selectValues: [],
          labelGridSize:2.5,
          fieldGridSize:3.5,
        },
        {
            id: 'moduleType',
            label: 'Module Type',
            type: 'select',
            rules: {
              required: 'Module type is required',
            },
            helpText:'',
            visible:true,
            selectValues: moduleTypeSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
        },
        {
          id: 'supportedSecurity',
          label: 'Supported Security',
          type: 'select',
          rules: {
            required: 'Supported security is required',
          },
          helpText:'',
          visible:true,
          selectValues: supportedSecuritySelectValue,
          labelGridSize:2.5,
          fieldGridSize:3.5,
        },
    ];
    const  moduleGridColumnDefs: ColDef[] = [
        { headerName: 'Module Id', field: 'moduleId', checkboxSelection: true, minWidth:200, flex:1, hide:true}, //headerCheckboxSelection:true},
        { headerName: 'Module Name', field: 'moduleName',checkboxSelection: true, minWidth:200, flex:2},//headerCheckboxSelection:true},
        { headerName: 'User Friendly Name', field: 'userFriendlyName', minWidth:200, flex:2},
        { headerName: 'Screen Title', field: 'screenTitle', minWidth:200, flex:2},
        { headerName: 'Screen Subtitle', field: 'screenSubtitle', minWidth:200, flex:2},
        { headerName: 'Screen Title Icon', field: 'screenTitleIcon', minWidth:200, flex:2},
        { headerName: 'Screen Sequence', field: 'screenSequence', minWidth:200, flex:1},
        { headerName: 'Module Type', field: 'moduleType', minWidth:200, flex:1, 
            valueFormatter: (params) => lookupValues.find((val)=>val.lookupId===params.value && val.lookupCategory==='Module Type')?.lookupValue || params.value
        },
        { headerName: 'Supported Security', field: 'supportedSecurity' , minWidth:200, flex:1, 
            valueFormatter: (params) => lookupValues.find((val)=>val.lookupId===params.value && val.lookupCategory==='Supported Security')?.lookupValue || params.value
        },
    ];

    useEffect(()=>{
        dispatch(getModulesDetail());
        dispatch(getDataSourceDetails());
        dispatch(getAppIcon());
    },[dispatch])

    useEffect(() => {
        const updateScreenSize = () => {
            setScreenSize(window.innerHeight);
        };

        updateScreenSize();
        
        window.addEventListener("resize", updateScreenSize);

        return () => window.removeEventListener("resize", updateScreenSize);
    }, []);

    useEffect(()=>{
        setIsApplyBtnDisable(!(layout.length>0 && contentDefinedContainers.length===layout.length));
    },[layout, contentDefinedContainers])

    useEffect(() => {
        if (lookupValues) {
            setModuleTypeSelectValue(
                lookupValues.filter(val => val.lookupCategory === 'Module Type')
            );
        
            setSupportedSecuritySelectValue(
                lookupValues.filter(val => val.lookupCategory === 'Supported Security')
            );
        }
    }, [lookupValues]);
    
    useEffect(()=>{
        if(deleteModuleDetailSuccess && !deleteModuleDetailLoading)
        {
            setSnackbarBgcolor('#CCF7CF');
            setIsSnackbarOpen(true);
            dispatch(getModulesDetail());
            dispatch(updateDeleteModuleDetailVar());
        }
        if(addModuleDetailSuccess && !addModuleDetailLoading)
        {
            setSnackbarBgcolor('#CCF7CF');
            setIsSnackbarOpen(true);
            dispatch(getModulesDetail());
            dispatch(updateAddModuleDetailVar());
        }
        if(editModuleDetailSuccess && !editModuleDetailLoading)
        {
            setSnackbarBgcolor('#CCF7CF');
            setIsSnackbarOpen(true);
            dispatch(getModulesDetail());
            dispatch(updateEditModuleDetailVar());
        }
    },[deleteModuleDetailSuccess, addModuleDetailSuccess, editModuleDetailSuccess])


    //Module Gride
    const handleAddModule = () => {
        reset({});
        setIsModuleAddOrUpdate('Add');
        dispatch(updateSelectedTab('Templates'))
        setIsModuleConfigDialogBoxOpen(true);
        dispatch(updateRowColCount([]));
        dispatch(addNewLayout([]));
    }
    const handleEditModule = (selectedRow: any) => {

        var rowcount = 1;
        var columnPerRow = 12;
        var numberOfContPerRow = 0;
        var rowColCountArray = [];
        var containerDetailPerRow=[];

        dispatch(deleteContentDefinedContainers([]));
        reset(selectedRow);
        const moduleToEdit = modulesDetail.find((detail)=>detail.module_id===selectedRow.moduleId);
       
        const newLayout = moduleToEdit.containers.map((containerDetail) => {
            if(columnPerRow<Number(containerDetail.breakpoint_desktop) || 0){
                rowColCountArray.push(
                    {
                        rowName: "Row " + rowcount,
                        colCount: numberOfContPerRow,
                        rules: {
                            required: 'Please enter count.',
                        },
                        containerDetails:containerDetailPerRow
                    }
                );
                rowcount=rowcount+1;
                columnPerRow=12;
                numberOfContPerRow=0;
                containerDetailPerRow=[];
            }
            const layoutItem = {
              name: containerDetail.container_title,
              xs: Number(containerDetail.breakpoint_laptop) || 0,
              sm: Number(containerDetail.breakpoint_laptop) || 0,
              md: Number(containerDetail.breakpoint_laptop) || 0,
              lg: Number(containerDetail.breakpoint_desktop) || 0,
              isVisible: containerDetail.enabled,
              content: containerDetail.component_type,
              height: containerDetail.height || 0,
              dataSource: containerDetail.component?.datasource_id || null,
              component: {
                chartType: containerDetail.component?.chart_type || null,
                switchTo: [],
                xAxisField: containerDetail.component?.x_axis_field || null,
                yAxisField: containerDetail.component?.y_axis_field || null,
                chartTitle: containerDetail.component?.chart_title || null,
                yAxisTitle: containerDetail.component?.y_axis_title || null,
                gridBtmPadding: Number(containerDetail.component?.padding_bottom) || 0,
                noOfCards: Number(containerDetail.component?.no_of_cards) || 0,
                selectedField: null,
                selectColumns: [],
                addIcon: containerDetail.component?.supports_add ? 1 : 2,
                editIcon: containerDetail.component?.supports_update ? 1 : 2,
                deleteIcon: containerDetail.component?.supports_delete ? 1 : 2,
                saveIcon: 1,
                searchBox: containerDetail.component?.supports_search ? 1 : 2,
              },
            };
            
            containerDetailPerRow.push(
                {name: containerDetail.container_title, xs: Number(containerDetail.breakpoint_desktop) || 0}
            )
            columnPerRow = columnPerRow-Number(containerDetail.breakpoint_desktop) || 0;
            numberOfContPerRow = numberOfContPerRow+1;
            // Dispatch within the map loop (if necessary)
            dispatch(updateContentDefinedContainers(containerDetail.container_title));
            
            return layoutItem;
        });
          
        if(containerDetailPerRow.length>0){
            rowColCountArray.push(
                {
                    rowName: "Row " + rowcount,
                    colCount: numberOfContPerRow,
                    rules: {
                        required: 'Please enter count.',
                    },
                    containerDetails:containerDetailPerRow
                }
            );
        }
        setIsModuleAddOrUpdate('Edit');
        setIsModuleConfigDialogBoxOpen(true);
        dispatch(updateSelectedTab('Create'))
        dispatch(addNewLayout(newLayout));
        dispatch(updateModuleDetail(selectedRow));
        dispatch(updateRowColCount(rowColCountArray));
    }
    const handleDeleteModule = (selectedRow: any) => {
       // console.log("In DAshboardLAyout")
        dispatch(deleteModuleDetail(selectedRow.moduleId));
        setSnackbarBgcolor('#CCF7CF');
        setSnackbarMessage("Module deleted successfully.");
    }

    //Module Info
    const handleModuleInfoSubmission = async (moduleInfo: moduleDetailForm) => {
        dispatch(updateModuleDetail(moduleInfo));
        setSwitchScreen('Layout');
    }
    const handleTabSelection = (
        event: React.MouseEvent<HTMLElement>,
        newTab: string | null,
    ) => {
        if (newTab) {
            dispatch(updateSelectedTab(newTab));
        }
    };

    //DashboradLayoutTemplates
    const handleConfigureCardClick = (cardDet: { layoutConfig: any[] }) => {
        const newLayout = cardDet.layoutConfig.map((newLay)=>({
            name: newLay['name'], 
            xs: newLay['xs'], 
            sm: newLay['sm'], 
            md: newLay['md'], 
            lg: newLay['lg'], 
            isVisible: newLay['isVisible'],
            content:null
        }));

        dispatch(addNewLayout(newLayout));
        dispatch(deleteContentDefinedContainers([]));
        setSwitchScreen('Layout Configuration');
        dispatch(updateIsTemplateInUsed(true));
    }

    //Create Layout Screen
    const handleLayoutConfigurationClick = () => {
        const layoutToBeConfigured = rowColCount;
        var totalHeight =0;
        layoutToBeConfigured.forEach((rowDetail) => {
            totalHeight += rowDetail.rowHeight;
        });
        if(totalHeight>100){
            setSnackbarBgcolor('#F7CCCC');
            setSnackbarMessage("Total height should be equal to 100")
            setIsSnackbarOpen(true);
            return;
        }
        var containerCount = 0;
        var newLayout = [];
        layoutToBeConfigured.forEach((rowDetail) => {
            const rowHeight = rowDetail.rowHeight;
            rowDetail.containerDetails.forEach((containerDetail) => {
              containerCount += 1;
              newLayout.push({
                name: `Container${containerCount}`,
                xs: containerDetail['xs'],
                sm: containerDetail['xs'],
                md: containerDetail['xs'],
                lg: containerDetail['xs'],
                isVisible: true,
                content: null,
                height:rowHeight
              });
            });
        });
        
        dispatch(addNewLayout(newLayout));
        dispatch(deleteContentDefinedContainers([]));
        setSwitchScreen('Layout Configuration');
    }

    //CustomizeLayout
    const handleContainerClick = (container: string) => {
        setSelectedContainer(container);
    }

    const handleTemplateUsedChange = () => {
        dispatch(updateRowColCount(isTemplateInUsed ? null : {}));
        dispatch(updateIsTemplateInUsed(!isTemplateInUsed));
    }
 
    //Apply click
    const handleApplyModuleDetailClick = () => {
    
        const newContainerDetails = layout.map( (containerDetail) => ({
                //container_id : index+1,
                module_id :null,
                container_title: containerDetail.name,
                component_type: containerDetail.content,  //valid integer
                breakpoint_desktop: containerDetail.lg,
                breakpoint_laptop: containerDetail.md,
                height: containerDetail.height,
                enabled:true,
                created_by: "System",
                created_on: "2025-02-04 17:18:00",
                modified_by: null,
                modified_on: null,
                component:{
                            component_id: null,
                            //container_id: null,
                            component_title: "Test Component",
                            datasource_id: containerDetail.dataSource,                      //required Pk
                            chart_type: containerDetail?.component?.chartType ?? null, // valid int
                            chart_title: containerDetail?.component?.chartTitle ?? null,
                            x_axis_field: containerDetail?.component?.xAxisField ?? null, //not blank
                            y_axis_field: containerDetail?.component?.yAxisField ?? null, // not blank
                            x_axis_title: containerDetail?.component?.yAxisTitle ?? null, 
                            y_axis_title: containerDetail?.component?.yAxisTitle ?? null,
                            offset_x:0,
                            offset_y:0,
                            compliant_style: null,
                            start_angle: 0,
                            end_angle: 0,
                            can_switch:false,
                            no_of_cards: containerDetail?.component?.noOfCards ?? null, //req
                            supports_paging:true,
                            supports_add: containerDetail.component.addIcon ===1 ? true : containerDetail.component.addIcon===2 ? false : null,
                            supports_update: containerDetail.component.editIcon===1 ? true : containerDetail.component.editIcon===2 ? false : null,
                            supports_delete: containerDetail.component.deleteIcon===1 ? true :containerDetail.component.deleteIcon === 2 ? false : null,
                            supports_view: true,
                            supports_search: containerDetail.component.searchBox===1 ? true : false,
                            search_context: true,
                            supports_export: true,
                            supports_import:true,
                            padding_top:null,
                            padding_bottom: containerDetail.component.gridBtmPadding,
                            padding_right:null,
                            padding_left:null,
                            enabled:true,
                            created_by: "System",
                            created_on: "2025-02-04 17:18:00",
                            modified_by: null,
                            modified_on: null
                }
            }) 
        )

        const newModuleToAdd = {
            module_name: moduleInfo.moduleName,
            user_friendly_name: moduleInfo.userFriendlyName,
            module_type: moduleInfo.moduleType,
            screen_title: moduleInfo.screenTitle,
            screen_title_icon: moduleInfo.screenTitleIcon,
            screen_sequence: moduleInfo.screenSequence,
            screen_subtitle: moduleInfo.screenSubTitle,
            supported_security: moduleInfo.supportedSecurity,
            enabled: true,
            created_by: "System",
            created_on: "2025-02-04 17:18:00",
            modified_by: null,
            modified_on: null,
            app_id: 1,
            containers: newContainerDetails
        }

        if (isModuleAddOrUpdate === 'Add') {
            dispatch(addModuleDetail(newModuleToAdd));
            setSnackbarMessage("Module added successfully.");
        } else {
            dispatch(editModuleDetail({moduleDetail: newModuleToAdd, moduleID:moduleInfo.moduleId}));
            setSnackbarMessage("Module edited successfully.");
        }
        setIsModuleConfigDialogBoxOpen(false);
        setSwitchScreen('Module'); 
    }
    const handleNextModuleDetailClick = () => {
        if(switchScreen==='Module'){
            setSwitchScreen('Layout');
        }
        else if(switchScreen==='Layout'){
            setSwitchScreen('Layout Configuration');
        }
    }
    const handleCancelModuleDetailClick = () =>{
        reset({});
        setIsModuleConfigDialogBoxOpen(false);
        setSwitchScreen('Module');
    }

    //Snackbar
    const handleSnackbarClose = () => {
        setIsSnackbarOpen(false);
    }


    return(
        <>
            <CommonGrid
                gridRefId={gridRef}
                columnDefs={moduleGridColumnDefs}
                rowData={modulesDetailsForGrid}
                onAdd={handleAddModule}
                onEdit={handleEditModule}
                onDelete={handleDeleteModule}
                enableAdd={true}
                enableEdit={true}
                enableDelete={true}
                enableExport={false}
                enableImport={false}
                enableSearchBox={false}
                loading={getModulesDetailLoading}
            />

            <Dialog 
                open={isModuleConfigDialogBoxOpen} 
                //onClose={()=>setIsModuleConfigDialogBoxOpen(false)} 
                sx={{
                    "& .MuiDialog-paper": {
                        width: '75%',
                        height: '600px', // You can set specific dimensions
                        maxWidth: "1800px", // Optional: Set max width
                        //maxHeight: "400px", // Optional: Set max height
                    },
                }}
            >
                <DialogTitle sx={{ fontWeight:'540'}}>
                    Module Configuration
                </DialogTitle>
                <DialogContent>
                    <div style={{display:'flex', justifyContent:'center'}}>
                        <MuiBox sx={{ width: '80%' }}>
                            <Stepper  
                                activeStep={switchScreen==='Module' ? 0 : switchScreen==='Layout' ? 1 : 2} 
                            >
                                {moduleCreationSteps.map((label) => (
                                    <Step key={label}>
                                        <StepLabel sx={{padding:'8px 16px 8px 16px'}}>{label}</StepLabel>
                                    </Step>
                                ))}
                            </Stepper>
                        </MuiBox>
                    </div>
                    {/* Module Page */}
                    {
                        switchScreen==='Module' &&
                        <form onSubmit={handleSubmit(handleModuleInfoSubmission)}>
                            <MuiGrid container>
                            {
                                moduleDetailFormFields.map((formField) =>(
                                <>
                                    <MuiGrid size={formField.labelGridSize} 
                                        style={{ padding:'10px 5px 5px 5px',}}
                                    >
                                        <MuiTypography variant='body1' className="custom-label-typography">
                                            {formField.label}
                                        </MuiTypography>
                                    </MuiGrid>
                                    <MuiGrid size={formField.fieldGridSize} 
                                        style={{ padding:'10px 5px 5px 5px',}}
                                    >
                                    {
                                        formField.type === 'select' ?
                                        <>
                                            <Controller
                                                name={formField.id}
                                                control={control}
                                                defaultValue={null} // Ensure a default value
                                                rules={formField.rules} // Apply dynamic validation rules
                                                render={({ field: { onChange, value, ...controllerField } }) => (
                                                    <Select
                                                        size="small"
                                                        margin="dense"
                                                        id={formField.id}
                                                        fullWidth
                                                        value={value || ""} // Ensure value is never undefined
                                                        onChange={(event) => {
                                                            onChange(event.target.value);
                                                        }}
                                                        {...controllerField}
                                                        error={!!errors[formField.id]}
                                                        renderValue={(selected) => {
                                                            if(formField.id==='screenTitleIcon'){
                                                                return value;
                                                            }
                                                            if (!selected) return <em>Select an option</em>;
                                                            const selectedItem = formField.selectValues.find(
                                                                (item) => item.lookupId === selected
                                                            );
                                                            return selectedItem ? selectedItem.lookupValue : null;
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
                                                                minHeight: "1.3100em !important",
                                                            },
                                                            margin: "0px !important",
                                                        }}
                                                    >
                                                        {
                                                            formField.id==='screenTitleIcon' ?
                                                            appIconList.map((iconName) => {
                                                                const IconComponent = (Icons as any)[iconName];
                                                                return (
                                                                  <MenuItem key={iconName} value={iconName}>
                                                                    <ListItemIcon>
                                                                        {IconComponent ? <IconComponent /> : <Icons.Dashboard/>}
                                                                    </ListItemIcon>
                                                                    <ListItemText primary={iconName} />
                                                                  </MenuItem>
                                                                );
                                                            })
                                                            :
                                                            formField.selectValues.map((option, index) => (
                                                                <MenuItem value={option.lookupId} key={index}>
                                                                    {option.lookupValue}
                                                                </MenuItem>
                                                            ))
                                                        }
                                                    </Select>
                                                )}
                                            />

                                            {
                                                !!errors[formField.id] && 
                                                <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                    {errors[formField.id]?.message}
                                                </p>
                                            }
                                        </>
                                        :
                                        formField.type === 'text' || formField.type==='number'?
                                        <>
                                            <Controller
                                                name={formField.id}
                                                control={control}
                                                defaultValue=""
                                                rules={formField.rules} // Apply dynamic validation rules
                                                render={({ field: controllerField }) => (
                                                    <TextField
                                                        size='small'
                                                        margin="dense"
                                                        id={formField.id}
                                                        {...controllerField}
                                                        type={formField.type}
                                                        fullWidth
                                                        placeholder={'Enter '+ formField.label}
                                                        error={!!errors[formField.id]}
                                                        //helperText={errors[formField.id]?.message}
                                                        variant="outlined"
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
                                                !!errors[formField.id] && 
                                                <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                    {errors[formField.id]?.message}
                                                </p>
                                            }
                                        </>
                                        :
                                        <>
                                            <Controller
                                                name={formField.id}
                                                control={control}
                                                defaultValue={null}
                                                rules={formField.rules} // Apply dynamic validation rules
                                                render={({ field: { onChange, value, ...controllerField } }) => (
                                                    <Autocomplete
                                                        size="small"
                                                        id={formField.id}
                                                        options={formField.selectValues}
                                                        //getOptionLabel={(option) => option.lookupValue || ""}
                                                        value={
                                                            //formField.selectValues.find((item) => item.lookupId === value) 
                                                            value
                                                            || null}
                                                        onChange={(_, newValue) => {
                                                            onChange(newValue ? newValue : null);
                                                        }}
                                                        renderInput={(params) => (
                                                            <TextField
                                                                {...params}
                                                                {...controllerField}
                                                                error={!!errors[formField.id]}
                                                                //helperText={errors[formField.id]?.message}
                                                                variant="outlined"
                                                                margin="dense"
                                                                fullWidth
                                                            />
                                                        )}
                                                        sx={{
                                                            ".MuiInputBase-root": {
                                                                height: "35px !important",
                                                            },
                                                            ".MuiAutocomplete-input": {
                                                                fontSize: "0.75rem",
                                                                paddingLeft: "14px",
                                                            },
                                                        }}
                                                    />
                                                )}
                                            />
                                            {
                                                !!errors[formField.id] && 
                                                <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                    {errors[formField.id]?.message}
                                                </p>
                                            }
                                        </>
                                    }
                                    </MuiGrid>
                                    </>
                                )) 
                            }
                            </MuiGrid>
                            <div style={{display:'flex', justifyContent:'right', paddingTop:'10px'}}>
                                <MuiButton variant="contained" type='submit'>
                                    Next
                                </MuiButton>
                            </div>
                        </form>
                    }
                    {/* Layout Page */}
                    {
                        switchScreen === 'Layout' &&
                        <div style={{marginTop:'10px'}}>
                            <ToggleButtonGroup
                                value={selectedTab}
                                exclusive
                                onChange={handleTabSelection}
                                aria-label="text alignment"
                                sx={{
                                    "& .MuiToggleButton-root": {
                                        border: "none", // Remove border for all buttons
                                        width: "170px", // Uniform width for all buttons
                                        height:"40px",
                                        borderRadius: "0", // No rounded corners
                                        color:'black', // Default text color
                                        fontSize:'0.80rem'
                                    },
                                    "& .Mui-selected": {
                                        borderBottom: "2px solid "+ theme.palette.secondary.light, 
                                        color: "black", // Optional: Change text color for selected
                                        fontWeight:'545'
                                    },
                                }}
                            >
                                <ToggleButton value="Templates" aria-label="All">
                                    Templates
                                </ToggleButton>
                                <ToggleButton value="Create" aria-label="Information">
                                    Create Layout
                                </ToggleButton>
                            </ToggleButtonGroup>
                            {
                                selectedTab==='Templates' &&
                                <DashboardLayoutTemplates handleConfigureCardClick={handleConfigureCardClick}/>
                            }
                            {
                                selectedTab==='Create' &&
                                <CreateLayoutScreen 
                                    handleLayoutConfigurationClick={handleLayoutConfigurationClick}
                                />
                            }
                        </div>
                    }
                    {
                        switchScreen === 'Layout Configuration' &&
                        <CustomizeLayout 
                            selectedContainer={selectedContainer} 
                            setSelectedContainer={setSelectedContainer} 
                            handleContainerClick={handleContainerClick} 
                            isTemplateInUsed={isTemplateInUsed} 
                            handleTemplateUsedChange={handleTemplateUsedChange}
                        />
                    }
                </DialogContent>
                <DialogActions>
                    {
                        isModuleAddOrUpdate === 'Edit' &&
                        <Button 
                            disabled={switchScreen==='Layout Configuration'}
                            variant="contained" 
                            onClick={handleNextModuleDetailClick}
                        >
                            Next
                        </Button>
                    }
                    <Button 
                        disabled={!(layout.length>0 && contentDefinedContainers.length===layout.length)}
                        variant="contained" 
                        onClick={handleApplyModuleDetailClick}
                    >
                        Apply
                    </Button>
                    <MuiButton 
                        variant="contained" 
                        onClick={handleCancelModuleDetailClick}
                    >
                        Cancel
                    </MuiButton>
                </DialogActions>
            </Dialog>

            <CustomizedSnackbar 
                open={isSnackbarOpen} 
                bgColor={snackbarBgcolor}
                message={snackbarMessage}
                handleClose={handleSnackbarClose}
            />
        </>
    );
}