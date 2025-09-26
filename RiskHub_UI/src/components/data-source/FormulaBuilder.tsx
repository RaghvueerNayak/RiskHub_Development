import { useEffect, useRef, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    TextField,
    Typography
} from "@mui/material";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-balham.css";
import "ag-grid-enterprise";
import "../../global.css";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import FunctionsIcon from "@mui/icons-material/Functions";
import SaveIcon from "@mui/icons-material/Save";
import { Chip } from "@mui/material";
import {
    CheckCircleOutline as CheckCircleOutlineIcon,
    ErrorOutline as ErrorOutlineIcon,
} from "@mui/icons-material";
import { all, create } from "mathjs";

const math = create(all);

export function FormulaBuilderDialog({
  open,
  onClose,
  onSave,
  availableColumns,
  initialFormula,
}) {
  const [formula, setFormula] = useState(initialFormula || "");
  const [validationResult, setValidationResult] = useState(null);
  const formulaInputRef = useRef(null);
  const isSaveDisabled = validationResult?.type === "error";

  useEffect(() => {
    if (open) {
      setFormula(initialFormula || "");
      setValidationResult(null);
    }
  }, [open, initialFormula]);

  const addColumnToFormula = (columnName) => {
    const input = formulaInputRef.current;
    if (!input) return;

    const start = input.selectionStart;
    const end = input.selectionEnd;
    const value = `{${columnName}}`;
    const newFormula =
      formula.substring(0, start) + value + formula.substring(end);

    setFormula(newFormula);

    setTimeout(() => {
      input.focus();
      const newCursorPosition = start + value.length;
      input.setSelectionRange(newCursorPosition, newCursorPosition);
    }, 0);
  };

  const validateFormula = () => {
    if (!formula.trim()) {
      setValidationResult({
        type: "error",
        message: "Formula cannot be empty.",
      });
      return false;
    }

    try {
      const scope = {};
      availableColumns.forEach((col) => {
        scope[col] = 1; // Use a placeholder value for validation
      });

      const preparedFormula = formula.replace(/\{([^}]+)\}/g, "$1");

      math.parse(preparedFormula).compile().evaluate(scope);
      setValidationResult({ type: "success", message: "Formula is valid!" });
      return true;
    } catch (error) {
      setValidationResult({
        type: "error",
        message: `Error: ${error.message}`,
      });
      return false;
    }
  };

  const handleFinalSave = () => {
    const isValidated = validateFormula();
    if (isValidated) {
      onSave(formula);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: "flex", alignItems: "center" }}>
        <FunctionsIcon sx={{ mr: 1 }} /> Formula Builder
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="overline">Formula Canvas</Typography>
        <TextField
          inputRef={formulaInputRef}
          fullWidth
          variant="outlined"
          placeholder="e.g., {ColumnA} + {ColumnB} * 2"
          value={formula}
          onChange={(e) => {
            setFormula(e.target.value);
            if (validationResult) setValidationResult(null);
          }}
          sx={{ mb: 1 }}
        />

        {validationResult && (
          <Alert
            severity={validationResult.type}
            icon={
              validationResult.type === "success" ? (
                <CheckCircleOutlineIcon />
              ) : (
                <ErrorOutlineIcon />
              )
            }
          >
            {validationResult.message}
          </Alert>
        )}

        <Box sx={{ mt: 3 }}>
          <Typography variant="overline">Available Columns</Typography>
          <Paper
            variant="outlined"
            sx={{ p: 1, display: "flex", flexWrap: "wrap", gap: 1 }}
          >
            {availableColumns.map((col) => (
              <Chip
                key={col}
                label={col}
                onClick={() => addColumnToFormula(col)}
                icon={<AddCircleOutlineIcon />}
                color="primary"
                variant="outlined"
                sx={{ cursor: "pointer" }}
              />
            ))}
          </Paper>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={validateFormula} variant="outlined">
          Validate
        </Button>
        <Box sx={{ flex: "1 0 0" }} /> {/* Pushes buttons to the sides */}
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleFinalSave}
          variant="contained"
          startIcon={<SaveIcon />}
          disabled={isSaveDisabled}
        >
          Save Formula
        </Button>
      </DialogActions>
    </Dialog>
  );
}