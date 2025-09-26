import React, { useState, useEffect, useCallback } from "react";
import Split from "react-split";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./ModuleRenderer.css";
import CardComponentFixed from "../../common/components/card/CardComponentFixed";
import ApexLineChart from "../../common/components/apexCharts/ApexLineChart";
import ApexRangeAreaChart from "../../common/components/apexCharts/ApexRangeAreaChart";
import ApexPieChart from "../../common/components/apexCharts/ApexPieChart";
import GridExample from "../../common/components/agGrid/DataGrid";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { arrayOfChartType } from "../../common/constant/chartConstants";
import {editModuleDetail, getModulesDetail, updateEditModuleDetailVar } from "../../slices/dashboardLayoutSlice";
import CustomizedSnackbar, { snackbarBgColorType } from "../../common/components/snackbar/CustomizedSnackbar";
import HierarchicalGrid from "../../common/components/agGrid/HierarchicalGrid";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import dayjs, { Dayjs } from 'dayjs';
import {getDateInYYYYMMDD} from '../../common/utilities/dateTimeHelper';
import { ApexChartType } from "../../common/types/apexChartsType";
import { LayoutState, PaneType } from "../types/module-render-type";

const RiskHubDashboard: React.FC = () => {

  const dispatch = useDispatch<AppDispatch>();
  const {modulesDetail, editModuleDetailLoading, editModuleDetailSuccess} = useSelector((state:RootState) => state.dashboardLayout);
  const {lookupValues} = useSelector((state:RootState)=> state.lookupReference);

  const [layout, setLayout] = useState<LayoutState>(
    JSON.parse(
      modulesDetail.find((detail)=>detail.module_id===34 && detail.module_name==='RiskHub Dashboard')?.layout
    )
  );
  const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();
  const [selectedDate, setSelectedDate] = useState<any>(null);
 

  useEffect(() => {
    const moduleData = 
        modulesDetail.find((detail)=>detail.module_id===34 && detail.module_name==='RiskHub Dashboard');
    const newLayout = moduleData?.layout;

    if (newLayout) {
      try {
        const parsedLayout = JSON.parse(newLayout);
        if (parsedLayout && parsedLayout.panes) {
          setLayout(parsedLayout);
        }
      } catch (error) {
        console.error("Error loading layout:", error);
      }
    }
  },[]);
  useEffect(()=>{
      if(editModuleDetailSuccess && !editModuleDetailLoading)
      {
          setSnackbarBgcolor('#CCF7CF');
          setIsSnackbarOpen(true);
          dispatch(getModulesDetail());
          dispatch(updateEditModuleDetailVar());
      }
  },[editModuleDetailSuccess])


  const handleChartSwitch = useCallback(
    (moduleId: string, moduleName: string, paneId: string, chartType: string) => 
  {
    const chartTypeId = lookupValues.find(
      (val)=>
          (val.lookupValue).toLowerCase()===chartType.toLowerCase()
          && val.lookupCategory==='Chart Type'
    )?.lookupId;

    const newPane: PaneType[] = layout.panes.map(
        (pane)=>
          pane.id===paneId ? {...pane, componentDetail:{...pane.componentDetail, chartType:chartTypeId}} : pane
    );
    const newLayout: LayoutState = {
      panes:newPane,
      sizes:layout.sizes
    }
    const moduleToUpdate = modulesDetail.find(
        (detail)=>
          detail.module_id===Number(moduleId) && detail.module_name===moduleName
    );

    if (!moduleToUpdate) {
      console.error("Module not found:", moduleId, moduleName);
      return;
    }

    dispatch(
      editModuleDetail(
        {moduleDetail: {...moduleToUpdate, layout:JSON.stringify(newLayout)}, 
        moduleID:moduleToUpdate.module_id}
      )
    );
    setSnackbarMessage("Chart Type is updated successfully.")
  },[lookupValues, layout, modulesDetail])

  const handleSnackbarClose = useCallback(()=>{
    setIsSnackbarOpen(false);
  },[]);

  const renderPanes = (paneId: string) => {
    if (!layout.panes) return null;

    const pane = layout.panes.find((p) => p.id === paneId);
    if (!pane) return null;

    if (pane.children.length === 0 && pane.componentDetail===null){
        return;
    }
    if (pane.children.length === 0 && pane.componentDetail!=null) {
      const componentType = lookupValues.find(
        (val)=>
            val.lookupId===pane.componentDetail?.content 
            && val.lookupCategory==='Component Type'
        )?.lookupValue;

      const chartTypeValue = lookupValues.find(
        (val)=>
            val.lookupId===pane.componentDetail?.chartType
        )?.lookupValue;

      const chartTypeToBeUsed = arrayOfChartType.find(
        (chartType)=>
            chartType.toLowerCase()===chartTypeValue?.toLowerCase()
        );
      return (
        <>
            <div style={{ height:'99.5%',width: '100%' }} className="mohit">
              {
                pane.componentDetail != null && componentType==='Card'?
                <CardComponentFixed 
                  effDate={selectedDate!=null ? getDateInYYYYMMDD(selectedDate['$d']) : null}
                  noOfCards={Number(pane.componentDetail?.noOfCards)}
                />
                :
                pane.componentDetail != null && componentType==='Axis Chart'
                ?
                <ApexLineChart
                    moduleId={'34'}
                    moduleName={'RiskHub Dashboard'} 
                    paneId={pane.id}
                    dataSource={String(pane.componentDetail?.dataSource)} 
                    xAxisField={pane.componentDetail?.xAxisField}  
                    yAxisField={pane.componentDetail?.yAxisField}  
                    chartType={chartTypeToBeUsed as ApexChartType} 
                    chartTitle={pane.componentDetail?.chartTitle}
                    xAxisTitle={pane.componentDetail?.xAxisTitle}
                    yaxisTitle={pane.componentDetail?.yAxisTitle}
                    enableExport={pane.componentDetail?.enableExport}
                    enableFullScreen={pane.componentDetail?.enableFullScreen}
                    enableSwitchChartType={pane.componentDetail?.enableChartSwitch}
                    handleChartSwitch={handleChartSwitch}
                />
                :
                pane.componentDetail != null && componentType==='Chart' &&  ['rangeArea','rangeBar'].includes(chartTypeToBeUsed)
                ?
                <ApexRangeAreaChart 
                    dataSource={String(pane.componentDetail?.dataSource)} 
                    xAxisField={pane.componentDetail?.xAxisField}  
                    yAxisField={pane.componentDetail?.yAxisField}  
                    chartType={chartTypeToBeUsed as ApexChartType} 
                    chartHeight={0} 
                    chartTitle={pane.componentDetail?.chartTitle}
                    yaxisTitle={pane.componentDetail?.yAxisTitle} 
                    gridBtmPadding={pane.componentDetail?.gridBtmPadding}
                    screenSize={0}
                />
                :
                pane.componentDetail != null && componentType==='NonAxis Chart'
                ?
                <ApexPieChart 
                  dataSource={String(pane.componentDetail?.dataSource)} 
                  xAxisField={pane.componentDetail?.xAxisField}  
                  yAxisField={pane.componentDetail?.yAxisField}  
                  chartType={chartTypeToBeUsed as ApexChartType}
                  chartTitle={pane.componentDetail?.chartTitle}
                  gridBtmPadding={pane.componentDetail?.gridBtmPadding}
                  startAngle={pane.componentDetail?.startAngle}
                  endAngle={pane.componentDetail?.endAngle}
                  enableExport={pane.componentDetail?.enableExport}
                  enableFullScreen={pane.componentDetail?.enableFullScreen}
                  enableSwitchChartType={pane.componentDetail?.enableChartSwitch}
                />
                :
                pane.componentDetail != null && componentType==='Grid'
                ? 
                <GridExample 
                  moduleName={'RiskHub Dashboard'}
                  containerId={pane.id}
                  dataSource={String(pane.componentDetail?.dataSource)} 
                  enableAdd={pane.componentDetail?.enableAdd} 
                  enableEdit={pane.componentDetail?.enableEdit} 
                  enableDelete={pane.componentDetail?.enableDelete} 
                  enableExport={pane.componentDetail?.enableExport} 
                  enableSearch={pane.componentDetail?.enableSearchBox} 
                  gridHeight={0} 
                  screenSize={0}
                  enableFilter={pane.componentDetail?.enableFilter}
                  enableFullScreen={pane.componentDetail?.enableFullScreen}  
                  enableImport={pane.componentDetail?.enableImport} 
                  enablePagination={pane.componentDetail?.enablePagination} 
                  enableSave={pane.componentDetail?.enableSave} 
                  enableSort={pane.componentDetail?.enableSort} 
                  enableResizable={pane.componentDetail?.enableResizable} 
                  enableHeaderMenu={pane.componentDetail?.enableHeaderMenu}
                />
                :
                pane.componentDetail != null && componentType==='Hierarchical Grid' ?
                <HierarchicalGrid
                  dataSource={pane.componentDetail?.dataSource}
                  enableExport={pane.componentDetail?.enableExport}
                  enableFullScreen={pane.componentDetail?.enableFullScreen}
                  noOfLevel={pane.componentDetail?.noOfLevel}
                  level1Key={pane.componentDetail?.level1Key}
                  level2Key={pane.componentDetail?.level2Key}
                  level3Key={pane.componentDetail?.level3Key}
                />
                :
                null
              }
            </div>
        </>
      );
    }


    return (
      <Split
        key={'RiskHub Dashboard'}
        className={`split-containerVH ${pane.direction}`}
        direction={pane.direction}
        sizes={layout.sizes[paneId] || [50, 50]} // Load saved sizes
        minSize={50}
        gutterSize={0}
        dragInterval={Infinity}
        snapOffset={0}
        style={{ display: "flex", height: "100%", width: "100%" }}
      >
        {pane.children.map((childId) => (
          <>
          <div key={'RiskHub Dashboard'+childId} 
            style={{ height: "100%", width: "100%" }}
          >
            {renderPanes(childId)}
          </div>
          </>
        ))}
      </Split>
    );
  };

  console.log("module renderer layout", layout);
  return (
    <>
      <div>
        <div style={{display:'flex', marginLeft:'2px'}}>
          <MuiTypography variant="body1" sx={{display:'flex', alignItems:'center', paddingRight:'5px'}}>
              Select Date
          </MuiTypography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DesktopDatePicker
                value={dayjs(selectedDate)} 
                onChange={(date: Dayjs | null) => {
                  console.log("Selected Date from component-", dayjs(date),getDateInYYYYMMDD(date['$d']));
                  setSelectedDate(date); 
                }}
                slotProps={{
                textField: {
                    size: "small",
                    margin: "dense",
                    sx: {
                    '& .MuiOutlinedInput-root': {
                        height: '25px', 
                        fontSize: '0.875rem',
                        borderColor: '#000000'
                    },
                    '& .MuiFormHelperText-root':{
                        marginLeft:'0px !important'
                    }
                    },
                },
                }}
            />
          </LocalizationProvider>
        </div>
      </div>
      <div className="module-renderer">
        {renderPanes("pane1")}
      </div>
      <CustomizedSnackbar 
          open={isSnackbarOpen} 
          bgColor={snackbarBgcolor}
          message={snackbarMessage}
          handleClose={handleSnackbarClose}
      />
    </>
  );
};

export default RiskHubDashboard;
