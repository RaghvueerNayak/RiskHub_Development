import { CellValueChangedEvent } from "ag-grid-community";

export type DataSourceDesignerProps = {
  selectedDataSourceId?: number | null;
  isDataSourceAddOrUpdate?: "Add" | "Update" | "Copy" | "View";
  setCreateDataSource?: React.Dispatch<React.SetStateAction<boolean>>;
  containerDataSourceList?: any[];
  onSaveSuccess: () => void;
};
export type columnDataType = {
    column_id: number | null,
    columnname: string,
    display_name: string,
    data_type: string,
    is_primarykey: boolean,
    is_nullable: boolean,
    is_visible: boolean,
    default_value: string | null,
    created_by: string,
    created_on: string,
    modified_by: string | null,
    modified_on: string | null,
    datasource_id: number | null
}

export type containerDataSourceType = {
    datasource_id: number,
    columns: string,
    datasource_name: string,
    connection_details: string | null,
    type:string,
    created_by: string,
    created_on: string,
    modified_by: string | null,
    modified_on: string | null,
    nested_datasources: [],
    model_name: string | null,
    filters: string | null,
    parent_id: number | null
}

// For sourcedetails object
export type DataSourceSourcedetails = {
  did: number;
  name: string;
};

// For items in the configurationdetails array
export type DataSourceConfigurationDetail = {
  id: string;
  configurationname: string;
  configurationvalue: string;
  updated_at: string;
};

// For items in the columns array (this is a recursive type)
export type DataSourceColumn = {
  id: string;
  columnname: string;
  displayname: string;
  coldatatype: string;
  colsize: string;
  format: string;
  isprimarycol: boolean;
  isuniquecol: boolean;
  isnullablecol: boolean;
  isvisible: boolean;
  defaultvalue: string;
  helptext: string;
  filter:string;
  ordercol: number;
  computationcol: string;
  aggcol: string;
  validationcol: string;
  nodename: string;
  isaddoncolumn: boolean;
  parent: string | null;
  children: DataSourceColumn[]; // Recursive definition
};

// For items in the tableconfiguratons array (defining a basic structure)
export type TableConfiguration = {
    id: string;
    configname: string;
    configvalue: string;
};


// This is the main type for the entire fetched object
export type FetchedDataSource = {
  id: string;
  name: string;
  sourcedetails: DataSourceSourcedetails;
  note?:string;
  configurationdetails: DataSourceConfigurationDetail[];
  columns: DataSourceColumn[];
  tableconfiguratons: TableConfigurationForPayload[];
  updated_at: string;
  // Note: Add other properties like can_insert, etc., if they exist at this level
  can_insert?: boolean;
  can_update?: boolean;
  can_delete?: boolean;
  can_view?: boolean;
};

// Type for an object in the 'configurationdetails' array
export type ConfigurationDetail = {
  configurationname: string;
  configurationvalue: string;
};

// Type for a column in the 'columns' array (recursive)
export type ApiColumn = {
  columnname: string;
  displayname: string;
  coldatatype: string;
  colsize: string;
  format: string;
  isprimarycol: boolean;
  isuniquecol: boolean;
  isnullablecol: boolean;
  isvisible: boolean;
  defaultvalue: string;
  helptext: string;
  ordercol: number;
  computationcol: string;
  aggcol: string;
  validationcol: string;
  nodename: string;
  isaddoncolumn: boolean;
  parent: string | null;
  children?: ApiColumn[];
};

// Type for an object in the 'tableconfiguratons' array
export type TableConfigurationForPayload = {
  tablename: string;
  audittablename: string;
  nodename: string;
  canwrite: boolean;
  canupdate: boolean;
  candelete: boolean;
  canread: boolean;
  parent: string | null;
   children?: any[];
};

// This is the main type for the new payload your API expects
export type NewDataSourcePayload = {
  id?: number | string | null; // For editing
  name: string;
  sourcedetails: number; // This is the 'did'
  configurationdetails: ConfigurationDetail[];
  columns: ApiColumn[];
  tableconfiguratons: TableConfigurationForPayload[];
};


export type keySelectListObject = { rowIndex: number; keyValue: string };

export type ColumnPermission = { column: string; read: boolean; write: boolean };
export type DataSourceControlConfig = {
  userOrRole: string;
  permissions: ColumnPermission[];
  rowFilterCondition: string;
};
export type RefreshSourceOverride = {
  filePath?: string;
  apiBaseUrl?: string;
  apiAuthType?: string;
  apiKeyOrToken?: string;
  dbConnectionString?: string;
};
export type RefreshConfigType = {
  type: string;
  scheduleTime?: string;
  webhookUrl?: string;
  overrideDefaultSource: boolean;
  sourceOverrideDetails?: RefreshSourceOverride;
};

