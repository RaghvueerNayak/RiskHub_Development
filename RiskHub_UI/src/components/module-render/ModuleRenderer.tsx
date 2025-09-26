import { Select } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";
import React, { useCallback, useEffect, useState } from "react";
import "react-grid-layout/css/styles.css";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import "react-resizable/css/styles.css";
import { useParams } from "react-router-dom";
import Split from "react-split";
import GridExample from "../../common/components/agGrid/DataGrid";
import HierarchicalGrid from "../../common/components/agGrid/HierarchicalGrid";
import ApexLineChart from "../../common/components/apexCharts/ApexLineChart";
import ApexPieChart from "../../common/components/apexCharts/ApexPieChart";
import ApexRangeAreaChart from "../../common/components/apexCharts/ApexRangeAreaChart";
import { MuiButton } from "../../common/components/button/MuiButton";
import CardComponentFixed from "../../common/components/card/CardComponentFixed";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import CustomizedSnackbar, {
  snackbarBgColorType,
} from "../../common/components/snackbar/CustomizedSnackbar";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import { arrayOfChartType } from "../../common/constant/chartConstants";
import { ApexChartType } from "../../common/types/apexChartsType";
import {
  editModuleDetail,
  getModulesDetail,
  updateEditModuleDetailVar,
} from "../../slices/dashboardLayoutSlice";
import { AppDispatch, RootState } from "../../store/store";
import PivotGrid from "../pivot-grid/PivotGrid";
import { LayoutState, modulePageFilterForm, PaneType } from "../types/module-render-type";
import "./ModuleRenderer.css";

