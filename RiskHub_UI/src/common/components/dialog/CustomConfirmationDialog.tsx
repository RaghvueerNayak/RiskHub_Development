import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogProps,
  DialogTitle,
  Divider,
  FormControlLabel,
  MenuItem,
  Radio,
  TextField,
} from "@mui/material";
import * as ExcelJS from "exceljs";
import { useEffect, useState } from "react";
import "../../../global.css";
import { MuiBox } from "../box/MuiBox";
import { MuiButton } from "../button/MuiButton";
import { MuiTypography } from "../typography/MuiTypography";

interface MuiDialogProps extends DialogProps {
  open: boolean;
  file: File | null;
  handleImportYesBtnClick: (selectedField: string, importValue: string) => void;
  handleImportNoBtnClick: () => void;
}

export default function CustomConfirmationDialog(props: MuiDialogProps) {
  const { open, file, handleImportYesBtnClick, handleImportNoBtnClick } = props;

  const [sheets, setSheets] = useState<string[]>([]);
  const [tableNames, setTableNames] = useState<string[]>([]);
  const [namedRanges, setNamedRanges] = useState<string[]>([]);

  const [selectedSheet, setSelectedSheet] = useState<string>("");
  
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [selectedNamedRange, setSelectedNamedRange] = useState<string>("");

  const [selectedField, setSelectedField] = useState<string>("sheet");
  const [importError, setImportError] = useState<string | null>(null);


  useEffect(() => {
    if (file) {
      const reader = new FileReader();

      reader.onload = async (e) => {
        const buffer = e.target!.result as ArrayBuffer;
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer);

        console.log("workbook", workbook);

        const tableNames: string[] = [];

         workbook.eachSheet((worksheet) => {
          const tables = worksheet.getTables();
          console.log("tables:", tables);
          console.log("tables type:", typeof tables);

          if (tables && typeof tables === 'object') {
            Object.values(tables).forEach((entry: any) => {
              if (entry.table) {
                tableNames.push(entry.table.name); 
              }
            });
          } else {
            console.warn(`No tables found or tables is not iterable for sheet: ${worksheet.name}`);
          }
        });
      
        
        setTableNames(tableNames);
        
        if (tableNames.length > 0) {
          setSelectedTable(tableNames[0]);
        } else {
          setSelectedTable("");
        }

        const sheetNames = workbook.worksheets.map((sheet) => sheet.name);
        setSheets(sheetNames);
        if (sheetNames.length > 0) {
          setSelectedSheet(sheetNames[0]);
        } else {
          setSelectedSheet(""); 
        }

       const namedRanges = workbook.definedNames.model.map((entry) => entry.name);


        setNamedRanges(namedRanges);
        if (namedRanges.length > 0) {
          setSelectedNamedRange(namedRanges[0]);
        } else {
          setSelectedNamedRange(""); // 🛠 Reset if no named range exists
        }
      };

      reader.onerror = (error) => console.error("File reading error:", error);

      reader.readAsArrayBuffer(file);
    }
  }, [file]);


  const handleImport = () => {
    let importValue =
      selectedField === "sheet"
        ? selectedSheet
        : selectedField === "range"
          ? selectedNamedRange
          : selectedTable;

    if (!importValue) {
      setImportError("Please select a valid value");
      return;
    }

    setImportError(null); // clear any previous error
    handleImportYesBtnClick(selectedField, importValue);
  };

  useEffect(() => {
    if (open) {
      setSelectedField("sheet"); // Reset to "sheet" when the dialog opens
      setSheets([]);
      setTableNames([]);
      setNamedRanges([]);
    }
  }, [open]);


  return (
    <Dialog
      open={open}
      aria-labelledby="confirmation-dialog"
      sx={{
        "& .MuiDialog-paper": {
          width: "500px",
          padding: "10px",
          borderRadius: "6px",
          textAlign: "center",
        },
      }}
    >

      <DialogTitle
        id="alert-dialog-title"
        sx={{
          fontWeight: "bold",
          fontSize: "18px",
          textAlign: "left", 
          pl: 3,
        }}
      >
        Import Details
      </DialogTitle>

      <Divider sx={{ mb: 1 }} /> 
     
      <DialogContent>

        {}
        <MuiBox display="flex" alignItems="center" gap={1} mb={2} mt={0}>
          <MuiBox sx={{ width: "250px", marginLeft: "-50px" }}>
            <MuiTypography variant="body1">Selected File</MuiTypography>
          </MuiBox>
          <TextField
            fullWidth
            variant="outlined"
            value={file?.name || ""}
            InputProps={{ readOnly: true }}
            sx={{
              height: "36px",
              "& .MuiInputBase-root": { height: "36px" },
              width: "315px",
            }}
          />
        </MuiBox>

        {}
        <MuiBox display="flex" alignItems="center" gap={1} mb={2}>
          <FormControlLabel
            control={
              <Radio
                checked={selectedField === "sheet"}
                onChange={() => setSelectedField("sheet")}
              />
            }
            label="Sheet"
            sx={{ width: "250px" }}
          />
          <TextField
            select
            fullWidth
            variant="outlined"
            value={selectedSheet}
            onChange={(e) => setSelectedSheet(e.target.value)}
            disabled={selectedField !== "sheet"}
            sx={{ height: "36px", "& .MuiInputBase-root": { height: "36px" } }}
            error={selectedField === "sheet" && !selectedSheet && !!importError}
            helperText={
              selectedField === "sheet" && !selectedSheet && importError
            }
          >
            {(sheets || []).map((sheet) => (
              <MenuItem key={sheet} value={sheet}>
                {sheet}
              </MenuItem>
            ))}
          </TextField>
        </MuiBox>

        {}
        <MuiBox display="flex" alignItems="center" gap={1} mb={2}>
          <FormControlLabel
            control={
              <Radio
                checked={selectedField === "range"}
                onChange={() => setSelectedField("range")}
              />
            }
            label="Named Range"
            sx={{ width: "250px" }}
          />
          <TextField
            select
            fullWidth
            variant="outlined"
            value={selectedNamedRange}
            onChange={(e) => setSelectedNamedRange(e.target.value)}
            disabled={selectedField !== "range"}
            sx={{ height: "36px", "& .MuiInputBase-root": { height: "36px" } }}
            error={
              selectedField === "range" && !selectedNamedRange && !!importError
            }
            helperText={
              selectedField === "range" && !selectedNamedRange && importError
            }
          >
            {(namedRanges || []).map((range) => (
              <MenuItem key={range} value={range}>
                {range}
              </MenuItem>
            ))}
          </TextField>
        </MuiBox>

        {}
        <MuiBox display="flex" alignItems="center" gap={1} mb={1}>
          <FormControlLabel
            control={
              <Radio
                checked={selectedField === "table"}
                onChange={() => setSelectedField("table")}
              />
            }
            label="Tables"
            sx={{ width: "250px" }}
          />
          <TextField
            select
            fullWidth
            variant="outlined"
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            disabled={selectedField !== "table"}
            sx={{ height: "36px", "& .MuiInputBase-root": { height: "36px" } }}
            error={selectedField === "table" && !selectedTable && !!importError}
            helperText={
              selectedField === "table" && !selectedTable && importError
            }
          >
            {(tableNames || []).map((name) => (
              <MenuItem key={name} value={name}>
                {name}
              </MenuItem>
            ))}
          </TextField>
        </MuiBox>
        
      </DialogContent>
      
      <Divider /> 
      
      <DialogActions
        sx={{
          justifyContent: "flex-end",
          paddingBottom: 1,
          paddingRight: 3,
          marginTop: 1,
        }}
      >
        <MuiButton
          variant="contained"
          onClick={handleImport}
          color="success"
          size="small"
          sx={{ height: "30px" }}
        >
          Import
        </MuiButton>
        <MuiButton
          variant="contained"
          onClick={handleImportNoBtnClick}
          color="error"
          size="small"
          sx={{ height: "30px" }}
        >
          Cancel
        </MuiButton>
      </DialogActions>


    </Dialog>
  );
}