export type dataSourceType = {
  datasource_id: number;
  datasource_name: string;
  model_name: string;
  type: string;
id?:number;
name?:string;
source_path?:string;
source_name?:string


  columns: string;
  connection_details: string;
  dataActivities?: string[];
  dataSourceControlsConfig: DataSourceControlConfig[];
  refresh_config: RefreshConfigType;
  connector_category: string;
  can_insert: boolean;
  can_update: boolean;
  can_delete: boolean;
  can_view: boolean;
};
export type DataSourceWritePayload = {
  datasource_id: number | null;
  datasource_name: string;
  created_by: string;
  connector_category: string;
  type: string;
  connection_details: string;
  can_insert: boolean;
  can_update: boolean;
  can_delete: boolean;
  can_view: boolean;
  columns: string;
  dataActivities?: string[];
  dataSourceControlsConfig: DataSourceControlConfig[];
  refresh_config: RefreshConfigType;
};
export type DataSourceFormType = {
  datasource_id?: number;
  datasource_name: string;
  model_name: string;
  selectedCategory: string;
  connector: string;
  note?:string;
  // File Based
  path: string;
  fileEncoding: string;
  delimiter: string;
  sheet_name: string;
  excelSheetIndex?: number;
  header: boolean;
  named_range: string;
  excelUseSpecificRange: boolean;
  excelSpecificRange?: string;
  csvSkipHeaderRows?: number;
  csvSkipFooterRows?: number;
  csvCommentChar?: string;
  // Database
  dbHost: string;
  dbPort: number;
  dbUsername: string;
  dbPassword: string;
  dbName: string;
  dbTable: string;
  dbSidOrServiceName: string;
  dbInstanceName: string;
  dbConnectionString: string;
  dbUseSSL: boolean;
  dbSSLMode: string;
  dbSchema:string;
  dbObjectType:string;
  // API
  apiBaseUrl: string;
  apiAuthType: string;
  apiKeyOrToken: string;
  apiKeyHeaderName: string;
  apiKeyIn?: string; // Header | Query
  apiUsername?: string;
  apiPassword?: string;
  apiOauthTokenUrl: string;
  apiOauthClientId: string;
  apiOauthClientSecret: string;
  apiOauthScope: string;
  apiCustomHeaders: string;
  apiQueryParams?: string;
  apiRequestTimeout: number;
  apiResponsePath?: string;
  preview?:boolean;
  download_format?:string;
  apiEndpoint?:string;
  // Event Based
  eventBrokerUrl: string;
  eventTopicOrQueue: string;
  eventGroupId: string;
  eventRoutingKey: string;
  awsRegion: string;
  kinesisAwsAccessKeyId: string;
  kinesisAwsSecretAccessKey: string;
  kafkaSslEnabled: boolean;
  kafkaSaslMechanism: string;
  rabbitMqVhost: string;
  rabbitMqExchangeType: string;
  // Data Activity & API Methods
  dataActivities: string[];
  apiMethodCreate: string;
  apiMethodRead: string;
  apiMethodUpdate: string;
  apiMethodDelete: string;
  // Local Storage
  useLocalStorage: boolean;
  existingLocalTable: string;
  localStorageTableName: string;
  createAuditTable: boolean;
  auditTableName: string;

  can_insert: boolean;
  can_update: boolean;
  can_delete: boolean;
  can_view: boolean;
};

export type AccessControlsProps = {
  open: boolean;
  onClose: () => void;
  onSave: (config: DataSourceControlConfig) => void;
  allAvailableColumns?: string[];
  currentUserOrRole: string;
  setCurrentUserOrRole: (role: string) => void;
  currentColumnPermissions: ColumnPermission[];
  setCurrentColumnPermissions: (
    permissions: React.SetStateAction<ColumnPermission[]>
  ) => void;
  currentRowFilter: string;
  setCurrentRowFilter: (filter: string) => void;
  mockUsers: string[];
  isEditing: boolean;
};

export  interface TabPanelProps {
      children?: React.ReactNode;
      index: number;
      value: number;
    }
export interface LevelStorageConfig {
      useLocalStorage: boolean;
      existingTableName: string;
      tableName: string;
      createAudit: boolean;
      auditTableName: string;
    }
    
    
export interface LevelStorageOptionsProps {
      levelName: "root" | "level1" | "level2" | "level3";
      config: LevelStorageConfig;
      onConfigChange: (levelName: string, newConfig: LevelStorageConfig) => void;
      existingTables;
      datasourceName?:string;
      connectorCategory?:string;
      isDataSourceAddOrUpdate?:string
    }
    
export type RefreshConfigDialogProps = {
      open: boolean;
      onClose: () => void;
      onSave: (config: RefreshConfigType) => void;
      onTriggerRefresh: () => void;
      config: RefreshConfigType;
      setConfig: React.Dispatch<React.SetStateAction<RefreshConfigType>>;
      dataSourceId: number | null;
      connectorCategory: string;
    };

export interface DataSourceColumnGridProps {
  gridRefId;
  rowData: any[];
  onAdd?: (gridRefId: any) => void;
  onDelete?: (selectedRow: any, gridRefId, fieldName) => void;
  enableAdd?: boolean;
  enableDelete?: boolean;
  enableSort?: boolean;
  enableFilter?: boolean;
  loading?: boolean;
  enableKeyField?: boolean;
  fieldName?: string;
  fieldSelectValues?: keySelectListObject[];
  selectedValue?: string;
  handleKeyColumnOnChange?: (selectedColumn: any, fieldName: any) => void;
  handleColumnNameOnChange?: (
    columnName: any,
    fieldName,
    rowIndex: number
  ) => void;
  onGridDataUpdated?: (event: CellValueChangedEvent) => void;
  isDataSourceAddOrUpdate?:string
}
