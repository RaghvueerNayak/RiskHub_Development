import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { Direction } from "readline";
import apiClient from "../api/apiClient";
import getAzureADToken from "../api/getAzureADToken";
import { layoutType, moduleInfoObjType, modulesDetailForGridType, rowColCountType } from "../components/types/dashboard-layout-design-type";
import { componentDetailType } from "../components/types/layout-designer-type";
import { getAuthToken } from "../api/getAuthToken";
            

export type PaneType = {
  id: string;
  children: string[];
  direction: Direction;
  componentDetail: componentDetailType
}

type initialStateType = {
    rowColCount: rowColCountType[]
    layout: layoutType[],
    selectedTab: string,
    isTemplateInUsed: boolean,
    moduleInfo: moduleInfoObjType,
    contentDefinedContainers: string[],
    modulesDetailsForGrid: modulesDetailForGridType[],
    modulesDetail: any[],
    appIconList: any[],
    getModulesDetailSuccess: boolean,
    getModulesDetailLoading: boolean,
    getModulesDetailError: string | null,
    deleteModuleDetailSuccess:boolean,
    deleteModuleDetailLoading: boolean,
    deleteModuleDetailError:string | null,
    addModuleDetailSuccess:boolean,
    addModuleDetailLoading:boolean,
    addModuleDetailError:string | null,
    editModuleDetailSuccess:boolean,
    editModuleDetailLoading:boolean,
    editModuleDetailError:string | null,
}

const initialState: initialStateType = {
    rowColCount:[],
    layout:[],
    selectedTab: 'Templates',
    isTemplateInUsed: false,
    moduleInfo: {},
    contentDefinedContainers: [],
    modulesDetailsForGrid:[],
    modulesDetail: [],
    appIconList:[],
    getModulesDetailSuccess:false,
    getModulesDetailLoading: false,
    getModulesDetailError: null,
    deleteModuleDetailSuccess:false,
    deleteModuleDetailLoading: false,
    deleteModuleDetailError:null,
    addModuleDetailSuccess:false,
    addModuleDetailLoading:false,
    addModuleDetailError:null,
    editModuleDetailSuccess:false,
    editModuleDetailLoading:false,
    editModuleDetailError:null,
}

export const getAppIcon = createAsyncThunk(
    'moduleCreation/getAppIcon',
    async (__,{rejectWithValue}) => {
        
        try{
            const token = await getAuthToken();
            const response = await apiClient(token).get('icons/');
            return response.data;
        }
        catch(error: any){
            return rejectWithValue(error.response?.data || 'Unexpected error');
        }
    }
);

export const addModuleDetail = createAsyncThunk(
    'moduleCreation/postModuleCreation',
    async (moduleDetail: any, { rejectWithValue }) => {
        try{
            const token = await getAuthToken();
            const response = await apiClient(token).post('modules/', moduleDetail);
            return response.data;
        }
        catch(error: any){
            return rejectWithValue(error.response?.data || 'Unexpected error');
        }
    }
);

export const getModulesDetail = createAsyncThunk(
    'moduleDetails/getModuleDetails',
    async (_, { rejectWithValue }) => {

        try{
            const token = await getAuthToken();
            const response = await apiClient(token).get('modules/');
            return response.data;
        }
        catch(error: any){
            return rejectWithValue(error.response?.data || 'Unexpected error');
        }
    }
);

export const deleteModuleDetail = createAsyncThunk(
    'moduleDetails/deleteModuleDetails',
    async (moduleId: any, { rejectWithValue }) => {
        try{
            const token = await getAuthToken();
            const response = await apiClient(token).delete(`modules/${moduleId}/`, moduleId);
            return response.data;
        }
        catch(error: any){
            return rejectWithValue(error.response?.data || 'Unexpected error');
        }
    }
);

export const editModuleDetail = createAsyncThunk(
    'moduleCreation/editModuleCreation',
    async({ moduleDetail, moduleID }: { moduleDetail: any, moduleID: number }, { rejectWithValue }) => {
        try{
            const token = await getAuthToken();
            const response = await apiClient(token).put(`modules/${moduleID}/`, moduleDetail);
            return response.data;
        }
        catch(error: any){
            return rejectWithValue(error.response?.data || 'Unexpected error');
        }
    }
);

