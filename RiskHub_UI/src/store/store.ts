import { configureStore } from '@reduxjs/toolkit';
import getUserReducer from '../slices/getUserSlice';
import addCategoryReducer from '../slices/addUserSlice';
import deleteUserReducer from '../slices/deleteUserSlice';
import addUserReducer from '../slices/addUserSlice';
import authReducer from '../slices/authSlice';
import themeContextReducer from '../slices/themeContextSlice';
import userPermissionReducer, { userPermission } from '../slices/getUserPermissionSlice'
import commonGrideReducer from '../slices/commonGridSlice';
import dashboardLayoutReducer from '../slices/dashboardLayoutSlice';
import dataSourceDetailsReducer from '../slices/dataSourceDetailsSlice';
import dataSourceExportReducer from '../slices/dataSourceExportSlice';
import lookupReferenceReducer from '../slices/lookupReferenceSlice';
import columnDefinitionConfigReducer from '../slices/columnDefinitionConfigSlice';
import layoutReducer from '../slices/layoutSaveSlice';
import getCategoriesReducer from '../slices/getCategoriesSlice';
import getMasterDataReducer from '../slices/masterDataSlice';
import getAllSchemaReducer from '../slices/getAllPublicSchemaSlice';

const store = configureStore({
  reducer: {
    getUsers: getUserReducer,
    addUser: addUserReducer,
    deleteUser: deleteUserReducer,
    auth: authReducer,
    themeContext: themeContextReducer,
    userPermission: userPermissionReducer,
    commonGrid: commonGrideReducer,
    dashboardLayout: dashboardLayoutReducer,
    dataSourceDetails: dataSourceDetailsReducer,
     dataSourceExport: dataSourceExportReducer,
    lookupReference: lookupReferenceReducer,
    columnDefinitionConfig: columnDefinitionConfigReducer,
    layout: layoutReducer,
    getCategories:getCategoriesReducer,
    getMasterData:getMasterDataReducer,
    getAllSchema:getAllSchemaReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;