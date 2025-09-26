import { componentDetailType, Direction } from "./layout-designer-type";

export interface GridExampleProps {
  isModuleHaveFilter?: boolean;
  moduleName?: string;
  containerId?: string;
  dataSource?: string;
  enableAdd?: boolean;
  enableEdit?: boolean;
  enableDelete?: boolean;
  enableExcelExport?: boolean;
  enableJsonExport?: boolean;
  enableJsonImport?: boolean;
  enableSaveLayout?: boolean;
  enableSave?: boolean;
  enableSearch?: boolean;
  enableFullScreen?: boolean;
  enableSort?: boolean;
  enableResizable?: boolean;
  enableHeaderMenu?: boolean;
  enableFilter?: boolean;
  enablePagination?: boolean;
  gridHeight: number;
  screenSize: number;
  batchId?: string | number;
  date?: string;
  moduleId;
  ref?:any;
}
export type PivotPaneType = {
  id: string;
  children: string[];
  direction: Direction;
  componentDetail: componentDetailType;
};
export interface PivotLayoutState {
  panes: PivotPaneType[];
  sizes: { [key: string]: number[] };
  filter: {} | null;
  rowData: any[]; 
  columnState: any[]; 
  pivotMode: boolean;
  columnDefs: {
    field: string;
    rowGroup: boolean;
    enableRowGroup: boolean;
    pivot: boolean;
    enablePivot: boolean;
    aggFunc: string;
    enableValue: boolean;
  }[];
}
