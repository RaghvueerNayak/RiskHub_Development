import * as Yup from "yup";

export type char = "area" | "line" | "bar" | "scatter" | "radar" | "rangeArea" | "rangeBar" | "pie" | "donut" | "polarArea" | "radialBar" | "bubble" | "heatmap" | "candlestick" | "boxPlot" | "treemap";

export type rowColCountType = {
    rowName:string,
    colCount:number | null,
    rules: Object,
    containerDetails: Object[],
    rowHeight:number | null
}
export type componentType = {
    chartType?: number | null,
    switchTo?:string[],
    xAxisField?:string | null,
    yAxisField?:string | null,
    yAxisSeries1?:string|null,
    yAxisSeries2?:string|null,
    chartTitle?:string | null,
    yAxisTitle?:string | null,
    gridBtmPadding?:number | null,

    noOfCards?: number | null,
    selectField?: string | null,

    selectColumns?:any[],
    addIcon?:number | null,
    editIcon?:number | null,
    deleteIcon?:number | null,
    saveIcon?:number | null,
    searchBox?:number | null,

}
export type layoutType = {
    name: String,
    xs: number,
    sm: number,
    md: number,
    lg: number,
    isVisible: boolean,
    content?: "Card" | "Chart" | "Grid" | null,
    dataSource?: string,
    height?:number,
    component?:componentType,
}

export type moduleInfoObjType = {
    moduleId?: number | null,
    moduleName?: string | null,
    userFriendlyName?: string| null,
    screenTitle?: string | null,
    screenSubTitle?: string | null,
    screenTitleIcon?: string | null,
    screenSequence?: number | null,
    moduleType?: number | null,
    supportedSecurity?: number | null
}

export type modulesDetailForGridType = {
    moduleId : number,
    moduleName : string,
    userFriendlyName: string,
    screenTitle: string,
    screenSubtitle: string,
    screenTitleIcon: string,
    screenSequence: number,
    moduleType: string,
    supportedSecurity: string,
} 
export interface ContainerDetailsFieldConfig {
    id: string;
    label: string;
    type: string; 
    minNumberToEnter?: number;
    maxNumberToEnter?: number;
    isConditionalRule: boolean;
    rule: Yup.StringSchema; 
    conditionalRule: Yup.StringSchema; 
    selectValues: any[];  
    labelGridSize: number;
    fieldGridSize: number;
    content: string | null;
    isTemplate: boolean;
}

export interface ContainerDetailsFormProps {
    selectedContainer: string | null;
    isTemplateInUsed: boolean;
}

export interface dashboardLayoutTemplateProps {
    handleConfigureCardClick: (cardDet: any) => void;
}


