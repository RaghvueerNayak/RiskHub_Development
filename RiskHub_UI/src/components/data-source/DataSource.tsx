import { ColDef } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";
import React, { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import CommonGrid from "../../common/components/commonGrid/CommonGrid";
import CustomeYNDialog from "../../common/components/dialog/CustomeYNDialog";
import CustomizedSnackbar, {
  snackbarBgColorType,
} from "../../common/components/snackbar/CustomizedSnackbar";
import {
  deleteDataSourceDetails,
  getDataSourceDetails,
  getDataSourceDetailsById,
} from "../../slices/dataSourceDetailsSlice";
import { AppDispatch, RootState } from "../../store/store";
import DataSourceDesigner from "./DataSourceDesigner";
import { useSnackbar } from "../../common/components/snackbar/CustomizedSnackbarNew";

const DataSource: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const gridRef1 = React.useRef<AgGridReact>(null);

  const { containerDataSourceList, isLoading } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );

  const [createDataSource, setCreateDataSource] = useState<boolean>(false);
  const [isDataSourceAddOrUpdate, setIsDataSourceAddOrUpdate] = useState<
    "Add" | "Update" | "Copy" |"View" | null
  >(null);
  const [selectedRowIdFromGrid, setSelectedRowIdFromGrid] = useState<any>(null);

  //SnackBar state
  const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();
  const { showSuccess, showError, showWarning } = useSnackbar();
  //Confirmation Box
  const [isConfirmationBoxOpen, setIsConfirmationBoxOpen] =
    useState<boolean>(false);
  const [confirmationBoxMsg, setConfirmationBoxMsg] =
    React.useState<String | null>(null);

  const dataSourceColumnDefs: ColDef[] = [
    {
      headerName: "Data Source Name",
      field: "name",
      minWidth: 200,
      flex: 2,
      filter: "agSetColumnFilter",
    },
    {
      headerName: "Connector Type",
      field: "source_name",
      minWidth: 180,
      flex: 1,
      filter: "agSetColumnFilter",
    },
    {
      headerName: "Connector Category",
      field: "source_type",
      minWidth: 220,
      flex: 1,
      filter: "agSetColumnFilter",
    },
    {
      headerName: "Connection Details",
      field: "source_path",
      minWidth: 200,
      flex: 2,
      filter: "agSetColumnFilter",
    },
    {
      headerName: "Updated By",
      field: "updated_by",
      minWidth: 180,
      flex: 2,
      filter: "agSetColumnFilter",
    },
    {
      headerName: "Updated Timestamp",
      field: "updated_at",
      minWidth: 230,
      flex: 2,
      filter: "agDateColumnFilter",
      sort: "desc",
      sortIndex: 0,
      filterParams: {
        browserDatePicker: true,
        comparator: (filterDate, cellValue) => {
          if (!cellValue) return -1;
          const cellDate = new Date(cellValue);
          const filterMidnight = new Date(filterDate);
          filterMidnight.setHours(0, 0, 0, 0);
          const cellMidnight = new Date(cellDate);
          cellMidnight.setHours(0, 0, 0, 0);
          if (cellMidnight < filterMidnight) return -1;
          if (cellMidnight > filterMidnight) return 1;
          return 0;
        },
      },
      valueFormatter: (params) => {
        if (!params.value) return "";
        const date = new Date(params.value);
        const pad = (num) => String(num).padStart(2, "0");
        const day = pad(date.getDate());
        const month = pad(date.getMonth() + 1);
        const year = date.getFullYear();
        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
      },
    },
  ];

  const handleAdd = useCallback(() => {
    setCreateDataSource(true);
    setIsDataSourceAddOrUpdate("Add");
  }, [createDataSource, isDataSourceAddOrUpdate]);

  const handleEdit = useCallback(
    (selectedRow) => {
      setCreateDataSource(true);
      setIsDataSourceAddOrUpdate("Update");
      setSelectedRowIdFromGrid(selectedRow?.id);
    },
    [createDataSource, isDataSourceAddOrUpdate]
  );
  const handleView = useCallback(
    (selectedRow) => {
      setCreateDataSource(true);
      setIsDataSourceAddOrUpdate("View");
      setSelectedRowIdFromGrid(selectedRow?.id);
    },
    [createDataSource, isDataSourceAddOrUpdate]
  );

  const handleCopyModule = useCallback(
    (selectedRow) => {
      setCreateDataSource(true);
      setIsDataSourceAddOrUpdate("Copy");
      setSelectedRowIdFromGrid(selectedRow?.id);
    },
    [createDataSource, isDataSourceAddOrUpdate]
  );
  const getActionVerb = (action: string | null): string => {
    // Use a switch statement to handle each case
    switch (action?.toLowerCase()) {
      case "add":
      case "copy":
        return "added";
      case "update":
        return "updated";
      case "delete":
        return "deleted";
      default:
        return "processed"; // A safe default
    }
  };
  const handleSaveSuccess = useCallback(() => {
    const actionVerb = getActionVerb(isDataSourceAddOrUpdate);
    console.log(`Data source ${actionVerb} successfully!`);
    showSuccess(`Data source ${actionVerb} successfully!`);
    setCreateDataSource(false); // Close the form
    //dispatch(getDataSourceDetailsById(selectedRowIdFromGrid));
    dispatch(getDataSourceDetails());
  }, [dispatch, isDataSourceAddOrUpdate, setCreateDataSource]);

  const handleDelete = () => {
    const selectedRows = gridRef1.current?.api.getSelectedRows();
    console.log("selected rows", selectedRows);

    setConfirmationBoxMsg("Are you sure you want to delete this item?");
    setIsConfirmationBoxOpen(true);
    setSelectedRowIdFromGrid(selectedRows[0]?.id);
    //setSelectedRowIdFromGrid(selectedRows[0]?.module_id);
  };

  // const handleYesBtnClick = useCallback(() => {
  //   dispatch(deleteDataSourceDetails(selectedRowIdFromGrid));
  //   showSuccess("Data source deleted successfully.");
  //   setIsConfirmationBoxOpen(false);
  // }, [selectedRowIdFromGrid]);

  const handleYesBtnClick = useCallback(async () => {
    try {
      setIsConfirmationBoxOpen(false);
      await dispatch(deleteDataSourceDetails(selectedRowIdFromGrid)).unwrap();
      showSuccess("Data source deleted successfully.");
      dispatch(getDataSourceDetails());
    } catch (error: any) {
      console.log(String(error));
      showError(String(error));
    }
  }, [dispatch, selectedRowIdFromGrid, showSuccess, showError]);

  return (
    <>
      {!createDataSource ? (
        <CommonGrid
          gridRefId={gridRef1}
          columnDefs={dataSourceColumnDefs}
          rowData={containerDataSourceList}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
          enableAdd={true}
          enableEdit={true}
          enableDelete={true}
          enableExport={false}
          enableImport={false}
          enableSearchBox={false}
          enablePagination={true}
          enableFullScreen={false}
          enableHeaderMenu={false}
          loading={isLoading}
          enableSave={false}
          onCopy={handleCopyModule}
          CopyColumn={true}
          viewColumn={true}
          rowSelection={"single"}
        />
      ) : (
        <DataSourceDesigner
          selectedDataSourceId={selectedRowIdFromGrid}
          isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
          setCreateDataSource={setCreateDataSource}
          onSaveSuccess={handleSaveSuccess}
        />
      )}
      <CustomeYNDialog
        open={isConfirmationBoxOpen}
        handleYesBtnClick={handleYesBtnClick}
        handleNoBtnClick={() =>
          setIsConfirmationBoxOpen(!isConfirmationBoxOpen)
        }
      >
        {confirmationBoxMsg}
      </CustomeYNDialog>
    </>
  );
};

export default DataSource;
