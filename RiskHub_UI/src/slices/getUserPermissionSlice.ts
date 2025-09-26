import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import getAzureADToken from "../api/getAzureADToken";
import { getAuthToken } from "../api/getAuthToken";

export const userPermission = createAsyncThunk('userPermission', async (userData: any, { rejectWithValue }) => {
    try {
      //const token = await getAuthToken();
      //const response = await apiClient(token).get(`/userPermission`);
      //return response.data;
    } catch (error) {
      return rejectWithValue('Failed to update user');
    }
});

export type modulePermissionType = {
    id: number,
    module: string,
    admin:boolean,
    user:boolean,
    viewer:boolean,
    everyone: boolean
}
const permissionList: modulePermissionType[] = [
    {
        id:1,
        module:'Dashboard',
        admin:true,
        user:true,
        viewer:true,
        everyone:true
    },
    {
        id:2,
        module:'Card',
        admin:true,
        user:false,
        viewer:true,
        everyone:false
    },
    {
        id:5,
        module:'Layout',
        admin:true,
        user:false,
        viewer:true,
        everyone:false
    },
    {
        id:3,
        module:'Leave',
        admin:true,
        user:false,
        viewer:false,
        everyone:false
    },
    {
        id:4,
        module:'Vacation',
        admin:true,
        user:false,
        viewer:false,
        everyone:false
    }
]

type initialStateType = {
    userRole: String | null,
    modulePermission: modulePermissionType[]  | null | undefined,
    isloading: boolean,
    error: string | null | undefined,
    loadingStatus: 'idle' | 'pending' | 'success' | 'error'
}

const initialState: initialStateType = {
    userRole: null,
    modulePermission: permissionList,
    isloading: false,
    error: null,
    loadingStatus: 'idle'
}

const userPermissionSlice = createSlice({
    name:'userPermission',
    initialState : initialState,
    reducers:{
        updateUserRole:(state, action)=>{
            state.userRole = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(userPermission.pending, (state, action)=>{
                state.isloading = true;
                state.loadingStatus = 'pending'
            })
            .addCase(userPermission.fulfilled, (state, action) =>{
                state.isloading=false;
                state.loadingStatus='success';
                //state.modulePermission = action.payload;
            })
            .addCase(userPermission.rejected, (state, action)=>{
                state.isloading = false;
                state.loadingStatus='error';
                state.error = action.error.message;
            })
    }
})

export default userPermissionSlice.reducer;
export const {updateUserRole} = userPermissionSlice.actions;