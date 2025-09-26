import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LinkIcon from "@mui/icons-material/Link";
import PowerIcon from "@mui/icons-material/Power";
import RefreshIcon from "@mui/icons-material/Refresh";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import SaveIcon from "@mui/icons-material/Save";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import SettingsIcon from "@mui/icons-material/Settings";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";
import {
  Box,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Button as MuiMaterialButton,
  Paper,
  Step,
  StepButton,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { AgGridReact } from "ag-grid-react";
import * as ExcelJS from "exceljs";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import CommonGrid from "../../common/components/commonGrid/CommonGrid";
import CustomizedSnackbar, {
  snackbarBgColorType,
} from "../../common/components/snackbar/CustomizedSnackbar";
import LoadApiColumns from "../../api/LoadApiColumns";
import LoadExcelColumns from "../../api/LoadExcelColumns";
import {
  addDataSourceDetails,
  clearSelectedDataSource,
  editDataSourceDetails,
  getDataSourceDetailsById,
} from "../../slices/dataSourceDetailsSlice";
import { getAllPublicSchema } from "../../slices/getAllPublicSchemaSlice";
import { getMasterData } from "../../slices/masterDataSlice";
import { AppDispatch, RootState } from "../../store/store";
import {
  dataActivityOptionsList,
  getCategoryColor,
} from "../constants/data-source-constant";
import {
  ColumnPermission,
  DataSourceColumn,
  DataSourceControlConfig,
  DataSourceDesignerProps,
  DataSourceFormType,
  dataSourceType,
  keySelectListObject,
  RefreshConfigType,
  TabPanelProps,
} from "../types/data-source-type";
import {
  apiAuthTypeOptionsList,
  dbSSLModeOptionsList,
  kafkaSaslMechanismsList,
  mockUsers,
  rabbitMqExchangeTypesList,
} from "../types/dummyDataDS";
import AccessControls from "./AccessControls";
import DataSourceColumnGrid from "./DataSourceColumnGrid";
import LevelStorageOptions from "./LevelStorageOptions";
import RefreshConfig from "./RefreshConfig";
import { useSnackbar } from "../../common/components/snackbar/CustomizedSnackbarNew";
import { fetchIngestResult } from "../../slices/importDataSourceSlice";
import ImportResultModal from "./ImportResultModal";
import { FileBrowser, FileNode, SelectedFileInfo } from "./PredefinedFolder";
import { ConfirmationDialog } from "./ConfirmationDialog";
import LoadDbColumns from "../../api/LoadDbColumns";

const DataSourceDemo: React.FC<DataSourceDesignerProps> = React.memo(
  (props) => {
    const {
      isDataSourceAddOrUpdate = "Add",
      setCreateDataSource,
      selectedDataSourceId = null,
      onSaveSuccess,
    } = props;

    const [mockDataSourcesFallback] = useState<dataSourceType[]>([]);
    const defaultValues: Partial<DataSourceFormType> = {
      datasource_name: "",
      model_name: "",
      selectedCategory: "",
      connector: "",
      path: "",
      note: "",
      fileEncoding: "UTF-8",
      delimiter: ",",
      sheet_name: "",
      excelSheetIndex: 0,
      header: true,
      named_range: "",
      excelUseSpecificRange: false,
      excelSpecificRange: "",
      csvSkipHeaderRows: 0,
      csvSkipFooterRows: 0,
      csvCommentChar: "#",
      dbHost: "",
      dbPort: 0,
      dbUsername: "",
      dbPassword: "",
      dbName: "",
      dbTable: "",
      dbSidOrServiceName: "",
      dbInstanceName: "",
      dbConnectionString: "",
      dbUseSSL: false,
      dbSSLMode: "require",
      apiBaseUrl: "",
      apiEndpoint: "",
      apiAuthType: "None",
      apiKeyOrToken: "",
      apiKeyHeaderName: "X-API-KEY",
      apiKeyIn: "Header",
      apiUsername: "",
      apiPassword: "",
      apiOauthTokenUrl: "",
      apiOauthClientId: "",
      apiOauthClientSecret: "",
      apiOauthScope: "",
      apiCustomHeaders: "{}",
      apiQueryParams: "{}",
      apiRequestTimeout: 30,
      apiResponsePath: "",
      eventBrokerUrl: "",
      eventTopicOrQueue: "",
      eventGroupId: "",
      eventRoutingKey: "",
      awsRegion: "",
      kinesisAwsAccessKeyId: "",
      kinesisAwsSecretAccessKey: "",
      kafkaSslEnabled: false,
      kafkaSaslMechanism: "PLAIN",
      rabbitMqVhost: "/",
      rabbitMqExchangeType: "direct",
      dataActivities: [],
      apiMethodCreate: "",
      apiMethodRead: "",
      apiMethodUpdate: "",
      apiMethodDelete: "",
      useLocalStorage: false,
      existingLocalTable: "",
      localStorageTableName: "",
      createAuditTable: false,
      auditTableName: "",
    };

    const { control, handleSubmit, getValues, watch, reset, setValue } =
      useForm<DataSourceFormType>({ defaultValues });

    const rootGridRef = React.useRef<AgGridReact>(null);
    const level1GridRef = React.useRef<AgGridReact>(null);
    const level2GridRef = React.useRef<AgGridReact>(null);
    const level3GridRef = React.useRef<AgGridReact>(null);
    const {
      containerDataSourceList,
      selectedDataSource: dsToEdit,
      isFetchingDetails: editLoading,
      isLoading: sourceActionsLoading,
    } = useSelector((state: RootState) => state.dataSourceDetails);
    const { masterData } = useSelector(
      (state: RootState) => state.getMasterData
    );
    const currentDataSourceList =
      containerDataSourceList && containerDataSourceList.length > 0
        ? containerDataSourceList
        : mockDataSourcesFallback;
    const { showSuccess, showError, showWarning } = useSnackbar();
    const watchedSelectedCategory = watch("selectedCategory");
    const watchedConnector = watch("connector");
    const watchedUseLocalStorage = watch("useLocalStorage");
    const watchedDataActivities = watch("dataActivities", []);
    const [selectedSheet, setSelectedSheet] = useState<string>("");
    const [specificConnectorTypeOptions, setSpecificConnectorTypeOptions] =
      useState<{ value: string; label: string }[]>([
        { value: "", label: "Select Type..." },
      ]);
    const [purposeMessage, setPurposeMessage] = useState("");
    const [noOfLevel, setNoOfLevel] = useState<number>(0);
    const [rootLevelColumn, setRootLevelColumn] = React.useState<any[]>([]);
    const [rootSelectedKey, setRootSelectedKey] = useState<string | null>(null);
    const [rootKeySelectList, setRootKeySelectList] = useState<
      keySelectListObject[]
    >([]);
    const { categories } = useSelector(
      (state: RootState) => state.getCategories
    );
    const { getAllSchema } = useSelector(
      (state: RootState) => state.getAllSchema
    );
    const [activeStep, setActiveStep] = useState(0);
    const steps = [
      "Source Information",
      "Columns Configuration",
      "Storage",
      "Security",
    ];
    const [isConfirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [pendingChange, setPendingChange] = useState<{
      fieldName: keyof DataSourceFormType;
      newValue: string;
    } | null>(null);
    const handleStep = (step: number) => () => {
      setActiveStep(step);
    };
    const [isControlsModalOpen, setIsControlsModalOpen] = useState(false);
    const [isRefreshConfigModalOpen, setIsRefreshConfigModalOpen] =
      useState(false);
    const [currentUserOrRoleForControls, setCurrentUserOrRoleForControls] =
      useState("");
    const [currentColumnPermissions, setCurrentColumnPermissions] = useState<
      ColumnPermission[]
    >([]);
    const [currentRowFilter, setCurrentRowFilter] = useState("");
    const [dataSourceControlsConfig, setDataSourceControlsConfig] = useState<
      DataSourceControlConfig[]
    >([]);
    const [showResultModal, setShowResultModal] = useState(false);
    const [importResult, setImportResult] = useState<any>(null);
    const [level1Column, setLevel1Column] = React.useState<any[] | null>([]);
    const [level2Column, setLevel2Column] = React.useState<any[] | null>([]);
    const [level3Column, setLevel3Column] = React.useState<any[] | null>([]);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [level1SelectedKey, setLevel1SelectedKey] = useState<string | null>(
      null
    );
    const [level2SelectedKey, setLevel2SelectedKey] = useState<string | null>(
      null
    );
    const [level1KeySelectList, setLevel1KeySelectList] = useState<
      keySelectListObject[]
    >([]);
    const [level2KeySelectList, setLevel2KeySelectList] = useState<
      keySelectListObject[]
    >([]);
    const dispatch = useDispatch<AppDispatch>();
    const [excelSheetNames, setExcelSheetNames] = useState<string[]>([]);
    const [excelNamedRanges, setExcelNamedRanges] = useState<string[]>([]);
    const [isLoadingFileDetails, setIsLoadingFileDetails] = useState(false);
    const [isColumnLoading, setIsColumnLoading] = useState(false);
    const [workbook, setWorkbook] = useState<ExcelJS.Workbook | null>(null);
    const [filteredNamedRanges, setFilteredNamedRanges] = useState<string[]>(
      []
    );
    const [isBrowserOpen, setBrowserOpen] = useState(false);
    const [selectedFileInfo, setSelectedFileInfo] = useState<FileNode | null>(
      null
    );

    const handleFinalFileSelect = (file: FileNode) => {
      setSelectedFileInfo(file);
    };
    const [isTestingConnection, setIsTestingConnection] = useState(false);
    const [isColumnLoadingAction, setIsColumnLoadingAction] = useState(false);
    const [rawApiPreview, setRawApiPreview] = useState<string>("");
    const watchedExcelSheetName = watch("sheet_name");
    const [currentRefreshConfig, setCurrentRefreshConfig] =
      useState<RefreshConfigType>({
        type: "Manual",
        overrideDefaultSource: false,
      });
    const [allAvailableColumns, setAllAvailableColumns] = useState<string[]>(
      []
    );
    const [isLoadColumnConfirmOpen, setLoadColumnConfirmOpen] = useState(false);
    const [levelStorageConfig, setLevelStorageConfig] = useState({
      root: {
        useLocalStorage: false,
        existingTableName: "",
        tableName: "",
        createAudit: false,
        auditTableName: "",
      },
      level1: {
        useLocalStorage: false,
        existingTableName: "",
        tableName: "",
        createAudit: false,
        auditTableName: "",
      },
      level2: {
        useLocalStorage: false,
        existingTableName: "",
        tableName: "",
        createAudit: false,
        auditTableName: "",
      },
      level3: {
        useLocalStorage: false,
        existingTableName: "",
        tableName: "",
        createAudit: false,
        auditTableName: "",
      },
    });
    const handleLevelStorageChange = useCallback((levelName, newConfig) => {
      setLevelStorageConfig((prev) => ({
        ...prev,
        [levelName]: newConfig,
      }));
    }, []);
    const [isEditingControl, setIsEditingControl] = useState(false);

    const controlsGridRef = React.useRef<AgGridReact>(null);
    const controlsSummaryColumnDefs = [
      { headerName: "Role/User", field: "userOrRole", flex: 1 },
      {
        headerName: "Row Level Filter",
        field: "rowFilterCondition",
        flex: 2,
        valueFormatter: (params) => params.value || "N/A",
      },
      {
        headerName: "Column Access",
        field: "permissions",
        flex: 3,
        valueFormatter: (params) =>
          params.value
            .map(
              (p) => `${p.column} (${p.read ? "R" : ""}${p.write ? "W" : ""})`
            )
            .join(", "),
      },
    ];
    const handleConfirmCancel = () => {
      setConfirmDialogOpen(false);
      setPendingChange(null);
    };

    const handleConfirmContinue = () => {
      if (pendingChange) {
        performFullReset();
        setValue(pendingChange.fieldName, pendingChange.newValue, {
          shouldDirty: true,
        });
        if (pendingChange.fieldName === "selectedCategory") {
          setValue("connector", "");
        }
      }
      setConfirmDialogOpen(false);
      setPendingChange(null);
    };

    const handleConnectorChange = (
      fieldName: keyof DataSourceFormType,
      newValue: string
    ) => {
      const currentCategory = getValues("selectedCategory");
      const currentConnector = getValues("connector");
      const currentValue = getValues(fieldName);
      if (newValue === currentValue) {
        return;
      }
      if (!currentCategory && !currentConnector) {
        setValue(fieldName, newValue);
        if (fieldName === "selectedCategory") {
          setValue("connector", "");
        }
        return;
      }
      const hasDependentData =
        rootLevelColumn.length > 0 ||
        !!getValues("path") ||
        !!getValues("dbHost") ||
        !!getValues("apiBaseUrl") ||
        !!getValues("eventBrokerUrl");
      if (hasDependentData) {
        setPendingChange({ fieldName, newValue });
        setConfirmDialogOpen(true);
      } else {
        setValue(fieldName, newValue);
        if (fieldName === "selectedCategory") {
          setValue("connector", "");
        }
      }
    };
    const performFullReset = useCallback(() => {
      const fieldsToKeep = {
        datasource_name: getValues("datasource_name"),
        note: getValues("note"),
        selectedCategory: getValues("selectedCategory"),
      };
      reset({ ...defaultValues, ...fieldsToKeep });
      setRootLevelColumn([]);
      setLevel1Column([]);
      setLevel2Column([]);
      setLevel3Column([]);
      setNoOfLevel(0);
      setUploadedFile(null);
      setWorkbook(null);
      setExcelSheetNames([]);
      setFilteredNamedRanges([]);
      setRootSelectedKey(null);
      setLevel1SelectedKey(null);
      setLevel2SelectedKey(null);
      setRootKeySelectList([]);
      setLevel1KeySelectList([]);
      setLevel2KeySelectList([]);
      setLevelStorageConfig({
        root: {
          useLocalStorage: false,
          existingTableName: "",
          tableName: "",
          createAudit: false,
          auditTableName: "",
        },
        level1: {
          useLocalStorage: false,
          existingTableName: "",
          tableName: "",
          createAudit: false,
          auditTableName: "",
        },
        level2: {
          useLocalStorage: false,
          existingTableName: "",
          tableName: "",
          createAudit: false,
          auditTableName: "",
        },
        level3: {
          useLocalStorage: false,
          existingTableName: "",
          tableName: "",
          createAudit: false,
          auditTableName: "",
        },
      });
      setDataSourceControlsConfig([]);
      setActiveStep(0);
    }, [reset, getValues]);
    const triggerLoadColumns = () => {
      if (rootLevelColumn.length > 0) {
        setLoadColumnConfirmOpen(true);
      } else {
        handlePreviewColumns(false);
      }
    };
    const handleLoadColumnConfirm = () => {
      handlePreviewColumns(false);
      setLoadColumnConfirmOpen(false);
    };
    const handleLoadColumnCancel = () => {
      setLoadColumnConfirmOpen(false);
    };

    useEffect(() => {
      console.log("containerDataSourceList", containerDataSourceList);
      dispatch(getMasterData());
      dispatch(getAllPublicSchema());
    }, [dispatch]);

    useEffect(() => {}, [specificConnectorTypeOptions]);
    const connectorTypeOptions = useMemo(() => {
      if (watchedSelectedCategory && masterData.length > 0) {
        const categoryObject = masterData.find(
          (cat: any) => cat.name === watchedSelectedCategory
        );

        if (categoryObject?.details) {
          const filteredTypes = categoryObject.details
            .map((type: any) => {
              if (!type || !type.name) return null;
              return { value: type.name, label: type.name };
            })
            .filter(Boolean); // Safety filter

          return [{ value: "", label: "Select Type..." }, ...filteredTypes];
        }
      }
      return [{ value: "", label: "Select Type..." }];
    }, [watchedSelectedCategory, masterData]); // It only re-calculates when these change

    const isAnyLevelUsingLocalStorage = useMemo(() => {
      return Object.values(levelStorageConfig).some(
        (level) => level.useLocalStorage
      );
    }, [levelStorageConfig]);

    useEffect(() => {
      let msg = "";
      const category = watchedSelectedCategory;
      const specificType = watchedConnector;
      if (category) {
        if (specificType) {
          msg = `Configuring ${specificType.replace(category + ": ", "")} connector within ${category}.`;
        } else {
          msg = `Configuring a ${category} connector. Select a specific type.`;
        }

        let effectiveDataActivities = watchedDataActivities;
        if (!isAnyLevelUsingLocalStorage) {
          effectiveDataActivities = watchedDataActivities.filter(
            (act) => act === "View / ReadOnly"
          );
          if (
            watchedDataActivities.some((act) =>
              ["Insert", "Update", "Delete"].includes(act)
            )
          ) {
            msg += ` (Note: Insert/Update/Delete operations disabled as data is not stored locally).`;
          }
        }
        if (effectiveDataActivities.length > 0) {
          msg += ` Operations: ${effectiveDataActivities.join(", ")}.`;
        }

        if (isAnyLevelUsingLocalStorage) {
          msg += ` Data will be persisted locally.`;
        } else {
          msg += ` Data is from a third-party source.`;
        }
      } else {
        msg = "Select a connector category and type to see details.";
      }
      setPurposeMessage(msg);
    }, [
      watchedSelectedCategory,
      watchedConnector,
      watchedDataActivities,
      watchedUseLocalStorage,
      isAnyLevelUsingLocalStorage,
    ]);

    useEffect(() => {
      const currentActivities = getValues("dataActivities") || [];
      let newActivities = [...currentActivities];
      if (!newActivities.includes("View / ReadOnly")) {
        newActivities.push("View / ReadOnly");
      }
      if (!isAnyLevelUsingLocalStorage) {
        newActivities = ["View / ReadOnly"]; // Keep only the read-only option
      }
      const sortedCurrent = [...currentActivities].sort();
      const sortedNew = [...newActivities].sort();

      if (JSON.stringify(sortedCurrent) !== JSON.stringify(sortedNew)) {
        setValue("dataActivities", newActivities, { shouldDirty: true });
      }
    }, [isAnyLevelUsingLocalStorage, getValues, setValue]);

    useEffect(() => {
      if (
        (isDataSourceAddOrUpdate === "Update" ||
          isDataSourceAddOrUpdate === "Copy" ||
          isDataSourceAddOrUpdate === "View") &&
        selectedDataSourceId !== null
      ) {
        reset({});
        dispatch(getDataSourceDetailsById(selectedDataSourceId));
      } else {
        reset(defaultValues);
        setRootLevelColumn([]);
        setLevel1Column([]);
        setLevel2Column([]);
        setNoOfLevel(0);
      }
      return () => {
        dispatch(clearSelectedDataSource()); // Use the new cleanup action
      };
    }, [isDataSourceAddOrUpdate, selectedDataSourceId, dispatch, reset]);

    const dataSourceAddUpdateCopy = () => {
      if (
        (isDataSourceAddOrUpdate === "Update" ||
          isDataSourceAddOrUpdate === "Copy" ||
          isDataSourceAddOrUpdate === "View") &&
        selectedDataSourceId !== null
      ) {
        if (dsToEdit && masterData.length > 0) {
          const connectorType = dsToEdit.sourcedetails.name;
          const categoryObject = masterData.find((cat: any) =>
            cat.details.some((d: any) => d.name === dsToEdit.sourcedetails.name)
          );
          const mappedCategory = categoryObject ? categoryObject.name : "";

          let detailedParams = {};
          try {
            if (dsToEdit.tableconfiguratons) {
              detailedParams = dsToEdit.columns;
            } else if (typeof dsToEdit.configurationdetails === "object") {
              detailedParams = dsToEdit.configurationdetails;
            }
          } catch (e) {
            console.warn("Could not parse connection_details JSON:", e);
          }

          try {
            const connectionParams = dsToEdit.configurationdetails.reduce(
              (acc, detail) => {
                const keyMapping: { [key: string]: keyof DataSourceFormType } =
                  {
                    //file base
                    path: "path",
                    delimiter: "delimiter",
                    sheet_name: "sheet_name",
                    excelSheetIndex: "excelSheetIndex",
                    header: "header",
                    named_range: "named_range",
                    excelUseSpecificRange: "excelUseSpecificRange",
                    excelSpecificRange: "excelSpecificRange",
                    //api base
                    apiBaseUrl: "apiBaseUrl",
                    apiEndpoint: "apiEndpoint",
                    apiAuthType: "apiAuthType",
                    apiKeyOrToken: "apiKeyOrToken",
                    apiKeyHeaderName: "apiKeyHeaderName",
                    apiKeyIn: "apiKeyIn",
                    apiUsername: "apiUsername",
                    apiPassword: "apiPassword",
                    apiOauthTokenUrl: "apiOauthTokenUrl",
                    apiOauthClientId: "apiOauthClientId",
                    apiOauthClientSecret: "apiOauthClientSecret",
                    apiOauthScope: "apiOauthScope",
                    apiCustomHeaders: "apiCustomHeaders",
                    apiQueryParams: "apiQueryParams",
                    // server-side key used when saved
                    data_key: "apiResponsePath",
                    apiRequestTimeout: "apiRequestTimeout",
                    //db mapping
                    dbHost: "dbHost",
                    dbPort: "dbPort",
                    dbUsername: "dbUsername",
                    dbPassword: "dbPassword",
                    dbName: "dbName",
                    dbTable: "dbTable",
                    dbSidOrServiceName: "dbSidOrServiceName",
                    dbInstanceName: "dbInstanceName",
                    dbConnectionString: "dbConnectionString",
                    dbSchema:"dbSchema",
                    dbObjectType:"dbObjectType",
                    dbUseSSL: "dbUseSSL",
                    dbSSLMode: "dbSSLMode",
                  };
                const formKey = keyMapping[detail.configurationname];
                if (formKey) {
                  const valueFromApi = detail.configurationvalue;
                  const expectedType = typeof defaultValues[formKey];
                  if (expectedType === "boolean") {
                    (acc[formKey] as any) =
                      valueFromApi?.toLowerCase() === "true";
                  } else if (expectedType === "number") {
                    (acc[formKey] as any) = parseFloat(valueFromApi) || 0;
                  } else {
                    (acc[formKey] as any) = valueFromApi;
                  }
                }
                return acc;
              },
              {} as Partial<DataSourceFormType>
            );
            const formatColumnForGrid = (apiCol: DataSourceColumn) => {
              if (!apiCol) return null;
              console.log("apiCol", apiCol);
              return {
                id: apiCol.id,
                columnname: apiCol.columnname,
                display_name: apiCol.displayname,
                data_type: apiCol.coldatatype,
                size: apiCol.colsize,
                format: apiCol.format,
                is_primarykey: apiCol.isprimarycol,
                is_unique: apiCol.isuniquecol,
                is_nullable: apiCol.isnullablecol,
                is_visible: apiCol.isvisible,
                default_value: apiCol.defaultvalue,
                filter: apiCol.filter,
                help_text: apiCol.helptext,
                ordercol: apiCol.ordercol,
                computationFormula: apiCol.computationcol,
                aggregationFunc: apiCol.aggcol,
                validation: apiCol.validationcol,
                isNew: apiCol?.isaddoncolumn,
              };
            };
            const savedSheetName = connectionParams.sheet_name;
            const savedNamedRange = connectionParams.named_range;
            if (savedSheetName) {
              setExcelSheetNames([savedSheetName]);
            }
            if (savedNamedRange) {
              setFilteredNamedRanges([savedNamedRange]);
            }

            const columnJson = dsToEdit.columns;

            const rootColumns = columnJson
              .map(formatColumnForGrid)
              .filter(Boolean); // .filter(Boolean) removes any nulls
            setRootLevelColumn(rootColumns);
            const level1Columns = columnJson
              .flatMap((rootCol) =>
                (rootCol.children || []).map(formatColumnForGrid)
              )
              .filter(Boolean);
            setLevel1Column(level1Columns);
            const level2Columns = columnJson
              .flatMap((rootCol) => rootCol.children || [])
              .flatMap((level1Col) =>
                (level1Col.children || []).map(formatColumnForGrid)
              )
              .filter(Boolean);
            setLevel2Column(level2Columns);
            let levelCount = 0;
            if (level1Columns.length > 0) levelCount = 1;
            if (level2Columns.length > 0) levelCount = 2;
            setNoOfLevel(levelCount);
            setAllAvailableColumns(rootColumns.map((c) => c.columnname));
            setRootKeySelectList(
              rootColumns.map((c, i) => ({
                rowIndex: i,
                keyValue: c.columnname,
              }))
            );
            const newLevelStorageConfig = { ...levelStorageConfig };
            const allActivities = new Set<string>();

            const rootTableConfig = dsToEdit.tableconfiguratons?.find(
              (t) => t.nodename === "root"
            );

            if (rootTableConfig) {
              newLevelStorageConfig.root = {
                useLocalStorage: true,
                tableName: rootTableConfig.tablename,
                createAudit: !!rootTableConfig.audittablename,
                auditTableName: rootTableConfig.audittablename || "",
                existingTableName: "",
              };
              if (rootTableConfig.canread) allActivities.add("View / ReadOnly");
              if (rootTableConfig.canwrite) allActivities.add("Insert");
              if (rootTableConfig.canupdate) allActivities.add("Update");
              if (rootTableConfig.candelete) allActivities.add("Delete");

              const level1TableConfig = dsToEdit.tableconfiguratons?.find(
                (t) => t.nodename === "level1"
              );
              if (level1TableConfig) {
                newLevelStorageConfig.level1 = {
                  useLocalStorage: true,
                  tableName: level1TableConfig.tablename,
                  createAudit: !!level1TableConfig.audittablename,
                  auditTableName: level1TableConfig.audittablename || "",
                  existingTableName: "",
                };
              }
              const level2TableConfig = dsToEdit.tableconfiguratons?.find(
                (t) => t.nodename === "level2"
              );
              if (level2TableConfig) {
                newLevelStorageConfig.level2 = {
                  useLocalStorage: true,
                  tableName: level2TableConfig.tablename,
                  createAudit: !!level2TableConfig.audittablename,
                  auditTableName: level2TableConfig.audittablename || "",
                  existingTableName: "",
                };
              }
              const level3TableConfig = dsToEdit.tableconfiguratons?.find(
                (t) => t.nodename === "level2"
              );
              if (level3TableConfig) {
                newLevelStorageConfig.level3 = {
                  useLocalStorage: true,
                  tableName: level3TableConfig.tablename,
                  createAudit: !!level3TableConfig.audittablename,
                  auditTableName: level3TableConfig.audittablename || "",
                  existingTableName: "",
                };
              }
            }
            setLevelStorageConfig(newLevelStorageConfig);
            reset({
              ...defaultValues,
              datasource_name:
                isDataSourceAddOrUpdate === "Copy"
                  ? `${dsToEdit.name} (Copy)`
                  : dsToEdit.name,
              model_name: dsToEdit.name,
              note: dsToEdit.note,
              selectedCategory: mappedCategory,
              connector: connectorType,
              dataActivities: Array.from(allActivities),
              ...connectionParams,
              ...detailedParams,
            });
          } catch (e) {
            console.error("Error parsing columns JSON for AG Grid:", e);
            setRootLevelColumn([]);
            setAllAvailableColumns([]);
            setRootKeySelectList([]);
          }
        }
      } else if (isDataSourceAddOrUpdate === "Add") {
        reset(defaultValues);
        setRootLevelColumn([]);
        setNoOfLevel(0);
        setDataSourceControlsConfig([]);
        setCurrentRefreshConfig({
          type: "Manual",
          overrideDefaultSource: false,
        });
        setLevelStorageConfig({
          root: {
            useLocalStorage: false,
            existingTableName: "",
            tableName: "",
            createAudit: false,
            auditTableName: "",
          },
          level1: {
            useLocalStorage: false,
            existingTableName: "",
            tableName: "",
            createAudit: false,
            auditTableName: "",
          },
          level2: {
            useLocalStorage: false,
            existingTableName: "",
            tableName: "",
            createAudit: false,
            auditTableName: "",
          },
          level3: {
            useLocalStorage: false,
            existingTableName: "",
            tableName: "",
            createAudit: false,
            auditTableName: "",
          },
        });
        setAllAvailableColumns([]);
        setRootKeySelectList([]);
      }
    };
    useEffect(() => {
      dataSourceAddUpdateCopy();
    }, [
      isDataSourceAddOrUpdate,
      selectedDataSourceId,
      currentDataSourceList,
      reset,
      setValue,
      dsToEdit,
      categories,
    ]);

    const handleDataSourceSubmission = async (formData: DataSourceFormType) => {
      const rootCols = getAllRows(rootGridRef);
      const level1Cols = getAllRows(level1GridRef);

      if (
        formData.useLocalStorage &&
        !rootCols.some((col) => col.is_primarykey)
      ) {
        showWarning(
          "Please mark a Primary Key in the Column Configuration grid before saving a locally stored data source."
        );
        return;
      }
      const getSourceDetailsId = () => {
        const category = masterData.find(
          (c: any) => c.name === formData.selectedCategory
        );
        if (category) {
          const detail = category.details.find(
            (d: any) => d.name === formData.connector
          );
          return detail ? detail.did : 0;
        }
        return 0;
      };

      const buildConfigurationDetails = () => {
        const details: {
          configurationname: string;
          configurationvalue: string;
        }[] = [];
        const category = formData.selectedCategory;
        const connector = formData.connector;

        const buildFromMapping = (mapping: {
          [key in keyof DataSourceFormType]?: string;
        }) => {
          for (const key in mapping) {
            const formKey = key as keyof DataSourceFormType;
            const value = formData[formKey];
            if (value !== null && value !== undefined && value !== "") {
              details.push({
                configurationname: mapping[formKey]!,
                configurationvalue: String(value),
              });
            }
          }
        };

        const fileCommonMapping = {
          path: "path",
          fileEncoding: "fileEncoding",
        };
        const csvMapping = { ...fileCommonMapping, delimiter: "delimiter" };
        const excelMapping = {
          ...fileCommonMapping,
          sheet_name: "sheet_name",
          excelSheetIndex: "excelSheetIndex",
          header: "header",
          named_range: "named_range",
          excelUseSpecificRange: "excelUseSpecificRange",
          excelSpecificRange: "excelSpecificRange",
        };

        const databaseMapping = {
          dbHost: "dbHost",
          dbPort: "dbPort",
          dbUsername: "dbUsername",
          dbPassword: "dbPassword",
          dbName: "dbName",
          dbTable: "dbTable",
          dbSidOrServiceName: "dbSidOrServiceName",
          dbInstanceName: "dbInstanceName",
          dbConnectionString: "dbConnectionString",
          dbSchema:"dbSchema",
          dbObjectType:"dbObjectType",
          dbUseSSL: "dbUseSSL",
          dbSSLMode: "dbSSLMode",
        };

        const apiMapping = {
          apiBaseUrl: "apiBaseUrl",
          apiEndpoint: "apiEndpoint",
          apiAuthType: "apiAuthType",
          apiKeyOrToken: "apiKeyOrToken",
          apiKeyHeaderName: "apiKeyHeaderName",
          apiKeyIn: "apiKeyIn",
          apiUsername: "apiUsername",
          apiPassword: "apiPassword",
          apiOauthTokenUrl: "apiOauthTokenUrl",
          apiOauthClientId: "apiOauthClientId",
          apiOauthClientSecret: "apiOauthClientSecret",
          apiOauthScope: "apiOauthScope",
          apiCustomHeaders: "apiCustomHeaders",
          apiQueryParams: "apiQueryParams",
          apiResponsePath: "data_key",
          apiRequestTimeout: "apiRequestTimeout",
        };

        const eventBasedMapping = {
          eventBrokerUrl: "eventBrokerUrl",
          eventTopicOrQueue: "eventTopicOrQueue",
          eventGroupId: "eventGroupId",
          eventRoutingKey: "eventRoutingKey",
          awsRegion: "awsRegion",
          kinesisAwsAccessKeyId: "kinesisAwsAccessKeyId",
          kinesisAwsSecretAccessKey: "kinesisAwsSecretAccessKey",
          kafkaSslEnabled: "kafkaSslEnabled",
          kafkaSaslMechanism: "kafkaSaslMechanism",
          rabbitMqVhost: "rabbitMqVhost",
          rabbitMqExchangeType: "rabbitMqExchangeType",
        };
        if (category?.toLowerCase() === "file") {
          const lowerConnector = connector?.toLowerCase();
          if (lowerConnector === "csv" || lowerConnector === "text") {
            buildFromMapping(csvMapping);
          } else if (lowerConnector === "excel") {
            buildFromMapping(excelMapping);
          } else {
            buildFromMapping(fileCommonMapping);
          }
        } else if (category?.toLowerCase() === "database") {
          buildFromMapping(databaseMapping);
        } else if (category?.toLowerCase() === "api") {
          buildFromMapping(apiMapping);
        } else if (category?.toLowerCase() === "event based") {
          buildFromMapping(eventBasedMapping);
        }

        return details;
      };
      const formatGridColToApiCol = (
        gridCol: any,
        nodeName: string,
        parentId: string | null = null
      ) => {
        console.log("gridCol", gridCol);
        return {
          columnname: gridCol.columnname,
          displayname: gridCol.display_name,
          coldatatype: gridCol.data_type,
          colsize: String(gridCol.size || "0"), // API expects string
          format: gridCol.format || "",
          isprimarycol: gridCol.is_primarykey,
          isuniquecol: gridCol.is_unique,
          isnullablecol: gridCol.is_nullable,
          filter: gridCol.filter,
          isvisible: gridCol.is_visible,
          defaultvalue: gridCol.default_value || "",
          helptext: gridCol.help_text || "",
          ordercol: gridCol.ordercol || 0,
          computationcol: gridCol.computationFormula || "",
          aggcol: gridCol.aggregationFunc || "",
          validationcol: gridCol.validation || "",
          nodename: nodeName,
          isaddoncolumn: gridCol.isNew, // Example logic
          parent: parentId,
        };
      };

      const buildNestedColumns = () => {
        const apiColumns = rootCols.map((rootCol) => {
          const formattedRoot = formatGridColToApiCol(rootCol, "root");
          const children = level1Cols.map((level1Col) => {
            return formatGridColToApiCol(level1Col, "level1", rootCol.id);
          });

          return { ...formattedRoot, children: children };
        });
        return apiColumns;
      };
      const buildTableConfigurations = () => {
        const configs = [];
        const activities = formData.dataActivities || [];

        if (levelStorageConfig.root.useLocalStorage) {
          configs.push({
            tablename: levelStorageConfig.root.tableName,
            audittablename: levelStorageConfig.root.createAudit
              ? levelStorageConfig.root.auditTableName
              : "",
            nodename: "root",
            canwrite: activities.includes("Insert"),
            canupdate: activities.includes("Update"),
            candelete: activities.includes("Delete"),
            canread: activities.includes("View / ReadOnly"),
            parent: null,
          });
        }
        if (levelStorageConfig.level1.useLocalStorage) {
          configs.push({
            tablename: levelStorageConfig.level1.tableName,
            audittablename: levelStorageConfig.level1.createAudit
              ? levelStorageConfig.level1.auditTableName
              : "",
            nodename: "level1",
            parent: null, // TODO: Determine how to link this to a parent node ID
          });
        }
        if (levelStorageConfig.level2.useLocalStorage) {
          configs.push({
            tablename: levelStorageConfig.level2.tableName,
            audittablename: levelStorageConfig.level2.createAudit
              ? levelStorageConfig.level2.auditTableName
              : "",
            nodename: "level2",
            parent: null,
          });
        }
        if (levelStorageConfig.level3.useLocalStorage) {
          configs.push({
            tablename: levelStorageConfig.level3.tableName,
            audittablename: levelStorageConfig.level3.createAudit
              ? levelStorageConfig.level3.auditTableName
              : "",
            nodename: "level3",
            parent: null,
          });
        }
        return configs;
      };

      const payloadToSave = {
        id: selectedDataSourceId,
        name: formData.datasource_name,
        note: formData.note,
        sourcedetails: getSourceDetailsId(),
        configurationdetails: buildConfigurationDetails(),
        columns: buildNestedColumns(),
        tableconfiguratons: buildTableConfigurations(),
      };
      try {
        const actionToDispatch =
          isDataSourceAddOrUpdate === "Add" ||
          isDataSourceAddOrUpdate === "Copy"
            ? addDataSourceDetails(payloadToSave)
            : editDataSourceDetails(payloadToSave);

        await dispatch(actionToDispatch).unwrap();
        console.log(
          `Data source ${isDataSourceAddOrUpdate?.toLowerCase()}ed successfully!`
        );
        if (typeof onSaveSuccess === "function") {
          onSaveSuccess();
        }
      } catch (error: any) {
        console.log(`"show error${error}`);
        showError(String(error));
      }
    };

    const addColumnRow = useCallback(
      (
        fieldName:
          | "Root key column"
          | "level1 key column"
          | "level2 key column"
          | "level3 key column"
      ) => {
        const newRow: any = {
          id: `new_${Date.now()}`,
          columnname: "",
          display_name: "",
          data_type: "",
          size: 255, // POINT 1: Default size
          format: null, // POINT 2: Default format
          is_primarykey: false, // POINT 6
          is_unique: false, // POINT 5
          is_nullable: false,
          is_visible: true,
          default_value: "",
          help_text: null,
          sequence: null,
          children: null,
          isNew: true,
        };

        switch (fieldName) {
          case "Root key column":
            setRootLevelColumn((prev) => [...prev, newRow]);
            break;
          case "level1 key column":
            setLevel1Column((prev) => [...(prev || []), newRow]);
            break;
          case "level2 key column":
            setLevel2Column((prev) => [...(prev || []), newRow]);
            break;
          case "level3 key column":
            setLevel3Column((prev) => [...(prev || []), newRow]);
            break;
        }
      },
      []
    );

    const columnsUsedInFormulas = useMemo(() => {
      const usedNames = new Set<string>();
      const allLevelsData = [
        rootLevelColumn,
        level1Column,
        level2Column,
        level3Column,
      ];
      allLevelsData.forEach((levelColumns) => {
        if (Array.isArray(levelColumns)) {
          levelColumns.forEach((col) => {
            if (col && col.computationFormula) {
              const matches =
                col.computationFormula.match(/\{([^}]+)\}/g) || [];
              matches.forEach((match) => {
                const extractedName = match.substring(1, match.length - 1);
                usedNames.add(extractedName);
              });
            }
          });
        }
      });

      return usedNames;
    }, [rootLevelColumn, level1Column, level2Column, level3Column]);

    const deleteColumnRow = useCallback(
      (selectedRow, gridRefId, formField) => {
        if (!selectedRow || typeof selectedRow.id === "undefined") {
          console.error("Delete function called without a valid row object.");
          showWarning("No row selected or row is invalid.");
          return;
        }

        if (selectedRow.isNew !== true) {
          showWarning("Cannot delete a column that has already been saved.");
          return;
        }

        if (columnsUsedInFormulas.has(selectedRow.columnname)) {
          showWarning(
            `Cannot delete: Column "${selectedRow.columnname}" is used in a formula.`
          );
          return;
        }

        const idToDelete = selectedRow.id;
        const columnnameToDelete = selectedRow.columnname;
        switch (formField) {
          case "Root key column": {
            const newColumnList = rootLevelColumn.filter(
              (row) => row.id !== idToDelete
            );
            setRootLevelColumn(newColumnList);

            const newKeySelectList = newColumnList.map((row, index) => ({
              rowIndex: index,
              keyValue: row.columnname,
            }));
            setRootKeySelectList(newKeySelectList);

            if (rootSelectedKey === columnnameToDelete) {
              setRootSelectedKey(null);
            }
            break;
          }

          case "level1 key column": {
            const newColumnList: any = (level1Column || []).filter(
              (row: any) => row.id !== idToDelete
            );
            setLevel1Column(newColumnList);

            const newKeySelectList = newColumnList.map(
              (row: any, index: any) => ({
                rowIndex: index,
                keyValue: row.columnname,
              })
            );
            setLevel1KeySelectList(newKeySelectList);

            if (level1SelectedKey === columnnameToDelete) {
              setLevel1SelectedKey(null);
            }
            break;
          }

          case "level2 key column": {
            const newColumnList: any = (level2Column || []).filter(
              (row: any) => row.id !== idToDelete
            );
            setLevel2Column(newColumnList);

            const newKeySelectList = newColumnList.map(
              (row: any, index: any) => ({
                rowIndex: index,
                keyValue: row.columnname,
              })
            );
            setLevel2KeySelectList(newKeySelectList);

            if (level2SelectedKey === columnnameToDelete) {
              setLevel2SelectedKey(null);
            }
            break;
          }

          default:
            console.warn(
              "deleteColumnRow called with unknown formField:",
              formField
            );
            break;
        }
      },
      [
        columnsUsedInFormulas,
        rootLevelColumn,
        setRootLevelColumn,
        setRootKeySelectList,
        rootSelectedKey,
        setRootSelectedKey,
        level1Column,
        setLevel1Column,
        setLevel1KeySelectList,
        level1SelectedKey,
        setLevel1SelectedKey,
        level2Column,
        setLevel2Column,
        setLevel2KeySelectList,
        level2SelectedKey,
        setLevel2KeySelectList,
      ]
    );
    const getAllRows = (gridRefId) => {
      const gridApi = gridRefId.current?.api;
      let data: any[] = [];
      if (gridApi) {
        gridApi.forEachNode((node) => data.push(node.data));
      }
      return data;
    };
    const handleKeyColumnOnChange = useCallback(
      (selectedValue: any, fieldName: any) => {
        switch (fieldName) {
          case "Root key column":
            setRootSelectedKey(selectedValue);
            break;
          case "level1 key column":
            setLevel1SelectedKey(selectedValue);
            break;
          case "level2 key column":
            setLevel2SelectedKey(selectedValue);
            break;
          default:
            break;
        }
      },
      []
    );
    const handleColumnNameOnChange = useCallback(
      (columnName: any, fieldName: any, rowIndexNumber: number) => {
        switch (fieldName) {
          case "Root key column":
            setRootKeySelectList((prevList) => {
              const index = prevList.findIndex(
                (col) => col.rowIndex === rowIndexNumber
              );
              if (index === -1) {
                return [
                  ...prevList,
                  { rowIndex: rowIndexNumber, keyValue: columnName },
                ];
              }
              return prevList.map((item, idx) =>
                idx === index
                  ? { rowIndex: rowIndexNumber, keyValue: columnName }
                  : item
              );
            });
            break;

          case "level1 key column":
            setLevel1KeySelectList((prevList) => {
              const index = prevList.findIndex(
                (col) => col.rowIndex === rowIndexNumber
              );
              if (index === -1) {
                return [
                  ...prevList,
                  { rowIndex: rowIndexNumber, keyValue: columnName },
                ];
              }
              return prevList.map((item, idx) =>
                idx === index
                  ? { rowIndex: rowIndexNumber, keyValue: columnName }
                  : item
              );
            });
            break;

          case "level2 key column":
            setLevel2KeySelectList((prevList) => {
              const index = prevList.findIndex(
                (col) => col.rowIndex === rowIndexNumber
              );
              if (index === -1) {
                return [
                  ...prevList,
                  { rowIndex: rowIndexNumber, keyValue: columnName },
                ];
              }
              return prevList.map((item, idx) =>
                idx === index
                  ? { rowIndex: rowIndexNumber, keyValue: columnName }
                  : item
              );
            });
            break;

          default:
            break;
        }
      },
      [setRootKeySelectList, setLevel1KeySelectList, setLevel2KeySelectList]
    );
    const handleExcelFileUploadTrigger = async (
      event: React.ChangeEvent<HTMLInputElement>
    ) => {
      const file = event.target.files?.[0];

      if (!file) return;
      setExcelSheetNames([]);
      setFilteredNamedRanges([]);
      setValue("sheet_name", "");
      setValue("named_range", "");

      // 2. Set a loading state to provide user feedback
      //   setIsLoadingFileDetails(true);
      setUploadedFile(file);
      const basePath = process.env.REACT_APP_EXCEL_BASE_LOCATION;
      console.log("Base path:", basePath); // <--- debug log
      setValue("path", `${basePath}${file.name}`, { shouldValidate: true });
      showSuccess(`File selected: ${file.name}`);
    };
    useEffect(() => {
      // A. Reset states if the file is removed
      if (!uploadedFile) {
        setWorkbook(null);
        setExcelSheetNames([]);
        setFilteredNamedRanges([]); // Also clear the named ranges
        setValue("sheet_name", "");
        setValue("named_range", "");
        return;
      }

      const reader = new FileReader();
      reader.readAsArrayBuffer(uploadedFile);

      reader.onload = async (e) => {
        try {
          if (!e.target?.result) throw new Error("Could not read file buffer.");
          const buffer = e.target.result as ArrayBuffer;

          const wb = new ExcelJS.Workbook();
          await wb.xlsx.load(buffer);
          setWorkbook(wb);

          // 1. Get all sheet names from the workbook
          const sheetNames = wb.worksheets.map((sheet) => sheet.name);
          setExcelSheetNames(sheetNames);
          console.log("sheetNames", sheetNames);
          // 2. REQUIREMENT: Select the first sheet by default
          if (sheetNames.length > 0) {
            setValue("sheet_name", sheetNames[0]);
            // Clear the named range in case it had a value
            setValue("named_range", "");
          } else {
            setValue("sheet_name", "");
          }

          // Ensure you have the 'workbook' object available from exceljs

          // 1. Get all table names from EVERY sheet in the workbook
          const allTableNames: string[] = [];
          wb.worksheets.forEach((sheet) => {
            const tables = (sheet as any).getTables(); // Note: getTables() is an internal method
            if (tables && typeof tables === "object") {
              Object.values(tables).forEach((tableWrapper: any) => {
                if (tableWrapper && tableWrapper.name) {
                  allTableNames.push(tableWrapper.name);
                }
              });
            }
          });

          // 2. Get all named ranges from the workbook's model
          const allNamedRanges: string[] = [];
          if (wb.definedNames?.model?.length) {
            wb.definedNames.model.forEach((entry: any) => {
              // We just need the name of the entry itself
              if (entry.name) {
                allNamedRanges.push(entry.name);
              }
            });
          }

          // 3. Combine both lists and create a unique list using a Set
          const combinedList = Array.from(
            new Set([...allNamedRanges, ...allTableNames])
          );

          console.log("Combined and Unique List:", combinedList);
          console.log("allNamedRanges", allNamedRanges);
          console.log("allTableNames", allTableNames);
          console.log("sheetNames", sheetNames);
          setFilteredNamedRanges(combinedList);
        } catch (error) {
          console.error("Error parsing Excel file:", error);
        }
      };
      reader.onerror = (error) => {
        console.error("File reading error:", error);
      };
    }, [uploadedFile, setValue]); // This effect now only depends on the file itself

    const handleImportData = async () => {
      try {
        const result = await dispatch(
          fetchIngestResult(selectedDataSourceId)
        ).unwrap();
        setImportResult(result); // set local result
        setShowResultModal(true); // open modal
      } catch (err) {
        console.log("err", err);
        showError(err || "Failed to import data. Please try again.");
      }
    };

    const handlePreviewColumns = async (isTestOnly = false) => {
      if (isTestOnly) {
        setIsTestingConnection(true);
      } else {
        setIsColumnLoadingAction(true);
      }
      setIsColumnLoading(true);
      const formData = getValues();
      const category = formData.selectedCategory.toLowerCase();
      const path = getValues("path");
      const connector = getValues("connector");
      console.log(
        "connector",
        "category",
        "type",
        connector,
        category,
        getValues("selectedCategory")
      );

      try {
        let result: any;
        switch (category) {
          case "file":
            if (!formData.path) throw new Error("File path is required.");
            const connectionDetailsPayload = {
              path: path,
              file: uploadedFile,
              file_type: connector,
              fileEncoding: getValues("fileEncoding"),
              sheet_name: getValues("sheet_name"),
              named_range: getValues("named_range"),
              header: getValues("header"),
              delimiter: getValues("delimiter"),
              excelUseSpecificRange: getValues("excelUseSpecificRange"),
              excelSpecificRange: getValues("excelSpecificRange"),
            };
            result = await LoadExcelColumns(connectionDetailsPayload);
            break;

          case "api":
            if (!formData.apiBaseUrl)
              throw new Error("API Base URL is required.");
            let parsedHeaders: any = {};
            try {
              parsedHeaders = formData.apiCustomHeaders
                ? JSON.parse(formData.apiCustomHeaders)
                : {};
            } catch (e) {
              parsedHeaders = {};
            }
            let parsedParams: any = {};
            try {
              parsedParams = formData.apiQueryParams
                ? JSON.parse(formData.apiQueryParams)
                : {};
            } catch (e) {
              parsedParams = {};
            }
            const apiKeyInValue: "header" | "query" =
              (formData.apiKeyIn || "Header").toLowerCase() === "query"
                ? "query"
                : "header";
            const apiPayload = {
              base_url: formData.apiBaseUrl,
              endpoint: formData.apiEndpoint,
              auth_type: formData.apiAuthType,
              token: formData.apiKeyOrToken,
              username: formData.apiUsername,
              password: formData.apiPassword,
              api_key_in: apiKeyInValue,
              api_key_name: formData.apiKeyHeaderName,
              params: parsedParams,
              method: "GET",
              preview: formData.preview,
              download_format: formData.download_format,
              headers: parsedHeaders,
              apiRequestTimeout: formData.apiRequestTimeout,
              data_key: formData.apiResponsePath,
              return_raw: true,
            };
            result = await LoadApiColumns(apiPayload);
            const rawCandidate =
              // Prefer extracted portion when available
              (result && (result as any).extracted_response) ||
              ((result && (result as any).data && (result as any).data.extracted_response) as any) ||
              (result && (result as any).raw_response) ||
              ((result && (result as any).data && (result as any).data.raw_response) as any) ||
              null;
            if (rawCandidate !== null && rawCandidate !== undefined) {
              try {
                setRawApiPreview(
                  typeof rawCandidate === "string"
                    ? rawCandidate
                    : JSON.stringify(rawCandidate, null, 2)
                );
              } catch (e) {
                setRawApiPreview(String(rawCandidate));
              }
            } else {
              setRawApiPreview("");
            }
            break;

          case "database":
  const dbPayload = {
     db_type: "postgres", 
    host: formData.dbHost,                  
    port: formData.dbPort,                  
    dbname: formData.dbName,                
    user: formData.dbUsername,              
    password: formData.dbPassword,          
    service_name: formData.dbSidOrServiceName || "", 
    dsn: formData.dbConnectionString || "",  
    schema: formData.dbSchema || "public", 
    object_name: formData.dbTable,  
    object_type: formData.dbObjectType || "table",
    preview: true, 
  };
            result = await LoadDbColumns(dbPayload);
            break;

          default:
            throw new Error(
              `Action not supported for the "${formData.selectedCategory}" category.`
            );
        }
        if (isTestOnly) {
          showSuccess("Connection successful!");
        } else {
          if (!result || !result.columns) {
            console.log("result", result);
            throw new Error("API response did not contain columns.");
          }

          const newRows = result.columns.map((colName) => ({
            id: `loaded_${colName.column_name}_${Date.now()}`,
            isNew: false,
            columnname: colName.columnname,
            display_name: colName.displayname,
            data_type: colName.coldatatype || "String",
            size: colName.colsize,
            format: null,
            is_primarykey: false,
            is_unique: false,
            is_nullable: colName.isnullablecol,
            is_visible: true,
            default_value: "",
            help_text: null,
            computationFormula: null,
            aggregationFunc: null,
            validation: null,
            sequence: null,
            children: null,
          }));

          setRootLevelColumn(newRows);
          setAllAvailableColumns(newRows.map((r: any) => r.columnname));
          setRootKeySelectList(
            newRows.map((r: any, i: number) => ({
              rowIndex: i,
              keyValue: r.columnname,
            }))
          );
          showSuccess("Columns loaded successfully!");
        }
      } catch (error: any) {
        console.log(error);
        showError(error.message || "Failed to load columns.");
      } finally {
        setIsColumnLoading(false);
        setIsTestingConnection(false);
        setIsColumnLoadingAction(false);
      }
    };

    const renderMUITextField = (
      name: keyof DataSourceFormType,
      label: string,
      placeholder?: string,
      type: string = "text",
      endAdornment?: React.ReactNode,
      multiline: boolean = false,
      rows?: number,
      rules?: any,
      disabled?: boolean
    ) => (
      <Grid item xs={12}>
        <Grid container alignItems="center" spacing={{ xs: 1, sm: 2 }}>
          <Grid item xs={6} sm={3} lg={4}>
            <Typography
              variant="body1"
              className="custom-label-typography"
              sx={{ paddingTop: 0 }}
            >
              {label}{" "}
              <span style={{ color: "red" }}>{rules?.required ? `*` : ""}</span>
            </Typography>
          </Grid>
          <Grid item xs={6} sm={9} lg={8}>
            <Controller
              name={name}
              control={control}
              defaultValue={defaultValues[name] || ""}
              rules={rules}
              render={({ field, fieldState: { error } }) => {
                const handleInputChange = (e) => {
                  const value = e.target.value;
                  // This regex removes any character that is not a standard ASCII character,
                  // which includes emojis and non-Latin characters.
                  const sanitizedValue = value.replace(/[^\x00-\x7F]/g, "");

                  // Call the original onChange from react-hook-form with the sanitized value
                  field.onChange(sanitizedValue);
                };
                return (
                  <TextField
                    {...field}
                    onChange={handleInputChange}
                    fullWidth
                    type={type}
                    variant="outlined"
                    size="small"
                    disabled={disabled || isDataSourceAddOrUpdate === "View"}
                    placeholder={placeholder || label}
                    error={!!error}
                    helperText={error?.message}
                    InputProps={{ endAdornment }}
                    multiline={multiline}
                    rows={multiline ? rows : undefined}
                    FormHelperTextProps={{
                      sx: {
                        marginLeft: 0,
                      },
                    }}
                    sx={[
                      fieldStyles,
                      type === "textarea" && {
                        "& .MuiOutlinedInput-root": {
                          alignItems: "flex-start",
                        },
                        "& .MuiInputBase-input": {
                          paddingTop: "0px",
                          paddingLeft: "0px",
                        },
                      },
                    ]}
                  />
                );
              }}
            />
          </Grid>
        </Grid>
      </Grid>
    );
    const renderMUISelectField = (
      name: keyof DataSourceFormType,
      label: string,
      options: { value: string; label: string }[]
    ) => (
      <Grid item xs={12}>
        <Grid container alignItems="center" spacing={{ xs: 1, sm: 2 }}>
          <Grid item xs={6} sm={3} lg={4}>
            <Typography variant="body1" className="custom-label-typography">
              {label}
            </Typography>
          </Grid>
          <Grid item xs={6} sm={9} lg={8}>
            <Controller
              name={name}
              control={control}
              defaultValue={defaultValues[name] || ""}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  select
                  {...field}
                  fullWidth
                  variant="outlined"
                  size="small"
                  error={!!error}
                  helperText={error?.message}
                  disabled={isDataSourceAddOrUpdate === "View"}
                  // sx={{
                  //   marginBottom: 1,
                  //   backgroundColor: "#fff",
                  //   ".MuiInputBase-input": { fontSize: "0.875rem" },
                  //   ".MuiFormLabel-root": { fontSize: "0.875rem" },
                  // }}
                  sx={fieldStyles}
                >
                  {options.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
        </Grid>
      </Grid>
    );
    const renderMUICheckboxField = (
      name: keyof DataSourceFormType,
      label: string
    ) => (
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValues[name] || false}
        disabled={isDataSourceAddOrUpdate === "View"}
        render={({ field }) => (
          <FormControlLabel
            control={
              <Checkbox
                {...field}
                checked={!!field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                size="small"
              />
            }
            label={
              <Typography variant="body1" className="custom-label-typography">
                {label}
              </Typography>
            }
            sx={{
              marginBottom: 0,
              ".MuiFormControlLabel-label": { fontSize: "0.875rem" },
            }}
          />
        )}
      />
    );
    const connectorFileTypesMap: Record<string, string> = {
      csv: ".csv",
      text: ".txt",
      excel: ".xlsx,.xls",
      json: ".json",
      xml: ".xml",
      // Add more connector types if needed
    };
    const acceptedFileTypes = Object.entries(connectorFileTypesMap)
      .filter(([key]) => watch("connector")?.toLowerCase()?.includes(key))
      .map(([, ext]) => ext)
      .join(",");

    const fileUploadAdornment = (
      <InputAdornment position="end">
        <Tooltip title="Upload File">
          <IconButton
            component="label"
            size="small"
            sx={{ padding: "4px" }}
            disabled={isDataSourceAddOrUpdate === "View"}
          >
            {/* <ArrowUpwardIcon fontSize="small" /> */}
            <FolderOpenIcon />
            <input
              type="file"
              hidden
              accept={acceptedFileTypes}
              onChange={handleExcelFileUploadTrigger}
            />
          </IconButton>
        </Tooltip>
      </InputAdornment>
    );

    const openControlsModal = () => {
      const currentColumns = getAllRows(rootGridRef)
        .map((col) => col.columnname)
        .filter(Boolean);
      setAllAvailableColumns(currentColumns);

      if (isDataSourceAddOrUpdate !== "Add" && selectedDataSourceId !== null) {
        const currentDS = [...currentDataSourceList].find(
          (ds) => ds.datasource_id === selectedDataSourceId
        );

        setDataSourceControlsConfig(currentDS?.dataSourceControlsConfig || []);
      } else {
        setDataSourceControlsConfig([]);
      }
      setCurrentUserOrRoleForControls("");
      setCurrentColumnPermissions([]);
      setCurrentRowFilter("");
      setIsControlsModalOpen(true);
    };

    const handleSaveControls = () => {
      if (!currentUserOrRoleForControls) {
        showWarning("Please select a user or role.");
        return;
      }
      const newControl: DataSourceControlConfig = {
        userOrRole: currentUserOrRoleForControls,
        permissions: currentColumnPermissions.filter((p) => p.read || p.write),
        rowFilterCondition: currentRowFilter,
      };
      setDataSourceControlsConfig((prev) => {
        const existingIndex = prev.findIndex(
          (c) => c.userOrRole === currentUserOrRoleForControls
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = newControl;
          return updated;
        }
        return [...prev, newControl];
      });
      showSuccess("Access controls configuration updated.");
      setIsControlsModalOpen(false);
    };

    const openRefreshConfigModal = () => {
      if (isDataSourceAddOrUpdate !== "Add" && selectedDataSourceId !== null) {
        const currentDS = [...currentDataSourceList].find(
          (ds) => ds.datasource_id === selectedDataSourceId
        );
        setCurrentRefreshConfig(
          currentDS?.refresh_config || {
            type: "Manual",
            overrideDefaultSource: false,
          }
        );
      } else {
        setCurrentRefreshConfig({
          type: "Manual",
          overrideDefaultSource: false,
        });
      }
      setIsRefreshConfigModalOpen(true);
    };

    const handleSaveRefreshConfig = () => {
      showSuccess("Refresh configuration saved.");
      setIsRefreshConfigModalOpen(false);
    };

    const handleTriggerRefresh = () => {
      console.log(
        "DEMO: Triggering data refresh for:",
        watch("connector"),
        "using config:",
        currentRefreshConfig
      );
      const sourceToUse =
        currentRefreshConfig.overrideDefaultSource &&
        currentRefreshConfig.sourceOverrideDetails
          ? currentRefreshConfig.sourceOverrideDetails
          : getValues();
      if (watch("connector")?.includes("File Based")) {
        if (true) handlePreviewColumns(false);
        else
          showError("Refresh Error: File path for refresh is not configured.");
      } else if (watch("selectedCategory") === "API") {
        if (sourceToUse.apiBaseUrl) handlePreviewColumns(false);
        else
          showError(
            "Refresh Error: API Base URL for refresh is not configured."
          );
      } else {
        showSuccess(`Refresh triggered for ${watch("connector")}.`);
      }
      setIsRefreshConfigModalOpen(false);
    };

    function TabPanel(props: TabPanelProps) {
      const { children, value, index, ...other } = props;
      return (
        <div
          role="tabpanel"
          hidden={value !== index}
          id={`ds-tabpanel-${index}`}
          aria-labelledby={`ds-tab-${index}`}
          {...other}
        >
          <Box sx={{ pt: 3, pb: 2, px: 0.5 }}>{children}</Box>
        </div>
      );
    }
    function a11yProps(index: number) {
      return { id: `ds-tab-${index}`, "aria-controls": `ds-tabpanel-${index}` };
    }

    const handleAddControl = () => {
      setIsEditingControl(false);
      openControlsModal();
    };
    const handleEditControl = (selectedRow) => {
      if (!selectedRow) {
        showWarning("Please select a control rule to edit.");
        return;
      }
      setIsEditingControl(true);
      const config = dataSourceControlsConfig.find(
        (c) => c.userOrRole === selectedRow.userOrRole
      );
      if (config) {
        setCurrentUserOrRoleForControls(config.userOrRole);
        setCurrentColumnPermissions(config.permissions);
        setCurrentRowFilter(config.rowFilterCondition);
        setIsControlsModalOpen(true);
      }
    };
    const handleDeleteControl = (selectedRows) => {
      if (!selectedRows || selectedRows.length === 0) {
        showWarning("Please select a control rule to delete.");
        return;
      }
      const rolesToDelete = selectedRows.map((row) => row.userOrRole);
      setDataSourceControlsConfig((prev) =>
        prev.filter((config) => !rolesToDelete.includes(config.userOrRole))
      );
      showSuccess("Access control rule(s) deleted.");
    };
    if (editLoading) {
      return (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "80vh",
          }}
        >
          <CircularProgress />
        </Box>
      );
    }
    const fieldStyles = {
      "& .MuiOutlinedInput-root": {
        borderRadius: "8px",
        backgroundColor: "grey.50",
        "& fieldset": { borderColor: "grey.300" },
        "&:hover fieldset": { borderColor: "primary.main" },
      },

      // Target the input element itself to reduce its height
      "& .MuiInputBase-input": {
        // Reduce the vertical padding to make the text box shorter
        padding: "5.5px 10px",
      },
    };
    return (
      <Paper
        elevation={0}
        sx={{
          margin: { xs: 1, sm: 1 },
          padding: { xs: 1, sm: 1 },
          backgroundColor: "#fff",
          position: "relative",
        }}
      >
        {editLoading && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.5)",
              zIndex: 10,
            }}
          >
            <CircularProgress />
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: { xs: 1, md: 1 },
          }}
        >
          <Typography
            variant="h5"
            gutterBottom
            sx={{ fontWeight: "bold", color: "#333", mb: 0 }} // mb:0 removes default bottom margin from gutterBottom
          >
            {isDataSourceAddOrUpdate === "Add"
              ? "Create New Data Source"
              : `${isDataSourceAddOrUpdate} Data Source: ${getValues("datasource_name") || ""}`}
          </Typography>
          <Box>
            <Tooltip title="Back">
              <IconButton
                color="primary"
                onClick={() => setCreateDataSource(false)}
              >
                <ArrowBackIcon />
              </IconButton>
            </Tooltip>
            {isDataSourceAddOrUpdate !== "Add" &&
              isDataSourceAddOrUpdate !== "View" && (
                <Tooltip title="Import Data">
                  <IconButton color="primary" onClick={handleImportData}>
                    <ArrowDownwardIcon />
                  </IconButton>
                </Tooltip>
              )}
            {isDataSourceAddOrUpdate !== "View" && (
              <Tooltip title="Save Data Source">
                <IconButton
                  color="primary"
                  onClick={handleSubmit(handleDataSourceSubmission)}
                  disabled={!(rootLevelColumn.length > 0)}
                >
                  {sourceActionsLoading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    <SaveIcon />
                  )}
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
        <Box>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label, index) => {
              const isStepDisabled = () => {
                if (index === 0) return false; // First step is always enabled
                if (index === 1) {
                  return !watch("selectedCategory") || !watch("connector");
                }
                if (index === 2 || index === 3) {
                  return !(rootLevelColumn.length > 0);
                }
                return false;
              };

              return (
                <Step
                  key={label}
                  completed={index < activeStep}
                  disabled={isStepDisabled()}
                >
                  <StepButton
                    color="inherit"
                    onClick={handleStep(index)}
                    sx={{ paddingBottom: 0 }}
                  >
                    <StepLabel
                      sx={{
                        // Target the label element when it has the alternativeLabel class
                        "& .MuiStepLabel-label.MuiStepLabel-alternativeLabel": {
                          marginTop: "5px",
                        },
                      }}
                    >
                      {label}
                    </StepLabel>
                  </StepButton>
                </Step>
              );
            })}
          </Stepper>
        </Box>

        <TabPanel value={activeStep} index={0}>
          <Paper
            elevation={2}
            sx={{
              padding: "16px",
              marginTop: 2,
              border: "1px solid #e0e0e0",
              backgroundColor: "white",
            }}
          >
            <Grid container spacing={2}>
              {/* --- UPDATED DATASOURCE NAME FIELD --- */}
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <Grid container alignItems="center" spacing={{ xs: 2, sm: 2 }}>
                  <Grid item xs={3} sm={3} lg={4}>
                    <Typography className="custom-label-typography">
                      Data Source Name <span style={{ color: "red" }}>*</span>
                    </Typography>
                  </Grid>
                  <Grid item xs={9} sm={9} lg={8}>
                    <Controller
                      name="datasource_name"
                      control={control}
                      rules={{
                        required: "Data Source Name is required",
                        maxLength: {
                          value: 30,
                          message: "Maximum 30 characters allowed",
                        },
                        validate: (value) => {
                          if (
                            isDataSourceAddOrUpdate !== "Add" &&
                            isDataSourceAddOrUpdate !== "Copy"
                          ) {
                            return true;
                          }
                          const isDuplicate = containerDataSourceList.some(
                            (ds) =>
                              ds.name.toLowerCase() === value.toLowerCase()
                          );
                          return (
                            !isDuplicate ||
                            "This name already exists. Please use a unique name."
                          );
                        },
                      }}
                      render={({ field, fieldState: { error } }) => {
                        const handleInputChange = (e) => {
                          const value = e.target.value;
                          // This regex removes any character that is not a standard ASCII character,
                          // which includes emojis and non-Latin characters.
                          const sanitizedValue = value.replace(
                            /[^\x00-\x7F]/g,
                            ""
                          );

                          // Call the original onChange from react-hook-form with the sanitized value
                          field.onChange(sanitizedValue);
                        };
                        return (
                          <TextField
                            {...field}
                            onChange={handleInputChange}
                            fullWidth
                            variant="outlined"
                            size="small"
                            placeholder="Enter a unique name"
                            error={!!error}
                            helperText={error?.message}
                            disabled={
                              isDataSourceAddOrUpdate !== "Add" &&
                              isDataSourceAddOrUpdate !== "Copy"
                            }
                            FormHelperTextProps={{
                              sx: {
                                marginLeft: 0,
                              },
                            }}
                            sx={fieldStyles}
                          />
                        );
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* --- UPDATED CONNECTOR CATEGORY FIELD --- */}
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <Grid container alignItems="center" spacing={{ xs: 1, sm: 2 }}>
                  <Grid item xs={6} sm={3} lg={4}>
                    <Typography
                      variant="body1"
                      className="custom-label-typography"
                    >
                      Connector Category <span style={{ color: "red" }}>*</span>
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={9} lg={8}>
                    <Controller
                      name="selectedCategory"
                      control={control}
                      rules={{ required: "Category is required" }}
                      defaultValue=""
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          select
                          {...field}
                          fullWidth
                          variant="outlined"
                          size="small"
                          error={!!error}
                          helperText={error?.message}
                          disabled={isDataSourceAddOrUpdate === "View"}
                          onChange={(e) => {
                            handleConnectorChange(
                              "selectedCategory",
                              e.target.value
                            );
                          }}
                          FormHelperTextProps={{
                            sx: {
                              marginLeft: 0,
                            },
                          }}
                          sx={fieldStyles}
                        >
                          <MenuItem value="">
                            <em>Select Category...</em>
                          </MenuItem>
                          {(masterData || []).map((opt: any) => (
                            <MenuItem key={opt.id} value={opt.name}>
                              {opt.name}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* --- UPDATED CONNECTOR TYPE FIELD --- */}
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <Grid container alignItems="center" spacing={{ xs: 1, sm: 2 }}>
                  <Grid item xs={6} sm={3} lg={4}>
                    <Typography
                      variant="body1"
                      className="custom-label-typography"
                    >
                      Connector Type <span style={{ color: "red" }}>*</span>
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={9} lg={8}>
                    <Controller
                      name="connector"
                      control={control}
                      rules={{
                        required: watch("selectedCategory")
                          ? "Connector Type is required"
                          : false,
                      }}
                      defaultValue=""
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          select
                          {...field}
                          fullWidth
                          variant="outlined"
                          size="small"
                          error={!!error}
                          helperText={error?.message}
                          disabled={
                            !watchedSelectedCategory ||
                            isDataSourceAddOrUpdate === "View"
                          }
                          FormHelperTextProps={{
                            sx: {
                              marginLeft: 0,
                            },
                          }}
                          onChange={(e) => {
                            handleConnectorChange("connector", e.target.value);
                          }}
                          sx={fieldStyles}
                        >
                          {connectorTypeOptions.map((opt) => (
                            <MenuItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    />
                  </Grid>
                </Grid>
              </Grid>

              {/* --- UPDATED Note FIELD --- */}
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <Grid
                  container
                  alignItems="flex-start"
                  spacing={{ xs: 2, sm: 2 }}
                >
                  <Grid item xs={3} sm={3} lg={4}>
                    <Typography
                      variant="body1"
                      className="custom-label-typography"
                      sx={{ paddingTop: "5px" }}
                    >
                      Note
                    </Typography>
                  </Grid>
                  <Grid item xs={9} sm={9} lg={8}>
                    <Controller
                      name="note"
                      control={control}
                      render={({ field, fieldState: { error } }) => (
                        <TextField
                          {...field}
                          fullWidth
                          variant="outlined"
                          size="small"
                          placeholder="Enter a note"
                          error={!!error}
                          helperText={error?.message}
                          multiline={true}
                          type={"textarea"}
                          // rows={2}
                          disabled={isDataSourceAddOrUpdate === "View"}
                          sx={[
                            fieldStyles,
                            {
                              "& .MuiInputBase-input": {
                                paddingTop: "0px",
                                paddingLeft: "0px",
                              },
                            },
                          ]}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Paper>
          {watchedSelectedCategory && watchedConnector && (
            <Paper
              elevation={2}
              sx={{
                padding: "16px",
                marginTop: 2,
                border: "1px solid #e0e0e0",
                backgroundColor: "white",
              }}
            >
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  {/* <Typography
                    variant="h6"
                    sx={{
                      color: getCategoryColor(
                        watch("selectedCategory"),
                        "text"
                      ),
                      marginBottom: 2,
                      fontWeight: "medium",
                    }}
                  >
                    {watch("selectedCategory")} Details:
                    {watch("connector")?.split(": ")[1] || ""}
                  </Typography> */}
                </Grid>
                {watch("selectedCategory") === "File" && (
                  <>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "path",
                        "File Path",
                        `e.g., /data/customers.${watch("connector")?.toLowerCase().includes("excel") ? "xlsx" : watch("connector")?.toLowerCase()}`,
                        "text",
                        fileUploadAdornment,
                        false,
                        undefined,
                        { required: "File Path is required" }
                      )}
                    </Grid>

                    {(watch("connector")?.toLowerCase().includes("csv") ||
                      watch("connector")?.toLowerCase().includes("text")) && (
                      <>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "delimiter",
                            "Delimiter",
                            "e.g., , or ; or \\t",
                            "text",
                            undefined,
                            false,
                            undefined,
                            { required: "Delimiter is required" }
                          )}
                        </Grid>
                      </>
                    )}
                    {watch("connector")?.toLowerCase().includes("json") && (
                      <>
                        <Grid item xs={12}>
                          <Typography
                            variant="caption"
                            display="block"
                            sx={{
                              mt: 1,
                              p: 1,
                              backgroundColor: "grey.100",
                              borderRadius: 1,
                            }}
                          >
                            The system expects the JSON file to be an array of
                            objects. The keys from the first object in the array
                            will be used as the column names.
                          </Typography>
                        </Grid>
                      </>
                    )}
                    {watch("connector")?.toLowerCase().includes("xml") && (
                      <>
                        <Grid item xs={12}>
                          <Typography
                            variant="caption"
                            display="block"
                            sx={{
                              mt: 1,
                              p: 1,
                              backgroundColor: "grey.100",
                              borderRadius: 1,
                            }}
                          >
                            For XML files, ensure the structure consists of a
                            root element containing multiple, consistent record
                            elements (e.g.,
                            `&lt;root&gt;&lt;record&gt;...&lt;/record&gt;&lt;/root&gt;`).
                            The system will read the tags inside each record as
                            columns.
                          </Typography>
                        </Grid>
                      </>
                    )}
                    {watch("connector")?.toLowerCase().includes("excel") && (
                      <>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          <Grid
                            container
                            alignItems="center"
                            spacing={{ xs: 1, sm: 2 }}
                          >
                            <Grid item xs={6} sm={3} lg={4}>
                              <Typography
                                variant="body1"
                                className="custom-label-typography"
                                sx={{ paddingTop: "9px" }}
                              >
                                Sheet Name
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={9} lg={8}>
                              <Controller
                                name="sheet_name"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    select
                                    {...field}
                                    fullWidth
                                    size="small"
                                    disabled={
                                      isLoadingFileDetails ||
                                      isDataSourceAddOrUpdate === "View"
                                    }
                                    onChange={(e) => {
                                      field.onChange(e);
                                      setValue("named_range", ""); // Clear named range
                                    }}
                                    InputProps={{
                                      endAdornment: isLoadingFileDetails ? (
                                        <InputAdornment position="end">
                                          <CircularProgress size={20} />
                                        </InputAdornment>
                                      ) : null,
                                    }}
                                    sx={fieldStyles}
                                  >
                                    {excelSheetNames.map((name) => (
                                      <MenuItem key={name} value={name}>
                                        {name}
                                      </MenuItem>
                                    ))}
                                  </TextField>
                                )}
                              />
                            </Grid>
                          </Grid>
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          <Grid
                            container
                            alignItems="center"
                            spacing={{ xs: 1, sm: 2 }}
                          >
                            <Grid item xs={6} sm={3} lg={4}>
                              <Typography
                                variant="body1"
                                className="custom-label-typography"
                                sx={{ paddingTop: "9px" }}
                              >
                                Name/Table Range
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={9} lg={8}>
                              <Controller
                                name="named_range"
                                control={control}
                                render={({ field }) => (
                                  <TextField
                                    select
                                    {...field}
                                    fullWidth
                                    size="small"
                                    disabled={
                                      filteredNamedRanges.length === 0 ||
                                      isDataSourceAddOrUpdate === "View"
                                    }
                                    onChange={(e) => {
                                      field.onChange(e);
                                      setValue("sheet_name", ""); // Clear sheet name
                                    }}
                                    sx={fieldStyles}
                                  >
                                    <MenuItem value="">
                                      <em>None</em>
                                    </MenuItem>
                                    {filteredNamedRanges.map((name) => (
                                      <MenuItem key={name} value={name}>
                                        {name}
                                      </MenuItem>
                                    ))}
                                  </TextField>
                                )}
                              />
                            </Grid>
                          </Grid>
                        </Grid>
                        <Grid
                          item
                          xs={12}
                          sm={6}
                          md={6}
                          lg={6}
                          xl={6}
                          container
                          alignItems="center"
                        >
                          {renderMUICheckboxField(
                            "header",
                            "First Row is Header"
                          )}
                        </Grid>
                        <Grid
                          item
                          xs={12}
                          sm={6}
                          md={6}
                          lg={6}
                          xl={6}
                          container
                          alignItems="center"
                        >
                          {renderMUICheckboxField(
                            "excelUseSpecificRange",
                            "Use Specific Cell Range"
                          )}
                        </Grid>
                        {watch("excelUseSpecificRange") && (
                          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                            {renderMUITextField(
                              "excelSpecificRange",
                              "Cell Range",
                              "e.g., A1:D100"
                            )}
                          </Grid>
                        )}
                      </>
                    )}
                  </>
                )}
                {/* {watch("selectedCategory")
                  ?.toLowerCase()
                  .includes("database") && (
                  <>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField("dbHost", "Host", "e.g., localhost")}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbPort",
                        "Port",
                        "e.g., 5432",
                        "number"
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbUsername",
                        "Username",
                        "e.g., admin"
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbPassword",
                        "Password",
                        "",
                        "password"
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbName",
                        "Database Name / Schema",
                        "e.g., sales_db"
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbTable",
                        "Table Name",
                        "e.g., orders"
                      )}
                    </Grid>
                    {watch("connector")?.toLowerCase().includes("oracle") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "dbSidOrServiceName",
                          "SID or Service Name"
                        )}
                      </Grid>
                    )}
                    {watch("connector")
                      ?.toLowerCase()
                      .includes("postgresql") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "dbInstanceName",
                          "Instance Name (Optional)"
                        )}
                      </Grid>
                    )}
                    {watch("connector")
                      ?.toLowerCase()
                      .includes("sqlserver") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "dbInstanceName",
                          "Instance Name (Optional)"
                        )}
                      </Grid>
                    )}
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbConnectionString",
                        "Connection String (Alternative)",
                        "Overrides individual fields",
                        "textarea",
                        undefined,
                        true
                        // 2
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUICheckboxField("dbUseSSL", "Use SSL/TLS")}
                    </Grid>
                    {watch("dbUseSSL") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUISelectField(
                          "dbSSLMode",
                          "SSL Mode",
                          dbSSLModeOptionsList.map((o) => ({
                            value: o,
                            label: o,
                          }))
                        )}
                      </Grid>
                    )}
                  </>
                )} */}
                {watch("selectedCategory")
                  ?.toLowerCase()
                  .includes("database") && (
                  <>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField("dbHost", "Host", "e.g., localhost",
                        "string",
                        undefined,
                        undefined,
                        0,
                        { required: "Host is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbPort",
                        "Port",
                        "e.g., 5432",
                        "number",
                        undefined,
                        undefined,
                        0,
                        { required: "Port is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbUsername",
                        "Username",
                        "e.g., admin",
                          "string",
                        undefined,
                        undefined,
                        0,
                        { required: "Username is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbPassword",
                        "Password",
                        "",
                        "password",
                        undefined,
                        undefined,
                        0,
                        { required: "Password is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbName",
                        "Database Name",
                        "e.g., sales_db",
                         "string",
                        undefined,
                        undefined,
                        0,
                        { required: "Database Name is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField("dbSchema", "Schema", "e.g., public")}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbTable",
                        "Table Name",
                        "e.g., orders"
                      )}
                    </Grid>

                    {watch("connector")?.toLowerCase().includes("oracle") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "dbSidOrServiceName",
                          "SID or Service Name"
                        )}
                      </Grid>
                    )}

                    {watch("connector")
                      ?.toLowerCase()
                      .includes("postgresql") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "dbInstanceName",
                          "Instance Name (Optional)"
                        )}
                      </Grid>
                    )}

                    {watch("connector")
                      ?.toLowerCase()
                      .includes("sqlserver") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "dbInstanceName",
                          "Instance Name (Optional)"
                        )}
                      </Grid>
                    )}

                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "dbConnectionString",
                        "Connection String (Alternative)",
                        "Overrides individual fields",
                        "textarea",
                        undefined,
                        true
                      )}
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUISelectField("dbObjectType", "Object Type", [
                        { value: "table", label: "Table" },
                        { value: "view", label: "View" },
                        {
                          value: "materialized_view",
                          label: "Materialized View",
                        },
                      ])}
                    </Grid>

                    {/* <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUICheckboxField("dbPreview", "Enable Preview")}
                    </Grid> */}
                  </>
                )}

                {watch("selectedCategory")?.toLowerCase().includes("api") && (
                  <>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "apiBaseUrl",
                        "Base URL",
                        "e.g., https://api.example.com",
                        "string",
                        undefined,
                        undefined,
                        0,
                        { required: "Base URL is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "apiEndpoint",
                        "End Point",
                        "e.g., /v1",
                        "string",
                        undefined,
                        undefined,
                        0,
                        { required: "End Point is required" }
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUISelectField(
                        "apiAuthType",
                        "Authentication Type",
                        apiAuthTypeOptionsList.map((o) => ({
                          value: o,
                          label: o,
                        }))
                      )}
                    </Grid>

                    {watch("apiAuthType")
                      ?.toLowerCase()
                      .includes("api-key") && (
                      <>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUISelectField(
                            "apiKeyIn",
                            "API Key Location",
                            [
                              { value: "Header", label: "Header" },
                              { value: "Query", label: "Query" },
                            ]
                          )}
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiKeyHeaderName",
                            watch("apiKeyIn") === "Query"
                              ? "API Key Query Name"
                              : "API Key Header Name",
                            watch("apiKeyIn") === "Query" ? "access_key" : "X-API-KEY"
                          )}
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiKeyOrToken",
                            "API Key Value",
                            "",
                            "password"
                          )}
                        </Grid>
                      </>
                    )}
                    {watch("apiAuthType")?.toLowerCase().includes("bearer") && (
                      <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                        {renderMUITextField(
                          "apiKeyOrToken",
                          "Bearer Token",
                          "",
                          "password"
                        )}
                      </Grid>
                    )}
                    {watch("apiAuthType")?.toLowerCase() === "basic" && (
                      <>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiUsername",
                            "Username"
                          )}
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiPassword",
                            "Password",
                            "",
                            "password"
                          )}
                        </Grid>
                      </>
                    )}
                    {watch("apiAuthType") === "OAuth2" && (
                      <>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiOauthTokenUrl",
                            "OAuth Token URL"
                          )}
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiOauthClientId",
                            "OAuth Client ID"
                          )}
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField(
                            "apiOauthClientSecret",
                            "OAuth Client Secret",
                            "",
                            "password"
                          )}
                        </Grid>
                        <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                          {renderMUITextField("apiOauthScope", "OAuth Scope")}
                        </Grid>
                      </>
                    )}
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "apiCustomHeaders",
                        "Custom Headers (JSON)",
                        '{ "X-Custom": "Value" }',
                        "textarea",
                        undefined,
                        true
                        // 3
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "apiQueryParams",
                        "Query Params (JSON)",
                        '{ "symbols": "AAPL" }',
                        "textarea",
                        undefined,
                        true
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      {renderMUITextField(
                        "apiRequestTimeout",
                        "Request Timeout (sec)",
                        "30",
                        "number"
                      )}
                    </Grid>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                      {renderMUITextField(
                        "apiResponsePath",
                        "Response Root Path (dot path)",
                        "data",
                        "string",
                        undefined,
                        undefined,
                        0
                      )}
                    </Grid>
                  </>
                )}
                {watchedSelectedCategory === "Event Based" && (
                  <>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "eventBrokerUrl",
                        "Broker URL(s) / Stream Name"
                      )}
                    </Grid>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "eventTopicOrQueue",
                        "Topic / Queue / Exchange"
                      )}
                    </Grid>
                  </>
                )}

                {watch("selectedCategory")?.toLowerCase().includes("api") && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      Raw API Response (read-only)
                    </Typography>
                    <TextField
                      value={rawApiPreview}
                      onChange={() => {}}
                      multiline
                      fullWidth
                      minRows={8}
                      maxRows={24}
                      placeholder="Run Test Connection or Load Columns to see raw JSON"
                    />
                  </Grid>
                )}
                {watchedConnector === "Event Based: KAFKA" && (
                  <>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "eventGroupId",
                        "Consumer Group ID (Optional)"
                      )}
                    </Grid>
                    <Grid item xs={12} md={6} container alignItems="center">
                      {renderMUICheckboxField("kafkaSslEnabled", "Enable SSL")}
                    </Grid>
                    <Grid item xs={12} md={6}>
                      {renderMUISelectField(
                        "kafkaSaslMechanism",
                        "SASL Mechanism",
                        kafkaSaslMechanismsList.map((o) => ({
                          value: o,
                          label: o,
                        }))
                      )}
                    </Grid>
                  </>
                )}
                {watchedConnector === "Event Based: Kinesis" && (
                  <>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "awsRegion",
                        "AWS Region",
                        "e.g., us-east-1"
                      )}
                    </Grid>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "kinesisAwsAccessKeyId",
                        "AWS Access Key ID",
                        "",
                        "password"
                      )}
                    </Grid>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "kinesisAwsSecretAccessKey",
                        "AWS Secret Access Key",
                        "",
                        "password"
                      )}
                    </Grid>
                  </>
                )}
                {watchedConnector === "Event Based: RabbitMQ" && (
                  <>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "rabbitMqVhost",
                        "Virtual Host (VHost)",
                        "/"
                      )}
                    </Grid>
                    <Grid item xs={12} md={6}>
                      {renderMUISelectField(
                        "rabbitMqExchangeType",
                        "Exchange Type",
                        rabbitMqExchangeTypesList.map((o) => ({
                          value: o,
                          label: o,
                        }))
                      )}
                    </Grid>
                    <Grid item xs={12} md={6}>
                      {renderMUITextField(
                        "eventRoutingKey",
                        "Routing Key (Optional)"
                      )}
                    </Grid>
                  </>
                )}
              </Grid>
              <Grid
                item
                xs={12}
                container
                justifyContent="flex-end"
                sx={{ gap: 2, marginTop: 2 }}
              >
                <SelectedFileInfo file={selectedFileInfo} />
                {/* <MuiMaterialButton
                  variant="outlined"
                  startIcon={<PowerIcon />}
                  onClick={() => setBrowserOpen(true)}
                  sx={{
                    textTransform: "none",
                    borderRadius: "8px",
                    fontWeight: 500,
                  }}
                >
                  Predefined Folder
                </MuiMaterialButton> */}
                {isDataSourceAddOrUpdate !== "View" && (
                  <>
                    <MuiMaterialButton
                      variant="outlined"
                      startIcon={<PowerIcon />}
                      onClick={handleSubmit(() => handlePreviewColumns(true))}
                      sx={{
                        textTransform: "none",
                        borderRadius: "8px",
                        fontWeight: 500,
                      }}
                    >
                      Test Connection
                    </MuiMaterialButton>

                    <MuiMaterialButton
                      variant="outlined"
                      startIcon={<CloudUploadIcon />}
                      onClick={handleSubmit(triggerLoadColumns)}
                      sx={{
                        textTransform: "none",
                        borderRadius: "8px",
                        fontWeight: 500,
                      }}
                    >
                      Load Columns
                    </MuiMaterialButton>
                  </>
                )}
              </Grid>
            </Paper>
          )}
        </TabPanel>

        <TabPanel value={activeStep} index={1}>
          <Paper
            elevation={2}
            sx={{
              padding: "16px",
              marginTop: 2,
              border: "1px solid #e0e0e0",
              backgroundColor: "white",
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12} sx={{ minHeight: "250px" }}>
                {/* <Typography
                  variant="h6"
                  sx={{
                    marginBottom: 1,
                    color: "#495057",
                    fontWeight: "medium",
                  }}
                >
                  Column Configuration
                </Typography> */}
                <DataSourceColumnGrid
                  key="root-grid"
                  gridRefId={rootGridRef}
                  rowData={rootLevelColumn}
                  onAdd={() => addColumnRow("Root key column")}
                  onDelete={deleteColumnRow}
                  enableAdd={true}
                  enableDelete={true}
                  enableSort={false}
                  enableFilter={false}
                  loading={false}
                  enableKeyField={noOfLevel >= 1}
                  fieldName="Root key column"
                  fieldSelectValues={rootKeySelectList}
                  selectedValue={rootSelectedKey}
                  handleKeyColumnOnChange={handleKeyColumnOnChange}
                  handleColumnNameOnChange={handleColumnNameOnChange}
                  isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                />
              </Grid>
              {noOfLevel >= 1 && (
                <Grid item xs={12} sx={{ marginTop: 2, minHeight: "250px" }}>
                  <DataSourceColumnGrid
                    key="level1-grid"
                    gridRefId={level1GridRef}
                    rowData={level1Column}
                    onAdd={() => addColumnRow("level1 key column")}
                    onDelete={deleteColumnRow}
                    enableAdd={true}
                    enableDelete={true}
                    enableSort={false}
                    enableFilter={false}
                    loading={false}
                    enableKeyField={noOfLevel >= 2}
                    fieldName="level1 key column"
                    fieldSelectValues={level1KeySelectList}
                    selectedValue={level1SelectedKey}
                    handleKeyColumnOnChange={handleKeyColumnOnChange}
                    handleColumnNameOnChange={handleColumnNameOnChange}
                    isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                  />
                </Grid>
              )}
              {noOfLevel >= 2 && (
                <Grid item xs={12} sx={{ marginTop: 2, minHeight: "250px" }}>
                  <DataSourceColumnGrid
                    key="level2-grid"
                    gridRefId={level2GridRef}
                    rowData={level2Column}
                    onAdd={() => addColumnRow("level2 key column")}
                    onDelete={deleteColumnRow}
                    enableAdd={true}
                    enableDelete={true}
                    enableSort={false}
                    enableFilter={false}
                    loading={false}
                    enableKeyField={noOfLevel >= 3}
                    fieldName="level2 key column"
                    fieldSelectValues={level2KeySelectList}
                    selectedValue={level2SelectedKey}
                    handleKeyColumnOnChange={handleKeyColumnOnChange}
                    handleColumnNameOnChange={handleColumnNameOnChange}
                    isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                  />
                </Grid>
              )}
              {noOfLevel === 3 && (
                <Grid item xs={12} sx={{ marginTop: 2, minHeight: "250px" }}>
                  <DataSourceColumnGrid
                    gridRefId={level3GridRef}
                    rowData={level3Column}
                    onAdd={() => addColumnRow("level3 key column")}
                    onDelete={deleteColumnRow}
                    enableAdd={true}
                    enableDelete={true}
                    enableSort={false}
                    enableFilter={false}
                    loading={false}
                    enableKeyField={false}
                    isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                  />
                </Grid>
              )}
              {isDataSourceAddOrUpdate !== "View" && (
                <Grid
                  item
                  xs={12}
                  container
                  justifyContent="space-between"
                  sx={{ marginTop: 0 }}
                >
                  <MuiMaterialButton
                    variant="outlined"
                    onClick={() =>
                      setNoOfLevel((prev) => Math.min(prev + 1, 3))
                    }
                    disabled={
                      noOfLevel >= 3 ||
                      (!rootSelectedKey &&
                        noOfLevel > 0 &&
                        getAllRows(rootGridRef).length > 0)
                    }
                    startIcon={<AddCircleOutlineIcon />}
                  >
                    Add Level
                  </MuiMaterialButton>

                  <MuiMaterialButton
                    variant="outlined"
                    color="error"
                    onClick={() =>
                      setNoOfLevel((prev) => Math.max(prev - 1, 0))
                    }
                    disabled={noOfLevel <= 0}
                    startIcon={<RemoveCircleOutlineIcon />}
                  >
                    Delete Level
                  </MuiMaterialButton>
                </Grid>
              )}
            </Grid>
          </Paper>
        </TabPanel>

        <TabPanel value={activeStep} index={2}>
          <Paper
            elevation={2}
            sx={{
              padding: "16px",
              marginTop: 2,
              border: "1px solid #e0e0e0",
              backgroundColor: "white",
            }}
          >
            <Box mb={4}>
              <LevelStorageOptions
                levelName="root"
                config={levelStorageConfig.root}
                onConfigChange={handleLevelStorageChange}
                existingTables={getAllSchema}
                datasourceName={getValues("datasource_name")}
                connectorCategory={getValues("selectedCategory")}
                isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
              />
            </Box>

            {noOfLevel >= 1 && (
              <Box mb={4}>
                <Divider sx={{ mb: 3 }}>
                  <Chip label="Level 1" />
                </Divider>
                <LevelStorageOptions
                  levelName="level1"
                  config={levelStorageConfig.level1}
                  onConfigChange={handleLevelStorageChange}
                  existingTables={getAllSchema}
                  datasourceName={getValues("datasource_name")}
                  connectorCategory={getValues("selectedCategory")}
                  isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                />
              </Box>
            )}

            {noOfLevel >= 2 && (
              <Box mb={4}>
                <Divider sx={{ mb: 3 }}>
                  <Chip label="Level 2" />
                </Divider>
                <LevelStorageOptions
                  levelName="level2"
                  config={levelStorageConfig.level2}
                  onConfigChange={handleLevelStorageChange}
                  existingTables={getAllSchema}
                  datasourceName={getValues("datasource_name")}
                  connectorCategory={getValues("selectedCategory")}
                  isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                />
              </Box>
            )}

            {noOfLevel >= 3 && (
              <Box>
                <Divider sx={{ mb: 3 }}>
                  <Chip label="Level 3" />
                </Divider>
                <LevelStorageOptions
                  levelName="level3"
                  config={levelStorageConfig.level3}
                  onConfigChange={handleLevelStorageChange}
                  existingTables={getAllSchema}
                  datasourceName={getValues("datasource_name")}
                  connectorCategory={getValues("selectedCategory")}
                  isDataSourceAddOrUpdate={isDataSourceAddOrUpdate}
                />
              </Box>
            )}
          </Paper>
          <Paper
            elevation={2}
            sx={{
              padding: "16px",
              marginTop: 2,
              border: "1px solid #e0e0e0",
              backgroundColor: "white",
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography
                  variant="h6"
                  sx={{ color: "#495057", fontWeight: "medium" }}
                >
                  Data Activity & Purpose
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <FormGroup row>
                  {dataActivityOptionsList.map((activity) => (
                    <Controller
                      key={activity.id}
                      name="dataActivities"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={
                                Array.isArray(field.value) &&
                                field.value.includes(activity.label)
                              }
                              onChange={(e, checked) => {
                                const currentValues = Array.isArray(field.value)
                                  ? field.value
                                  : [];
                                const newValue = checked
                                  ? [...currentValues, activity.label]
                                  : currentValues.filter(
                                      (v) => v !== activity.label
                                    );
                                field.onChange(newValue);
                              }}
                              disabled={
                                isDataSourceAddOrUpdate === "View" ||
                                activity.label === "View / ReadOnly" ||
                                !isAnyLevelUsingLocalStorage
                              }
                            />
                          }
                          label={
                            <Typography
                              variant="body1"
                              className="custom-label-typography"
                              sx={{ paddingTop: "9px" }}
                            >
                              {activity.label}
                            </Typography>
                          }
                        />
                      )}
                    />
                  ))}
                </FormGroup>
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>

        <TabPanel value={activeStep} index={3}>
          <Paper
            elevation={2}
            sx={{
              padding: "16px",
              marginTop: 2,
              border: "1px solid #e0e0e0",
              backgroundColor: "white",
            }}
          >
            <Grid
              item
              xs={12}
              sx={{
                height: {
                  xs: "400px", // for extra-small screens
                  sm: "500px", // for small screens
                  md: "60vh", // for medium screens
                  lg: "65vh", // for large screens
                },
              }}
            >
              {/* <Typography
              variant="h6"
              sx={{ color: "#495057", fontWeight: "medium" }}
            >
              Configured Security
            </Typography> */}
              <CommonGrid
                gridRefId={controlsGridRef}
                columnDefs={controlsSummaryColumnDefs}
                rowData={dataSourceControlsConfig}
                onAdd={handleAddControl}
                onEdit={handleEditControl}
                onDelete={handleDeleteControl}
                enableAdd={true}
                enableEdit={true}
                enableDelete={true}
                rowSelection={"single"}
                enableSave={false}
                enableExport={false}
                enableImport={false}
                enableSearchBox={false}
                enableFilter={false}
                enableSort={false}
                enablePagination={true}
                enableFullScreen={false}
                CopyColumn={false}
              />
            </Grid>
          </Paper>
        </TabPanel>
        <AccessControls
          open={isControlsModalOpen}
          onClose={() => setIsControlsModalOpen(false)}
          onSave={handleSaveControls}
          allAvailableColumns={allAvailableColumns}
          currentUserOrRole={currentUserOrRoleForControls}
          setCurrentUserOrRole={setCurrentUserOrRoleForControls}
          currentColumnPermissions={currentColumnPermissions}
          setCurrentColumnPermissions={setCurrentColumnPermissions}
          currentRowFilter={currentRowFilter}
          setCurrentRowFilter={setCurrentRowFilter}
          mockUsers={mockUsers}
          isEditing={isEditingControl}
        />

        {/* Data Refresh Config Modal */}
        <RefreshConfig
          open={isRefreshConfigModalOpen}
          onClose={() => setIsRefreshConfigModalOpen(false)}
          onSave={handleSaveRefreshConfig}
          onTriggerRefresh={handleTriggerRefresh}
          config={currentRefreshConfig}
          setConfig={setCurrentRefreshConfig}
          dataSourceId={selectedDataSourceId}
          connectorCategory={watch("selectedCategory")}
        />
        <ImportResultModal
          open={showResultModal}
          onClose={() => setShowResultModal(false)}
          result={importResult}
        />
        <FileBrowser
          isOpen={isBrowserOpen}
          onClose={() => setBrowserOpen(false)}
          onFileSelect={handleFinalFileSelect}
        />
        <ConfirmationDialog
          open={isConfirmDialogOpen}
          onCancel={handleConfirmCancel}
          onConfirm={handleConfirmContinue}
          title="Confirm Change"
          message="Changing the connector values will erase all your current connection details, column configurations, and storage settings. Do you want to continue?"
          confirmText="Continue & Erase"
        />
        <ConfirmationDialog
          open={isLoadColumnConfirmOpen}
          onCancel={handleLoadColumnCancel}
          onConfirm={handleLoadColumnConfirm}
          title="Confirm Column Reload"
          message="This will erase your existing column configuration. Are you sure you want to reload columns from the source?"
          confirmText="Reload & Erase"
        />
      </Paper>
    );
  }
);

export default React.memo(DataSourceDemo);
