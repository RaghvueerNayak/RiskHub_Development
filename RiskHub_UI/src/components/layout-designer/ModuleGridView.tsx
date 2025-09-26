import { useTheme } from "@mui/material";
import { ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import CommonGrid from "../../common/components/commonGrid/CommonGrid";
import CustomeYNDialog from "../../common/components/dialog/CustomeYNDialog";
import CustomizedSnackbar, { snackbarBgColorType } from "../../common/components/snackbar/CustomizedSnackbar";
import { deleteModuleDetail, getAppIcon, getModulesDetail, updateAddModuleDetailVar, updateDeleteModuleDetailVar, updateEditModuleDetailVar, updateModuleDetail } from "../../slices/dashboardLayoutSlice";
import { AppDispatch, RootState } from "../../store/store";
import { moduleDetailForm } from "../types/layout-designer-type";
import ModuleForm from "./ModuleForm";

export default function ModuleGridView(){
    
    const dispatch = useDispatch<AppDispatch>();
    const gridRef = React.useRef<AgGridReact>(null);

    const {modulesDetailsForGrid, getModulesDetailLoading, addModuleDetailLoading, addModuleDetailSuccess, deleteModuleDetailSuccess, editModuleDetailSuccess, deleteModuleDetailLoading, editModuleDetailLoading, editModuleDetailError, deleteModuleDetailError, addModuleDetailError} = useSelector((state:RootState)=>state.dashboardLayout);
    const {lookupValues} = useSelector((state:RootState)=>state.lookupReference);

    //SnackBar state
    const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
    const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
    const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();
    
    const [isModuleAddOrUpdate, setIsModuleAddOrUpdate] = useState<'Add' | 'Edit' |'Copy'>('Add');
    const [createModule, setCreateModule] = useState<boolean>(false);
    const [selectedRow, setSelectedRow] = useState<object | null>(null);
    const [isConfirmationBoxOpen, setIsConfirmationBoxOpen] = React.useState<boolean>(false);
    const [confirmationBoxMsg, setConfirmationBoxMsg] = React.useState<String | null>(null);
    const [rowIdToDelete, setRowIdToDelete] = React.useState(0);

    //Constants
    const  moduleGridColumnDefs: ColDef[] = [
        { headerName: 'Module Id', field: 'moduleId', checkboxSelection: true, minWidth:200, flex:1, hide:true},// headerCheckboxSelection: true},
        { headerName: 'Module Name', field: 'moduleName',checkboxSelection: true, minWidth:200, flex:2},//headerCheckboxSelection: true},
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

    const {reset} = useForm<moduleDetailForm>();

    useEffect(()=>{
        dispatch(getModulesDetail());
        dispatch(getAppIcon());
    },[dispatch]);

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
            setSnackbarMessage("Module added successfully.");
            setIsSnackbarOpen(true);
            dispatch(getModulesDetail());
            dispatch(updateAddModuleDetailVar());
        }
        if(editModuleDetailSuccess && !editModuleDetailLoading)
        {
            console.log("module editeddddddd")
            setSnackbarBgcolor('#CCF7CF');
            setSnackbarMessage("Module edited successfully.");
            setIsSnackbarOpen(true);
            dispatch(getModulesDetail());
            dispatch(updateEditModuleDetailVar());
        }
    },[deleteModuleDetailSuccess, addModuleDetailSuccess, editModuleDetailSuccess]);

    useEffect(()=>{
        if(!deleteModuleDetailSuccess && deleteModuleDetailError!=null)
        {
            setSnackbarBgcolor('#F7CCCC');
            setSnackbarMessage(deleteModuleDetailError);
            setIsSnackbarOpen(true);
            dispatch(updateDeleteModuleDetailVar());
        }
        if(!editModuleDetailSuccess && editModuleDetailError!=null)
        {
            setSnackbarBgcolor('#F7CCCC');
            setSnackbarMessage(editModuleDetailError);
            setIsSnackbarOpen(true);
            dispatch(updateEditModuleDetailVar());
        }
        if(!addModuleDetailSuccess && addModuleDetailError!=null)
        {
            setSnackbarBgcolor('#F7CCCC');
            setSnackbarMessage(addModuleDetailError);
            setIsSnackbarOpen(true);
            dispatch(updateAddModuleDetailVar());
        }
    },[editModuleDetailError, deleteModuleDetailError, addModuleDetailError])


    const handleAddModule = () => {
        dispatch(updateModuleDetail({ moduleId : null,
            moduleName: null,
            userFriendlyName: null,
            screenTitle: null,
            screenSubTitle: null,
            screenTitleIcon: null,
            screenSequence: null,
            moduleType: null,
            supportedSecurity: null}
        ))
        reset({});
        setSelectedRow(null);
        setIsModuleAddOrUpdate('Add');
        setCreateModule(true);
    }

    const handleEditModule = (selectedRow: any) => {
        dispatch(updateModuleDetail({ moduleId : null,
            moduleName: null,
            userFriendlyName: null,
            screenTitle: null,
            screenSubTitle: null,
            screenTitleIcon: null,
            screenSequence: null,
            moduleType: null,
            supportedSecurity: null}
        ))
        console.log("handleEditModule", selectedRow);
        reset(selectedRow);
        setSelectedRow(selectedRow);
        setIsModuleAddOrUpdate('Edit');
        setCreateModule(true);
    }
    const handleDeleteModule = () => {

        const selectedRows = gridRef.current?.api.getSelectedRows();
        console.log("In  ModuleGridView")
        setConfirmationBoxMsg('Are you sure you want to delete this item?');
        setIsConfirmationBoxOpen(true);
        setRowIdToDelete(selectedRows[0].moduleId);
    }

     const handleCopyModule = (selectedRow: any) => {

        dispatch(updateModuleDetail({ moduleId : null,
            moduleName: null,
            userFriendlyName: null,
            screenTitle: null,
            screenSubTitle: null,
            screenTitleIcon: null,
            screenSequence: null,
            moduleType: null,
            supportedSecurity: null}
        ))
        const copiedData = { ...selectedRow };
        copiedData.moduleName = `${selectedRow.moduleName} Copy`;
        reset(copiedData);
        setSelectedRow(copiedData);
        setIsModuleAddOrUpdate('Copy');
        setCreateModule(true);
    };


    const handleYesBtnClick = useCallback(async() => {
        
        dispatch(deleteModuleDetail(rowIdToDelete));
        setSnackbarMessage("Module deleted successfully.");
        setIsConfirmationBoxOpen(false);
    },[rowIdToDelete]);

    const handleNoBtnClick = useCallback(() => {
        setIsConfirmationBoxOpen(false);
        setConfirmationBoxMsg(null);
    },[]);

    const handleSnackbarClose = useCallback(() => {
        setIsSnackbarOpen(!isSnackbarOpen);
    },[isSnackbarOpen])

    return(
        <>
            {
                !createModule 
                ?
                <CommonGrid
                    gridRefId={gridRef}
                    columnDefs={moduleGridColumnDefs}
                    rowData={modulesDetailsForGrid}
                    onAdd={handleAddModule}
                    onEdit={handleEditModule}
                    onDelete={handleDeleteModule}
                    onCopy={handleCopyModule}
                    enableAdd={true}
                    enableEdit={true}
                    enableDelete={true}
                    enableExport={false}
                    enableSearchBox={false}
                    enableFilter={false}
                    enableSort={false}
                    enablePagination={true}
                    enableFullScreen={false}
                    enableHeaderMenu={false}
                    loading={getModulesDetailLoading}
                    rowSelection={"single"}
                    CopyColumn={true}
                />
                :
                <ModuleForm 
                    isModuleAddOrUpdate={isModuleAddOrUpdate} 
                    setCreateModule={setCreateModule}
                    selectedRow={selectedRow}
                />
            }
            <CustomizedSnackbar 
                open={isSnackbarOpen} 
                bgColor={snackbarBgcolor}
                message={snackbarMessage}
                handleClose={handleSnackbarClose}
            />
            <CustomeYNDialog 
                open={isConfirmationBoxOpen} 
                handleYesBtnClick={handleYesBtnClick} 
                handleNoBtnClick=   {handleNoBtnClick}
            >
                {confirmationBoxMsg}
            </CustomeYNDialog>
        </>
    );
}