import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import dayjs, { Dayjs } from "dayjs";
import React, { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { getColumnDefinitionConfigData } from "../../../slices/columnDefinitionConfigSlice";
import { AppDispatch, RootState } from "../../../store/store";
import { containerDataSourceHelper } from "../../../utils/containerDataSourceHelper";
import { gridCurdOperationHelper } from "../../../utils/gridCurdOperationHelper";
import { formatColumnName } from "../../utilities/columnHelper";
import CommonGrid from "../commonGrid/CommonGrid";
import CustomConfirmationDialog from "../dialog/CustomConfirmationDialog";
import CustomeYNDialog from "../dialog/CustomeYNDialog";
import { MuiTooltip } from "../tooltip/MuiTooltip";
import {
  DataGridProps,
  SnackbarColor,
  FormFieldType,
} from "../../types/agGridType";
import { getDataSourceDetailsById } from "../../../slices/dataSourceDetailsSlice";
import { fetchDataExportById } from "../../../slices/dataSourceExportSlice";

export type FormData = {
  [key: string]: string;
};

const DataGrid: React.FC<DataGridProps> = (props) => {
  const {
    enableAdd,
    enableEdit,
    enableDelete,
    enableExport,
    enableImport,
    enableSearch,
    enableFilter,
    enableResizable = true,
    enableHeaderMenu = true,
    enableFullScreen,
    enablePagination,
    enableSave,
    enableSort,
    dataSource,
    moduleName,
    containerId,
    date,
  } = props;
  const dispatch = useDispatch<AppDispatch>();
  const gridRef = React.useRef<AgGridReact>(null);
  const { containerDataSourceList } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );
  const { configData } = useSelector(
    (state: RootState) => state.columnDefinitionConfig
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<any | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarBackgroundColor, setSnackbarBackgroundColor] =
    useState<SnackbarColor>("success");
  const [isConfirmationBoxOpen, setIsConfirmationBoxOpen] =
    React.useState<boolean>(false);
  const [confirmationBoxMsg, setConfirmationBoxMsg] =
    React.useState<String | null>(null);
  const [apiUrlToConnect, setApiUrlToConnect] = useState<any>();
  const [errorWhileDataFetching, setErrorWhileDataFetching] =
    useState<any>(null);
  const [gridColumnDefinition, setGridColumnDefinition] = useState<
    ColDef[] | null
  >(null);
  const [gridFormFields, setGridFormFields] = useState<FormFieldType[] | null>(
    []
  );
  const [gridData, setGridData] = useState<any>(null);
  const [dataSourceName, setDataSourceName] = useState<string>();
  const [primaryKeyColumnName, setPrimaryKeyColumnName] = useState<string>();
  const [selectedFile, setSelectedFile] = useState(null);
  const [extraParam, setExtraParam] = useState(null);
  const [isImportConfirmationBoxOpen, setIsImportConfirmationBoxOpen] =
    useState<boolean>(false);
  const [importConfirmationBoxMsg, setImportConfirmationBoxMsg] =
    useState<String | null>(null);
  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<FormData>();

  const [selectedRowsForDelete, setSelectedRowsForDelete] = useState([]);

  useEffect(() => {
    //dispatch(getColumnDefinitionConfigData());
    fetchGridData();
  }, [date]);

  const getInitialEmptyValues = (fields: FormFieldType[] | null): FormData => {
    if (!fields) return {};
    const emptyValues: FormData = {};
    fields.forEach((field) => {
      if (field.visible) {
        emptyValues[field.id] = "";
      }
    });
    return emptyValues;
  };

  useEffect(() => {
    if (currentRow) {
      reset({
        ...currentRow,
      });
    } else {
      const emptyValues = getInitialEmptyValues(gridFormFields);
      reset(emptyValues);
    }
  }, [currentRow, reset, gridFormFields]);

  const fetchGridData = async () => {
    try {
      const todaysDate = new Date().toISOString().split("T")[0];
  const ds = await dispatch(getDataSourceDetailsById(dataSource)).unwrap();
      // const dsColumns = detailedDataSource?.data?.columns;
      console.log("dataSource,ds,containerDataSourceList",dataSource,ds,containerDataSourceList);
  setDataSourceName(ds?.data?.name);
  //remove later
      const apiUrl =`/datasources/${ds.data.id}/execute-excel-datasource/` 

      const rootLevelColData = ds?.data?.columns;
      
      const dsColumns =  [...rootLevelColData].sort(
  (a, b) => a.ordercol - b.ordercol
);
        console.log("rootLevelColData,dsColumns",rootLevelColData,dsColumns);
      var columnDefs;
      var formFields;

      //why this code
       console.log("configData",configData);
      const configArray = Array.isArray(configData) ? configData : [configData];
      const gridConfig = configArray.find(
        (data) =>
          data.user_email === localStorage.getItem("userEmailId") &&
          data.module_screen === moduleName &&
          data.config_key === containerId
      );

      if (gridConfig && gridConfig != undefined) {
        const configMetaData = JSON.parse(gridConfig.config_value);
console.log("inside gridConfig if");
        columnDefs = configMetaData.map((meta, index) => ({
          headerName: formatColumnName(meta.colName),
          field: meta.colName,
          minWidth: 100,
          flex: 1,
          checkboxSelection: index === 0,
          hide: !meta.isVisible,
          headerCheckboxSelection: index === 0,
        }));

        const visibleConfigColumns = (
          Array.isArray(configMetaData) ? configMetaData : []
        ).filter((col) => col.isVisible === true);

        const filteredColumns = dsColumns.filter((item) =>
          visibleConfigColumns.some(
            (col) => col.colName.toLowerCase() === item.columnname.toLowerCase()
          )
        );
        formFields = filteredColumns.map((item) => ({
          id: item.columnname || "",
          label: item.display_name || "",
          type: item.data_type === "bigint" ? "number" : "text",
          rules: {
            required: item.is_nullable
              ? ""
              : `${item.display_name} is required`,
          },
          helpText: `Please provide a valid ${item.display_name}`,
          visible: item.is_visible && item.columnname !== "column_id",
          nullable: item.is_nullable,
          hide: !item.is_visible,
          selectValues: [],
        }));
      } else {

        columnDefs = dsColumns.map((meta) => ({
          headerName: meta.displayname,
          field: meta.columnname,
          minWidth: 200,
          flex: 1,
          checkboxSelection: false,
          headerCheckboxSelection: false,
          hide: meta.is_visible,
        }));
        formFields = dsColumns.map((item) => ({
          id: item.columnname || "",
          label: item.displayname || "",
          type: item.coldatatype,
          rules: {
            required: item.isnullablecol
              ? ""
              : `${item.displayname} is required`,
          },

          helpText: `Please provide a valid ${item.displayname}`,
          visible: item.isvisible,
          selectValues: [],
        }));
        console.log("columnDefs",columnDefs);
        console.log("formFields",formFields);
        console.log("outside-else part");
      }

      setPrimaryKeyColumnName(
        dsColumns.find((data) => data.isprimarycol === true)?.columnname
      );
      setGridColumnDefinition(columnDefs);
      setGridFormFields(formFields);
      setApiUrlToConnect(apiUrl);

      if (ds != null || ds != undefined) {
        const data = await dispatch(fetchDataExportById(ds.data.id)).unwrap();
        console.log("data",data);
        if (data === undefined || data === null || typeof data === "string") {

          setSnackbarMessage(data);
          setSnackbarOpen(true);
          setSnackbarBackgroundColor("error");
          return;
        }
        setErrorWhileDataFetching(null);
        setGridData(data?.rows);


        setDataSourceName(ds.datasource_name);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setErrorWhileDataFetching(error);
    }
  };

  const handleAdd = useCallback(() => {
    reset();
    setCurrentRow(null);
    setIsDialogOpen(true);
  }, [reset, setCurrentRow, setIsDialogOpen]);

  const handleEdit = () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (!selectedRows || selectedRows.length !== 1) {
      setSnackbarMessage("Please select exactly one row to edit.");
      setSnackbarBackgroundColor("warning");
      setSnackbarOpen(true);
      return;
    }

    const row = selectedRows[0];
    setCurrentRow(row);
    setIsDialogOpen(true);
  };

  const handleDelete = () => {

    const selectedRows = gridRef.current?.api.getSelectedRows();


    if (!selectedRows || selectedRows.length === 0) {
      setSnackbarMessage("Please select at least one row to delete.");
      setSnackbarBackgroundColor("warning");
      setSnackbarOpen(true);
      return;
    }

    setSelectedRowsForDelete(selectedRows); // Store rows to delete later
    setConfirmationBoxMsg(
      `Are you sure you want to delete ${selectedRows.length} record(s)?`
    );
    setIsConfirmationBoxOpen(true); // Show confirmation popup
  };

  const handleYesBtnClick = async () => {
    const idsToDelete = selectedRowsForDelete.map(
      (row) => row[primaryKeyColumnName]
    );






    if (!selectedRowsForDelete || selectedRowsForDelete.length === 0) {
      setSnackbarMessage("No rows selected for deletion.");
      setSnackbarBackgroundColor("warning");
      setSnackbarOpen(true);
      return;
    }
    const result = await gridCurdOperationHelper(
      dataSourceName,
      apiUrlToConnect,
      "Delete",
      idsToDelete, // Pass an array of IDs
      primaryKeyColumnName
    );

    if (result) {
      setSnackbarMessage("Item(s) deleted successfully");
      setSnackbarBackgroundColor("success");
      setSnackbarOpen(true);

      const data = await containerDataSourceHelper(
        "Grid",
        dataSourceName,
        apiUrlToConnect
      );
      if (data !== undefined && data !== null) {
        setGridData(data.sort((a, b) => a.id - b.id));
        setErrorWhileDataFetching(null);
      }
    }

    setIsConfirmationBoxOpen(false);
  };

  const handleNoBtnClick = () => {
    setIsConfirmationBoxOpen(false);
    setConfirmationBoxMsg(null);
  };

  const handleCancel = () => {
    reset({});
    setIsDialogOpen(false);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const onSubmit = async (data: FormData) => {
    reset();
    setCurrentRow(null);
    setIsDialogOpen(false);
    const operationType = currentRow ? "Edit" : "Add";

    try {





      setSnackbarMessage(`Item ${operationType.toLowerCase()}ed successfully`);
      setSnackbarBackgroundColor("success");
      setSnackbarOpen(true);
      const refreshedData = await containerDataSourceHelper(
        "Grid",
        dataSourceName,
        apiUrlToConnect
      );

      if (refreshedData === undefined || refreshedData === null) {
        console.warn(
          "containerDataSourceHelper returned no data after operation."
        );
        setGridData([]);
        return;
      }

      setErrorWhileDataFetching(null);
      setGridData(refreshedData.sort((a, b) => a.id - b.id));
    } catch (error) {
      console.error(`Failed to ${operationType.toLowerCase()} item:`, error);
      setSnackbarMessage(
        error.message ||
          `Failed to ${operationType.toLowerCase()} item. Please try again.`
      );
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
    }
  };
  const handleImport = (parsedData, event) => {
    if (!event) return;

    setSelectedFile(event);
    setExtraParam(parsedData);
    setImportConfirmationBoxMsg(`${event.target.files[0].name}`);
    setIsImportConfirmationBoxOpen(true);
  };
  const handleImportYesBtnClick = (selectedField, importValue) => {



    handleFileUpload(extraParam, selectedFile, selectedField, importValue);
  };
  const handleImportNoBtnClick = () => {
    setIsImportConfirmationBoxOpen(false);
    setImportConfirmationBoxMsg(null);
    setSelectedFile(null);
    setExtraParam(null);
  };

  const handleFileUpload = async (
    parsedData,
    event,
    selectedField,
    importValue
  ) => {
    const ds = containerDataSourceList.find(
      (ds) => ds.datasource_id === Number(dataSource)
    );
    if (!ds) {
      setSnackbarMessage("Data source not found!");
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
      setIsImportConfirmationBoxOpen(false);
      return;
    }
    if (!event?.target?.files?.length) {
      setSnackbarMessage("No file selected.");
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
      setIsImportConfirmationBoxOpen(false);
      return;
    }

    if (!importValue) {
      setSnackbarMessage("Empty value selected");
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
      setIsImportConfirmationBoxOpen(false);
      return;
    }
    const formData = new FormData();
    formData.append("file", event.target.files[0]);
    formData.append("dataSourceName", dataSourceName);
    formData.append("dataSourceId", dataSource);
    formData.append("selectedField", selectedField); // "sheet" | "range" | "table"
    formData.append("importValue", importValue); // The actual value (e.g., sheet name, range, or table name)

    try {
      setSnackbarMessage("Data imported successfully.");
      setSnackbarBackgroundColor("success");
      setSnackbarOpen(true);

      const data = await containerDataSourceHelper(
        "Grid",
        dataSourceName,
        apiUrlToConnect
      );

      if (data === undefined || data === null) {
        setIsImportConfirmationBoxOpen(false);
        return;
      }

      setErrorWhileDataFetching(null);
      setGridData(data.sort((a, b) => a.id - b.id));
    } catch (error) {
      console.error("Upload error:", error.response?.data || error.message);
      let errorMessage = "An error occurred while uploading.";

      if (error.response) {

        errorMessage =
          error.response.data?.detail || JSON.stringify(error.response.data);
      } else if (error.message) {
        errorMessage = error.message;
      }

      setSnackbarMessage(errorMessage);
      setSnackbarBackgroundColor("error");
      setSnackbarOpen(true);
    }

    setIsImportConfirmationBoxOpen(false);
  };

  return (
    <>
      <CommonGrid
        gridRefId={gridRef}
        columnDefs={gridColumnDefinition}
        rowData={gridData}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        enableAdd={enableAdd}
        enableEdit={enableEdit}
        enableDelete={enableDelete}
        enableExport={enableExport}
        enableFilter={enableFilter}
        enableFullScreen={enableFullScreen}
        enableImport={enableImport}
        enablePagination={enablePagination}
        enableSave={enableSave}
        enableSort={enableSort}
        enableHeaderMenu={enableHeaderMenu}
        enableResizable={enableResizable}
        enableSearchBox={enableSearch}
        moduleName={moduleName}
        containerId={containerId}
        onImport={handleImport}
      />

      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        fullWidth
        maxWidth="sm" // Set max width for responsiveness
        sx={{
          "& .MuiDialog-paper": {
            maxWidth: gridFormFields.length === 1 ? "500px" : "60%", // Adjust width dynamically
            minHeight: `${gridFormFields.length * 40 + 115}px`, // Adjust height dynamically
            overflowY: "auto",
          },
        }}
      >
        {}
        <DialogTitle
          sx={{
            fontSize: "1.8rem",

            padding: "16px 24px",
          }}
        >
          {currentRow ? `Edit ${dataSourceName}` : `Add New ${dataSourceName}`}
        </DialogTitle>

        {}
        <DialogContent>
          <Grid container spacing={3} rowSpacing={1}>
            {gridFormFields.map((fieldValue, index) => (
              <>
                {fieldValue.visible && (
                  <Grid item xs={12} sm={6} key={index}>
                    <Stack spacing={1.5}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: "500",
                            color: "#333",
                          }}
                        >
                          {fieldValue.label}
                          <span style={{ color: "#f44336", marginLeft: "4px" }}>
                            {fieldValue.rules.required ? "*" : ""}
                          </span>
                        </Typography>
                        {fieldValue.helpText.length > 0 && (
                          <MuiTooltip title={fieldValue.helpText}>
                            <InfoOutlinedIcon
                              fontSize="small"
                              sx={{ color: "#757575", cursor: "pointer" }}
                            />
                          </MuiTooltip>
                        )}
                      </Box>
                      {fieldValue.type === "select" ? (
                        <Controller
                          name={fieldValue.id}
                          control={control}
                          defaultValue=""
                          rules={fieldValue.rules}
                          render={({ field: controllerField }) => (
                            <Select
                              size="small"
                              {...controllerField}
                              error={!!errors[fieldValue.id]}
                              sx={{
                                "& .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#ccc",
                                },
                                "&:hover .MuiOutlinedInput-notchedOutline": {
                                  borderColor: "#2196F3",
                                },
                                "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                  {
                                    borderColor: "#2196F3",
                                  },
                                fontSize: "0.95rem",
                                background: "#fff",
                              }}
                            >
                              <MenuItem disabled value="">
                                <em>Select {fieldValue.label}</em>
                              </MenuItem>
                              {fieldValue.selectValues.map((value, idx) => (
                                <MenuItem value={value} key={idx}>
                                  {value}
                                </MenuItem>
                              ))}
                            </Select>
                          )}
                        />
                      ) : fieldValue.type === "datePicker" ? (
                        <Controller
                          name={fieldValue.id}
                          control={control}
                          defaultValue={null}
                          rules={fieldValue.rules}
                          render={({
                            field: controllerField,
                            fieldState: { error },
                          }) => (
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              <DesktopDatePicker
                                {...controllerField}
                                value={
                                  controllerField.value
                                    ? dayjs(controllerField.value)
                                    : null
                                }
                                onChange={(date: Dayjs | null) => {
                                  controllerField.onChange(
                                    date ? date.toISOString() : null
                                  );
                                }}
                                slotProps={{
                                  textField: {
                                    size: "small",
                                    error: !!error,
                                    helperText: error?.message || "",
                                    sx: {
                                      "& .MuiOutlinedInput-root": {
                                        "& .MuiOutlinedInput-notchedOutline": {
                                          borderColor: "#ccc",
                                        },
                                        "&:hover .MuiOutlinedInput-notchedOutline":
                                          {
                                            borderColor: "#2196F3",
                                          },
                                        "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                          {
                                            borderColor: "#2196F3",
                                          },
                                        fontSize: "0.95rem",
                                        background: "#fff",
                                      },
                                      "& .MuiFormHelperText-root": {
                                        marginLeft: "0px",
                                      },
                                    },
                                  },
                                }}
                              />
                            </LocalizationProvider>
                          )}
                        />
                      ) : (
                        <Controller
                          name={fieldValue.id}
                          control={control}
                          defaultValue=""
                          rules={fieldValue.rules}
                          render={({ field: controllerField }) => (
                            <TextField
                              size="small"
                              autoComplete="off"
                              {...controllerField}
                              type={fieldValue.type}
                              fullWidth
                              placeholder={"Enter " + fieldValue.label}
                              error={!!errors[fieldValue.id]}
                              helperText={errors[fieldValue.id]?.message}
                              variant="outlined"
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  "& .MuiOutlinedInput-notchedOutline": {
                                    borderColor: "#ccc",
                                  },
                                  "&:hover .MuiOutlinedInput-notchedOutline": {
                                    borderColor: "#2196F3",
                                  },
                                  "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                    {
                                      borderColor: "#2196F3",
                                    },
                                  fontSize: "0.95rem",
                                  background: "#fff",
                                },
                                "& .MuiFormHelperText-root": {
                                  marginLeft: "0px",
                                },
                              }}
                            />
                          )}
                        />
                      )}
                    </Stack>
                  </Grid>
                )}
              </>
            ))}
          </Grid>
        </DialogContent>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogActions
            sx={{
              position: "absolute", // Fix buttons at the bottom
              bottom: 0, // Align to bottom
              right: 0, // Align to right
              width: "100%", // Full width to prevent shifting
              padding: "16px", // Add some padding for spacing
            }}
          >
            <Button variant="contained" onClick={handleCancel} color="error">
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="success">
              Save
            </Button>
          </DialogActions>
        </form>

        {}
      </Dialog>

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
          {snackbarMessage}
        </MuiAlert>
      </Snackbar>

      <CustomeYNDialog
        open={isConfirmationBoxOpen}
        handleYesBtnClick={handleYesBtnClick}
        handleNoBtnClick={handleNoBtnClick}
      >
        {confirmationBoxMsg}
      </CustomeYNDialog>

      <CustomConfirmationDialog
        open={isImportConfirmationBoxOpen}
        file={selectedFile ? selectedFile.target.files[0] : null}
        handleImportYesBtnClick={handleImportYesBtnClick}
        handleImportNoBtnClick={handleImportNoBtnClick}
      >
        {importConfirmationBoxMsg}
      </CustomConfirmationDialog>
    </>
  );
};

export default DataGrid;
