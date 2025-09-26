import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import SaveIcon from "@mui/icons-material/Save";
import SearchIcon from "@mui/icons-material/Search";
import SystemUpdateAltIcon from "@mui/icons-material/SystemUpdateAlt";
import {
  FormControlLabel,
  IconButton,
  Snackbar,
  Switch,
  TextField,
  Tooltip,
  useTheme,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-balham.css";
import "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  snackbarBgColorType,
} from "../../common/components/snackbar/CustomizedSnackbar";
import {
  addModuleDetail,
  editModuleDetail,
  getModulesDetail,
  updateEditModuleDetailVar,
} from "../../slices/dashboardLayoutSlice";
import { AppDispatch, RootState } from "../../store/store";
import { containerDataSourceHelper } from "../../utils/containerDataSourceHelper";
import { GridExampleProps } from "../types/pivot-grid-type";

 const PivotGrid=forwardRef((props: GridExampleProps, ref) => {
  const {
    enableExcelExport,
    enableJsonExport,
    enableSaveLayout,
    enableJsonImport,
    dataSource,
    enablePagination,
    enableSearch,
    enableFilter,
    enableResizable = true,
    enableHeaderMenu = true,
    enableSort,
    moduleId,
  } = props;

  const currentTheme = useSelector(
    (state: RootState) => state.themeContext.currentTheme
  );
  const dispatch = useDispatch<AppDispatch>();
  const { containerDataSourceList } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );
  const layoutFromStore = useSelector((state: RootState) => state.layout);
 
  const {
    modulesDetail,
    editModuleDetailLoading,
    editModuleDetailError,
    editModuleDetailSuccess,
  } = useSelector((state: RootState) => state.dashboardLayout);

  const [dataSourceName, setDataSourceName] = useState<string>();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarBackgroundColor, setSnackbarBackgroundColor] = useState<
    "error" | "success" | "info" | "warning"
  >("success");
  const [quickFilterText, setQuickFilterText] = useState("");
  const currentThemeSelected = useTheme();
  const gridRef = useRef(null);
  const [isAdmin, setIsAdmin] = useState(true);
  const [rowData, setRowData] = useState<any[]>([]);
  const [isGridReady, setIsGridReady] = useState(false);
  const [pivotMode, setPivotMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [columnDefs, setColumnDefs] = useState<ColDef[]>([]);
  const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();


  const updateColumnsForRole = () => {
    setColumnDefs(
      columnDefs?.map((coldef) => ({
        headerName: coldef.field,
        field: coldef.field,
        sortable: !isAdmin,
        filter: !isAdmin,
        resizable: true,
        rowGroup: coldef.rowGroup,
        enableRowGroup: coldef.enableRowGroup,
        pivot: coldef.pivot,
        enablePivot: coldef.enablePivot,
        aggFunc: coldef.aggFunc,
        enableValue: coldef.enableValue,
      }))
    );
  };
  useEffect(() => {
    if (editModuleDetailSuccess && !editModuleDetailLoading) {
      setSnackbarBgcolor("#CCF7CF");
      setSnackbarMessage("Module saved successfully.");
      setSnackbarOpen(true);
      dispatch(getModulesDetail());
      dispatch(updateEditModuleDetailVar());
    }
  }, [editModuleDetailSuccess]);
  useEffect(() => {
    if (!editModuleDetailSuccess && editModuleDetailError != null) {
      setSnackbarBgcolor("#F7CCCC");
      setSnackbarMessage(editModuleDetailError);
      setSnackbarOpen(true);
      dispatch(updateEditModuleDetailVar());
    }
  }, [editModuleDetailError]);

  useEffect(() => {
    if (!containerDataSourceList.length || !dataSource) return;
    fetchGridData();
  }, []);
 const fetchGridData = async () => {
      try {
        const ds = containerDataSourceList.find(
          (ds) => ds.datasource_id === Number(dataSource)
        );

        const apiUrl = ds?.connection_details;
        const rootLevelColData = JSON.parse(ds?.columns);
        const dsColumns = rootLevelColData[0].columns.sort(
          (a, b) => a.sequence - b.sequence
        );
        const enhancedDsColumns: ColDef[] = dsColumns.map((col) => ({
          field: col.columnname,
          headerName: col.display_name,
          sortable: true,
          filter: true,
          resizable: true,
          enableRowGroup: true,
          enablePivot: true,
          enableValue: true,
          pivot: true,
          rowGroup: false,
        }));
        setDataSourceName(ds.datasource_name);
        const data = JSON.parse(
          modulesDetail.find((detail) => detail.module_id === Number(moduleId))
            ?.layout || "{}"
        );
        if (
          data.pivotData &&
          data.pivotData.columnDefs
        ) {
          if (ds != null || ds != undefined) {
            const rowData = await containerDataSourceHelper(
              "Grid",
              ds.datasource_name,
              apiUrl
            );
            if (
              rowData === undefined ||
              rowData === null ||
              typeof rowData === "string"
            ) {
              setSnackbarMessage(rowData);
              setSnackbarOpen(true);
              setSnackbarBackgroundColor("error");
              return;
            } else {
              console.log("rowdata from file", rowData);
              setRowData(rowData);
              setColumnDefs(data.pivotData.columnDefs);
              setPivotMode(data.pivotData.pivotMode);
            }
            
          }
       
        } else {
          if (ds != null || ds != undefined) {
            const rowData = await containerDataSourceHelper(
              "Grid",
              ds.datasource_name,
              apiUrl
            );
            console.log("default data for pivot", rowData);
            if (
              rowData === undefined ||
              rowData === null ||
              typeof data === "string"
            ) {
              setSnackbarMessage(rowData);
              setSnackbarOpen(true);
              setSnackbarBackgroundColor("error");
              return;
            } else {
              setRowData(rowData);
              setColumnDefs(enhancedDsColumns);
              setPivotMode(true);
            }
            
          }
        }
      } catch (error) {
        console.error("Error while fetching data:", error);
        setSnackbarMessage("Error while fetching data");
        setSnackbarOpen(true);
        setSnackbarBackgroundColor("error");
      }
    };
  useImperativeHandle(ref, () => ({
    getData: () => {
      const api = gridRef.current;
      const pivotData = {
        columnState: api?.getColumnState(),
        pivotMode: api?.isPivotMode(),
        columnDefs: api?.getColumnDefs().map((col) => ({
          field: col.field,
          rowGroup: col.rowGroup,
          enableRowGroup: col.enableRowGroup,
          pivot: col.pivot,
          enablePivot: col.enablePivot,
          aggFunc: col.aggFunc,
          enableValue: col.enableValue,
        })),
      };
    
  console.log("pivotData",pivotData)
      return pivotData; 
    },
  }));

  const handleRoleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIsAdmin(event.target.checked);
    updateColumnsForRole();
  };

  const onBtExport = () => {
    const gridApi = gridRef.current;
    if (gridApi) {
      gridApi.exportDataAsExcel({
        fileName: `${dataSourceName}.xlsx`,
        sheetName: `${dataSourceName}`,
      });
    } else {
      console.error("Grid API is not initialized.");
      setSnackbarMessage("Error while exporting data");
        setSnackbarOpen(true);
        setSnackbarBackgroundColor("error");
    }
  };
  const onBtSave = () => {
    console.log("layoutFromStore of pivot", layoutFromStore);
    //store layout - copy - append - newmodule add
    const api = gridRef.current;
    const pivotData = {
      columnState: api?.getColumnState(),
      pivotMode: api?.isPivotMode(),
      columnDefs: api?.getColumnDefs().map((col) => ({
        field: col.field,
        rowGroup: col.rowGroup,
        enableRowGroup: col.enableRowGroup,
        pivot: col.pivot,
        enablePivot: col.enablePivot,
        aggFunc: col.aggFunc,
        enableValue: col.enableValue,
      })),
    };
 
    const moduleDetaildata = JSON.parse(
      modulesDetail.find((detail) => detail.module_id === Number(moduleId))
        ?.layout || "{}"
    );

    const updatedLayout = {
      ...layoutFromStore,
      pivotData,
    };
    const newModuleToAdd = {
      moduleId: moduleId,
      module_name: moduleDetaildata?.moduleName,
      user_friendly_name: moduleDetaildata?.userFriendlyName,
      module_type: moduleDetaildata?.moduleType,
      screen_title: moduleDetaildata?.screenTitle,
      screen_title_icon: moduleDetaildata?.screenTitleIcon,
      screen_sequence: moduleDetaildata?.screenSequence,
      screen_subtitle: moduleDetaildata?.screenSubTitle,
      supported_security: moduleDetaildata?.supportedSecurity,
      enabled: true,
      created_by: "System",
      created_on: new Date().toISOString(),
      modified_by: null,
      modified_on: null,
      app_id: 1,
      layout: JSON.stringify(updatedLayout),
    };

    if (!moduleId) {
      dispatch(addModuleDetail(newModuleToAdd));
    } else {
      dispatch(
        editModuleDetail({
          moduleDetail: newModuleToAdd,
          moduleID: moduleId,
        })
      );
    }
  };

  const onGridReady = (params) => {
    gridRef.current = params.api;
    setIsGridReady(true);
  };

  const onBtJsonExport = () => {
    if (gridRef.current) {
      const api = gridRef.current;
      const savedData = {
        rowData: [],
        columnState: api?.getColumnState(),
        pivotMode: api?.isPivotMode(),
        columnDefs: api?.getColumnDefs().map((col) => ({
          field: col.field,
          rowGroup: col.rowGroup,
          enableRowGroup: col.enableRowGroup,
          pivot: col.pivot,
          enablePivot: col.enablePivot,
          aggFunc: col.aggFunc,
          enableValue: col.enableValue,
        })),
      };
      api.forEachNode((node) => {
        if (!node.group) {
          savedData.rowData.push(node.data);
        }
      });

      const dataStr = JSON.stringify(savedData, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

      const link = document.createElement("a");
      link.setAttribute("href", dataUri);
      link.setAttribute("download", `${dataSourceName}.json`);
      link.click();
    } else {
      console.error("Grid API or Column API is not ready.");
      setSnackbarMessage("Error while exporting data");
        setSnackbarOpen(true);
        setSnackbarBackgroundColor("error");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      setSnackbarMessage("No file selected.");
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
      return;
    }

    setIsLoading(true);

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        const requiredKeys = ["rowData", "columnDefs", "pivotMode"];
        const missingKeys = requiredKeys.filter((key) => !(key in parsed));

        if (missingKeys.length > 0) {
          throw new Error(`Missing required keys: ${missingKeys.join(", ")}`);
        }
        if (!Array.isArray(parsed.rowData)) {
          throw new Error("Invalid type for 'rowData'. Expected an array.");
        }
        if (!Array.isArray(parsed.columnDefs)) {
          throw new Error("Invalid type for 'columnDefs'. Expected an array.");
        }
        if (typeof parsed.pivotMode !== "boolean") {
          throw new Error("Invalid type for 'pivotMode'. Expected a boolean.");
        }
        setRowData(parsed.rowData);
        setColumnDefs(parsed.columnDefs);
        setPivotMode(parsed.pivotMode);
        console.log("Pivot imported successfully.");
        setSnackbarMessage("Pivot imported successfully.");
        setSnackbarBackgroundColor("success");
      } catch (err: any) {
        console.error("Failed to load file:", err);

        setSnackbarMessage(`Failed to load file: ${err.message}`);
        setSnackbarBackgroundColor("error");
        setSnackbarOpen(true);
      } finally {
        setIsLoading(false);
        setSnackbarOpen(true);
      }
    };

    reader.onerror = () => {
      console.error("Error reading file.");
      setSnackbarMessage("Error reading file.");
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
      setIsLoading(false);
    };

    reader.readAsText(file);
  };
  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: 1,
      minWidth: 130,
      sortable: enableSort,
      resizable: enableResizable,
      filter: enableFilter,
      suppressMenu: !enableHeaderMenu,
      menuTabs: ["columnsMenuTab"],
    };
  }, [enableSort, enableFilter, enableResizable, enableHeaderMenu]);

  const autoGroupColumnDef = {
    minWidth: 200,
  };

  const sideBar = useMemo(() => {
    return isAdmin
      ? {
          defaultToolPanel: "columns",
          toolPanels: [
            {
              id: "columns",
              labelDefault: "Columns",
              labelKey: "columns",
              iconKey: "columns",
              toolPanel: "agColumnsToolPanel",
              toolPanelParams: {
                suppressPivots: !isAdmin,
                suppressPivotMode: !isAdmin,
              },
            },
          ],
        }
      : false;
  }, [isAdmin]);
  const controlPanelStyles = {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: "1px",
  };
  useEffect(() => {
    console.log("columnDefs", columnDefs);
    console.log("rowData", rowData);
  }, [columnDefs, rowData]);

  const LoadingIndicator = () => (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 100,
        backgroundColor: "rgba(255, 255, 255, 0.8)",
        padding: "20px",
        borderRadius: "10px",
      }}
    >
      <CircularProgress />
    </div>
  );
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {isLoading && <LoadingIndicator />}
      <div style={controlPanelStyles}>
        <FormControlLabel
          control={<Switch checked={isAdmin} onChange={handleRoleChange} />}
          label={isAdmin ? "Admin" : "User"}
        />
        {enableSearch && (
          <TextField
            variant="outlined"
            size="small"
            color="primary"
            placeholder="Search in table"
            onChange={(e) => setQuickFilterText(e.target.value)}
            InputLabelProps={{
              style: { color: currentThemeSelected.palette.text.primary }, // Label color
            }}
            InputProps={{
              endAdornment: (
                <IconButton type="button" aria-label="search" size="small">
                  <SearchIcon />
                </IconButton>
              ),
              sx: {
                height: "25px",
                padding: "0",
              },
            }}
            FormHelperTextProps={{
              sx: {
                marginTop: "1px",
                fontSize: "0.75rem",
                marginLeft: "0px",
                marginRight: "0px",
              },
            }}
            sx={{
              ".MuiInputBase-root": {
                fontSize: "0.75rem",
              },
              margin: "0px !important",
              paddingTop: "5px",
            }}
          />
        )}
        {enableJsonImport && (
          <Tooltip title="Upload Data">
            <IconButton color="primary" component="label">
              <FileUploadIcon fontSize="small" />
              <input type="file" hidden onChange={handleFileUpload} />
            </IconButton>
          </Tooltip>
        )}
        {enableJsonExport && (
          <Tooltip title="Export to JSON">
            <IconButton color="primary" onClick={onBtJsonExport}>
              <SystemUpdateAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {enableExcelExport && (
          <Tooltip title="Export to Excel">
            <IconButton color="primary" onClick={onBtExport}>
              <FileDownloadIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {enableSaveLayout && (
          <Tooltip title="Save layout">
            <IconButton color="primary" onClick={onBtSave}>
              <SaveIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </div>
      <div
        className={
          currentTheme === "dark"
            ? "ag-theme-balham-dark"
            : `ag-theme-balham theme-${currentTheme}`
        }
        style={{ height: "92%", width: "100%" }}
      >
        <AgGridReact
          ref={gridRef}
          onGridReady={onGridReady}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          autoGroupColumnDef={autoGroupColumnDef}
          pivotMode={pivotMode}
          sideBar={sideBar}
          rowSelection="single"
          animateRows={true}
          pagination={enablePagination}
          paginationPageSize={15}
          paginationPageSizeSelector={[10, 50, 100]}
          rowHeight={30}
          headerHeight={38}
          quickFilterText={quickFilterText}
        />
      </div>
     
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          onClose={handleSnackbarClose}
          severity={snackbarBackgroundColor}
        >
          {typeof snackbarMessage === "string"
            ? snackbarMessage
            : JSON.stringify(snackbarMessage)}
        </MuiAlert>
      </Snackbar>
    </div>
  );
});
export default PivotGrid;