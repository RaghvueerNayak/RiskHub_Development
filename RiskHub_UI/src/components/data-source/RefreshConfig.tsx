import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button as MuiMaterialButton,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  IconButton,
  Tooltip,
  Paper,
  Typography,
  SelectChangeEvent,
} from "@mui/material";
import ScheduleIcon from "@mui/icons-material/Schedule";
import RefreshIcon from "@mui/icons-material/Refresh";
import StorageIcon from "@mui/icons-material/Storage";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { RefreshConfigDialogProps } from "../types/data-source-type";

const RefreshConfig: React.FC<RefreshConfigDialogProps> = ({
  open,
  onClose,
  onSave,
  onTriggerRefresh,
  config,
  setConfig,
  dataSourceId,
  connectorCategory,
}) => {
  const handleChange = (
    e:
      | SelectChangeEvent<string>
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const isCheckbox = type === "checkbox";
    setConfig((prev) => ({
      ...prev,
      [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleOverrideDetailsChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setConfig((prev) => ({
      ...prev,
      sourceOverrideDetails: { ...prev.sourceOverrideDetails, [name]: value },
    }));
  };

  const handleSaveClick = () => {
    onSave(config);
  };

  const webhookUrl = `https://your-app.com/webhook/${
    dataSourceId || "new_ds_id"
  }`;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <ScheduleIcon sx={{ mr: 1, verticalAlign: "middle" }} />
        Data Refresh Configuration
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
          Configure how and when this data source should be refreshed.
        </Typography>
        <TextField
          select
          label="Refresh Type"
          name="type"
          value={config.type}
          onChange={handleChange}
          fullWidth
          size="small"
          sx={{ mb: 2 }}
        >
          <MenuItem value="Manual">Manual</MenuItem>
          <MenuItem value="Scheduled - Daily">Scheduled - Daily</MenuItem>
          <MenuItem value="Webhook">Webhook</MenuItem>
        </TextField>

        {config.type.startsWith("Scheduled") && (
          <TextField
            label="Scheduled Time (HH:MM)"
            name="scheduleTime"
            value={config.scheduleTime || ""}
            onChange={handleChange}
            type="time"
            fullWidth
            size="small"
            sx={{ mb: 2 }}
            InputLabelProps={{ shrink: true }}
          />
        )}

        {config.type === "Webhook" && (
          <TextField
            label="Webhook URL (System Generated)"
            value={webhookUrl}
            fullWidth
            size="small"
            InputProps={{
              readOnly: true,
              endAdornment: (
                <InputAdornment position="end">
                  <Tooltip title="Copy URL">
                    <IconButton
                      onClick={() => navigator.clipboard.writeText(webhookUrl)}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              ),
            }}
          />
        )}

        <FormControlLabel
          control={
            <Checkbox
              name="overrideDefaultSource"
              checked={config.overrideDefaultSource}
              onChange={handleChange}
            />
          }
          label="Override default source for refresh"
        />

        {config.overrideDefaultSource && (
          <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Refresh Source Override:
            </Typography>
            {connectorCategory === "File Based" && (
              <TextField
                label="Override File Path"
                name="filePath"
                value={config.sourceOverrideDetails?.filePath || ""}
                onChange={handleOverrideDetailsChange}
                fullWidth
                size="small"
              />
            )}
            {/* Add other override fields for API, DB etc. as needed */}
          </Paper>
        )}
      </DialogContent>
      <DialogActions>
        <MuiMaterialButton onClick={onClose}>Cancel</MuiMaterialButton>
        <MuiMaterialButton
          onClick={handleSaveClick}
          variant="contained"
          color="secondary"
          startIcon={<StorageIcon />}
        >
          Save Config
        </MuiMaterialButton>
        <MuiMaterialButton
          onClick={onTriggerRefresh}
          variant="contained"
          startIcon={<RefreshIcon />}
        >
          Refresh Now
        </MuiMaterialButton>
      </DialogActions>
    </Dialog>
  );
};

export default RefreshConfig;