const ModuleRenderer: React.FC = () => {
  const { moduleId, moduleName } = useParams();
  const dispatch = useDispatch<AppDispatch>();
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

  const { modulesDetail, editModuleDetailLoading, editModuleDetailSuccess } =
    useSelector((state: RootState) => state.dashboardLayout);
  const { lookupValues } = useSelector(
    (state: RootState) => state.lookupReference
  );

  const [layout, setLayout] = useState<LayoutState>(
    JSON.parse(
      modulesDetail.find(
        (detail) =>
          detail.module_id === Number(moduleId) &&
          detail.module_name === moduleName
      )?.layout
    )
  );
  const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();
  const [isModuleHaveFilter, setIsModuleHaveFilter] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<any>();
  const [selectedBatchId, setSelectedBatchId] = useState<any>();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<modulePageFilterForm>();
  useEffect(() => {
    const moduleData = modulesDetail.find(
      (detail) =>
        detail.module_id === Number(moduleId) &&
        detail.module_name === moduleName
    );
    const newLayout = moduleData?.layout;

    if (newLayout) {
      try {
        const parsedLayout = JSON.parse(newLayout);
        if (parsedLayout && parsedLayout.panes) {
          setIsModuleHaveFilter(
            parsedLayout.filter !== undefined && parsedLayout.filter !== null
          );
          console.log("parsedLayout", parsedLayout);
          setLayout(parsedLayout);
        }
      } catch (error) {
        console.error("Error loading layout:", error);
      }
    }
  }, [moduleId, moduleName]);
  useEffect(() => {
    if (editModuleDetailSuccess && !editModuleDetailLoading) {
      dispatch(getModulesDetail());
      dispatch(updateEditModuleDetailVar());
    }
  }, [editModuleDetailSuccess]);

  const handleChartSwitch = useCallback(
    (
      moduleId: string,
      moduleName: string,
      paneId: string,
      chartType: string
    ) => {
      const chartTypeId = lookupValues.find(
        (val) =>
          val.lookupValue.toLowerCase() === chartType.toLowerCase() &&
          val.lookupCategory === "Chart Type"
      )?.lookupId;

      const newPane: PaneType[] = layout.panes.map((pane) =>
        pane.id === paneId
          ? {
              ...pane,
              componentDetail: {
                ...pane.componentDetail,
                chartType: chartTypeId,
              },
            }
          : pane
      );
      const newLayout: LayoutState = {
        panes: newPane,
        sizes: layout.sizes,
        filter: layout.filter,
      };
      const moduleToUpdate = modulesDetail.find(
        (detail) =>
          detail.module_id === Number(moduleId) &&
          detail.module_name === moduleName
      );

      if (!moduleToUpdate) {
        console.error("Module not found:", moduleId, moduleName);
        return;
      }

      dispatch(
        editModuleDetail({
          moduleDetail: {
            ...moduleToUpdate,
            layout: JSON.stringify(newLayout),
          },
          moduleID: moduleToUpdate.module_id,
        })
      );
      setSnackbarMessage("Chart Type is updated successfully.");
    },
    [lookupValues, layout, modulesDetail]
  );

  const handleSnackbarClose = useCallback(() => {
    console.log("module renderer snackbar");
    setIsSnackbarOpen(false);
  }, []);

  const handleApplyFilter = async (filterValue: modulePageFilterForm) => {
    console.log("handleApplyFilter", filterValue);
    console.log("layout", layout);
    setSelectedBatchId(filterValue.batch_id);
    setSelectedDate(dayjs(filterValue.date).format('YYYY-MM-DD'));
  };

  const renderPanes = (paneId: string) => {
    if (!layout.panes) return null; // Ensure panes exist before accessing

    const pane = layout.panes.find((p) => p.id === paneId);
    if (!pane) return null;

    if (pane.children.length === 0 && pane.componentDetail === null) {
      return;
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
      return (
        <>
          {/* <div style={{height:'100%', width:'100%', display: 'flex', flexDirection: 'column' }}> */}
          <div style={{ height: "99.5%", width: "100%" }}>
            {pane.componentDetail != null && componentType === "Card" ? (
              <CardComponentFixed
                isModuleHaveFilter={isModuleHaveFilter}
                noOfCards={Number(pane.componentDetail?.noOfCards)}
                effDate={selectedDate}
                batchId={selectedBatchId}
              />
            ) : pane.componentDetail != null &&
              componentType === "Axis Chart" ? (
              <ApexLineChart
                isModuleHaveFilter={isModuleHaveFilter}
                moduleId={moduleId}
                moduleName={moduleName}
                paneId={pane.id}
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
                enableSwitchChartType={pane.componentDetail?.enableChartSwitch}
                date={selectedDate}
                batchId={selectedBatchId}
                handleChartSwitch={handleChartSwitch}
              />
            ) : componentType === "Pivot" ? (
              <PivotGrid
                moduleId={moduleId}
                isModuleHaveFilter={isModuleHaveFilter}
                moduleName={moduleName}
                containerId={pane.id}
                dataSource={String(pane.componentDetail?.dataSource)}
                enableAdd={pane.componentDetail?.enableAdd}
                enableEdit={pane.componentDetail?.enableEdit}
                enableDelete={pane.componentDetail?.enableDelete}
                enableExcelExport={pane.componentDetail?.enableExcelExport}
                enableJsonExport={pane.componentDetail?.enableJsonExport}
                enableJsonImport={pane.componentDetail?.enableJsonImport}
                enableSaveLayout={pane.componentDetail?.enableSaveLayout}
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
                date={selectedDate}
                batchId={selectedBatchId}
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
                date={selectedDate}
                batchId={selectedBatchId}
              />
            ) : pane.componentDetail != null &&
              componentType === "NonAxis Chart" ? (
              <ApexPieChart
                isModuleHaveFilter={isModuleHaveFilter}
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
                date={selectedDate}
                batchId={selectedBatchId}
              />
            ) : pane.componentDetail != null && componentType === "Grid" ? (
              <GridExample
                isModuleHaveFilter={isModuleHaveFilter}
                moduleName={moduleName}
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
                date={selectedDate}
                batchId={selectedBatchId}
              />
            ) : pane.componentDetail != null &&
              componentType === "Hierarchical Grid" ? (
              <HierarchicalGrid
               gridTitle={pane.componentDetail?.gridTitle}
                isModuleHaveFilter={isModuleHaveFilter}
                dataSource={pane.componentDetail?.dataSource}
                enableExport={pane.componentDetail?.enableExport}
                enableFullScreen={pane.componentDetail?.enableFullScreen}
                noOfLevel={pane.componentDetail?.noOfLevel}
                level1Key={pane.componentDetail?.level1Key}
                level2Key={pane.componentDetail?.level2Key}
                level3Key={pane.componentDetail?.level3Key}
                date={selectedDate}
                batchId={selectedBatchId}
              />
            ) : null}
          </div>
          {/* </div> */}
        </>
      );
    }

    return (
      <Split
        key={moduleName}
        className={`split-containerVH ${pane.direction}`}
        direction={pane.direction}
        sizes={layout.sizes[paneId] || [50, 50]} // Load saved sizes
        minSize={50}
        gutterSize={0}
        dragInterval={Infinity}
        snapOffset={0}
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
        }}
      >
        {pane.children.map((childId) => (
          <>
            <div
              key={moduleName + childId}
              style={{
                height: "100%",
                width: "100%",
              }}
            >
              {renderPanes(childId)}
            </div>
          </>
        ))}
      </Split>
    );
  };
  return (
    <>
      {layout.filter !== undefined && layout.filter !== null && (
        <MuiGrid
          container
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            flexGrow: 1,
          }}
        >
          {layout.filter["Date"] && (
            <MuiGrid
              style={{
                display: "inline-flex",
                margin: "2px",
                marginTop: "5px",
                justifyContent: "flex-start",
                alignItems: "center",
              }}
            >
              <MuiTypography
                variant="body1"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  paddingRight: "5px",
                }}
              >
                Select Date
              </MuiTypography>
              <>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Controller
                    name="date"
                    control={control}
                    render={({ field }) => (
                      <DesktopDatePicker
                        {...field}
                        value={dayjs(field.value)}
                        onChange={(date) => field.onChange(date)}
                        slotProps={{
                          textField: {
                            size: "small",
                            margin: "dense",
                            sx: (theme) => ({ 
                              "& .MuiOutlinedInput-root": {
                                height: "25px",
                                fontSize: "0.75rem",
                              },
                              "& .MuiInputBase-input": { 
                                color: theme.palette.text.primary,
                              },
                            }),
                          },
                          openPickerIcon: { 
                            sx: (theme) => ({
                              color: theme.palette.action.active,
                            })
                          },
                          layout: {
                            sx: (theme) => ({
                              backgroundColor: theme.palette.background.paper, // Main background for the calendar content area
                              color: theme.palette.text.primary,
                              '& .MuiPickersCalendarHeader-root': {
                                color: theme.palette.text.primary,
                                padding: "8px 16px", // Example padding
                              },
                              '& .MuiPickersCalendarHeader-label': { // Month/Year text (e.g., "May 2024")
                                color: theme.palette.text.primary,
                              },
                              '& .MuiPickersCalendarHeader-labelContainer:hover': {
                                  backgroundColor: theme.palette.action.hover,
                              },
                              '& .MuiPickersArrowSwitcher-button': { // Navigation arrow buttons
                                  color: theme.palette.action.active, // Should use your MuiIconButton global override
                              },
                              '& .MuiPickersCalendarHeader-switchViewButton': { // Button to change view (e.g., to year view)
                                  color: theme.palette.text.primary,
                                  '&:hover': {
                                    backgroundColor: theme.palette.action.hover,
                                  }
                              },
                              '& .MuiDayPicker-weekDayLabel': {
                                color: theme.palette.text.secondary,
                                fontWeight: theme.typography.fontWeightMedium,
                              },
                            })
                          },
                          day: {
                            sx: (theme) => ({
                              color: theme.palette.text.primary,
                              '&:hover': {
                                backgroundColor: theme.palette.action.hover,
                              },
                              '&.Mui-disabled': {
                                color: theme.palette.text.disabled,
                                backgroundColor: 'transparent',
                              },
                              '&.MuiPickersDay-today': {
                                borderColor: theme.palette.primary.light, // Or theme.palette.divider
                                borderWidth: '1px',
                                borderStyle: 'solid',
                              },
                              '&.Mui-selected': {
                                backgroundColor: theme.palette.primary.main,
                                color: theme.palette.primary.contrastText,
                                '&:hover': {
                                  backgroundColor: theme.palette.primary.dark,
                                },
                                '&:focus': {
                                  backgroundColor: theme.palette.primary.dark,
                                }
                              },
                            })
                          },
                        }}
                      />
                    )}
                  />
                </LocalizationProvider>
                {!!errors["date"] && (
                  <p
                    style={{ color: "red", margin: "0px", fontSize: "0.70rem" }}
                  >
                    {errors["date"]?.message}
                  </p>
                )}
              </>
            </MuiGrid>
          )}

          {layout.filter["Batch_Id"] && (
            <MuiGrid
              style={{
                display: "inline-flex",
                margin: "2px",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <MuiTypography
                variant="body1"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  paddingRight: "5px",
                }}
              >
                Batch Id
              </MuiTypography>
              <>
                <Controller
                  name={"batch_id"}
                  control={control}
                  defaultValue={null} // Ensure a default value
                  // rules={{
                  //   required: "Batch Id is required",
                  // }} // Apply dynamic validation rules
                  render={({
                    field: { onChange, value, ...controllerField },
                  }) => (
                    <Select
                      size="small"
                      margin="dense"
                      autoComplete="off"
                      id={"batch_id"}
                      value={value || ""} // Ensure value is never undefined
                      onChange={(event) => {
                        onChange(event.target.value);
                      }}
                      {...controllerField}
                      error={!!errors["batch_id"]}
                      renderValue={(selected) => {
                        return selected;
                      }}
                      sx={{
                        ".MuiInputBase-root": {
                          height: "25px !important",
                        },
                        ".MuiSelect-select": {
                          padding: "4px 8px",
                          fontSize: "0.75rem",
                          height: "10px !important",
                          paddingLeft: "14px",
                          minHeight: "1.3100em !important",
                        },
                        width: "209px",
                        margin: "6px 0px 6px 0px",
                      }}
                    >
                                         </Select>
                  )}
                />
                {!!errors["batch_id"] && (
                  <p
                    style={{ color: "red", margin: "0px", fontSize: "0.70rem" }}
                  >
                    {errors["batch_id"]?.message}
                  </p>
                )}
              </>
              <form
                onSubmit={handleSubmit(handleApplyFilter)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginLeft: "10px",
                }}
              >
                <MuiButton variant="contained" type="submit">
                  Apply 
                </MuiButton>
              </form>
            </MuiGrid>
          )}
        </MuiGrid>
      )}
      <div className="module-renderer">{renderPanes("pane1")}</div>
      <CustomizedSnackbar
        open={isSnackbarOpen}
        bgColor={snackbarBgcolor}
        message={snackbarMessage}
        handleClose={handleSnackbarClose}
      />
    </>
  );
};

export default ModuleRenderer;
