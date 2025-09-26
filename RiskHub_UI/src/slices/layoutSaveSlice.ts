// src/redux/slices/layoutSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Direction } from 'readline';
import { componentDetailType, LayoutState } from '../components/types/layout-designer-type';

export type PaneType = {
  id: string;
  children: string[];
  direction: Direction;
  componentDetail: componentDetailType
}

const defaultLayout: LayoutState = {
  panes: [
    {
      id: 'pane1',
      children: [],
      direction: 'vertical',
      componentDetail: null,
    },
  ],
  sizes: {},
  filter: null,
//   rowData: [],
//   columnState: [],
//   pivotMode: false,
//   columnDefs: [],
};


const layoutSlice = createSlice({
  name: 'layout',
  initialState: defaultLayout,
  reducers: {
    // Action to update the entire layout
    setLayoutToStore: (state, action: PayloadAction<LayoutState>) => {
        console.log("action.payload of layoutslice",action.payload);
      state.panes = action.payload.panes;
      state.sizes = action.payload.sizes;
      state.filter = action.payload.filter;
    },
  },
});

export const { setLayoutToStore } = layoutSlice.actions;

export default layoutSlice.reducer;
