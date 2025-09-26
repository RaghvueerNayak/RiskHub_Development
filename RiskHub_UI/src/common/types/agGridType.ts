
export interface FormFieldType {
  id: string;
  label: string;
  type: string;
  rules: {
    required?: string;
    minLength?: {
      value: number;
      message: string;
    };
    maxLength?: {
      value: number;
      message: string;
    };
    pattern?: {
      value: RegExp;
      message: string;
    };
    validate?: (value: string) => boolean | string;
  };
  helpText: string;
  visible: boolean;
  selectValues: string[];
}

export interface DataGridProps {
  isModuleHaveFilter?: boolean;
  moduleName?: string;
  containerId?: string;
  dataSource?: string;
  enableAdd?: boolean;
  enableEdit?: boolean;
  enableDelete?: boolean;
  enableExport?: boolean;
  enableImport?: boolean;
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
}
export type SnackbarColor = "error" | "success" | "info" | "warning";

export type HierarchicalGridType = {
  isModuleHaveFilter?: boolean;
  dataSource: number;
  noOfLevel: number;
  level1Key: string | null;
  level2Key: string | null;
  level3Key: string | null;
  enableFullScreen?: boolean;
  enableExport?: boolean;
  batchId?: string | number;
  date?: string;
  gridTitle?:string
}