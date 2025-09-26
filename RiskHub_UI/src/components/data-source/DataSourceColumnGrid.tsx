import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditNoteIcon from "@mui/icons-material/EditNote";
import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import RuleIcon from "@mui/icons-material/Rule";
import SaveIcon from "@mui/icons-material/Save";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-balham.css";
import { AgGridReact } from "ag-grid-react";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useSnackbar } from "../../common/components/snackbar/CustomizedSnackbarNew";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import "../../global.css";
import { RootState } from "../../store/store";
import { getValidValidationTypes } from "../constants/data-source-constant";
import { DataSourceColumnGridProps } from "../types/data-source-type";
import { FormulaBuilderDialog } from "./FormulaBuilder";


const ValidationConfigDialog = ({
  open,
  onClose,
  onSave,
  validationConfig,
  columnName,
  dataType,
}) => {
  const theme = useTheme();
  const [validations, setValidations] = useState([]);
  const [validTypes, setValidTypes] = useState([]);

useEffect(() => {
    if (open) {
        let parsedConfig = []; 
        console.log("validationConfig",validationConfig)
    if (typeof validationConfig === 'string' && validationConfig) {
      try {
        parsedConfig = JSON.parse(validationConfig);
      } catch (error) {
        console.error("Failed to parse validationConfig:", error);
        parsedConfig = [];
      }
    } else if (Array.isArray(validationConfig)) {
       parsedConfig = validationConfig;
    }
      const initialConfig = Array.isArray(parsedConfig) ? parsedConfig : [];
      console.log("parsedConfig",parsedConfig)
      console.log("initialConfig",initialConfig)
      setValidations(
        initialConfig.map((rule, index) => ({
          ...rule,
          id: rule.id || `rule-${index}`, 
        }))
      );
      setValidTypes(getValidValidationTypes(dataType));
    }
  }, [open, validationConfig, dataType]);

  const handleAddRule = () => {
    setValidations([
      ...validations,
      { id: Date.now(), type: "", errorMessage: "" },
    ]);
  };

  const handleRemoveRule = (index) => {
    setValidations(validations.filter((_, i) => i !== index));
  };

const handleRuleChange = (index, field, value) => {
    const updatedValidations = validations.map((rule, i) => {
      // Find the rule to update by its index
      if (i === index) {
        // If the validation type is changing, reset the rule to its basics
        // to avoid carrying over stale values (e.g., 'min' from a 'range' type).
        if (field === "type") {
          return {
            id: rule.id, // Keep the stable ID
            type: value, // Set the new type
            errorMessage: rule.errorMessage || "", // Preserve the error message if it exists
          };
        }
        // Otherwise, just update the specific field
        return { ...rule, [field]: value };
      }
      // Return all other rules unchanged
      return rule;
    });

    setValidations(updatedValidations);
  };

  const handleSave = () => {
    const finalValidations = validations
      .filter((v) => v.type)
      .map(({ id, ...rest }) => rest);

    onSave(finalValidations);
    onClose();
  };

  if (!open) return null;

  const dialogTitleStyles = {
    display: "flex",
    alignItems: "center",
    fontWeight: "bold",
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[800]
        : theme.palette.grey[100],
    borderBottom: `1px solid ${theme.palette.divider}`,
  };

  const ruleCardStyles = {
    p: 2.5,
    mb: 2.5,
    borderRadius: 2,
    boxShadow: theme.shadows[2],
    borderLeft: `4px solid ${theme.palette.primary.main}`,
    backgroundColor: theme.palette.background.paper,
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={dialogTitleStyles}>
        <RuleIcon sx={{ mr: 1.5 }} />
        Configure Validation Rules
      </DialogTitle>

      <DialogContent
        dividers
        sx={{ px: 3, py: 2, backgroundColor: theme.palette.background.default }}
      >
        <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
          Define validation for column <strong>{columnName}</strong> (Data Type:{" "}
          <strong>{dataType}</strong>).
        </Typography>

        {validations.map((config, index) => (
          <Paper key={config.id} sx={ruleCardStyles}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Typography
                variant="h6"
                sx={{ fontSize: "1.1rem", fontWeight: 600 }}
              >
                Rule #{index + 1}
              </Typography>
              <IconButton
                onClick={() => handleRemoveRule(index)}
                size="small"
                aria-label="Delete rule"
              >
                <DeleteIcon color="error" />
              </IconButton>
            </Box>

            <Stack spacing={2} sx={{ mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel id={`validation-type-label-${index}`}>
                  Validation Type
                </InputLabel>
                <Select
                  labelId={`validation-type-label-${index}`}
                  label="Validation Type"
                  value={config.type || ""}
                  onChange={(e) =>
                    handleRuleChange(index, "type", e.target.value)
                  }
                  size="small"
                >
                  <MenuItem value="">
                    <em>Select a rule type...</em>
                  </MenuItem>
                  {validTypes.map((vt) => (
                    <MenuItem key={vt.value} value={vt.value}>
                      {vt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {config.type === "range" && (
                <Box sx={{ display: "flex", gap: 2 }}>
                  <TextField
                    size="small"
                    fullWidth
                    name="min"
                    label="Min Value"
                    type="number"
                    value={config.min || ""}
                    onChange={(e) =>
                      handleRuleChange(index, "min", e.target.value)
                    }
                  />
                  <TextField
                    size="small"
                    fullWidth
                    name="max"
                    label="Max Value"
                    type="number"
                    value={config.max || ""}
                    onChange={(e) =>
                      handleRuleChange(index, "max", e.target.value)
                    }
                  />
                </Box>
              )}

              {config.type === "dateRange" && (
                <Box sx={{ display: "flex", gap: 2 }}>
                  <TextField
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    name="minDate"
                    label="Min Date"
                    type="date"
                    value={config.minDate || ""}
                    onChange={(e) =>
                      handleRuleChange(index, "minDate", e.target.value)
                    }
                  />
                  <TextField
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    name="maxDate"
                    label="Max Date"
                    type="date"
                    value={config.maxDate || ""}
                    onChange={(e) =>
                      handleRuleChange(index, "maxDate", e.target.value)
                    }
                  />
                </Box>
              )}

              {config.type === "choices" && (
                <TextField
                  size="small"
                  name="values"
                  label="Allowed Values (comma-separated)"
                  fullWidth
                  value={config.values ? config.values.join(",") : ""}
                  onChange={(e) =>
                    handleRuleChange(
                      index,
                      "values",
                      e.target.value.split(",").map((s) => s.trim())
                    )
                  }
                />
              )}

              {config.type === "length" && (
                <TextField
                  size="small"
                  name="maxLength"
                  label="Max Character Length"
                  type="number"
                  fullWidth
                  value={config.maxLength || ""}
                  onChange={(e) =>
                    handleRuleChange(index, "maxLength", e.target.value)
                  }
                />
              )}

              {config.type === "regex" && (
                <TextField
                  size="small"
                  name="pattern"
                  label="Regex Pattern"
                  helperText="e.g., ^\S+@\S+\.\S+$ for email"
                  fullWidth
                  value={config.pattern || ""}
                  onChange={(e) =>
                    handleRuleChange(index, "pattern", e.target.value)
                  }
                />
              )}

              {config.type && (
                <TextField
                  size="small"
                  name="errorMessage"
                  label="Custom Error Message (Optional)"
                  fullWidth
                  value={config.errorMessage || ""}
                  onChange={(e) =>
                    handleRuleChange(index, "errorMessage", e.target.value)
                  }
                />
              )}
            </Stack>
          </Paper>
        ))}

        <Button
          onClick={handleAddRule}
          startIcon={<AddIcon />}
          variant="contained"
          disabled={validTypes.length === 0}
        >
          Add Rule
        </Button>
      </DialogContent>

      <DialogActions
        sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}
      >
        <Button onClick={onClose} variant="text">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={validations.length === 0}
        >
          Save Rules
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CheckboxCellRenderer = (params) => {
  const isPK = params.data.is_primarykey === true;
   const isReadOnly = params?.isReadOnly === true;
  const isThisPKColumn = params.colDef.field === "is_primarykey";
    const isVisibleColumn = params.colDef.field === "is_visible";
  const isDisabled =  isReadOnly ||(isPK && !isThisPKColumn && !isVisibleColumn);
console.log("params cellrenderer",params);
  const handleChange = (e) => {
    params.setValue(e.target.checked);
  };

  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="100%"
    >
      <Checkbox
        checked={!!params.value}
        onChange={handleChange}
        size="small"
        disabled={isDisabled}
      />
    </Box>
  );
};

const DataSourceColumnGrid: React.FC<DataSourceColumnGridProps> = (props) => {
  const {
    gridRefId,
    rowData,
    onAdd,
    onDelete,
    enableAdd = true,
    enableDelete = true,
    enableFilter,
    enableSort,
    loading = false,
    fieldName,
    fieldSelectValues,
    handleKeyColumnOnChange,
    selectedValue,
    enableKeyField,
    isDataSourceAddOrUpdate
  } = props;

  const currentTheme = useSelector(
    (state: RootState) => state.themeContext.currentTheme
  );

  const [snackbarOpen, setSnackbarOpen] = React.useState(false);
   const { showWarning } = useSnackbar();
  const [snackbarMessage, setSnackbarMessage] = React.useState("");
  const [gridApi, setGridApi] = useState(null);
  const [validationDialogOpen, setValidationDialogOpen] = useState(false);
  const [currentColumnName, setCurrentColumnName] = useState("");
  const [currentDataType, setCurrentDataType] = useState("");
  const [formulaBuilderOpen, setFormulaBuilderOpen] = useState(false);
  const [currentRowForFormula, setCurrentRowForFormula] = useState(null);
  const [validationRowId, setValidationRowId] = useState(null);
  const [initialValidationConfig, setInitialValidationConfig] = useState([]);
  const applicableToSize = [ "float", "string", "number",];
  const applicableToFormat = [
    "integer",
    "float",
    "string",
    "datetime",
    "number",
    "text",
    "BigInteger"
  ];

  const availableColumns = useMemo(
    () => rowData.map((row) => row.columnname).filter(Boolean),
    [rowData]
  );

  const handleOpenFormulaBuilder = (params) => {
    console.log("params.node", params.node);
    setCurrentRowForFormula(params.node);
    setFormulaBuilderOpen(true);
  };

  const handleSaveFormula = (formulaString) => {
    console.log("currentRowForFormula", currentRowForFormula);
    if (currentRowForFormula) {
      currentRowForFormula.setDataValue("computationFormula", formulaString);
    }
  };
  const handleValidationClick = (params) => {
    console.log("params", params);
    console.log("params.data.validation", params.data.validation);
    setValidationRowId(params.node.id);
    setInitialValidationConfig(params.data.validation || []);
    setCurrentColumnName(params.data.columnname);
    setCurrentDataType(params.data.data_type);
    setValidationDialogOpen(true);
  };

 const handleSaveValidation = (config) => {
  if (validationRowId && gridApi) {
    const nodeToUpdate = gridApi.getRowNode(validationRowId);
    if (nodeToUpdate) {
      const updatedData = { ...nodeToUpdate.data };
      updatedData.validation = config; 
      gridApi.applyTransaction({ update: [updatedData] });
      gridApi.refreshCells({ rowNodes: [nodeToUpdate], force: true });
    }
  }
  setValidationDialogOpen(false);
};
const validateRow = (rowData, allGridData) => {
  const errors = [];
  if (!rowData.data_type) {
    errors.push('Data Type is required.');
  }
  if (!rowData.columnname || rowData.columnname.trim() === '') {
    errors.push('Column Name cannot be empty.');
  } else {
    const snakeCaseRegex = /^[a-z][a-z0-9_]*$/;
    if (!snakeCaseRegex.test(rowData.columnname)) {
      errors.push('Column Name must be in snake_case: only lowercase letters, numbers, and underscores are allowed.');
    }
    const otherRows = allGridData.filter(d => d.id !== rowData.id);
    if (otherRows.some(d => d.columnname?.toLowerCase() === rowData.columnname.toLowerCase())) {
      errors.push('Column Name must be unique.');
    }
  }
  if (!rowData.display_name || rowData.display_name.trim() === '') {
    errors.push('Display Name cannot be empty.');
  } else {
    const otherRows = allGridData.filter(d => d.id !== rowData.id);
    if (otherRows.some(d => d.display_name?.toLowerCase() === rowData.display_name.toLowerCase())) {
      errors.push('Display Name must be unique.');
    }
  }
  return errors;
};
const ErrorBellRenderer = (params) => {
  const allGridData = [];
  params.api.forEachNode(node => allGridData.push(node.data));
  const errors = validateRow(params.data, allGridData);
  if (errors.length === 0) {
    return null;
  }
  return (
    <Tooltip 
      title={
        <Stack>
          {errors.map((error, index) => <Typography key={index} variant="body2">{error}</Typography>)}
        </Stack>
      }
    >
      <NotificationImportantIcon color="error" fontSize="small"/>
    </Tooltip>
  );
};
const handleCellValueChanged = (params) => {
  const { api, node, colDef, oldValue } = params;
  const changedField = colDef.field;
  const fieldsThatCauseDuplicates = ['columnname', 'display_name'];
  if (fieldsThatCauseDuplicates.includes(changedField)) {
    const nodesToRefresh = [node];
    if (oldValue) {
      api.forEachNode(otherNode => {
        if (otherNode.id !== node.id && otherNode.data[changedField]?.toLowerCase() === oldValue.toLowerCase()) {
          nodesToRefresh.push(otherNode);
        }
      });
    }
    api.refreshCells({
      rowNodes: nodesToRefresh,
      columns: ['validationStatus'],
      force: true,
    });

  } else {
    api.refreshCells({
      rowNodes: [node],
      columns: ['validationStatus'],
      force: true,
    });
  }
};
useEffect(()=>{
console.log("isDataSourceAddOrUpdate",isDataSourceAddOrUpdate);
},[])
  const columnDefs = useMemo(
    () => [
       { headerName: '', rowDrag: true,hide:isDataSourceAddOrUpdate==="View", minWidth: 50, maxWidth: 50, sortable: false, filter: false,cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' } },
        {
        headerName: '',
        colId: 'validationStatus',
        cellRenderer: ErrorBellRenderer,
        minWidth: 60,
        sortable: false,
        filter: false,
        editable: false,
        cellStyle: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
        cellClassRules: {
        'new-cell-ribbon': (params) => params.data.isNew === true,
      },
      },
    
      {
        headerName: "Column Name",
        field: "columnname",
        editable: (params) => isDataSourceAddOrUpdate !== "View" && params.data.isNew === true ,
        
        cellStyle: (params) =>
          params.data.isNew !== true ? { backgroundColor: "#f5f5f5" } : {},
        minWidth: 160,
        flex: 2,
        filter:"agSetColumnFilter" 
      },
      {
        headerName: "Display Name",
        field: "display_name",
        editable: isDataSourceAddOrUpdate!=="View",
        minWidth: 150,
        flex: 2,
        filter:"agSetColumnFilter" 
      },
     {
      headerName: "Data Type",
      field: "data_type",
      editable: isDataSourceAddOrUpdate!=="View",
      minWidth: 125,
      flex: 2,
      filter: "agSetColumnFilter" ,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: ["integer", "float", "boolean", "string", "datetime", "number", "text", "json", "BigInteger"],
      },
      // ADDED: Logic to reset aggregation function if it becomes invalid for the new data type
      onCellValueChanged: (params) => {
        const numericTypes = ["integer", "float", "number", "BigInteger"];
        const stringTypes = ["string", "text"];
        const currentAgg = params.data.aggregationFunc;

        // Reset aggregation if it's not compatible
        if (numericTypes.includes(params.newValue) && ["first", "last"].includes(currentAgg)) {
             params.node.setDataValue("aggregationFunc", "None");
        }
        if (stringTypes.includes(params.newValue) && ["sum", "avg", "min", "max"].includes(currentAgg)) {
            params.node.setDataValue("aggregationFunc", "None");
        }

        if (!applicableToSize.includes(params.newValue)) {
          params.node.setDataValue("size", null);
        }
        if (!applicableToFormat.includes(params.newValue)) {
          params.node.setDataValue("format", null);
        }
        params.api.refreshCells({
          rowNodes: [params.node],
          columns: ["size", "format", "aggregationFunc"],
          force: true,
        });
      },
    },
      {
        headerName: "Size",
        field: "size",
        editable: (params) => isDataSourceAddOrUpdate !== "View" && applicableToSize.includes(params.data.data_type),
        cellRenderer: (params) =>
          applicableToSize.includes(params.data.data_type) ? params.value : "",
        cellStyle: (params) =>
          !applicableToSize.includes(params.data.data_type)
            ? { backgroundColor: "#f5f5f5" }
            : {},
        minWidth: 90,
        filter: "agNumberColumnFilter",
        flex: 1,
      },
      {
        headerName: "Format",
        field: "format",
        editable: (params) => isDataSourceAddOrUpdate !== "View" && 
          applicableToFormat.includes(params.data.data_type),
        cellEditorSelector: (params) => {
          if (params.data.data_type === "datetime") {
            return {
              component: "agSelectCellEditor",
              params: {
                values: ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"],
              },
            };
          }
          // For numeric types, use the default text editor
          return { component: "agTextCellEditor" };
        },
        cellRenderer: (params) =>
          applicableToFormat.includes(params.data.data_type)
            ? params.value
            : "",
        cellStyle: (params) =>
          !applicableToFormat.includes(params.data.data_type)
            ? { backgroundColor: "#f5f5f5" }
            : {},
        minWidth: 150,
        flex: 2,
        filter:"agSetColumnFilter" 
      },
      {
      headerName: "Primary Key",
      field: "is_primarykey",
      cellRenderer: CheckboxCellRenderer,
      cellRendererParams: {
          isReadOnly: isDataSourceAddOrUpdate==="View"
        },
      minWidth: 150,
      flex: 1,
      filter: "agSetColumnFilter" ,
      onCellValueChanged: (params) => {
        // --- CHANGED: Added logic to clear fields when PK is checked ---
        if (params.newValue === true) {
          // Clear values in related disabled fields
          const node = params.node;
          node.setDataValue("is_nullable", false); // PK cannot be null
          node.setDataValue("is_unique", false);
          node.setDataValue("default_value", null);
          //node.setDataValue("help_text", null);
         // node.setDataValue("aggregationFunc", "None");
          node.setDataValue("computationFormula", null);
          node.setDataValue("validation", null);
          // You can add more fields to clear here if needed
        }
        // --- End of change ---

        if (params.api) {
          params.api.forEachNode((node) => {
            if (node.id !== params.node.id && node.data.is_primarykey) {
              node.setDataValue("is_primarykey", false);
            }
          });
          params.api.refreshCells({ force: true });
        }
      },
    },
      {
        headerName: "Unique",
        field: "is_unique",
        cellRenderer: CheckboxCellRenderer,
        cellRendererParams: {
          isReadOnly: isDataSourceAddOrUpdate==="View"
        },
        minWidth: 150,
        flex: 1,
         filter: "agSetColumnFilter" ,
      },

      {
        headerName: "Nullable",
        field: "is_nullable",
        cellRenderer: CheckboxCellRenderer,
        cellRendererParams: {
          isReadOnly: isDataSourceAddOrUpdate==="View"
        },
        minWidth: 150,
        flex: 2,
         filter: "agSetColumnFilter" ,
      },
      {
        headerName: "Visible",
        field: "is_visible",
        cellRenderer: CheckboxCellRenderer,
        cellRendererParams: {
          isReadOnly: isDataSourceAddOrUpdate==="View"
        },
        hide: false,
        minWidth: 120,
        flex: 2,
         filter: "agSetColumnFilter" ,
      },
       {
        headerName: "Filter",
        field: "filter",
        editable: isDataSourceAddOrUpdate !== "View",
        minWidth: 150,
        flex: 2,
        filter:"agSetColumnFilter" 
      },
      {
        headerName: "Default value",
        field: "default_value",
        editable: (params) => isDataSourceAddOrUpdate !== "View" &&  params.data.is_primarykey !== true,
        cellStyle: (params) =>
          params.data.is_primarykey === true
            ? { backgroundColor: "#f5f5f5" }
            : {},
        minWidth: 150,
        flex: 2,
        filter:"agSetColumnFilter" 
      },
      {
        headerName: "Help Text",
        field: "help_text",
        editable:isDataSourceAddOrUpdate !== "View",
       // editable: (params) => params.data.is_primarykey !== true,
        // cellStyle: (params) =>
        //   params.data.is_primarykey === true
        //     ? { backgroundColor: "#f5f5f5" }
        //     : {},
        minWidth: 120,
        flex: 2,
        filter:"agSetColumnFilter" 
      },

      {
        headerName: "Sequence",
        field: "ordercol",
        editable: false,
        minWidth: 150,
        flex: 2,
        filter: "agNumberColumnFilter"
      },
      {
        headerName: "children",
        field: "Children",
        editable: false,
        minWidth: 118,
        flex: 2,
        hide: true,
      },
      {
        headerName: "Computation Formula",
        field: "computationFormula",
        minWidth: 250,
        flex: 2,
        editable: false,
         filter: "agSetColumnFilter" ,
        cellStyle: (params) =>
          params.data.is_primarykey === true || params.data.isNew !== true
            ? { backgroundColor: "#f5f5f5" }
            : {},
            cellRendererParams: {
          isReadOnly: isDataSourceAddOrUpdate==="View"
        },
        cellRenderer: (params) => {
          const isPK = params.data.is_primarykey === true;
          const isExisting = params.data.isNew !== true;
          const isDisabled = isPK || isExisting || isDataSourceAddOrUpdate === "View";

          const getTooltip = () => {
            if (isPK) return "Cannot set formula for Primary Key";
            if (isExisting) return "Formula only available for add-on columns";
            return "Open Formula Builder";
          };

          return (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                width: "100%",
                justifyContent: "space-between",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  flexGrow: 1,
                  fontFamily: "monospace",
                  color: isDisabled ? "text.disabled" : "text.primary",
                }}
              >
                {params.value}
              </Typography>
              <Tooltip title={getTooltip()}>
                <span>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenFormulaBuilder(params)}
                    sx={{ ml: 1 }}
                    disabled={isDisabled}
                  >
                    <EditNoteIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          );
        },
      
      },
       {
      headerName: "Aggregation",
      field: "aggregationFunc",
      minWidth: 250,
      filter: "agSetColumnFilter" ,
      flex: 1,
      editable: isDataSourceAddOrUpdate !== "View",
      //cellRenderer: (params) => params.data.is_primarykey === true ? "" : params.value, // Clear display value
      // cellStyle: (params) =>
      //   params.data.is_primarykey === true
      //     ? { backgroundColor: "#f5f5f5" }
      //     : {},
      cellEditor: "agSelectCellEditor",
      // --- CHANGED: Replaced static object with a function for dynamic options ---
      cellEditorParams: (params) => {
        const dataType = params.data.data_type;
        const stringTypes = ["string", "text"];
        
        let aggFunctions = ["None", "count"]; // "count" is universal

        if (stringTypes.includes(dataType)) {
          // Add string-specific functions
         // aggFunctions.push("first", "last");
        } else {
          // Add numeric-specific functions
          aggFunctions.push("sum", "avg", "min", "max");
        }
        
        return { values: aggFunctions };
      },
      // --- End of change ---
      valueFormatter: (params) => {
    // If row is a Primary Key OR value is "None" or empty, display an empty cell
    if ( params.value === "None" || !params.value) {
      return "";
    }
    // Otherwise, display the selected value (e.g., "sum", "count")
    return params.value;
  },
    },
       {
        headerName: "Validation",
        field: "validation",
         editable: (params) => isDataSourceAddOrUpdate !== "View" && params.data.is_primarykey !== true,
          cellStyle: (params) =>
          params.data.is_primarykey === true
            ? { backgroundColor: "#f5f5f5" }
            : {},
        minWidth: 150,
        flex: 2,
         filter: "agSetColumnFilter" ,
      },
      {
        headerName: "Validation2",
        field: "validation2",
        minWidth: 150,
        flex: 2,
         filter: "agSetColumnFilter" ,
        cellRenderer: (params) => {
          const isDisabled = isDataSourceAddOrUpdate === "View" || params.data.is_primarykey === true ;
          return (
            <Tooltip
              title={params.data.is_primarykey === true ? "Cannot set validation for Primary Key" : ""}
            >
              <span>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => handleValidationClick(params)}
                  disabled={isDisabled}
                >
                  Configure
                </Button>
              </span>
            </Tooltip>
          );
        },
      },
    ].filter(Boolean),
    []
  );
  
  const aggFuncs = useMemo(() => {
    return {
      customAvg: (params) => {
        let sum = 0;
        let count = 0;
        params.values.forEach((value) => {
          if (typeof value === "number") {
            sum += value;
            count++;
          }
        });
        return count > 0 ? sum / count : 0;
      },
    };
  }, []);

  const defaultColDef = useMemo<ColDef>(() => {
    return {
      flex: 1,
      sortable: enableSort,
      resizable: true,
      filter: "agSetColumnFilter",
      suppressHeaderMenuButton: true,
      suppressHeaderContextMenu: true,
       tooltipValueGetter: (params) => params.value,
    };
  }, [enableSort, enableFilter]);

  const onGridReady = (params: any) => {
    setGridApi(params.api); // Save grid API reference
  };
  // useEffect(() => {
  //   const api = gridRefId.current?.api;
  //   if (api && rowData) {
  //     api.setRowData(rowData);
  //   }
  // }, [rowData, gridRefId]);

  const handleAdd = () => {
    if (onAdd) {
      onAdd(gridRefId);
    }
  };

  const handleDelete = () => {
    const selectedRows = gridRefId.current?.api.getSelectedRows();
    console.log("selectedRows", selectedRows);
    if (!selectedRows || selectedRows.length !== 1) {
      showWarning("Please select a single row to delete.");
      return;
    }
    if (onDelete) {
      const rowToDelete = selectedRows[0];
      onDelete(rowToDelete, gridRefId, fieldName);
    }
  };


  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };
  const handleModelUpdated = (params) => {
  const { api } = params;
  let index = 0;
  // Use forEachNodeAfterFilterAndSort to respect the user's current view
  api.forEachNodeAfterFilterAndSort((node) => {
    // Check if the sequence number needs updating
    if (node?.data?.ordercol !== index + 1) {
      node.setDataValue("ordercol", index + 1);
    }
    index++;
  });
};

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
        <div
          style={{
            display: "flex",
            justifyContent: enableKeyField ? "space-between" : "right",
            margin: "0px 5px 0px 5px",
          }}
        >
          {enableKeyField && (
            <div style={{ display: "flex", gap: "5px" }}>
              <MuiTypography
                variant="body1"
                sx={{ display: "flex", alignItems: "center" }}
              >
                {fieldName}
              </MuiTypography>
              <Select
                size="small"
                margin="dense"
                id={fieldName}
                value={selectedValue || ""} // Ensure value is never undefined
                onChange={(event) => {
                  handleKeyColumnOnChange(event.target.value, fieldName);
                }}
                //error={!!errors[formField.id]}
                renderValue={(selected) => {
                  if (!selected) return <em>Select an option</em>;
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
                  margin: "5px !important",
                  width: "200px",
                }}
              >
                {fieldSelectValues?.map((option, index) => (
                  <MenuItem value={option.keyValue} key={index}>
                    {option.keyValue}
                  </MenuItem>
                ))}
              </Select>
            </div>
          )}
          <div style={{ display: "flex", gap: "5px" }}>
            {enableAdd && isDataSourceAddOrUpdate !=="View" && (
              <Tooltip title="Add">
                <IconButton color="primary" disabled={!(rowData.length>0)} onClick={handleAdd}>
                  <AddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {enableDelete && isDataSourceAddOrUpdate !=="View" &&  (
              <Tooltip title="Delete">
                <IconButton color="error" disabled={!(rowData.length>0)} onClick={handleDelete}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </div>
        </div>
        <div
          className={
            currentTheme == "dark"
              ? "ag-theme-balham-dark"
              : `ag-theme-balham theme-${currentTheme}`
          }
          style={{ height: "200px", width: "100%" }}
        >
          <AgGridReact
            ref={gridRefId}
            rowData={rowData}
            columnDefs={columnDefs}
            onGridReady={onGridReady}
            rowSelection="single"
            //animateRows={true}
            defaultColDef={defaultColDef}
            loading={loading}
            rowHeight={30}
            headerHeight={38}
             //onCellValueChanged={onGridDataUpdated}
              enableBrowserTooltips={true}
            enableCharts={true}
            aggFuncs={aggFuncs}
           // getRowId={getRowId}
             onModelUpdated={handleModelUpdated}
            rowDragManaged={true}
          suppressMoveWhenRowDragging={true}
           onCellValueChanged={handleCellValueChanged}
          />
        </div>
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
          severity="success"
        >
          {snackbarMessage}
        </MuiAlert>
      </Snackbar>
      {validationDialogOpen && (
        <ValidationConfigDialog
          open={validationDialogOpen}
          onClose={() => setValidationDialogOpen(false)}
          onSave={handleSaveValidation}
          validationConfig={initialValidationConfig}
          columnName={currentColumnName}
          dataType={currentDataType}
        />
      )}
      {currentRowForFormula && (
        <FormulaBuilderDialog
          open={formulaBuilderOpen}
          onClose={() => setFormulaBuilderOpen(false)}
          onSave={handleSaveFormula}
          availableColumns={availableColumns}
          initialFormula={currentRowForFormula.data.computationFormula}
        />
      )}
    </>
  );
};

export default React.memo(DataSourceColumnGrid);
