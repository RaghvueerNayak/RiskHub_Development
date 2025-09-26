export type ApexChartType = "area" | "line" | "bar" | "scatter" | "radar" | "rangeArea" | "rangeBar" | "pie" | "donut" | "polarArea" | "radialBar" | "bubble" | "heatmap" | "candlestick" | "boxPlot" | "treemap";
export interface LineChartProps {
  isModuleHaveFilter?: boolean;
  moduleId?: string;
  moduleName?: string;
  paneId?: string;
  dataSource?: string;
  xAxisField?: string;
  yAxisField?: string;
  xAxisLabelFormat?: string;
  yAxisLabelFormat?: string;
  yAxisSeries1?: string;
  yAxisSeries2?: string;
  chartType: ApexChartType;
  chartTitle: string;
  yaxisTitle: string;
  xAxisTitle?: string;
  enableExport?: boolean;
  enableSwitchChartType?: boolean;
  enableFullScreen?: boolean;
  batchId?: string | number;
  date?: string;
  handleChartSwitch?: (
    moduleId: string,
    moduleName: string,
    paneId: string,
    chartType: string
  ) => void;
}

export interface PieChartProps{
    isModuleHaveFilter?: boolean;
    dataSource?: string;
    xAxisField?: string;
    yAxisField?: string;
    chartType: string;
    chartTitle:string;
    gridBtmPadding:number;
    startAngle:number | null;
    endAngle:number | null;
    enableExport?:boolean;
    enableSwitchChartType?:boolean;
    enableFullScreen?:boolean;
    batchId?: string | number;
    date?: string;
}
export interface RangeAreaChartProps {
    dataSource?: string;
    xAxisField?: string;
    yAxisField?: string;
    chartType: string;
    chartHeight:number;
    chartTitle:string;
    yaxisTitle:string;
    gridBtmPadding:number;
    switchTo?:string[];
    screenSize:number;
    batchId?: string | number;
    date?: string;
}
