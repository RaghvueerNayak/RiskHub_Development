import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import SecurityIcon from "@mui/icons-material/Security";
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Button as MuiMaterialButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import React from "react";
import {
  AccessControlsProps,
  DataSourceControlConfig,
} from "../types/data-source-type";


const AccessControls: React.FC<AccessControlsProps> = ({
  open,
  onClose,
  onSave,
  allAvailableColumns,
  currentUserOrRole,
  setCurrentUserOrRole,
  currentColumnPermissions,
  setCurrentColumnPermissions,
  currentRowFilter,
  setCurrentRowFilter,
  mockUsers,
  isEditing,
}) => {
  const handleColumnPermissionChange = (
    columnName: string,
    permissionType: "read" | "write",
    checked: boolean
  ) => {
    setCurrentColumnPermissions((prev) => {
      const existing = prev.find((p) => p.column === columnName);
      if (existing) {
        return prev.map((p) =>
          p.column === columnName ? { ...p, [permissionType]: checked } : p
        );
      }
      return [
        ...prev,
        {
          column: columnName,
          read: permissionType === "read" ? checked : false,
          write: permissionType === "write" ? checked : false,
        },
      ];
    });
  };

  const handleSaveClick = () => {
    if (!currentUserOrRole) return;
    const newControl: DataSourceControlConfig = {
      userOrRole: currentUserOrRole,
      permissions: currentColumnPermissions.filter((p) => p.read || p.write),
      rowFilterCondition: currentRowFilter,
    };
    onSave(newControl);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <AdminPanelSettingsIcon sx={{ mr: 1, verticalAlign: "middle" }} />
        Data Source Access Controls
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
          Configure column-level access and row-level filters for users or
          roles.
        </Typography>
        <TextField
          select
          value={currentUserOrRole}
          label="Select User or Role"
          onChange={(e) => setCurrentUserOrRole(e.target.value)}
          fullWidth
          size="small"
          sx={{ mb: 2 }}
          disabled={isEditing}
        >
          <MenuItem value="">
            <em>Select User/Role...</em>
          </MenuItem>
          {mockUsers.map((user) => (
            <MenuItem key={user} value={user}>
              {user}
            </MenuItem>
          ))}
        </TextField>

        {currentUserOrRole && (
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              Permissions for: {currentUserOrRole}
            </Typography>
            <TableContainer sx={{ maxHeight: 250 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Column Name</TableCell>
                    <TableCell align="center">Read</TableCell>
                    <TableCell align="center">Write</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {allAvailableColumns.map((col) => {
                    const perm = currentColumnPermissions.find(
                      (p) => p.column === col
                    ) || { read: false, write: false };
                    return (
                      <TableRow key={col} hover>
                        <TableCell>{col}</TableCell>
                        <TableCell align="center">
                          <Checkbox
                            size="small"
                            checked={perm.read}
                            onChange={(e) =>
                              handleColumnPermissionChange(
                                col,
                                "read",
                                e.target.checked
                              )
                            }
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Checkbox
                            size="small"
                            checked={perm.write}
                            onChange={(e) =>
                              handleColumnPermissionChange(
                                col,
                                "write",
                                e.target.checked
                              )
                            }
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
            <TextField
              label="Row Filter Condition (Optional)"
              value={currentRowFilter}
              onChange={(e) => setCurrentRowFilter(e.target.value)}
              fullWidth
              size="small"
              sx={{ mt: 2 }}
              helperText="SQL-like condition for row-level security."
            />
          </Paper>
        )}
      </DialogContent>
      <DialogActions>
        <MuiMaterialButton onClick={onClose}>Cancel</MuiMaterialButton>
        <MuiMaterialButton
          onClick={handleSaveClick}
          variant="contained"
          disabled={!currentUserOrRole}
          startIcon={<SecurityIcon />}
        >
          Save Controls
        </MuiMaterialButton>
      </DialogActions>
    </Dialog>
  );
};

export default AccessControls;
