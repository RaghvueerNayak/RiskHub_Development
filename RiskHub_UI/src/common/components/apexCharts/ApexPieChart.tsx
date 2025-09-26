import { Fullscreen, FullscreenExit, Settings } from "@mui/icons-material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import {
    ButtonGroup,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Select,
    SelectChangeEvent,
    Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { useDispatch, useSelector } from "react-redux";
import "../../../global.css";
import { AppDispatch, RootState } from "../../../store/store";
import { containerDataSourceHelper } from "../../../utils/containerDataSourceHelper";
import { apexNonAxisChartTypeList } from "../../constant/chartConstants";
import { ApexChartType, PieChartProps } from "../../types/apexChartsType";
import { MuiIconButton } from "../button/MuiIconButton";
import { MuiTypography } from "../typography/MuiTypography";
import { fetchDataExportById } from "../../../slices/dataSourceExportSlice";
import { getDataSourceDetailsById } from "../../../slices/dataSourceDetailsSlice";

const ApexPieChart: React.FC<PieChartProps> = (props) => {
  const {
    chartType,
    chartTitle,
    gridBtmPadding,
    dataSource,
    xAxisField,
    yAxisField,
    enableExport,
    enableSwitchChartType,
    enableFullScreen,
    startAngle,
    endAngle,
    date,
  } = props;

  const currentTheme = useSelector(
    (state: RootState) => state.themeContext.currentTheme
  );
  const { containerDataSourceList } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );
