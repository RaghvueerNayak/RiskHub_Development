import { ColDef } from "ag-grid-community";

export interface CommonGridProps {
  gridRefId,
  columnDefs: ColDef[];
  rowData: any[];
  onAdd?: () => void;
  onEdit?: (selectedRow: any) => void;
  onDelete?: (selectedRow: any) => void;
  onView?: (selectedRow: any) => void;
  enableAdd?: boolean;
  enableEdit?: boolean;
  enableDelete?: boolean;
  enableExport?: boolean;
  enableImport?: boolean;
  enableSearchBox: boolean;
  enableSave?:boolean;
  enableFullScreen?:boolean;
  enableSort?:boolean;
  enableFilter?: boolean;
  enablePagination?: boolean;
  enableResizable?:boolean;
  enableHeaderMenu?:boolean;
  loading?: boolean;
  moduleName?: string;
  containerId?: string;
  onImport?: (selectedRow: any, x: any) => void;
  onCopy?: (selectedRow: any) => void;
  rowSelection?:string;
  CopyColumn?:boolean;
  viewColumn?:boolean;
}