import { Fullscreen, FullscreenExit, Settings } from "@mui/icons-material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import {
  ButtonGroup,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import ApexCharts from "apexcharts";
import React, { useEffect, useRef, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { useDispatch, useSelector } from "react-redux";
import "../../../global.css";
import { AppDispatch, RootState } from "../../../store/store";
import { containerDataSourceHelper } from "../../../utils/containerDataSourceHelper";
import { apexAxisChartTypeList } from "../../constant/chartConstants";
import { ApexChartType, LineChartProps } from "../../types/apexChartsType";
import { MuiIconButton } from "../button/MuiIconButton";
import { MuiTypography } from "../typography/MuiTypography";
import { getDataSourceDetailsById } from "../../../slices/dataSourceDetailsSlice";
import { fetchDataExportById } from "../../../slices/dataSourceExportSlice";

const ApexLineChart: React.FC<LineChartProps> = (props) => {
  const {
    chartType,
    chartTitle,
    xAxisTitle,
    yaxisTitle,
    xAxisLabelFormat,
    yAxisLabelFormat,
    dataSource,
    xAxisField,
    yAxisField,
    yAxisSeries1,
    yAxisSeries2,
    enableExport = true,
    enableSwitchChartType = true,
    enableFullScreen = true,
    date,
  } = props;
  const theme = useTheme();
  const chartContainerRef = useRef<HTMLDivElement>(null);
const dispatch = useDispatch<AppDispatch>();
  const currentTheme = useSelector(
    (state: RootState) => state.themeContext.currentTheme
  );
  const { containerDataSourceList } = useSelector(
    (state: RootState) => state.dataSourceDetails
  );
  const [chartTypeUsed, setChartTypeUsed] = useState<ApexChartType>(chartType);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [chartLabel, setChartLabel] = useState<any>(null);
  const [xAxisDataType, setXAxisDataType] = useState<string | undefined>();
  const [yAxisDataType, setYAxisDataType] = useState<string | undefined>();
  const [errorWhileDataFetching, setErrorWhileDataFetching] =
    useState<any>(null);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const seriesColorsForDark = [
    "#90CAF9",
    "#A5D6A7",
    "#FFF59D",
    "#FFCC80",
    "#EF9A9A",
    "#CE93D8",
  ];
  const seriesColorsForLight = [
    "#1976D2",
    "#388E3C",
    "#FBC02D",
    "#D32F2F",
    "#7B1FA2",
    "#0288D1",
    "#FFA000",
  ];

  const [series, setSeries] = useState([]);

  const [options, setOptions] = React.useState<ApexCharts.ApexOptions>({
    chart: {
      id: "ApexChartLine",
      zoom: {
        enabled: false,
      },
      toolbar: {
        show: false, //--> Hides the toolbar (which usually contains zoom, pan, reset options)
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "55%",
        borderRadius: 5,
      },
    },
    stroke: {
      curve: "smooth", // Makes the line smooth
    },
    markers: {
      size: 3,
    },
    dataLabels: {
      enabled: false,
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.55,
        opacityTo: 0,
      },
    },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "right",
      labels: {
        colors: currentTheme === "dark" ? "white" : "black",
      },
    },
    tooltip: {
      enabled: false,
    },
  });

  useEffect(() => {
    updateChartOptions();
  }, [
    theme,
    chartTypeUsed,
    xAxisTitle,
    yaxisTitle,
    chartLabel,
    isFullscreen,
    yAxisLabelFormat,
    xAxisLabelFormat,
  ]);

  useEffect(() => {
    fetchPieChartData();
  }, [date]);

  const updateChartOptions = () => {
    const xAxisFormatOptions = {
      format: xAxisLabelFormat,
      currencySymbol: "$",
    };
    const yAxisFormatOptions = {
      format: yAxisLabelFormat,
      currencySymbol: "$",
    };
    const isDarkMode = currentTheme === "dark";
    const labelColor = theme.palette.text.secondary;
    const titleColor = theme.palette.text.primary;
    const gridColor = isDarkMode
      ? "rgba(255, 255, 255, 0.15)"
      : "rgba(0, 0, 0, 0.1)";
    const axisLineColor = isDarkMode
      ? "rgba(255, 255, 255, 0.3)"
      : "rgba(0, 0, 0, 0.3)";
    const currentSeriesColors = isDarkMode
      ? seriesColorsForDark
      : seriesColorsForLight;
    const legendLabelColor = isDarkMode
      ? theme.palette.text.primary
      : theme.palette.text.primary;
    let xAxisLabelFormatter;
    if (xAxisDataType === "date" || xAxisDataType === "datetime") {
      xAxisLabelFormatter = function (value, timestamp) {
        const d = new Date(timestamp || value);
        if (isNaN(d.getTime())) return String(value);
        const day = d.getDate().toString().padStart(2, "0");
        const month = (d.getMonth() + 1).toString().padStart(2, "0");
        const year = d.getFullYear();
        const monthNameShort = d.toLocaleString("en-IN", { month: "short" });

        switch (xAxisFormatOptions.format) {
          case "dd/MM/yyyy":
            return `${day}/${month}/${year}`;
          case "dd MMM yyyy":
            return `${d.getDate()} ${monthNameShort} ${year}`;
          case "yyyy-MM-dd":
            return `${year}-${month}-${day}`; // <-- ADDED
          case "Month Day":
            return `${monthNameShort} ${d.getDate()}`; // <-- ADDED
          default:
            return d.toLocaleDateString("en-IN");
        }
      };
    } else if (
      ["number", "numeric", "integer", "decimal", "float"].includes(
        xAxisDataType || ""
      )
    ) {
      xAxisLabelFormatter = function (value) {
        const num = Number(value);
        if (isNaN(num)) return String(value);

        switch (xAxisFormatOptions.format) {
          case "Thousand":
            return (num / 1000).toFixed(2) + " K";
          case "Million":
            return (num / 1000000).toFixed(2) + " M";
          case "Billion":
            return (num / 1000000000).toFixed(2) + " B";
          case "Currency":
            const currencySymbol = xAxisFormatOptions.currencySymbol || "$";
            return currencySymbol + num.toLocaleString("en-IN");
          case "Percentage":
            const symbol = "%";
            return num.toLocaleString("en-IN") + symbol;
          default:
            return num;
        }
      };
    }
    let yAxisLabelFormatter;
    if (yAxisDataType === "date" || yAxisDataType === "datetime") {
      yAxisLabelFormatter = function (value, timestamp) {
        const d = new Date(timestamp || value);
        if (isNaN(d.getTime())) return String(value);
        const day = d.getDate().toString().padStart(2, "0");
        const month = (d.getMonth() + 1).toString().padStart(2, "0");
        const year = d.getFullYear();
        const monthNameShort = d.toLocaleString("en-IN", { month: "short" });

        switch (yAxisFormatOptions.format) {
          case "dd/MM/yyyy":
            return `${day}/${month}/${year}`;
          case "dd MMM yyyy":
            return `${d.getDate()} ${monthNameShort} ${year}`;
          case "yyyy-MM-dd":
            return `${year}-${month}-${day}`; // <-- ADDED
          case "Month Day":
            return `${monthNameShort} ${d.getDate()}`; // <-- ADDED
          default:
            return d.toLocaleDateString("en-IN");
        }
      };
    } else if (
      ["number", "numeric", "integer", "decimal", "float"].includes(
        yAxisDataType || ""
      )
    ) {
      yAxisLabelFormatter = function (value) {
        const num = Number(value);
        if (isNaN(num)) return String(value);

        switch (yAxisFormatOptions.format) {
          case "Thousand":
            return (num / 1000).toFixed(2) + " K";
          case "Million":
            return (num / 1000000).toFixed(2) + " M";
          case "Billion":
            return (num / 1000000000).toFixed(2) + " B";
          case "Currency":
            const currencySymbol = yAxisFormatOptions.currencySymbol || "$";
            return currencySymbol + num.toLocaleString("en-IN");
          case "Percentage":
            const symbol = "%";
            return num.toLocaleString("en-IN") + symbol;
          default:
            return num;
        }
      };
    }
    setOptions((prevOptions) => {
      const newXAxisOptions = {
        ...(Array.isArray(prevOptions.xaxis) ? {} : prevOptions.xaxis),
        categories: chartLabel,
        title: {
          text: xAxisTitle,
          style: { color: titleColor, fontSize: "12px" },
        },
        labels: {
          style: { colors: [labelColor], fontSize: "10px" },
          formatter: xAxisLabelFormatter,
        },
        axisBorder: { show: true, color: axisLineColor },
        axisTicks: { show: true, color: axisLineColor },
        tooltip: {
          enabled: true,
          ...(Array.isArray(prevOptions.xaxis) ? {} : prevOptions.xaxis)
            ?.tooltip,
        },
      };

      const newYAxisOptions = {
        ...(Array.isArray(prevOptions.yaxis) ? {} : prevOptions.yaxis),
        title: {
          text: yaxisTitle,
          style: { color: titleColor, fontSize: "12px" },
        },
        labels: {
          style: { colors: [labelColor], fontSize: "10px" },
          formatter: yAxisLabelFormatter,
        },
        axisBorder: { show: true, color: axisLineColor },
        axisTicks: { show: true, color: axisLineColor },
        tickAmount: isFullscreen ? 10 : 5,
      };

      return {
        ...prevOptions,
        chart: {
          ...prevOptions.chart,
          type: chartTypeUsed,
          foreColor: labelColor,
          background: "transparent",
        },
        colors: currentSeriesColors,
        grid: { ...prevOptions.grid, borderColor: gridColor },
        legend: {
          ...prevOptions.legend,
          labels: { colors: [legendLabelColor] },
        },
        tooltip: {
          ...prevOptions.tooltip,
          theme: isDarkMode ? "dark" : "light",
        },
        xaxis: newXAxisOptions,
        yaxis: newYAxisOptions,
      };
    });
  };

  const fetchPieChartData = async () => {
    if (!yAxisField) {
      setSeries([]);
      setChartLabel([]);
      setErrorWhileDataFetching(
        "Primary Y-Axis field (yAxisField) must be provided for the chart."
      );
      return;
    }
    try {
       const ds = await dispatch(getDataSourceDetailsById(dataSource)).unwrap();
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
      const yAxisFieldValue1 = dsColumns?.find(
        (col) => col.displayname === yAxisSeries1
      )?.columnname;
      const yAxisFieldValue2 = dsColumns?.find(
        (col) => col.displayname === yAxisSeries2
      )?.columnname;
      const xConfig = dsColumns?.find(
        (col) => col.columnname === xAxisFieldValue
      );
      setXAxisDataType(xConfig?.coldatatype?.toLowerCase());

      const yConfig = dsColumns?.find(
        (col) => col.columnname === yAxisFieldValue
      );
      setYAxisDataType(yConfig?.coldatatype?.toLowerCase());
      console.log(
        "xConfig?.data_type?.toLowerCase()",
        xConfig?.coldatatype?.toLowerCase()
      );
      console.log(
        "yConfig?.data_type?.toLowerCase()",
        yConfig?.coldatatype?.toLowerCase()
      );

      if (ds != null || ds != undefined) {
       const rowsCol = await dispatch(fetchDataExportById(ds.data.id)).unwrap();
               
               const data=rowsCol?.rows;
               console.log("data",data);
        if (data === undefined || data === null || typeof data === "string") {
          setErrorWhileDataFetching(data);
          return;
        }
        if (!Array.isArray(data) || data.length === 0) {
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
        const YAxisSeries1Key = Object.keys(data[0]).find(
          (key) =>
            key.toLowerCase() ===
            yAxisFieldValue1?.replace(/\s+/g, "").toLowerCase()
        );
        const YAxisSeries2Key = Object.keys(data[0]).find(
          (key) =>
            key.toLowerCase() ===
            yAxisFieldValue2?.replace(/\s+/g, "").toLowerCase()
        );

        if (XAxisFieldNameKey === undefined || YAxisFieldNameKey === undefined)
          throw new Error("Axis Field is undefined");
        const newSeries = data.map((d) => {
          const val = d[YAxisFieldNameKey]; // YAxisSeries1Key is defined here
          const num = Number(val);
          return isNaN(num) ? null : num;
        });
        const newSeries1 = data.map((d) => {
          const val = d[YAxisSeries1Key]; // YAxisSeries1Key is defined here
          const num = Number(val);
          return isNaN(num) ? null : num;
        });
        const newSeries2 = data.map((d) => {
          const val = d[YAxisSeries2Key]; // YAxisSeries1Key is defined here
          const num = Number(val);
          return isNaN(num) ? null : num;
        });
        const newLabel = data.map((d) => d[XAxisFieldNameKey]);

        setChartLabel(newLabel);
        setErrorWhileDataFetching(null);
        const finalSeriesArray: any = [];
        if (YAxisFieldNameKey) {
          finalSeriesArray.push({ name: yAxisField, data: newSeries });
        }
        if (YAxisSeries1Key) {
          finalSeriesArray.push({ name: yAxisSeries1, data: newSeries1 });
        }
        if (YAxisSeries2Key) {
          finalSeriesArray.push({ name: yAxisSeries2, data: newSeries2 });
        }

        setSeries(finalSeriesArray);
        setOptions({
          ...options,
          xaxis: { ...options.xaxis, categories: newLabel },
        });
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setErrorWhileDataFetching(error);
    }
  };

  const handleChartTypeSelectionChange = (
    event: SelectChangeEvent<unknown>
  ) => {
    setChartTypeUsed(event?.target.value as ApexChartType);
  };

  const handleChartSettings = () => {
    setShowSettings(true);
  };

  const handleZoom = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleChartCsvDownload = () => {
    if (!chartLabel || !series) {
      console.error("No data available for export.");
      return;
    }
    let csvContent = "Category";
    series.forEach((s) => (csvContent += `,${s.name}`));
    csvContent += "\n";
    chartLabel.forEach((category, index) => {
      let row = `"${category}"`;
      series.forEach((s) => {
        row += `,${s.data[index] ?? ""}`;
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
      <div
        ref={chartContainerRef}
        className={isFullscreen ? "chartFullscreen" : "chartNormalScreen"}
      >
        <div
          style={{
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
        <div style={{ flexGrow: 1, width: "100%", height: "100%" }}>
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
            height: "200px", // You can set specific dimensions
            maxWidth: "1100px", // Optional: Set max width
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
            {apexAxisChartTypeList?.map((chartTypeList) => (
              <MenuItem key={chartTypeList.value} value={chartTypeList.value}>
                {chartTypeList.label}
              </MenuItem>
            ))}
          </Select>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ApexLineChart;
