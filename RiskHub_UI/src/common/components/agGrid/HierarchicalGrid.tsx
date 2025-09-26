import { Fullscreen, FullscreenExit } from "@mui/icons-material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { ButtonGroup, IconButton, Tooltip, Typography } from "@mui/material";
import { ColDef, GridOptions } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-balham.css";
import "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import "../../../global.css";
import { RootState } from "../../../store/store";
import { containerDataSourceHelper } from "../../../utils/containerDataSourceHelper";
import { HierarchicalGridType } from "../../types/agGridType";
import { MuiIconButton } from "../button/MuiIconButton";
import CustomizedSnackbar, {
  snackbarBgColorType,
} from "../snackbar/CustomizedSnackbar";

const HierarchicalGrid: React.FC<HierarchicalGridType> = (props) => {
  const {
    dataSource,
    noOfLevel,
    enableFullScreen = true,
    enableExport = true,
    date,
    gridTitle,
  } = props;
  const gridRef = useRef<AgGridReact>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const { containerDataSourceList } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );
  const currentTheme = useSelector(
    (state: RootState) => state.themeContext.currentTheme
  );
  const [hierarchicalLevel, setHierarchicalLevel] = useState<number>(noOfLevel);
  const [rowData, setRowData] = useState([]);
  const [dsColumnDetail, setDSColumnDetail] = useState<any>([]);
  const [gridOptions, setGridOptions] = useState<GridOptions>({});
  const [detailCellRendererParams, setDetailCellRendererParams] = useState<any>(
    {}
  );
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();
  const [errorWhileDataFetching, setErrorWhileDataFetching] =
    useState<any>(null);

  useEffect(() => {
    initializeDataSourceGrid();
  }, [date]);

  const initializeDataSourceGrid = async () => {
    const ds = containerDataSourceList.find(
      (data) => data.datasource_id === Number(dataSource)
    );

    if (!ds) return;

    const todaysDate = new Date().toISOString().split("T")[0];
    const apiUrl = date
      ? ds.connection_details.replace(/date=\d{4}-\d{2}-\d{2}/, `date=${date}`)
      : ds.connection_details.replace(
          /date=\d{4}-\d{2}-\d{2}/,
          `date=${todaysDate}`
        );

    const rootLevelColData = JSON.parse(ds.columns);
    setDSColumnDetail(rootLevelColData);

    const dsColumns = rootLevelColData[0].columns?.sort(
      (a, b) => a.sequence - b.sequence
    );

    const rootColDef = dsColumns
      .filter((col) => col.sequence != null && col.children === null)
      .map((colData, index) => ({
        field: colData.columnname,
        headerName: colData.display_name,
        minWidth: 200,
        flex: 1,
        cellRenderer: index === 0 ? "agGroupCellRenderer" : "",
        hide: !colData.is_visible,
      }));

    let finalColDef = [];
    for (let i = 1; i <= hierarchicalLevel; i++) {
      const levelColDef = rootLevelColData[i]?.columns
        ?.sort((a, b) => a.sequence - b.sequence)
        .filter((col) => col.sequence != null && col.children === null)
        .map((colData, index) => ({
          field: colData.columnname,
          headerName: colData.display_name,
          minWidth: 200,
          flex: 1,
          cellRenderer:
            index === 0 && i < hierarchicalLevel ? "agGroupCellRenderer" : "",
          hide: !colData.is_visible,
        }));
      finalColDef.push(levelColDef);
    }

    const detailGridConfig = createDetailGridOptions(finalColDef);
    setGridOptions({ columnDefs: rootColDef, masterDetail: true });
    setDetailCellRendererParams(detailGridConfig);

    try {
      const data = await containerDataSourceHelper(
        "Grid",
        ds.datasource_name,
        apiUrl
      );
      if (data === undefined || data === null || typeof data === "string") {
        setSnackbarMessage(data);
        setIsSnackbarOpen(true);
        setSnackbarBgcolor("#F7CCCC");
        return;
      }
      setErrorWhileDataFetching(null);
      setRowData(data);
    } catch (error) {
      console.error("Error fetching data:", error);
      setErrorWhileDataFetching(error);
    }
  };

  const handleExportToCSV = () => {
    if (!gridRef.current) return;
    var rootLevelKey = "children";
    var level1Key = "children";
    var level2Key = "children";
    const csvData: string[] = [];

    rowData.forEach((data, index) => {
      var headerString = "";
      var dataString = "";
      Object.keys(data).forEach((key) => {
        if (typeof data[key] != "object") {
          headerString += `${key},`;
          dataString += `${String(data[key]).replace(/,/g, "")},`;
        }
      });
      if (index == 0) csvData.push(headerString);
      csvData.push(dataString);

      //level 1
      if (data[rootLevelKey].length > 0 && hierarchicalLevel > 1) {
        data[rootLevelKey].forEach((level1) => {
          var level1HeaderString = ",";
          var level1DataString = ",";

          Object.keys(level1).forEach((key) => {
            if (typeof level1[key] != "object") {
              level1HeaderString += `${key},`;
              level1DataString += `${String(level1[key]).replace(/,/g, "")},`;
            }
          });
          csvData.push(level1HeaderString);
          csvData.push(level1DataString);

          //level 2
          if (level1[level1Key].length > 0 && hierarchicalLevel > 2) {
            level1[level1Key].forEach((level2) => {
              var level2HeaderString = ", ,";
              var level2DataString = ", ,";

              Object.keys(level2).forEach((key) => {
                if (typeof level2[key] != "object") {
                  level2HeaderString += `${key},`;
                  level2DataString += `${String(level2[key]).replace(/,/g, "")},`;
                }
              });
              csvData.push(level2HeaderString);
              csvData.push(level2DataString);

              //level 3
              if (level2[level2Key].length > 0 && hierarchicalLevel == 3) {
                level2[level2Key].forEach((level3, index) => {
                  var level3HeaderStringFin = ", , ,";
                  var level3DataStringFin = ", , ,";

                  Object.keys(level3).forEach((key) => {
                    if (index === 0 && typeof level3[key] != "object") {
                      level3HeaderStringFin += `${key},`;
                    }
                    if (typeof level3[key] != "object") {
                      level3DataStringFin += `${String(level3[key]).replace(/,/g, "")},`;
                    }
                  });
                  if (index === 0) csvData.push(level3HeaderStringFin);
                  csvData.push(level3DataStringFin);
                });
              }
            });
          } else if (level1[level1Key].length > 0 && hierarchicalLevel == 2) {
            level1[level1Key].forEach((level2, index) => {
              var level2HeaderStringFin = ",";
              var level2DataStringFin = ",";

              Object.keys(level2).forEach((key) => {
                if (index === 0 && typeof level2[key] != "object") {
                  level2HeaderStringFin += `${key},`;
                }
                if (typeof level2[key] != "object") {
                  level2DataStringFin += `${String(level1[key]).replace(/,/g, "")},`;
                }
              });
              if (index === 0) csvData.push(level2HeaderStringFin);
              csvData.push(level2DataStringFin);
            });
          }
        });
      } else if (data[rootLevelKey].length > 0 && hierarchicalLevel == 1) {
        data[rootLevelKey].forEach((level1, index) => {
          var level1HeaderStringFin = ",";
          var level1DataStringFin = ",";

          Object.keys(level1).forEach((key) => {
            if (index === 0 && typeof level1[key] != "object") {
              level1HeaderStringFin += `${key},`;
            }
            if (typeof level1[key] != "object") {
              level1DataStringFin += `${String(level1[key]).replace(/,/g, "")},`;
            }
          });
          if (index === 0) csvData.push(level1HeaderStringFin);
          csvData.push(level1DataStringFin);
        });
      }
    });

    const csvContent = csvData.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "Hierarchical_Grid_Export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: 1,
      sortable: true,
      resizable: true,
      filter: false,
      unSortIcon: true,
      suppressMenu: true,
    };
  }, []);

  const handleSnackbarClose = useCallback(() => {
    setIsSnackbarOpen(!isSnackbarOpen);
  }, [isSnackbarOpen]);

  return (
    <>
      <div
        ref={gridContainerRef}
        className={isFullscreen ? "chartFullscreen" : "chartNormalScreen"}
      >
        <div
          style={{
            paddingLeft: "0.25rem",
            paddingRight: "0.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <Typography
              style={{
                fontSize: "0.875rem", // tw-text-sm
                marginRight: "1.25rem", // tw-mr-5
                fontWeight: "bold",
              }}
            >
              {gridTitle}
            </Typography>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <ButtonGroup style={{ display: "flex", alignItems: "center" }}>
              {enableExport && (
                <Tooltip title="Export">
                  <IconButton
                    onClick={handleExportToCSV}
                    sx={{ padding: "8px" }}
                  >
                    <FileDownloadIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              {enableFullScreen && (
                <MuiIconButton
                  size="small"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  //disabled={apexChartSeries?.length === 0}
                >
                  {isFullscreen ? (
                    <FullscreenExit fontSize="small" />
                  ) : (
                    <Fullscreen fontSize="small" />
                  )}
                </MuiIconButton>
              )}
            </ButtonGroup>
          </div>
        </div>
        <div
          className={
            currentTheme == "dark"
              ? "ag-theme-balham-dark"
              : `ag-theme-balham theme-${currentTheme}`
          }
          style={{ flexGrow: 1, width: "100%" }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={rowData}
            columnDefs={gridOptions.columnDefs}
            defaultColDef={defaultColDef}
            detailCellRendererParams={detailCellRendererParams}
            suppressDragLeaveHidesColumns
            masterDetail
            detailRowAutoHeight
            pagination
            paginationPageSize={20}
            paginationPageSizeSelector={[10, 15, 20]}
            animateRows={true}
            //loading={loading}
            rowHeight={30}
            headerHeight={38}
          />
        </div>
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

export default HierarchicalGrid;

function createDetailGridOptions(levels: any[][], levelIndex: number = 0): any {
  if (levelIndex >= levels.length) return {}; // Base case: Stop when levels are exhausted

  return {
    detailGridOptions: {
      columnDefs: levels[levelIndex], // Use columnDefs specific to this level
      rowHeight: 30, // Apply row height to the detail grid
      headerHeight: 38,
      defaultColDef: {
        flex: 1,
        sortable: true,
        resizable: true,
        filter: false,
        unSortIcon: true,
        suppressMenu: true,
      },
      masterDetail: levelIndex < levels.length - 1 ? true : false,
      detailRowAutoHeight: true,
      detailCellRendererParams:
        levelIndex < levels.length - 1 // Check if another level exists
          ? createDetailGridOptions(levels, levelIndex + 1)
          : {},
    },
    getDetailRowData: (params: any) => {
      params.successCallback(params.data.children);
    },
  };
}