const dispatch = useDispatch<AppDispatch>();
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [chartLabel, setChartLabel] = useState<any>(null);
  const [errorWhileDataFetching, setErrorWhileDataFetching] =
    useState<any>(null);
  const [chartTypeUsed, setChartTypeUsed] = React.useState<string>(chartType);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [series, setSeries] = React.useState([]);
  const [options, setOptions] = React.useState<ApexCharts.ApexOptions>({
    chart: {
      width: "100%",
    },
    labels: ["DAC", "DBDA", "IOT", "IRFS", "AIML"],
    dataLabels: {
      enabled: true,
    },
    theme: {
      monochrome: {
        enabled: false,
      },
    },
    fill: {
      //type:'gradient'
    },
    plotOptions: {
      pie: {
        startAngle: startAngle ? startAngle : 0, //if semi then -90
        endAngle: endAngle ? endAngle : 360, //if semi then 90
      },
      radialBar: {
        offsetY: 0,
        startAngle: startAngle ? startAngle : 0,
        endAngle: endAngle ? endAngle : 270,
        hollow: {
          margin: 5,
          size: "30%",
        },
        barLabels: {
          enabled: true,
          useSeriesColors: true,
          offsetX: -8,
          formatter: function (seriesName) {
            return seriesName;
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
    },
    grid: {
      padding: {
        bottom: gridBtmPadding, //if semi then -100
      },
    },
    legend: {
      horizontalAlign: "center",
      //fontSize: "8px",
      fontWeight: "normal",
      position: "right",
      //height: 180,
      labels: {
        colors: currentTheme === "dark" ? "white" : "black",
      },
    },
  });

  useEffect(() => {
    fetchPieChartData();
  }, [date]);
   useEffect(() => {
 console.log("Inside apexPieChart")
 fetchPieChartData();
  }, []);

  const fetchPieChartData = async () => {
    try {
      const ds = await dispatch(getDataSourceDetailsById(dataSource)).unwrap();
      // const apiUrl = ds?.connection_details;
      const todaysDate = new Date().toISOString().split("T")[0];
    const rootLevelColData = ds?.data?.columns;
      const dsColumns = [...rootLevelColData].sort(
  (a, b) => a.ordercol - b.ordercol
);
console.log("dsColumns",dsColumns);

      const xAxisFieldValue = dsColumns?.find(
        (col) => col.displayname === xAxisField
      )?.columnname;
      const yAxisFieldValue = dsColumns?.find(
        (col) => col.displayname === yAxisField
      )?.columnname;

      if (ds != null || ds != undefined) {
              const rowsCol = await dispatch(fetchDataExportById(ds.data.id)).unwrap();
                      const data=rowsCol?.rows;
                        console.log("data",data);
        if (data === undefined || data === null || typeof data === "string") {
          setErrorWhileDataFetching(data);
          return;
        }
        if (!Array.isArray(data) || data.length === 0) {
          console.log("array empty");
          setSeries([]);
          setChartLabel([]);
          setOptions({ ...options, labels: [] });
          setErrorWhileDataFetching(null);
          return;
        }
        const XAxisFieldNameKey = Object.keys(data[0]).find(
          (key) =>
            key.toLowerCase() ===
            xAxisFieldValue?.replace(/\s+/g, "").toLowerCase()
        );
        const YAxisFieldNameKey = Object.keys(data[0]).find(
          (key) =>
            key.toLowerCase() ===
            yAxisFieldValue?.replace(/\s+/g, "").toLowerCase()
        );

        if (XAxisFieldNameKey === undefined || YAxisFieldNameKey === undefined)
          throw new Error("Axis Field is undefined");
        const newSeries = data.map((d) => Number(d[YAxisFieldNameKey]));
        const newLabel = data.map((d) => d[XAxisFieldNameKey]);
        setChartLabel(newLabel);
        setErrorWhileDataFetching(null);
        setSeries(newSeries);
        setOptions({ ...options, labels: newLabel });
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setErrorWhileDataFetching(error);
    }
  };
  const handleZoom = () => {
    setIsFullscreen(!isFullscreen);
  };
  const handleChartTypeSelectionChange = (
    event: SelectChangeEvent<unknown>
  ) => {
    setChartTypeUsed(event?.target.value as ApexChartType);
  };

  const handleChartSettings = () => {
    setShowSettings(true);
  };

  const handleChartCsvDownload = () => {
    if (!chartLabel || !series) {
      console.error("No data available for export.");
      return;
    }

    // Prepare CSV Header
    let csvContent = "Category,Value";
    csvContent += "\n";

    // Convert Data to CSV Format
    chartLabel.forEach((category, index) => {
      let row = `"${category}"`;
      series.forEach((s) => {
        row += `,${s[index] ?? ""}`;
      });
      csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "chart_data.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div className={isFullscreen ? "chartFullscreen" : "chartNormalScreen"}>
        <div
          style={{
            //height: '10%',//'28px',//"1.75rem",
            paddingLeft: "0.25rem",
            paddingRight: "0.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <Typography
              style={{
                fontSize: "0.875rem", // tw-text-sm
                marginRight: "1.25rem", // tw-mr-5
                fontWeight: "bold",
              }}
            >
              {chartTitle}
            </Typography>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <ButtonGroup style={{ display: "flex", alignItems: "center" }}>
              {enableExport && (
                <MuiIconButton size="small" onClick={handleChartCsvDownload}>
                  <FileDownloadIcon fontSize="small" />
                </MuiIconButton>
              )}
              {enableSwitchChartType && !isFullscreen && (
                <MuiIconButton size="small" onClick={handleChartSettings}>
                  <Settings fontSize="small" />
                </MuiIconButton>
              )}
              {enableFullScreen && (
                <MuiIconButton size="small" onClick={handleZoom}>
                  {isFullscreen ? (
                    <FullscreenExit fontSize="small" />
                  ) : (
                    <Fullscreen fontSize="small" />
                  )}
                </MuiIconButton>
              )}
            </ButtonGroup>
          </div>
        </div>
        <div
          style={{
            flexGrow: 1,
            width: "100%",
            height: "100%",
            minHeight: "100px",
          }}
        >
          {errorWhileDataFetching === null ? (
            series.length > 0 ? (
              <ReactApexChart
                key={chartTypeUsed}
                options={options}
                series={series}
                type={chartTypeUsed as ApexChartType}
                height={"100%"}
              />
            ) : (
              <Typography style={{ textAlign: "center", marginTop: "20px" }}>
                No data available to display
              </Typography>
            )
          ) : (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "red",
              }}
            >
              <Typography>Error occur while fetching data !</Typography>
            </div>
          )}
        </div>
      </div>
      <Dialog
        open={showSettings}
        onClose={() => setShowSettings(false)}
        sx={{
          "& .MuiDialog-paper": {
            width: "500px",
            height: "200px",
            maxWidth: "1100px",
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: "540" }}>Choose Chart Type</DialogTitle>
        <DialogContent sx={{ paddingTop: "10px !important" }}>
          <MuiTypography>Select Chart Type</MuiTypography>
          <Select
            size="small"
            margin="dense"
            id="cardContent"
            fullWidth
            value={chartTypeUsed}
            onChange={handleChartTypeSelectionChange}
            sx={{
              ".MuiInputBase-root": {
                height: "50px !important",
              },
              ".MuiSelect-select": {
                padding: "8px 8px",
                fontSize: "0.75rem", // Reduce font size
                height: "10px !important",
                paddingLeft: "14px",
                minHeight: "1.3100em !important",
              },
              margin: "0px !important",
            }}
          >
            <MenuItem disabled value="null">
              <em>Chart Type</em>
            </MenuItem>
            {apexNonAxisChartTypeList?.map((chartTypeList) => (
              <MenuItem key={chartTypeList.value} value={chartTypeList.value}>
                {chartTypeList.label}
              </MenuItem>
            ))}
          </Select>
        </DialogContent>
        <DialogActions sx={{ marginRight: "10px" }}></DialogActions>
      </Dialog>
    </>
  );
};

export default ApexPieChart;