const dashboardLayoutSlice = createSlice({
    name:"dashboardLayout",
    initialState,
    reducers:{
             updateSelectedTab : (state, action) => {
            state.selectedTab = action.payload;
        },
        updateRowColCount: (state, action)=>{
            if(action.payload!=null){
                state.rowColCount = action.payload;
            }else{
                state.rowColCount=[];
            }
        },
        addNewLayout: (state, action) => {
            state.layout= action.payload;
        },
        updateLayout: (state, action) => {
            const {contDetails, componentType} = action.payload;
            const indexNo =  state.layout.findIndex((s)=>s.name===contDetails.containerName);
            const containerHeight = state.layout.find((detail)=>detail.name===contDetails.containerName)?.height;
            const newContainerDetails = {
                name: contDetails.containerName,
                xs: Number(contDetails.noOfColXs),
                sm: Number(contDetails.noOfColSm),
                md: Number(contDetails.noOfColMd),
                lg: Number(contDetails.noOfColLg),
                isTemplate: contDetails.isTemplate === null ? false : contDetails.isTemplate,
                isVisible: true,
                content: contDetails.content,
                height: containerHeight,
                dataSource: contDetails.dataSource,
                component: {
                    chartType: contDetails.chartType,
                    switchTo: contDetails.switchTo,
                    xAxisField: contDetails.xAxisField===null ||(contDetails.xAxisField).length<=0 ? null : contDetails.xAxisField,
                    yAxisField: contDetails.yAxisField===null || (contDetails.yAxisField).length<=0 ? null : contDetails.yAxisField,
                    chartTitle: contDetails.chartTitle,
                    yAxisTitle: contDetails.yAxisTitle,
                    gridBtmPadding: Number(contDetails.gridBtmPadding),
                
                    noOfCards: Number(contDetails.noOfCards),
                    selectedField: contDetails.selectedField,
                
                    selectColumns: contDetails.selectColumns,
                    addIcon: contDetails.addIcon,
                    editIcon: contDetails.editIcon,
                    deleteIcon: contDetails.deleteIcon,
                    saveIcon: contDetails.saveIcon,
                    searchBox: contDetails.searchBox,
                    chartHeight: contDetails.chartHeight,

                }
            }
            state.layout[indexNo] = newContainerDetails;

            var varContentDefinedContainer = state.contentDefinedContainers;
            const isContNamePresent =  varContentDefinedContainer.findIndex((contName) => contName===contDetails.containerName);
            if(isContNamePresent === -1){
                varContentDefinedContainer.push(contDetails.containerName);
                state.contentDefinedContainers = varContentDefinedContainer;
            }

        },
        addContainerInLayout: (state, action) => {
            state.layout.push(action.payload);
        },
        updateIsTemplateInUsed : (state, action) => {
            state.isTemplateInUsed = action.payload;
        },
        updateModuleDetail : (state, action) => {
            
            const module = action.payload;
            console.log("module",module )
            console.log("action.payload",action.payload )
            console.log("updateModuleDetail", module, " - ", {
                moduleId : module['moduleId'],
                moduleName: module['moduleName'],
                userFriendlyName: module['userFriendlyName'],
                screenTitle: module['screenTitle'],
                screenSubTitle: module['screenSubtitle'],
                screenTitleIcon: module['screenTitleIcon'],
                screenSequence: Number(module['screenSequence']),
                moduleType: module['moduleType'],
                supportedSecurity: module['supportedSecurity']
            });
            state.moduleInfo = {
                moduleId : module['moduleId'],
                moduleName: module['moduleName'],
                userFriendlyName: module['userFriendlyName'],
                screenTitle: module['screenTitle'],
                screenSubTitle: module['screenSubtitle'],
                screenTitleIcon: module['screenTitleIcon'],
                screenSequence: Number(module['screenSequence']),
                moduleType: module['moduleType'],
                supportedSecurity: module['supportedSecurity']
            }
            console.log("state.moduleInfo",state.moduleInfo)
        },
        deleteContentDefinedContainers : (state, action) => {
            state.contentDefinedContainers = [];
        },
        updateContentDefinedContainers : (state, action) => {
            var varContentDefinedContainer = state.contentDefinedContainers;
            const isContNamePresent =  varContentDefinedContainer.findIndex((contName) => contName===action.payload);
            if(isContNamePresent === -1){
                varContentDefinedContainer.push(action.payload);
                state.contentDefinedContainers = varContentDefinedContainer;
            }
        },
        updateAddModuleDetailVar : (state) => {
            state.addModuleDetailLoading = false;
            state.addModuleDetailSuccess = false;
            state.addModuleDetailError = null;
        },
        updateDeleteModuleDetailVar : (state) => {
            state.deleteModuleDetailLoading = false;
            state.deleteModuleDetailSuccess = false;
            state.deleteModuleDetailError = null;
        },
        updateEditModuleDetailVar : (state) => {
            state.editModuleDetailLoading = false;
            state.editModuleDetailSuccess = false;
            state.editModuleDetailError = null;
        }
    },
    extraReducers: (builder)=>{
        builder
            //addModuleDetail api
            .addCase(addModuleDetail.pending, (state,action)=>{
                state.addModuleDetailLoading = true;
                state.addModuleDetailSuccess = false;
            })
            .addCase(addModuleDetail.fulfilled, (state,action)=>{
                state.addModuleDetailLoading = false;
                state.addModuleDetailSuccess = true;
            })
            .addCase(addModuleDetail.rejected, (state,action)=>{
                state.addModuleDetailLoading = false;
                state.addModuleDetailSuccess = false;
                state.addModuleDetailError = action.payload ? String(action.payload) : null;
            })
            //getModulesDetail api
            .addCase(getModulesDetail.pending,(state,action)=>{
                state.getModulesDetailLoading = true;
                state.getModulesDetailSuccess = false;
            })
            .addCase(getModulesDetail.fulfilled,(state,action)=>{
                
                const modulesDetails = action.payload.data;
                const newModulesDetailsForGrid = modulesDetails.map((details)=>(
                    {
                        moduleId : details.module_id,
                        moduleName : details.module_name,
                        userFriendlyName: details.user_friendly_name,
                        screenTitle: details.screen_title,
                        screenSubtitle: details.screen_subtitle,
                        screenTitleIcon: details.screen_title_icon,
                        screenSequence: details.screen_sequence,
                        moduleType: details.module_type,
                        supportedSecurity: details.supported_security,
                    }
                ));
console.log("newModulesDetailsForGrid",newModulesDetailsForGrid);
console.log("action.payload",action.payload);
                state.getModulesDetailLoading = false;
                state.getModulesDetailSuccess = true;
                state.modulesDetailsForGrid= newModulesDetailsForGrid;
                state.modulesDetail = action.payload.data;
            })
            .addCase(getModulesDetail.rejected,(state,action)=>{
                state.getModulesDetailLoading = false;
                state.getModulesDetailSuccess = false;
                state.getModulesDetailError = action.payload ? String(action.payload) : null;
            })
            //deleteModuleDetail api
            .addCase(deleteModuleDetail.pending, (state, action)=>{
                state.deleteModuleDetailLoading = true;
                state.deleteModuleDetailSuccess = false;
            })
            .addCase(deleteModuleDetail.fulfilled, (state, action)=>{
                state.deleteModuleDetailLoading = false;
                state.deleteModuleDetailSuccess = true;
            })
            .addCase(deleteModuleDetail.rejected, (state, action)=>{
                state.deleteModuleDetailLoading = false;
                state.deleteModuleDetailSuccess = false;
                state.deleteModuleDetailError = action.payload ? String(action.payload) : null;
            })
            //editModuleDetail
            .addCase(editModuleDetail.pending,(state, action)=>{
                state.editModuleDetailLoading = true;
                state.editModuleDetailSuccess = false;
            })
            .addCase(editModuleDetail.fulfilled,(state, action)=>{
                state.editModuleDetailLoading = false;
                state.editModuleDetailSuccess = true;
            })
            .addCase(editModuleDetail.rejected,(state, action)=>{
                state.editModuleDetailLoading = false;
                state.editModuleDetailSuccess = false;
                state.editModuleDetailError = action.payload ? String(action.payload) : null;
            })
            //getAppIcon
            .addCase(getAppIcon.pending, (state, action)=>{

            })
            .addCase(getAppIcon.fulfilled, (state, action)=>{
                const newAppIcon = action.payload.data;

                state.appIconList = newAppIcon.map((icon)=>icon.icon_name);
            })
            .addCase(getAppIcon.rejected, (state, action)=>{
                
            })
    }
});

export default dashboardLayoutSlice.reducer;
export const {updateSelectedTab, updateRowColCount, addNewLayout, updateLayout, addContainerInLayout, updateIsTemplateInUsed, updateModuleDetail, deleteContentDefinedContainers, updateContentDefinedContainers, updateAddModuleDetailVar, updateDeleteModuleDetailVar, updateEditModuleDetailVar} = dashboardLayoutSlice.actions;