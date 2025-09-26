import {
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { LevelStorageOptionsProps } from "../types/data-source-type";

const LevelStorageOptions: React.FC<LevelStorageOptionsProps> = ({
  levelName,
  config,
  onConfigChange,
  existingTables,
  datasourceName,
  connectorCategory,
  isDataSourceAddOrUpdate
}) => {
  const formatTableName = (name: string) =>
    name?.toLowerCase().replace(/\s+/g, "_");
  const [tableNameError, setTableNameError] = useState("");
  const isReadOnly = isDataSourceAddOrUpdate === "View";

  const validateTableName = (name: string): string => {
    if (!name.trim()) {
      return "Table name is required.";
    }

    // Rule 1: No more than 30 characters
    if (name.length > 30) {
      return "Maximum 30 characters allowed.";
    }

    // Check 1: Must start with a lowercase letter
    if (!/^[a-z]/.test(name)) {
      return "Table name must start with a lowercase letter.";
    }

    // Check 2: Cannot end with an underscore
    if (/_$/.test(name)) {
      return "Table name cannot end with an underscore.";
    }

    // Check 3: Only lowercase letters, numbers, and underscores are allowed
    if (/[^a-z0-9_]/.test(name)) {
      return "Only lowercase letters, numbers, and underscores are allowed.";
    }

    return "";
  };
  const handleTableNameBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { value } = e.target;
    // Trigger validation and set the error message when the user leaves the field
    setTableNameError(validateTableName(value));
  };

  const handleConfigChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const finalValue = type === "checkbox" ? checked : value;
    let newConfig = { ...config, [name]: finalValue };

    if (name === "useLocalStorage" && checked) {
      if (!newConfig.tableName && !newConfig.existingTableName) {
        newConfig.tableName = formatTableName(`${datasourceName}_tb`);
      }
    }

    if (name === "existingTableName") {
      newConfig.tableName = value;
      // Validation is now handled onBlur for the new table name field.
      if (newConfig.createAudit) {
        newConfig.auditTableName = `${value}_audit`;
      }
    }

    if (name === "tableName") {
      // Sanitize the input but don't set the error message here
      const sanitizedValue = value.replace(/[^\x00-\x7F]/g, "");
      newConfig.tableName = sanitizedValue;

      if (newConfig.createAudit) {
        newConfig.auditTableName = `${sanitizedValue}_audit`;
      }
    }

    if (name === "createAudit") {
      if (checked && newConfig.tableName) {
        newConfig.auditTableName = `${newConfig.tableName}_audit`;
      } else {
        newConfig.auditTableName = "";
      }
    }

    // NOTE: This part is tricky. We need to update the parent component with the sanitized value,
    // not the original 'finalValue' if the field was 'tableName'.
    const configToDispatch =
      name === "tableName"
        ? { ...newConfig, tableName: newConfig.tableName }
        : newConfig;

    onConfigChange(levelName, configToDispatch);
  };

  const isNewTableNameDisabled = !!config.existingTableName;

  const textFieldStyles = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      backgroundColor: "grey.50",
      "& fieldset": { borderColor: "grey.300" },
      "&:hover fieldset": {
        borderColor: "primary.main",
      },
    },
  };

  return (
    <Paper
      variant="outlined"
      sx={{ p: 2, mt: 2, backgroundColor: "#fafafa", border: "1px solid #eee" }}
    >
      <Grid item xs={12}>
        <Typography
          variant="h6"
          sx={{ color: "#495057", fontWeight: "medium", marginBottom: 2 }}
        >
          Local Storage Options for {levelName} Level
        </Typography>
      </Grid>
      <Grid container spacing={1} alignItems="center">
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                name="useLocalStorage"
                checked={!!config.useLocalStorage}
                onChange={handleConfigChange}
                size="small"
                   disabled={isReadOnly}
              />
            }
            label={
              <Typography variant="body1" className="custom-label-typography">
                Store This Level Locally?
              </Typography>
            }
          />
        </Grid>
        {config.useLocalStorage && (
          <Grid item xs={12}>
            <Grid container spacing={1}>
              <Grid item xs={12} sm={6}>
                <Grid container alignItems="center" spacing={2}>
                  <Grid item xs={12} sm={5}>
                    <Typography variant="body1" className="custom-label-typography">
                      Use Existing Table
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={7}>
                    <TextField
                      select
                      name="existingTableName"
                      value={config.existingTableName || ""}
                      onChange={handleConfigChange}
                      fullWidth
                      size="small"
                      variant="outlined"
                      sx={textFieldStyles}
                         disabled={isReadOnly}
                    >
                      <MenuItem value="">
                        <em>None - Create New</em>
                      </MenuItem>
                      {existingTables?.objects?.map((table) => (
                        <MenuItem key={table.name} value={table.name}>
                          {table?.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Grid container alignItems="center" spacing={2}>
                  <Grid item xs={12} sm={5}>
                    <Typography variant="body1" className="custom-label-typography">
                      New Table Name<span style={{ color: "red" }}>*</span>
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={7}>
                    <TextField
                      name="tableName"
                      value={config.tableName || ""}
                      onChange={handleConfigChange}
                      fullWidth
                      size="small"
                      variant="outlined"
                      disabled={isReadOnly || isNewTableNameDisabled}
                      sx={textFieldStyles}
                      autoFocus
                      onBlur={handleTableNameBlur}
                      error={!!tableNameError}
                      FormHelperTextProps={{
                        sx: {
                          marginLeft: 0,
                        },
                      }}
                      helperText={tableNameError}
                      inputProps={{
                        maxLength: 30, // Prevents user from typing more than 30 chars
                      }}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="createAudit"
                      checked={!!config.createAudit}
                      onChange={handleConfigChange}
                      size="small"
                         disabled={isReadOnly}

                    />
                  }
                  label={
                    <Typography variant="body1" className="custom-label-typography">
                      Create Audit Table?
                    </Typography>
                  }
                />
              </Grid>
              {config.createAudit && (
                <Grid item xs={12} sm={6}>
                  <Grid container alignItems="center" spacing={2}>
                    <Grid item xs={12} sm={5}>
                      <Typography variant="body1" className="custom-label-typography">
                        Audit Table Name
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={7}>
                      <TextField
                        name="auditTableName"
                        value={config.auditTableName || ""}
                        onChange={handleConfigChange}
                        fullWidth
                        size="small"
                        variant="outlined"
                        sx={textFieldStyles}
                        disabled
                      />
                    </Grid>
                  </Grid>
                </Grid>
              )}
            </Grid>
          </Grid>
        )}
      </Grid>
    </Paper>
  );
};

export default React.memo(LevelStorageOptions);
