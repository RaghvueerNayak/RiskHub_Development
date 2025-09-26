import { createSlice } from "@reduxjs/toolkit";

export type columnPositionType = {
    colName:string,
    isVisible:boolean,
    minWidth: number | null,
    pinned: 'left' | 'right' | boolean | null | undefined,
    pivot: boolean | null,
    sort: 'asc' | 'desc' | null,
    flex: number | null
}

type commonGrideType = {
    columnPosition : columnPositionType[]
}

const initialState: commonGrideType= {
    columnPosition:[]
}

const commonGridSlice = createSlice({
    name:'commonGride',
    initialState,
    reducers:{
        updateColumnPositions : (state, action)=>{
            state.columnPosition=action.payload;
        }
    }
});

export default commonGridSlice.reducer;
export const {updateColumnPositions} = commonGridSlice.actions;