import React, { useState, useEffect, useCallback, useRef } from "react";
import Split from "react-split";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./LayoutDesigner.css";
import { MuiButton } from "../../common/components/button/MuiButton";
import ConfigurePaneDialog from "./ConfigurePaneDialog";
import CardComponentFixed from "../../common/components/card/CardComponentFixed";
import ApexLineChart from "../../common/components/apexCharts/ApexLineChart";
import ApexRangeAreaChart from "../../common/components/apexCharts/ApexRangeAreaChart";
import ApexPieChart from "../../common/components/apexCharts/ApexPieChart";
import DataGrid from "../../common/components/agGrid/DataGrid";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import { arrayOfChartType } from "../../common/constant/chartConstants";
import HierarchicalGrid from "../../common/components/agGrid/HierarchicalGrid";
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  Radio,
  RadioGroup,
} from "@mui/material";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import PivotGrid  from "../pivot-grid/PivotGrid";
import { setLayoutToStore } from "../../slices/layoutSaveSlice";
import { ApexChartType } from "../../common/types/apexChartsType";
import { Direction, layoutDesignerType, LayoutState } from "../types/layout-designer-type";


const LayoutDesigner: React.FC<layoutDesignerType> = (props) => {
  const {
    handleSaveModule,
    setCurrentScreenName,
    isModuleAddOrUpdate,
    moduleId,
  } = props;
  const defaultLayout: LayoutState = {
    panes: [
      {
        id: "pane1",
        children: [],
        direction: "vertical",
        componentDetail: null,
      },
    ],
    sizes: {},
    filter: null,
  };

  const { containerDataSourceList } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );
  const { modulesDetail } = useSelector(
    (state: RootState) => state.dashboardLayout
  );
  const { lookupValues } = useSelector(
    (state: RootState) => state.lookupReference
  );

  const [layout, setLayout] = useState<LayoutState>(defaultLayout);
  const [selectedPane, setSelectedPane] = useState<string | null>(null);
  const [pivotData,setPivotData] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPageFilterDialogOpen, setIsPageFilterDialogOpen] =
    useState<boolean>(false);
  const [isPageFilterApplicable, setIsPageFilterApplicable] = useState<
    string | null
  >(null);
  const [dateFilter, setDateFilter] = useState<boolean>(false);
  const [batchFilter, setBatchFilter] = useState<boolean>(false);
  const [moduleFilterList, setModuleFilterList] = useState({
    Date: false,
    Batch_Id: false,
  });
  const dispatch = useDispatch<AppDispatch>();
  const childRef = useRef(null);

  // Load layout from localStorage on mount
  useEffect(() => {
    if (isModuleAddOrUpdate === "Edit" && moduleId != null) {
      try {
        const parsedLayout = JSON.parse(
          modulesDetail.find((module) => module.module_id === moduleId)?.layout
        );
        console.log("parsedLayout", parsedLayout);
        if (parsedLayout && parsedLayout.panes) {
          setLayout(parsedLayout);
        }
      } catch (error) {
        console.error("Error loading layout:", error);
      }
    }else  if (isModuleAddOrUpdate === "Copy") {
      try {
        const parsedLayout = JSON.parse(
          modulesDetail.find((module) => module.module_id === moduleId)?.layout
        );
        console.log("parsedLayout", parsedLayout);
        if (parsedLayout && parsedLayout.panes) {
          setLayout(parsedLayout);
        }
      } catch (error) {
        console.error("Error loading layout:", error);
      }
    }
  }, []);
 
  useEffect(() => {
    dispatch(setLayoutToStore(layout));
    console.log("layout",layout);
  }, [layout]);

  const splitPane = (id: string, direction: Direction) => {
    setLayout((prevLayout) => {
      if (!prevLayout.panes) return prevLayout;

      const newPaneId1 = `${id}-1`;
      const newPaneId2 = `${id}-2`;

      const newPanes = prevLayout.panes
        .map((pane) =>
          pane.id === id
            ? { ...pane, children: [newPaneId1, newPaneId2], direction }
            : pane
        )
        .concat(
          {
            id: newPaneId1,
            children: [],
            direction: "vertical",
            componentDetail: null,
          },
          {
            id: newPaneId2,
            children: [],
            direction: "vertical",
            componentDetail: null,
          }
        );

      return { ...prevLayout, panes: newPanes, sizes: { ...prevLayout.sizes } };
    });
  };

  const handleResize = (paneId: string, sizes: number[]) => {
    setLayout((prevLayout) => ({
      ...prevLayout,
      sizes: { ...prevLayout.sizes, [paneId]: sizes },
    }));
  };

  const deletePane = (id: string) => {
    if (id === "pane1") return;
    const pane = id.slice(0, id.length - 2);
    const pane1 = pane + "-1";
    const pane2 = pane + "-2";
    setLayout((prevLayout) => {
      const updatedPanes = prevLayout.panes.filter(
        (pane) =>
          pane.id.slice(0, id.length) !== pane1 &&
          pane.id.slice(0, id.length) !== pane2
      ).map((pane) => {
        if (pane.children.includes(id)) {
          return {
            ...pane, 
            children: []
          };
        }
         return pane; 
      });
console.log("updatedPanes",updatedPanes);
console.log("id",id);
      // updatedPanes.forEach((pane) => {
      //   if (pane.children.includes(id)) {
      //    pane.children = [];
      //   }
      // });

      const layoutSize = prevLayout.sizes;
      const updatedSize = Object.fromEntries(
        Object.entries(layoutSize).filter(
          ([key]) =>
            key.slice(0, id.length) !== pane1 &&
            key.slice(0, id.length) !== pane2
        )
      );
      return { ...prevLayout, panes: updatedPanes, sizes: updatedSize };
    });
  };

  // Open configure dialog
  const configurePane = (id: string) => {
    setSelectedPane(id);
    setIsDialogOpen(true);
  };

  // Save configuration data

  const saveConfiguration = useCallback(
    (paneId: string, configData: any) => {
      console.log("configData in Layout Designer", configData);
      setLayout((prevLayout) => {
        if (!prevLayout.panes) return prevLayout;

        const newPanes = prevLayout.panes.map((pane) =>
          pane.id === paneId ? { ...pane, componentDetail: configData } : pane
        );

        return {
          ...prevLayout,
          panes: newPanes,
          sizes: { ...prevLayout.sizes },
        };
      });
    },
    [layout, setLayout]
  );

  const renderPanes = (paneId: string) => {
    if (!layout.panes) return null; // Ensure panes exist before accessing

    const pane = layout.panes.find((p) => p.id === paneId);
    if (!pane) return null;

    if (pane.children.length === 0 && pane.componentDetail === null) {
      return (
        <>
          <div key={pane.id} className="pane-content">
            <MuiButton
              variant="contained"
              onClick={() => configurePane(pane.id)}
            >
              Configure
            </MuiButton>
            <MuiButton
              variant="contained"
              onClick={() => splitPane(pane.id, "horizontal")}
            >
              Split-H
            </MuiButton>
            <MuiButton
              variant="contained"
              onClick={() => splitPane(pane.id, "vertical")}
            >
              Split-V
            </MuiButton>
            {layout.panes.length > 1 && (
              <MuiButton
                variant="contained"
                onClick={() => deletePane(pane.id)}
              >
                Delete
              </MuiButton>
            )}
          </div>
        </>
      );
    }

    if (pane.children.length === 0 && pane.componentDetail != null) {
      const componentType = lookupValues.find(
        (val) =>
          val.lookupId === pane.componentDetail?.content &&
          val.lookupCategory === "Component Type"
      )?.lookupValue;

      const chartTypeValue = lookupValues.find(
        (val) => val.lookupId === pane.componentDetail?.chartType
      )?.lookupValue;

      const chartTypeToBeUsed = arrayOfChartType.find(
        (chartType) => chartType.toLowerCase() === chartTypeValue?.toLowerCase()
      );
      console.log("renderPanes Called", pane.componentDetail?.xAxisTitle);
      return (
        <>
          <div
            style={{
              height: "100%",
              width: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", justifyContent: "right",marginTop:"4px",marginRight:"4px"}}>
            {layout.panes.length > 1 && (
              <MuiButton
                variant="contained"
                onClick={() => deletePane(pane.id)}
                sx={{marginRight:"4px"}}
              >
                Delete
              </MuiButton>
            )}
              <MuiButton
                variant="contained"
                onClick={() => configurePane(pane.id)}
              >
                Configure
              </MuiButton>
            </div>
            <div style={{ flexGrow: 1, width: "100%" }}>
              {pane.componentDetail != null && componentType === "Card" ? (
                <CardComponentFixed
                  noOfCards={Number(pane.componentDetail?.noOfCards)}
                />
              ) : pane.componentDetail != null &&
                componentType === "Axis Chart" ? (
                <ApexLineChart
                  dataSource={String(pane.componentDetail?.dataSource)}
                  xAxisField={pane.componentDetail?.xAxisField}
                  yAxisField={pane.componentDetail?.yAxisField}
                  xAxisLabelFormat={pane.componentDetail?.xAxisLabelFormat}
                  yAxisLabelFormat={pane.componentDetail?.yAxisLabelFormat}
                  yAxisSeries1={pane.componentDetail?.yAxisSeries1}
                  yAxisSeries2={pane.componentDetail?.yAxisSeries2}
                  chartType={chartTypeToBeUsed as ApexChartType}
                  chartTitle={pane.componentDetail?.chartTitle}
                  xAxisTitle={pane.componentDetail?.xAxisTitle}
                  yaxisTitle={pane.componentDetail?.yAxisTitle}
                  enableExport={pane.componentDetail?.enableExport}
                  enableFullScreen={pane.componentDetail?.enableFullScreen}
                  enableSwitchChartType={
                    pane.componentDetail?.enableChartSwitch
                  }
                />
              ) : pane.componentDetail != null &&
                componentType === "Chart" &&
                ["rangeArea", "rangeBar"].includes(chartTypeToBeUsed) ? (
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
              ) : pane.componentDetail != null && componentType === "Pivot" ? (
                <PivotGrid
                  //handleModuleLayoutSave={handleModuleLayoutSave}
                  ref={childRef}
                  moduleName={""}
                  moduleId={moduleId}
                  containerId={pane.id}
                  dataSource={String(pane.componentDetail?.dataSource)}
                  enableAdd={pane.componentDetail?.enableAdd}
                  enableEdit={pane.componentDetail?.enableEdit}
                  enableDelete={pane.componentDetail?.enableDelete}
                  enableSearch={pane.componentDetail?.enableSearchBox}
                  gridHeight={0}
                  screenSize={0}
                  enableFilter={pane.componentDetail?.enableFilter}
                  enableFullScreen={pane.componentDetail?.enableFullScreen}
                  enablePagination={pane.componentDetail?.enablePagination}
                  enableSave={pane.componentDetail?.enableSave}
                  enableSort={pane.componentDetail?.enableSort}
                  enableResizable={pane.componentDetail?.enableResizable}
                  enableHeaderMenu={pane.componentDetail?.enableHeaderMenu}
                  enableExcelExport={pane.componentDetail?.enableExcelExport}
                  enableSaveLayout={false}
                  enableJsonExport={pane.componentDetail?.enableJsonExport}
                  enableJsonImport={pane.componentDetail?.enableJsonImport}
                />
              ) : pane.componentDetail != null &&
                componentType === "NonAxis Chart" ? (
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
                  enableSwitchChartType={
                    pane.componentDetail?.enableChartSwitch
                  }
                />
              ) : pane.componentDetail != null && componentType === "Grid" ? (
                <DataGrid
                  moduleName={""}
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
              ) : pane.componentDetail != null &&
                componentType === "Hierarchical Grid" ? (
                <HierarchicalGrid
                  dataSource={pane.componentDetail?.dataSource}
                  gridTitle={pane.componentDetail?.gridTitle}
                  noOfLevel={pane.componentDetail?.noOfLevel}
                  level1Key={pane.componentDetail?.level1Key}
                  level2Key={pane.componentDetail?.level2Key}
                  level3Key={pane.componentDetail?.level3Key}
                />
              ) : null}
            </div>
          </div>
        </>
      );
    }

    return (
      <Split
        className={`split-container ${pane.direction}`}
        direction={pane.direction}
        sizes={layout.sizes[paneId] || [50, 50]} // Load saved sizes
        minSize={50}
        gutterSize={4}
        style={{ display: "flex", height: "100%", width: "100%"}}
        onDragEnd={(sizes) => handleResize(paneId, sizes)} // Save sizes on resize
      >
        {pane.children.map((childId) => (
          <div key={childId} style={{ height: "100%", width: "100%"}}> 
          {/* minWidth:"fit-content", minHeight:"fit-content"  */}
            {renderPanes(childId)}
          </div>
        ))}
      </Split>
    );
  };

  const handleModuleLayoutSave = () => {
    console.log("ref.current",childRef);
    if (childRef.current) {
      const dataFrmChild = childRef.current.getData(); // Call the child's method
      setPivotData(dataFrmChild)
    }
    var dateFilter = false;
    var batchIdFilter = false;
    console.log("layout pane save layout", layout);
    layout.panes
      .filter((pane) => pane.componentDetail != null)
      .forEach((pane) => {
        const ds = containerDataSourceList?.find(
          (ds) => ds.datasource_id === pane.componentDetail.dataSource
        );
        console.log("ds of pane save layout", ds);
        if (!ds?.columns) {
          console.warn(
            "No columns found for dataSource:",
            pane.componentDetail.dataSource
          );
          return;
        }

        const dsColumn = JSON.parse(ds.columns);
        const columns = dsColumn[0]?.columns || [];
console.log("columns",columns);
        const matchedDateColumn = columns.find(
          (col) => col.columnname === "date"
        );
        const matchedBatchIdColumn = columns.find(
          (col) => col.columnname === "batch_id"
        );

        // Set filters based on column presence
        dateFilter = true//Boolean(matchedDateColumn);
        batchIdFilter =true //Boolean(matchedBatchIdColumn); ---neeed to change hardcoding from here
      });
      console.log('dateFilter batchIdFilter',dateFilter,batchIdFilter,dateFilter || batchIdFilter);
    if (dateFilter || batchIdFilter) {
      setDateFilter(dateFilter);
      setBatchFilter(batchIdFilter); // need to hardcore(true) , when batch id added to db
      setIsPageFilterDialogOpen(true);
      console.log('datid filter outside');
      
    } else {
      console.log('pivot outside');
      if (!pivotData) {
        console.log('pivot inside')
        handleSaveModule(layout);
      } else {
         console.log('without pivot')
         console.log("pivotData",pivotData);
         const updatedLayout = {
          ...layout,
          pivotData,
        };
         handleSaveModule(updatedLayout);
       }
    }
  };
const handleModuleLayoutReset=()=>{
  setLayout(defaultLayout);
}
  const handleApplyPageFilterYNChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setIsPageFilterApplicable((event.target as HTMLInputElement).value);
  };
  const handleChooseFilterOnChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.name === "Date")
      setModuleFilterList({ ...moduleFilterList, Date: event.target.checked });
    if (event.target.name === "Batch Id")
      setModuleFilterList({
        ...moduleFilterList,
        Batch_Id: event.target.checked,
      });
  };
  const handlePageFilterDetailsSave = () => {
    //console.log("isPageFilterApplicable",isPageFilterApplicable);
    if (isPageFilterApplicable === null) {
      console.log("isPageFilterApplicable not selected yet");
      return;
    }

    // Check if filters are required but not selected
    const filtersRequired = isPageFilterApplicable !== "No";
    const noFiltersSelected =
      !moduleFilterList.Date && !moduleFilterList.Batch_Id;

    if (filtersRequired && noFiltersSelected) {
      console.log("Please select at least one filter.");
      return;
    }

    // Proceed with saving the module
    
    if (!pivotData) {
      console.log('without pivot')
      handleSaveModule({
        ...layout,
        filter: filtersRequired ? moduleFilterList : null,
      });
    } else {
       console.log('with pivot')
       console.log("pivotData",pivotData);
       const updatedLayout = {
        ...layout,
        pivotData,
      };
       handleSaveModule({
        ...updatedLayout,
        filter: filtersRequired ? moduleFilterList : null,
      });
     }

    setIsPageFilterDialogOpen(false);
  };
  return (
    <>
      <div className="layout-designer">{renderPanes("pane1")}</div>
      <div
        style={{
          //position:'fixed', bottom:'10px', right:'10px',
          display: "flex",
          justifyContent: "right",
          margin: "0px 10px 5px 0px",
          gap: 3,
        }}
      >
        <MuiButton
          variant="contained"
          onClick={handleModuleLayoutReset}
        >
          Reset
        </MuiButton>
        <MuiButton
          variant="contained"
          onClick={() => setCurrentScreenName("Module")}
        >
          Back
        </MuiButton>
        <MuiButton variant="contained" onClick={handleModuleLayoutSave}>
          Save Layout
        </MuiButton>
      </div>
      {/* Configuration Dialog */}
      <ConfigurePaneDialog
        open={isDialogOpen}
        paneId={selectedPane}
        paneDetail={layout.panes.find((pane) => pane.id === selectedPane)}
        onClose={() => setIsDialogOpen(false)}
        onSave={saveConfiguration}
      />
      <Dialog
        open={isPageFilterDialogOpen}
        onClose={() => {
          setIsPageFilterDialogOpen(false);
        }}
        sx={{
          "& .MuiDialog-paper": {
            width: "450px",
            height: "300px",
            maxWidth: "1600px",
          },
        }}
      >
        <DialogTitle>Page Filter</DialogTitle>
        <DialogContent>
          <MuiTypography variant="body2">
            Do you want to apply page filter to the module ?
          </MuiTypography>
          <FormControl>
            <RadioGroup
              row
              value={isPageFilterApplicable}
              onChange={handleApplyPageFilterYNChange}
            >
              <FormControlLabel
                value="Yes"
                control={<Radio size="small" />}
                label="Yes"
              />
              <FormControlLabel
                value="No"
                control={<Radio size="small" />}
                label="No"
              />
            </RadioGroup>
          </FormControl>
          {isPageFilterApplicable === "Yes" && (
            <FormGroup>
              {dateFilter && (
                <FormControlLabel
                  control={
                    <Checkbox
                      name="Date"
                      size="small"
                      onChange={handleChooseFilterOnChange}
                    />
                  }
                  label="Date"
                />
              )}
              {batchFilter && (
                <FormControlLabel
                  control={
                    <Checkbox
                      name="Batch Id"
                      size="small"
                      onChange={handleChooseFilterOnChange}
                    />
                  }
                  label="Batch Id"
                />
              )}
            </FormGroup>
          )}
        </DialogContent>
        <DialogActions>
          <MuiButton
            onClick={() => {
              setIsPageFilterDialogOpen(false);
            }}
            sx={{ width: 70, height: 25, fontSize: 11 }}
          >
            Cancel
          </MuiButton>
          <MuiButton
            type="submit"
            sx={{ width: 70, height: 25, fontSize: 11 }}
            onClick={handlePageFilterDetailsSave}
          >
            Save
          </MuiButton>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default LayoutDesigner;
