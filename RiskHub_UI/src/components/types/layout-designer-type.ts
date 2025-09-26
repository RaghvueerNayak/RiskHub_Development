import * as Yup from "yup";

export interface ConfigurePaneDialogProps {
  open: boolean;
  paneId: string | null;
  paneDetail: PaneType | null;
  onClose: () => void;
  onSave: (paneId: string, config: any) => void;
}

export interface ContainerDetailsFieldConfig {
  id: string;
  label: string;
  type: string;
  minNumberToEnter?: number;
  maxNumberToEnter?: number;
  isConditionalRule: boolean;
  rule: // Updated to allow multiple schema types
  | Yup.StringSchema
    | Yup.BooleanSchema
    | Yup.NumberSchema // Add this if you have numeric validation rules
    | Yup.DateSchema // Add this if you have date validation rules
    // For maximum flexibility if you might have other or custom Yup schema types:
    | Yup.MixedSchema; // Yup.MixedSchema is a general base for many schemas
  // Or Yup.AnySchema could also be considered.
  conditionalRule: // This should also be updated similarly
  | Yup.StringSchema
    | Yup.BooleanSchema
    | Yup.NumberSchema
    | Yup.DateSchema
    | Yup.MixedSchema; // As conditionalRule can also return different schema types via .when()
  selectValues: any[];
  labelGridSize: number;
  fieldGridSize: number;
  content: string[] | null;
  isTemplate?: boolean;
}

export type Direction = "horizontal" | "vertical";


export type componentDetailType = {
  enableAdd: boolean | null;
  chartTitle: string | null;
  gridTitle: string | null;
  xAxisField: string | null;
  yAxisField: string | null;
  xAxisLabelFormat:string | null;
  yAxisLabelFormat:string | null;
  yAxisSeries1:string|null;
  yAxisSeries2:string|null;
  chartType: number | null;
  content: number | number | null;
  enableDelete: boolean | null;
  enableEdit: boolean | null;
  gridBtmPadding: number | null;
  noOfCards: number | string | null;
  enableSave: boolean | null;
  enableSearchBox: boolean | null;
  dataSource: number | null;
  yAxisTitle: string | null;
  xAxisTitle: string | null;
  enableImport: boolean | null;
  enableSort: boolean | null;
  enableFilter: boolean | null;
  enablePagination: boolean | null;
  enableExport: boolean | null;
  enableSaveLayout: boolean | null;
  enableResizable: boolean | null;
  enableHeaderMenu: boolean | null;
  enableFullScreen: boolean | null;
  enableChartSwitch: boolean | null;
  startAngle: number | null;
  endAngle: number | null;
  noOfLevel?: number | null;
  level1Key: string | null;
  level2Key: string | null;
  level3Key: string | null;
  enableJsonImport: boolean | null;
  enableJsonExport: boolean | null;
  enableExcelExport: boolean | null;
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
  filter: {} | null;
}

export type layoutDesignerType = {
  handleSaveModule: (layout: any) => void;
  setCurrentScreenName: React.Dispatch<React.SetStateAction<string>>;
  isModuleAddOrUpdate: string;
  moduleId: number | string | null;
};

export type moduleDetailForm = {
    [key: string]: string;
};

export type moduleFormType = {
    isModuleAddOrUpdate: string;
    setCreateModule: React.Dispatch<React.SetStateAction<boolean>>;
    selectedRow: object | null;
}

