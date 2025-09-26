import { Fullscreen, FullscreenExit } from "@mui/icons-material";
import AddIcon from "@mui/icons-material/Add";
import BookmarkAddOutlinedIcon from "@mui/icons-material/BookmarkAddOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import SearchIcon from "@mui/icons-material/Search";
import PreviewIcon from '@mui/icons-material/Preview';
import {
  IconButton,
  TextField,
  Tooltip,
  useColorScheme,
  useTheme,
} from "@mui/material";
import { ColDef, GridReadyEvent } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-balham.css";
import "ag-grid-enterprise";
import { AgGridReact } from "ag-grid-react";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as XLSX from "xlsx";
import "../../../global.css";
import { addColumnDefinitionConfigData } from "../../../slices/columnDefinitionConfigSlice";
import { AppDispatch, RootState } from "../../../store/store";
import { CommonGridProps } from "../../types/commonGridType";
import { MuiIconButton } from "../button/MuiIconButton";
import CustomizedSnackbar, {
  snackbarBgColorType,
} from "../snackbar/CustomizedSnackbar";

//const paginationPageSize = 15;
const paginationPageSizeSelector = [20, 25, 50, 100, 200];

const CommonGrid: React.FC<CommonGridProps> = React.memo(
  ({
    gridRefId,
    columnDefs,
    rowData,
    onAdd,
    onEdit,
    onView,
    onDelete,
    enableAdd = true,
    enableEdit = true,
    enableDelete = true,
    enableExport = true,
    enableSearchBox,
    enableFullScreen = true,
    enableFilter,
    enableImport = true,
    enablePagination,
    enableResizable = true,
    enableHeaderMenu = true,
    enableSort,
    loading = false,
    moduleName,
    containerId,
    enableSave = true,
    onImport,
    onCopy,
    rowSelection,
    CopyColumn,
    viewColumn
  }) => {
    const dispatch = useDispatch<AppDispatch>();
    useColorScheme();
    const currentThemeSelected = useTheme();
    const gridContainerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef(null);

    const currentTheme = useSelector(
      (state: RootState) => state.themeContext.currentTheme
    );

    const [snackbarOpen, setSnackbarOpen] = React.useState(false);
    const [snackbarMessage, setSnackbarMessage] = React.useState("");
    const [gridApi, setGridApi] = useState<null | GridReadyEvent["api"]>(null);
    const [quickFilterText, setQuickFilterText] = useState("");
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const [snackbarBgcolor, setSnackbarBgcolor] =
      useState<snackbarBgColorType>();
    const [paginationPageSize, setPaginationPageSize] = useState(25);
    const FilterTooltipRenderer = (params) => {
      const value = params.value;
      const displayValue =
        value === null || value === undefined || value === ""
          ? "(Blanks)"
          : value;
      return <div title={displayValue}>{displayValue}</div>;
    };

    const defaultColDef = useMemo<ColDef>(() => {
      return {
        flex: 1,
        sortable: enableSort,
        resizable: enableResizable,
        filter: enableFilter,
        suppressMenu: !enableHeaderMenu,
        menuTabs: ["columnsMenuTab"],
        tooltipValueGetter: (params) => params.value,
        filterParams: {
          cellRenderer: FilterTooltipRenderer,
        },
      };
    }, [enableSort, enableFilter, enableResizable, enableHeaderMenu]);

    //   const onGridReady = (params: any) => {
    //           setGridApi(params.api); // Save grid API reference
    // const gridContainer = document.getElementById("agGridContainer");

    // if (gridContainer) {
    //   const totalHeight = gridContainer.offsetHeight;
    //   const headerHeight = 38; // match your props
    //   const rowHeight = 30;
    //   const rowsThatFit = Math.floor((totalHeight - headerHeight) / rowHeight);

    //   // Just update the state
    //   setPaginationPageSize(rowsThatFit);
    // }

    //   };
    const onGridReady = useCallback((params) => {
      setGridApi(params.api); // Save grid API reference
      const gridContainer = document.getElementById("agGridContainer");

      if (gridContainer) {
        const totalHeight = gridContainer.offsetHeight;
        const headerHeight = 38; // match your props
        const rowHeight = 30; // match your props
        const availableHeight = totalHeight - headerHeight;
        const rowsThatFit = Math.floor(availableHeight / rowHeight);
        setPaginationPageSize(rowsThatFit); // Set page size dynamically
      }
    }, []);
    const handleSaveColPositions = () => {
      if (gridApi) {
        const columnState = gridApi.getColumnState();
        const columnPositions = columnState.map((colState) => ({
          colName: colState.colId,
          isVisible: !colState.hide,
          minWidth: colState.width,
          pinned: colState.pinned,
          pivot: colState.pivot,
          sort: colState.sort,
        }));
        const configValue = JSON.stringify(columnPositions);

        const gridConfigData = {
          user_email: localStorage.getItem("userEmailId"), // Replace with actual user email
          module_screen: moduleName,
          config_key: containerId,
          config_value: configValue, // Store the column state JSON
          is_active: true,
          created_by: localStorage.getItem("userEmailId"), // Replace with actual user
          modified_by: null,
        };

        dispatch(addColumnDefinitionConfigData(gridConfigData));
      }
    };

    const handleExport = () => {
      if (gridRefId.current) {
        gridRefId.current.api.exportDataAsCsv();
      }
    };

    const handleAdd = () => {
      if (onAdd) {
        onAdd();
      }
    };
    const handleEdit = () => {
      const selectedRows = gridRefId.current?.api.getSelectedRows();

      console.log("selected rows in CG in Edit", selectedRows);
      if (onEdit && selectedRows && selectedRows.length === 1) {
        onEdit(selectedRows[0]);
      } else {
        setSnackbarBgcolor("#F7F4CC");
        handleSnackbar("Please select one row to execute edit.");
      }
    };
    const handleView = () => {
      const selectedRows = gridRefId.current?.api.getSelectedRows();

      console.log("selected rows in CG in view", selectedRows);
      if (onEdit && selectedRows && selectedRows.length === 1) {
        onView(selectedRows[0]);
      } else {
        setSnackbarBgcolor("#F7F4CC");
        handleSnackbar("Please select one row to execute view.");
      }
    };
    const handleCopy = () => {
      const selectedRows = gridRefId.current?.api.getSelectedRows();

      console.log("selected rows in copy row", selectedRows);
      if (selectedRows && selectedRows.length === 1) {
        onCopy(selectedRows[0]);
      } else {
        setSnackbarBgcolor("#F7F4CC");
        handleSnackbar("Please select one row to execute copy.");
      }
    };

    const handleDelete = () => {
      const selectedRows = gridRefId.current?.api.getSelectedRows();
      console.log("selected rows in CG in Delete", selectedRows);
      if (onDelete && selectedRows && selectedRows.length > 0) {
        onDelete(selectedRows);
      } else {
        setSnackbarBgcolor("#F7F4CC");
        handleSnackbar("Please select atleast one row to execute delete.");
      }
    };

    const handleSnackbar = (message: string) => {
      setSnackbarMessage(message);
      setSnackbarOpen(true);
    };

    const handleSnackbarClose = () => {
      setSnackbarOpen(false);
    };

    const handleZoom = () => {
      setIsFullscreen(!isFullscreen);
    };

    //Import Function
    const handleImport = () => {
      // Reset the file input to allow the same file selection
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      fileInputRef.current.click();
    };

    const handleFileUpload = useCallback(
      (event) => {
        console.log("2.handleFileUpload in CommonGrid");
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.readAsBinaryString(file);
        reader.onload = (e) => {
          const data = e.target.result;
          const workbook = XLSX.read(data, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const parsedData = XLSX.utils.sheet_to_json(sheet);
          console.log("Imported Data:- CommonGrid", parsedData);
          if (onImport && parsedData) {
            onImport(parsedData, event);
          } else {
            setSnackbarBgcolor("#F7CCCC");
            handleSnackbar("No data found");
          }
        };
        reader.onerror = (error) => {
          console.error("File could not be read:", error);
        };
      },
      [handleImport]
    );

    return (
      <>
        <div
          ref={gridContainerRef}
          className={isFullscreen ? "chartFullscreen" : "chartNormalScreen"}
        >
          <div
            style={{
              height: "100%",
              width: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "right",
                margin: "0px 5px 0px 5px",
              }}
            >
              <div style={{ display: "flex", gap: "5px" }}>
                {enableAdd && !isFullscreen && (
                  <Tooltip title="Add">
                    <IconButton color="primary" onClick={handleAdd}>
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {enableEdit && !isFullscreen && (
                  <Tooltip title="Edit">
                    <IconButton color="secondary" onClick={handleEdit}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {enableDelete && !isFullscreen && (
                  <Tooltip title="Delete">
                    <IconButton color="error" onClick={handleDelete}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileUpload}
                  ref={fileInputRef}
                  style={{ display: "none" }}
                />
                {enableImport && (
                  <Tooltip title="Import">
                    <IconButton color="primary" onClick={handleImport}>
                      <FileDownloadIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {enableExport && (
                  <Tooltip title="Export">
                    <IconButton onClick={handleExport}>
                      {/* <FileDownloadIcon fontSize="small" /> */}
                      <FileUploadIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {enableSave && !isFullscreen && (
                  <Tooltip title="Save column positions">
                    <IconButton onClick={handleSaveColPositions}>
                      <BookmarkAddOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {viewColumn && (
                  <Tooltip title="View Row">
                    <IconButton onClick={handleView}>
                      <PreviewIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                {CopyColumn && (
                  <Tooltip title="Copy Row">
                    <IconButton onClick={handleCopy}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                

                {enableFullScreen && (
                  <MuiIconButton
                    size="small"
                    onClick={handleZoom}
                    //disabled={apexChartSeries?.length === 0}
                  >
                    {isFullscreen ? (
                      <FullscreenExit fontSize="small" />
                    ) : (
                      <Fullscreen fontSize="small" />
                    )}
                  </MuiIconButton>
                )}

                {enableSearchBox && (
                  <TextField
                    //label="Search in table"
                    variant="outlined"
                    size="small"
                    color="primary"
                    placeholder="Search in table"
                    onChange={(e) => setQuickFilterText(e.target.value)}
                    InputLabelProps={{
                      style: {
                        color: currentThemeSelected.palette.text.primary,
                      }, // Label color
                    }}
                    InputProps={{
                      endAdornment: (
                        <IconButton
                          type="button"
                          aria-label="search"
                          size="small"
                        >
                          <SearchIcon />
                        </IconButton>
                      ),
                      sx: {
                        height: "25px", // Adjust height for the input box
                        padding: "0", // Adjust padding for a more compact look
                      },
                    }}
                    FormHelperTextProps={{
                      sx: {
                        marginTop: "1px", // Adjust spacing for helper text
                        fontSize: "0.75rem", // Optional: reduce the font size of helper text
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
              </div>
            </div>
            <div
              id="agGridContainer"
              className={
                currentTheme == "dark"
                  ? "ag-theme-balham-dark"
                  : `ag-theme-balham theme-${currentTheme}`
              }
              style={{ flexGrow: 1, width: "100%" }}
            >
              <AgGridReact
                ref={gridRefId}
                rowData={rowData}
                columnDefs={columnDefs}
                onGridReady={onGridReady}
                rowSelection={rowSelection === "single" ? "single" : "multiple"}
                quickFilterText={quickFilterText}
                animateRows={true}
                defaultColDef={defaultColDef}
                pagination={enablePagination} //{pagination}
                enableBrowserTooltips={true}
                paginationPageSize={paginationPageSize}
                paginationPageSizeSelector={paginationPageSizeSelector}
                loading={loading}
                rowHeight={30}
                headerHeight={38}
              />
            </div>
          </div>
        </div>
        <CustomizedSnackbar
          open={snackbarOpen}
          bgColor={snackbarBgcolor}
          message={snackbarMessage}
          handleClose={handleSnackbarClose}
        />
      </>
    );
  }
);

export default React.memo(CommonGrid);
