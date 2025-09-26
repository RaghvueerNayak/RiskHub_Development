import { componentDetailType } from "./layout-designer-type";

export type Direction = "horizontal" | "vertical";

export type modulePageFilterForm = {
  date: string;
  batch_id: string;
};

export type PaneType = {
  id: string;
  children: string[];
  direction: Direction;
  componentDetail: componentDetailType;
};

export interface LayoutState {
  panes: PaneType[];
  sizes: { [key: string]: number[] };
  filter?: object | null;
}


