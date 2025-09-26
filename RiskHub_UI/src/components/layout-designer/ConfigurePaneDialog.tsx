import React, { useCallback, useEffect, useState } from "react";
import CheckIcon from '@mui/icons-material/Check';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Select,
  MenuItem,
  Divider,
  Switch,
} from "@mui/material";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import "./LayoutDesigner.css";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../store/store";
import CustomizedSnackbar, {
  snackbarBgColorType,
} from "../../common/components/snackbar/CustomizedSnackbar";
import { ConfigurePaneDialogProps, ContainerDetailsFieldConfig } from "../types/layout-designer-type";
import { getDataSourceDetailsById } from "../../slices/dataSourceDetailsSlice";

const formFieldInitialValue = {
  enableAdd: true,
  chartTitle: null,
  xAxisField: null,
  yAxisField: null,
  xAxisLabelFormat: null,
  yAxisLabelFormat: null,
  yAxisSeries1: null,
  yAxisSeries2: null,
  chartType: null,
  content: null,
  enableDelete: true,
  enableEdit: true,
  gridBtmPadding: null,
  noOfCards: null,
  enableSave: true,
  enableSearchBox: true,
  dataSource: null,
  yAxisTitle: null,
  enableChartSwitch: true,
  enableExcelExport: true,
  enableJsonExport: true,
  enableJsonImport: true,
  enableSaveLayout: true,
  enableFilter: true,
  enableFullScreen: true,
  enableImport: true,
  enablePagination: true,
  enableSort: true,
  enableResizable: true,
  enableHeaderMenu: true,
  endAngle: null,
  startAngle: null,
  xAxisTitle: null,
  noOfLevel: null,
  level1Key: null,
  level2Key: null,
  level3Key: null,
};


const ConfigurePaneDialog: React.FC<ConfigurePaneDialogProps> = React.memo(
  ({ open, paneId, paneDetail, onClose, onSave }) => {
    // consts or variables
    const dispatch = useDispatch<AppDispatch>();

    const { layout } = useSelector((state: RootState) => state.dashboardLayout);
    const { containerDataSourceList,   selectedDataSource,
      isFetchingDetails,
      isLoading } = useSelector(
      (state: RootState) => state.dataSourceDetails
    );
    const { lookupValues } = useSelector(
      (state: RootState) => state.lookupReference
    );

    const [dataSourceColumnList, setDataSourceColumnList] = useState<any>();
    const [containerContentSelectValue, setContainerContentSelectValue] =
      useState<object[] | null>([]);
    const [chartTypeSelectValue, setChartTypeSelectValue] = useState<
      object[] | null
    >([]);
    const [booleanSelectValue, setBooleanSelectValue] = useState<
      object[] | null
    >([]);
    const [dataSourceSelectValue, setDataSourceSelectValue] = useState<
      object[] | null
    >([]);
    const [sourceFieldSelection, setSourceFieldSelection] = useState<
      object[] | null
    >([]);
    const [editingRecord, setEditingRecord] = useState(formFieldInitialValue);
    const [contentOfCont, setContentForCont] = useState<string | null>(null);
    const [NoOfLevelSelected, setNoOfLevelSelected] = useState<number>(0);
    const [level1KeyList, setLevel1KeyList] = useState<object[] | null>([]);
    const [level2KeyList, setLevel2KeyList] = useState<object[] | null>([]);
    const [level3KeyList, setLevel3KeyList] = useState<object[] | null>([]);
    const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
    const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
    const [snackbarBgcolor, setSnackbarBgcolor] =
      useState<snackbarBgColorType>("#CCF7CF");

    const dateFormatOptions = [
      {
        lookupId: "dd/MM/yyyy",
        lookupValue: "dd/MM/yyyy",
        label: "Date (27/05/2025)",
      },
      {
        lookupId: "dd MMM yyyy",
        lookupValue: "dd MMM yyyy",
        label: "Date (27 May 2025)",
      },
      {
        lookupId: "yyyy-MM-dd",
        lookupValue: "yyyy-MM-dd",
        label: "Date (2025-05-27)",
      },
      {
        lookupId: "Month Day",
        lookupValue: "Month Day",
        label: "Month & Day (May 27)",
      },
      // { lookupId: 'Full DateTime',lookupValue: 'Full DateTime', label: 'Full Date & Time' },
      // { lookupId: 'hh:mm a',lookupValue: 'hh:mm a', label: 'Time (12-hr)' },
      { lookupId: "none", lookupValue: "none", label: "Raw Number" },
    ];

    const numberFormatOptions = [
      { lookupId: "Thousand", lookupValue: "Thousand", label: "Thousand (K)" },
      { lookupId: "Million", lookupValue: "Million", label: "Million (M)" },
      { lookupId: "Billion", lookupValue: "Billion", label: "Billion (B)" },
      // { lookupId: 'locale', lookupValue: 'locale', label: 'Standard (1,00,000)' },
      {
        lookupId: "Currency",
        lookupValue: "Currency",
        label: "Currency (₹1,00,000)",
      },
      // { lookupId: 'long', lookupValue: 'long', label: 'Long (Thousand, Million)' },
      // { lookupId: 'long_in', lookupValue: 'long_in', label: 'Indian Long (Thousand, Lakh)' },
      {
        lookupId: "Percentage",
        lookupValue: "Percentage",
        label: "Percentage (100%)",
      },
      { lookupId: "none", lookupValue: "none", label: "Raw Number" },
    ];

    const stringFormatOptions = [
      { lookupId: "none", lookupValue: "none", label: "Default (As-is)" },
    ];
    const getFormatOptionsByDataType = (dataType) => {
      const type = typeof dataType === "string" ? dataType.toLowerCase() : "";
      if (type === "date" || type === "datetime" || type === "timestamp") {
        return dateFormatOptions;
      }
      if (
        [
          "number",
          "numeric",
          "integer",
          "int",
          "bigint",
          "decimal",
          "float",
          "double",
          "real",
        ].includes(type)
      ) {
        return numberFormatOptions;
      }

      return stringFormatOptions;
    };
    const selectedXAxisDataType = "date";
    const selectedYAxisDataType = "number";

    const dynamicXAxisSelectValues = getFormatOptionsByDataType(
      selectedXAxisDataType
    );
    const dynamicYAxisSelectValues = getFormatOptionsByDataType(
      selectedYAxisDataType
    );
    const noOfLevel = [
      { lookupId: 1, lookupCategory: "No of Level", lookupValue: 1 },
      { lookupId: 2, lookupCategory: "No of Level", lookupValue: 2 },
      { lookupId: 3, lookupCategory: "No of Level", lookupValue: 3 },
    ];
    const containerDetailsForm = [
      {
        id: "content",
        label: "Content",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: false,
        rule: Yup.string().required("Content is required"),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === ""
            ? Yup.string()
            : Yup.string()
        ),
        selectValues: containerContentSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: [],
        isTemplate: false,
      },
      {
        id: "dataSource",
        label: "Data Source",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: false,
        rule: Yup.string(), //.required('Data Source is required'),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === ""
            ? Yup.string()
            : Yup.string()
        ),
        selectValues: dataSourceSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: [],
        isTemplate: false,
      },
      //charts
      {
        id: "chartType",
        label: "Chart Type",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("Chart type is required")
            : Yup.string()
        ),
        selectValues: chartTypeSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "chartTitle",
        label: "Chart Title",
        type: "text",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("Chart title is required")
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },

      {
        id: "xAxisTitle",
        label: "X-Axis Title",
        type: "text",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Axis Chart"
            ? Yup.string().required("X-axis title is required")
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart"],
        isTemplate: false,
      },
      {
        id: "yAxisTitle",
        label: "Y-Axis Title",
        type: "text",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("Y-axis title is required")
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart"],
        isTemplate: false,
      },
      {
        id: "xAxisField",
        label: "X-Axis Field",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("X-Axis Field is required")
            : Yup.string()
        ),
        selectValues: sourceFieldSelection,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "xAxisLabelFormat",
        label: "X-Axis Label Format",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("X-Axis Field is required")
            : Yup.string()
        ),
        selectValues: dynamicXAxisSelectValues,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },

      {
        id: "yAxisField",
        label: "Y-Axis Field 1",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("Y-Axis Field is required")
            : Yup.string()
        ),
        selectValues: sourceFieldSelection,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "yAxisLabelFormat",
        label: "Y-Axis Label Format",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("X-Axis Field is required")
            : Yup.string()
        ),
        selectValues: dynamicYAxisSelectValues,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "yAxisSeries1",
        label: "Y-Axis Field 2",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("Y-Axis Series1 is required")
            : Yup.string()
        ),
        selectValues: sourceFieldSelection,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "yAxisSeries2",
        label: "Y-Axis Field 3",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Chart"
            ? Yup.string().required("Y-Axis Series2 is required")
            : Yup.string()
        ),
        selectValues: sourceFieldSelection,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "gridBtmPadding",
        label: "Bottom Padding",
        type: "number",
        minNumberToEnter: -1000,
        maxNumberToEnter: 1000,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "NonAxis Chart"
            ? Yup.string()
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "startAngle",
        label: "Start Angle",
        type: "number",
        minNumberToEnter: -360,
        maxNumberToEnter: 360,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "NonAxis Chart"
            ? Yup.string()
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "endAngle",
        label: "End Angle",
        type: "number",
        minNumberToEnter: -360,
        maxNumberToEnter: 360,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "NonAxis Chart"
            ? Yup.string()
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["NonAxis Chart"],
        isTemplate: false,
      },
      {
        id: "enableExport",
        label: "Enable Export",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Axis Chart"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart", "Grid", "Hierarchical Grid"],
        isTemplate: false,
      },
      {
        id: "enableFullScreen",
        label: "Enable FullScreen",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Axis Chart"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart", "Grid", "Hierarchical Grid"],
        isTemplate: false,
      },
      {
        id: "enableChartSwitch",
        label: "Enable Chart Switch",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Axis Chart"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Axis Chart", "NonAxis Chart"],
        isTemplate: false,
      },

      //Grid
      {
        id: "enableAdd",
        label: "Enable Add",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableEdit",
        label: "Enable Edit",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableDelete",
        label: "Enable Delete",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableSave",
        label: "Enable Save Col Position",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableSearchBox",
        label: "Enable Search Box",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableImport",
        label: "Enable Import",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableSort",
        label: "Enable Sort",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableFilter",
        label: "Enable Grid Filter",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enableResizable",
        label: "Enable Resizable",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },

      {
        id: "enableHeaderMenu",
        label: "Enable Header Menu",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      {
        id: "enablePagination",
        label: "Enable Pagination",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Grid"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Grid"],
        isTemplate: false,
      },
      //Card
      {
        id: "noOfCards",
        label: "No. Of Card",
        type: "number",
        minNumberToEnter: 1,
        maxNumberToEnter: 100,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Card"
            ? Yup.string().required("No. of cards is required")
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Card"],
        isTemplate: false,
      },
      //Hierarchical Grid
      {
        id: "gridTitle",
        label: "Grid Title",
        type: "text",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Hierarchical Grid"
            ? Yup.string().required("Grid title is required")
            : Yup.string()
        ),
        selectValues: [],
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Hierarchical Grid"],
        isTemplate: false,
      },
      {
        id: "noOfLevel",
        label: "No. Of Level",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Hierarchical Grid"
            ? Yup.string().required("No. of level is required")
            : Yup.string()
        ),
        selectValues: noOfLevel,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Hierarchical Grid"],
      },
      {
        id: "level1Key",
        label: "Level1 Key",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Hierarchical Grid"
            ? Yup.string().required("Level1 key is required")
            : Yup.string()
        ),
        selectValues: level1KeyList,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Hierarchical Grid"],
      },
      {
        id: "level2Key",
        label: "Level2 Key",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Hierarchical Grid"
            ? Yup.string().required("Level2 key is required")
            : Yup.string()
        ),
        selectValues: level2KeyList,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Hierarchical Grid"],
      },
      {
        id: "level3Key",
        label: "Level3 Key",
        type: "select",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.string(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Hierarchical Grid"
            ? Yup.string().required("Level3 key is required")
            : Yup.string()
        ),
        selectValues: level3KeyList,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Hierarchical Grid"],
      },

      //Pivot
      {
        id: "enableSearchBox",
        label: "Enable Search Box",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableJsonExport",
        label: "Enable Json Export",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableExcelExport",
        label: "Enable Excel Export",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableSaveLayout",
        label: "Enable Save Layout",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableJsonImport",
        label: "Enable Import",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableSort",
        label: "Enable Sort",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableFilter",
        label: "Enable Grid Filter",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enableResizable",
        label: "Enable Resizable",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },

      {
        id: "enableHeaderMenu",
        label: "Enable Header Menu",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
      {
        id: "enablePagination",
        label: "Enable Pagination",
        type: "booleanSwitch",
        minNumberToEnter: 0,
        maxNumberToEnter: 0,
        isConditionalRule: true,
        rule: Yup.boolean(),
        conditionalRule: Yup.string().when("content", (contentType) =>
          typeof contentType === "string" && contentType === "Pivot"
            ? Yup.boolean().required("Field is required")
            : Yup.boolean()
        ),
        selectValues: booleanSelectValue,
        labelGridSize: 2.5,
        fieldGridSize: 3.5,
        content: ["Pivot"],
        isTemplate: false,
      },
    ];

    const [currentFormSchema, setCurrentFormSchema] =
      useState<ContainerDetailsFieldConfig[]>(containerDetailsForm);
    const validationSchema = Yup.object(
      containerDetailsForm.reduce((acc, field) => {
        if (!field.isConditionalRule) {
          acc[field.id] = field.rule;
        }
        return acc;
      }, {})
    );
    const formik = useFormik({
      initialValues: editingRecord,
      enableReinitialize: true,
      validationSchema,
      onSubmit: (values) => {
        if (paneId) {
          console.log("paneId", paneId);
          console.log("values", values);
          onSave(paneId, values);
        }
        onClose();
        setEditingRecord(formFieldInitialValue);
        //dispatch(updateLayout({ contDetails: values, componentType: "" }));
      },
    });
    useEffect(() => {
      const dsColumns = dataSourceColumnList?.[0]?.columns || [];
      console.log("dsColumns", dsColumns, formik.values.xAxisField);

      // --- Determine X-Axis Options ---
      const selectedXFieldObj = dsColumns.find(
        (col) => col.display_name === formik.values.xAxisField
      );
      const xAxisActualDataType = selectedXFieldObj?.data_type || "string"; // Default if field not found or type missing
      const newXFormatOptions = getFormatOptionsByDataType(xAxisActualDataType);

      // --- Determine Y-Axis Options ---
      const selectedYFieldObj = dsColumns.find(
        (col) => col.display_name === formik.values.yAxisField
      );
      const yAxisActualDataType = selectedYFieldObj?.data_type || "string";
      const newYFormatOptions = getFormatOptionsByDataType(yAxisActualDataType);
      const finalSchema = containerDetailsForm.map((fieldDefinition) => {
        let selectValuesForField = fieldDefinition.selectValues; // Start with definition's default

        switch (fieldDefinition.id) {
          case "content":
            selectValuesForField = containerContentSelectValue;
            break;
          case "dataSource":
            selectValuesForField = dataSourceSelectValue;
            break;
          case "chartType":
            selectValuesForField = chartTypeSelectValue;
            break;
          case "xAxisField":
          case "yAxisField":
          case "yAxisSeries1":
          case "yAxisSeries2":
            selectValuesForField = sourceFieldSelection;
            break;
          case "level1Key":
            console.log("selectValuesForField = level1KeyList;",level1KeyList);
            selectValuesForField = level1KeyList;
            break;
          case "level2Key":
            selectValuesForField = level2KeyList;
            break;
          case "level3Key":
            selectValuesForField = level3KeyList;
            break;
          case "xAxisLabelFormat":
            selectValuesForField = newXFormatOptions;
            break;
          case "yAxisLabelFormat":
            selectValuesForField = newYFormatOptions;
            break;
          case "enableAdd":
          case "enableEdit":
          case "enableDelete":
          case "enableSave":
          case "enableSearchBox":
          case "enableImport":
          case "enableSort":
          case "enableFilter":
          case "enableResizable":
          case "enableHeaderMenu":
          case "enablePagination":
          case "enableExport":
          case "enableFullScreen":
          case "enableChartSwitch": // Add other boolean fields here
            selectValuesForField = booleanSelectValue;
            break;
          case "noOfLevel":
            selectValuesForField = noOfLevel;
            break; // from constant
          default:
            break; // Keep static/default selectValues
        }
        return { ...fieldDefinition, selectValues: selectValuesForField || [] }; // Ensure selectValues is always an array
      });

      console.log("finalSchema", finalSchema);
      setCurrentFormSchema(finalSchema);

      // --- Reset dependent field values if their options changed ---
      // Only if the controlling field has a value, to prevent resetting on initial load before editingRecord is fully set
      if (formik.values.xAxisField) {
        const currentXFormatValue = formik.values.xAxisLabelFormat;
        if (
          !newXFormatOptions.some((opt) => opt.lookupId === currentXFormatValue)
        ) {
          formik.setFieldValue(
            "xAxisLabelFormat",
            newXFormatOptions[0]?.lookupId || "none"
          );
        }
      }
      if (formik.values.yAxisField) {
        const currentYFormatValue = formik.values.yAxisLabelFormat;
        if (
          !newYFormatOptions.some((opt) => opt.lookupId === currentYFormatValue)
        ) {
          formik.setFieldValue(
            "yAxisLabelFormat",
            newYFormatOptions[0]?.lookupId || "none"
          );
        }
      }
    }, [
      formik.values.xAxisField,
      formik.values.yAxisField,
      dataSourceColumnList,
      sourceFieldSelection,
      containerContentSelectValue,
      dataSourceSelectValue,
      chartTypeSelectValue,
      booleanSelectValue,
      level1KeyList,
      level2KeyList,
      level3KeyList,
    ]);

    // useEffect(() => {
    //   if (
    //     open &&
    //     paneDetail?.componentDetail &&
    //     containerDataSourceList?.length &&
    //     lookupValues?.length
    //   ) {
    //     const componentDetail = paneDetail.componentDetail;

    //     const initialFormData = {
    //       enableAdd: componentDetail.enableAdd,
    //       chartTitle: componentDetail.chartTitle,
    //       xAxisField: componentDetail.xAxisField,
    //       yAxisField: componentDetail.yAxisField,
    //       xAxisLabelFormat: componentDetail.xAxisLabelFormat || "none",
    //       yAxisLabelFormat: componentDetail.yAxisLabelFormat || "none",
    //       yAxisSeries1: componentDetail.yAxisSeries1,
    //       yAxisSeries2: componentDetail.yAxisSeries2,
    //       chartType: componentDetail.chartType,
    //       content: componentDetail.content,
    //       enableDelete: componentDetail.enableDelete,
    //       enableEdit: componentDetail.enableEdit,
    //       gridBtmPadding: componentDetail.gridBtmPadding,
    //       noOfCards: componentDetail.noOfCards,
    //       enableSave: componentDetail.enableSave,
    //       enableSearchBox: componentDetail.enableSearchBox,
    //       dataSource: componentDetail.dataSource,
    //       yAxisTitle: componentDetail.yAxisTitle,
    //       enableChartSwitch: componentDetail.enableChartSwitch,
    //       enableExcelExport: componentDetail.enableExcelExport,
    //       enableJsonExport: componentDetail.enableJsonExport,
    //       enableJsonImport: componentDetail.enableJsonImport,
    //       enableSaveLayout: componentDetail.enableSaveLayout,
    //       enableFilter: componentDetail.enableFilter,
    //       enableFullScreen: componentDetail.enableFullScreen,
    //       enableImport: componentDetail.enableImport,
    //       enablePagination: componentDetail.enablePagination,
    //       enableSort: componentDetail.enableSort,
    //       enableResizable: componentDetail.enableResizable,
    //       enableHeaderMenu: componentDetail.enableHeaderMenu,
    //       endAngle: componentDetail.endAngle,
    //       startAngle: componentDetail.startAngle,
    //       xAxisTitle: componentDetail.xAxisTitle,
    //       noOfLevel: componentDetail.noOfLevel,
    //       level1Key: componentDetail.level1Key,
    //       level2Key: componentDetail.level2Key,
    //       level3Key: componentDetail.level3Key,
    //     };
    //     setEditingRecord(initialFormData);
    //     formik.setValues(initialFormData);

    //     // 2. Populate basic dropdown source lists
    //     console.log("componentDetail",componentDetail)
    //     const selectedDataSource = containerDataSourceList.find(
    //       (ds) => ds.id === componentDetail.dataSource
    //     );
    //     console.log("selectedDataSource",selectedDataSource);
    //     if (selectedDataSource) {
    //       const rootLevelColData = selectedDataSource;
    //       setDataSourceColumnList(rootLevelColData); // This will be an array e.g. [{tableName: '...', columns: [...]}]
    //       const dsColumns = rootLevelColData[0]?.columns || [];
    //       const newSourceFieldSelection = dsColumns.map((col) => ({
    //         lookupId: col.display_name,
    //         lookupCategory: "Datasource Column",
    //         lookupValue: col.display_name,
    //       }));
    //       setSourceFieldSelection(newSourceFieldSelection);
    //       // Populate hierarchical keys if applicable
    //       // Your existing logic for setLevel1KeyList etc. can go here or be tied to dataSource change
    //     } else {
    //       setDataSourceColumnList(undefined);
    //       setSourceFieldSelection([]);
    //     }

    //     setContainerContentSelectValue(
    //       lookupValues.filter((val) => val.lookupCategory === "Component Type")
    //     );
    //     setBooleanSelectValue([
    //       {
    //         lookupId: true,
    //         lookupCategory: "Boolean Value",
    //         lookupValue: "Yes",
    //       },
    //       {
    //         lookupId: false,
    //         lookupCategory: "Boolean Value",
    //         lookupValue: "No",
    //       },
    //     ]);
    //     const newDataSourceSelectValue = containerDataSourceList.map((ds) => ({
    //       lookupId: ds.id,
    //       lookupCategory: "Datasource",
    //       lookupValue: ds.name,
    //     }));
    //     setDataSourceSelectValue(newDataSourceSelectValue);

    //     const selectedContentTypeFromLookup = lookupValues.find(
    //       (val) =>
    //         val.lookupId === componentDetail.content &&
    //         val.lookupCategory === "Component Type"
    //     );
    //     if (selectedContentTypeFromLookup) {
    //       setContentForCont(selectedContentTypeFromLookup.lookupValue);
    //       setChartTypeSelectValue(
    //         lookupValues.filter(
    //           (val) =>
    //             val.lookupCategory ===
    //             selectedContentTypeFromLookup.lookupValue + " Type"
    //         )
    //       );
    //     }
    //     setNoOfLevelSelected(componentDetail.noOfLevel || 0);
    //     // Hierarchical key lists will be populated by handleDataSourceOnChange or handleNoOfLevelOnChange
    //   } else if (!open) {
    //     // Reset all states when dialog closes
    //     setEditingRecord(formFieldInitialValue);
    //     formik.resetForm({ values: formFieldInitialValue });
    //     setContentForCont(null);
    //     setDataSourceColumnList(undefined);
    //     setSourceFieldSelection([]);
    //     setContainerContentSelectValue([]);
    //     setChartTypeSelectValue([]);
    //     setBooleanSelectValue([]);
    //     setDataSourceSelectValue([]);
    //     setLevel1KeyList([]);
    //     setLevel2KeyList([]);
    //     setLevel3KeyList([]);
    //     setNoOfLevelSelected(0);
    //     setCurrentFormSchema(
    //       containerDetailsForm.map((f) => ({ ...f, selectValues: [] }))
    //     ); // Reset schema
    //   }
    // }, [open, paneDetail, containerDataSourceList, lookupValues]);
useEffect(() => {
  // Define an async function to handle the entire setup process.
  const loadAndSetInitialData = async () => {
    try {
      const componentDetail = paneDetail.componentDetail;

      // 1. Set all synchronous form data first.
      const initialFormData = {
        enableAdd: componentDetail.enableAdd,
        chartTitle: componentDetail.chartTitle,
        xAxisField: componentDetail.xAxisField,
        yAxisField: componentDetail.yAxisField,
        xAxisLabelFormat: componentDetail.xAxisLabelFormat || "none",
        yAxisLabelFormat: componentDetail.yAxisLabelFormat || "none",
        yAxisSeries1: componentDetail.yAxisSeries1,
        yAxisSeries2: componentDetail.yAxisSeries2,
        chartType: componentDetail.chartType,
        content: componentDetail.content,
        enableDelete: componentDetail.enableDelete,
        enableEdit: componentDetail.enableEdit,
        gridBtmPadding: componentDetail.gridBtmPadding,
        noOfCards: componentDetail.noOfCards,
        enableSave: componentDetail.enableSave,
        enableSearchBox: componentDetail.enableSearchBox,
        dataSource: componentDetail.dataSource,
        yAxisTitle: componentDetail.yAxisTitle,
        enableChartSwitch: componentDetail.enableChartSwitch,
        enableExcelExport: componentDetail.enableExcelExport,
        enableJsonExport: componentDetail.enableJsonExport,
        enableJsonImport: componentDetail.enableJsonImport,
        enableSaveLayout: componentDetail.enableSaveLayout,
        enableFilter: componentDetail.enableFilter,
        enableFullScreen: componentDetail.enableFullScreen,
        enableImport: componentDetail.enableImport,
        enablePagination: componentDetail.enablePagination,
        enableSort: componentDetail.enableSort,
        enableResizable: componentDetail.enableResizable,
        enableHeaderMenu: componentDetail.enableHeaderMenu,
        endAngle: componentDetail.endAngle,
        startAngle: componentDetail.startAngle,
        xAxisTitle: componentDetail.xAxisTitle,
        noOfLevel: componentDetail.noOfLevel,
        level1Key: componentDetail.level1Key,
        level2Key: componentDetail.level2Key,
        level3Key: componentDetail.level3Key,
      };
      setEditingRecord(initialFormData);
      formik.setValues(initialFormData);

      // 2. Populate static dropdowns from lookup values and the minimal data source list.
      setContainerContentSelectValue(
        lookupValues.filter((val) => val.lookupCategory === "Component Type")
      );
      setBooleanSelectValue([
        { lookupId: true, lookupCategory: "Boolean Value", lookupValue: "Yes" },
        { lookupId: false, lookupCategory: "Boolean Value", lookupValue: "No" },
      ]);
      const newDataSourceSelectValue = containerDataSourceList.map((ds) => ({
        lookupId: ds.id,
        lookupCategory: "Datasource",
        lookupValue: ds.name,
      }));
      setDataSourceSelectValue(newDataSourceSelectValue);

      const selectedContentTypeFromLookup = lookupValues.find(
        (val) => val.lookupId === componentDetail.content && val.lookupCategory === "Component Type"
      );
      if (selectedContentTypeFromLookup) {
        setContentForCont(selectedContentTypeFromLookup.lookupValue);
        setChartTypeSelectValue(
          lookupValues.filter(
            (val) => val.lookupCategory === selectedContentTypeFromLookup.lookupValue + " Type"
          )
        );
      }
      setNoOfLevelSelected(componentDetail.noOfLevel || 0);

      // 3. Asynchronously fetch detailed data source info if an ID exists.
      const dataSourceId = componentDetail.dataSource;
      if (dataSourceId) {
        // Use .unwrap() to get the payload directly or catch the error.
        const detailedDataSource = await dispatch(getDataSourceDetailsById(dataSourceId)).unwrap();
        console.log("detailedDataSource useeffect",detailedDataSource)
        const dsColumns = detailedDataSource?.data.columns;
console.log("dsColumns useeffect",dsColumns)
        // 4. If columns are fetched, populate the column-dependent state.
        if (dsColumns) {
          setDataSourceColumnList(dsColumns);
          const newSourceFieldSelection = dsColumns.map((col) => ({
            lookupId: col.displayname, // Use new property 'displayname'
            lookupCategory: "Datasource Column",
            lookupValue: col.displayname,
          }));
          setSourceFieldSelection(newSourceFieldSelection);
          
          // You can also populate hierarchical keys here if needed
          const newLevel1KeyList = dsColumns
            .filter((col) => col.children && col.children.length > 0)
            .map((col) => ({
              lookupId: col.displayname,
              lookupCategory: "Level1 Key List",
              lookupValue: col.displayname,
            }));
            console.log("newLevel1KeyList",newLevel1KeyList);
            console.log("newSourceFieldSelection",newSourceFieldSelection);
          setLevel1KeyList(newLevel1KeyList);
        }
      }
    } catch (error) {
      console.error("Failed to initialize component state:", error);
      setSnackbarMessage("Error loading initial configuration.");
      setIsSnackbarOpen(true);
    }
  };

  // Main logic to either initialize the form or reset it.
  if (
    open &&
    paneDetail?.componentDetail &&
    containerDataSourceList?.length &&
    lookupValues?.length
  ) {
    loadAndSetInitialData();
  } else if (!open) {
    // Reset all states when dialog closes.
    setEditingRecord(formFieldInitialValue);
    formik.resetForm({ values: formFieldInitialValue });
    setContentForCont(null);
    setDataSourceColumnList(null);
    setSourceFieldSelection([]);
    setContainerContentSelectValue([]);
    setChartTypeSelectValue([]);
    setBooleanSelectValue([]);
    setDataSourceSelectValue([]);
    setLevel1KeyList([]);
    setLevel2KeyList([]);
    setLevel3KeyList([]);
    setNoOfLevelSelected(0);
    setCurrentFormSchema(containerDetailsForm.map((f) => ({ ...f, selectValues: [] })));
  }
}, [open, paneDetail, containerDataSourceList, lookupValues, dispatch]); // Added dispatch to dependencies


    useEffect(() => {
      console.log("editingRecord", editingRecord);
    }, [open]);

    useEffect(() => {
      if (lookupValues) {
        setContainerContentSelectValue(
          lookupValues.filter((val) => val.lookupCategory === "Component Type")
        );
        setBooleanSelectValue([
          {
            lookupId: true,
            lookupCategory: "Boolean Value",
            lookupValue: "Yes",
          },
          {
            lookupId: false,
            lookupCategory: "Boolean Value",
            lookupValue: "No",
          },
        ]);
      }
      if (containerDataSourceList) {
        const newDataSourceSelectValue = containerDataSourceList.map(
          (dataSource) => ({
            lookupId: dataSource.id,
            lookupCategory: "Datasource",
            lookupValue: dataSource.name,
          })
        );
        setDataSourceSelectValue(newDataSourceSelectValue);
      }
    }, [lookupValues, containerDataSourceList]);

    //events
    const handleContentOnChange = (selectedValue) => {
      console.log("selectedValue", selectedValue);
      const selectedContentType = lookupValues.find(
        (val) =>
          val.lookupId === selectedValue &&
          val.lookupCategory === "Component Type"
      );

      if (
        ["Axis Chart", "NonAxis Chart"].includes(
          selectedContentType.lookupValue
        )
      ) {
        console.log("setChartTypeSelectValue");
        setChartTypeSelectValue(
          lookupValues.filter(
            (val) =>
              val.lookupCategory === selectedContentType.lookupValue + " Type"
          )
        );
      }
      setContentForCont(selectedContentType.lookupValue);
    };

    const handleDataSourceOnChange = async(selectedValue) => {
      setNoOfLevelSelected(0);

      const formValues = formik.values;

      const selectedDataSource1 = containerDataSourceList.find(
        (dataSource) => dataSource.id === selectedValue
      );
      //new code as per new ds
         const detailedDataSource = await dispatch(getDataSourceDetailsById(selectedValue)).unwrap();
console.log("selectedDataSource1,selectedDataSource,selectedValue,detailedDataSource",selectedDataSource1,selectedDataSource,selectedValue,detailedDataSource);
 const dsColumns = detailedDataSource?.data?.columns;
 console.log("dsColumns",dsColumns);
//
if(dsColumns){
      console.log("dsColumns handlechange",dsColumns);
      setDataSourceColumnList(dsColumns);
      var newLevel1KeyList = [];
      const sourceFieldForSelection = dsColumns.map((colDetail) => {
        if (colDetail.children != null) {
          newLevel1KeyList.push({
            lookupId: colDetail.displayname,
            lookupCategory: "Level1 Key List",
            lookupValue: colDetail.displayname,
          });
        }
        return {
          lookupId: colDetail.displayname,
          lookupCategory: "Datasource Column",
          lookupValue: colDetail.displayname,
        };
      });
      console.log("newLevel1KeyList",newLevel1KeyList);
            console.log("sourceFieldForSelection",sourceFieldForSelection);
      setLevel1KeyList(newLevel1KeyList);
      formik.setFieldValue("level1Key", null);
      formik.setFieldValue("level2Key", null);
      formik.setFieldValue("level3Key", null);
      formik.setFieldValue("noOfLevel", null);
      formik.setFieldValue("xAxisField", "");
      formik.setFieldValue("yAxisField", "");
      formik.setFieldValue("selectField", "");
      formik.setFieldValue("xAxisLabelFormat", "none"); // Reset format
      formik.setFieldValue("yAxisLabelFormat", "none"); // Reset format
      setSourceFieldSelection(sourceFieldForSelection);
}
    };

    const handleNoOfLevelOnChange = (selectedValue) => {
      if (!(dataSourceColumnList?.length > selectedValue)) {
        setSnackbarMessage(
          `Selected datasource does not have ${selectedValue} level of data.`
        );
        setSnackbarBgcolor("#F7F4CC");
        setIsSnackbarOpen(true);
        setNoOfLevelSelected(0);
        formik.setFieldValue("noOfLevel", null);
        return;
      }
      setNoOfLevelSelected(selectedValue);

      if (selectedValue >= 1) {
        setLevel1KeyList([
          {
            lookupId: dataSourceColumnList[0].jsonPath,
            lookupCategory: "Level2 Key List",
            lookupValue: dataSourceColumnList[0].jsonPath,
          },
        ]);
      }
      if (selectedValue >= 2) {
        setLevel2KeyList([
          {
            lookupId: dataSourceColumnList[1].jsonPath,
            lookupCategory: "Level2 Key List",
            lookupValue: dataSourceColumnList[1].jsonPath,
          },
        ]);
      }
      if (selectedValue >= 3) {
        setLevel3KeyList([
          {
            lookupId: dataSourceColumnList[2].jsonPath,
            lookupCategory: "Level2 Key List",
            lookupValue: dataSourceColumnList[2].jsonPath,
          },
        ]);
      }
    };


    const hierarchicalFieldVisibilityCheck = (fieldName) => {
      if (["level1Key", "level2Key", "level3Key"].includes(fieldName)) {
        if (fieldName === "level1Key" && NoOfLevelSelected >= 1) {
          return true;
        } else if (fieldName === "level2Key" && NoOfLevelSelected >= 2) {
          return true;
        } else if (fieldName === "level3Key" && NoOfLevelSelected >= 3) {
          return true;
        }

        return false;
      }
      return true;
    };

    const handleSnackbarClose = useCallback(() => {
      setIsSnackbarOpen(!isSnackbarOpen);
    }, [isSnackbarOpen]);

    return (
      <>
        <Dialog
          open={open}
          onClose={() => {
            setEditingRecord(formFieldInitialValue);
            onClose();
          }}
          sx={{
            "& .MuiDialog-paper": {
               width: "750px",
               //height: "470px",
              // maxWidth: '95vw',
              // maxHeight:'80vh',
           maxWidth: currentFormSchema.length < 5 ? "600px" : "50%", // Adjust width dynamically
              minHeight: currentFormSchema.length < 5 ? "300px" : "25%", // Adjust height dynamically
              overflowY: "auto",
            },
          }}
        >
          <DialogTitle>
                  <CheckIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                 Configure Pane
                </DialogTitle>
          <DialogContent dividers>
            <MuiGrid container spacing={1}>
              {currentFormSchema
                .filter((cont) => cont.content.length === 0)
                .map((formField, index) => (
                  <>
                    <MuiGrid
                      size={formField.labelGridSize}
                      style={{ padding: "5px" }}
                    >
                      <MuiTypography variant="body2" className="custom-label-typography">
                        {formField.label}
                      </MuiTypography>
                    </MuiGrid>
                    <MuiGrid
                      size={formField.fieldGridSize}
                      style={{ padding: "5px" }}
                    >
                      {formField.type === "select" ? (
                        <>
                          <Select
                            size="small"
                            margin="dense"
                            autoComplete="off"
                            id={formField.id}
                            name={formField.id}
                            error={Boolean(
                              formik.touched[formField.id] &&
                                formik.errors[formField.id]
                            )}
                            value={
                              formik.values[formField.id]
                              // formField.selectValues.find(
                              // (item) =>
                              // item['lookupId'] === formik.values[formField.id])?.lookupValue || ""
                            }
                            onChange={(event) => {
                              formField.id === "content" &&
                                handleContentOnChange(event.target.value);
                              formField.id === "dataSource" &&
                                handleDataSourceOnChange(event.target.value);
                              formik.handleChange(event);
                            }}
                            onBlur={formik.handleBlur}
                            fullWidth
                            sx={{
                              ".MuiInputBase-root": {
                                height: "25px !important",
                              },
                              ".MuiSelect-select": {
                                padding: "4px 8px",
                                fontSize: "0.75rem", // Reduce font size
                                height: "10px !important",
                                paddingLeft: "14px",
                                minHeight: "1.3100em !important",
                              },
                              margin: "0px !important",
                            }}
                          >
                            <MenuItem disabled value="null">
                              <em>{formField.label}</em>
                            </MenuItem>
                            {formField.selectValues?.map((value, index) => (
                              <MenuItem value={value["lookupId"]} key={index}>
                                {value["lookupValue"]}
                              </MenuItem>
                            ))}
                          </Select>
                          {Boolean(
                            formik.touched[formField.id] &&
                              formik.errors[formField.id]
                          ) && (
                            <p
                              style={{
                                color: "red",
                                margin: "0px",
                                fontSize: "0.70rem",
                              }}
                            >
                              {formik.errors[formField.id]}
                            </p>
                          )}
                        </>
                      ) : formField.type === "booleanSwitch" ? (
                        // ***** UPDATED SWITCH LOGIC FOR RIGHT ALIGNMENT *****
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            width: "100%",
                          }}
                        >
                          {/* This div will contain the Switch and its Yes/No text, aligned to the right */}
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "flex-end", // Key change: Aligns items to the end (right)
                              height: "24px", // Maintain consistent height with other inputs
                              width: "100%", // Ensure this div takes full width for justify-content to work
                            }}
                          >
                            {/* Optional: Display "Yes" or "No" text *before* the switch for right-alignment aesthetics */}
                            <MuiTypography
                              component="span"
                              variant="body2"
                              sx={{ marginRight: "8px", lineHeight: "normal" }}
                              className="custom-label-typography"
                            >
                              {formik.values[formField.id] ? "Yes" : "No"}
                            </MuiTypography>
                            <Switch
                              id={formField.id}
                              name={formField.id}
                              checked={!!formik.values[formField.id]}
                              onChange={(event) => {
                                formik.setFieldValue(
                                  formField.id,
                                  event.target.checked
                                );
                              }}
                              onBlur={() =>
                                formik.setFieldTouched(formField.id, true)
                              }
                              color="primary"
                              size="small"
                              sx={{
                                padding: 0, // Remove internal padding for tighter alignment if needed
                              }}
                            />
                          </div>

                          {Boolean(
                            formik.touched[formField.id] &&
                              formik.errors[formField.id]
                          ) && (
                            <p
                              style={{
                                color: "red",
                                margin: "0", // Error message directly below
                                fontSize: "0.70rem",
                                lineHeight: "1",
                                textAlign: "right", // Align error text to the right
                                width: "100%", // Ensure p tag takes width for textAlign
                              }}
                            >
                              {formik.errors[formField.id]}
                            </p>
                          )}
                        </div>
                      ) : (
                        <>
                          <TextField
                            autoComplete="off"
                            id={formField.id}
                            name={formField.id}
                            type={formField.type}
                            placeholder={"Enter " + formField.label}
                            value={formik.values[formField.id]}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={Boolean(
                              !!formik.errors[formField.id] &&
                                formik.touched[formField.id]
                            )}
                            fullWidth
                            size="small"
                            margin="dense"
                            inputProps={{
                              min: formField.minNumberToEnter,
                              max: formField.maxNumberToEnter,
                            }}
                            InputProps={{
                              sx: {
                                height: "24px", // Adjust height for the input box
                                padding: "0", // Adjust padding for a more compact look
                              },
                            }}
                            FormHelperTextProps={{
                              sx: {
                                marginTop: "1px", // Adjust spacing for helper text
                                fontSize: "0.75rem", // Optional: reduce the font size of helper text
                                marginLeft: "0px",
                                marginRight: "0px",
                              },
                            }}
                            sx={{
                              ".MuiInputBase-root": {
                                fontSize: "0.75rem",
                              },
                              margin: "0px !important",
                            }}
                          />
                          {Boolean(
                            formik.touched[formField.id] &&
                              formik.errors[formField.id]
                          ) && (
                            <p
                              style={{
                                color: "red",
                                margin: "0px",
                                fontSize: "0.70rem",
                              }}
                            >
                              {formik.errors[formField.id]}
                            </p>
                          )}
                        </>
                      )}
                    </MuiGrid>
                  </>
                ))}
              {contentOfCont != null && contentOfCont != "" && (
                <>
                  <MuiGrid size={12} sx={{ margin: "10px" }}>
                    <Divider />
                  </MuiGrid>
                  {currentFormSchema
                    .filter((cont) => cont.content.includes(contentOfCont))
                    .map((formField, index) => (
                      <>
                        {hierarchicalFieldVisibilityCheck(formField.id) && (
                          <>
                            <MuiGrid
                              size={formField.labelGridSize}
                              style={{
                                padding: "5px",
                                display: "flex",
                                alignItems: "center",
                              }}
                            >
                              <MuiTypography variant="body2" className="custom-label-typography">
                                {formField.label}
                              </MuiTypography>
                            </MuiGrid>
                            <MuiGrid
                              size={formField.fieldGridSize}
                              style={{ padding: "5px" }}
                            >
                              {formField.type === "select" ? (
                                <>
                                  <Select
                                    autoComplete="off"
                                    size="small"
                                    margin="dense"
                                    id={formField.id}
                                    name={formField.id}
                                    error={Boolean(
                                      formik.touched[formField.id] &&
                                        formik.errors[formField.id]
                                    )}
                                    value={formik.values[formField.id]}
                                    onChange={(event) => {
                                      formField.id === "noOfLevel" &&
                                        handleNoOfLevelOnChange(
                                          event.target.value
                                        );
                                      formik.handleChange(event);
                                    }}
                                    onBlur={formik.handleBlur}
                                    fullWidth
                                    sx={{
                                      ".MuiInputBase-root": {
                                        height: "25px !important",
                                      },
                                      ".MuiSelect-select": {
                                        padding: "4px 8px",
                                        fontSize: "0.75rem", // Reduce font size
                                        height: "10px !important",
                                        paddingLeft: "14px",
                                        minHeight: "1.3100em !important",
                                      },
                                      margin: "0px !important",
                                    }}
                                  >
                                    <MenuItem disabled value="null">
                                      <em>{formField.label}</em>
                                    </MenuItem>
                                    {formField.selectValues?.map(
                                      (value, index) => (
                                        <MenuItem
                                          value={value["lookupId"]}
                                          key={index}
                                        >
                                          {value["lookupValue"]}
                                        </MenuItem>
                                      )
                                    )}
                                  </Select>
                                  {Boolean(
                                    formik.touched[formField.id] &&
                                      formik.errors[formField.id]
                                  ) && (
                                    <p
                                      style={{
                                        color: "red",
                                        margin: "0px",
                                        fontSize: "0.75rem",
                                      }}
                                    >
                                      {formik.errors[formField.id]}
                                    </p>
                                  )}
                                </>
                              ) : formField.type === "booleanSwitch" ? (
                                // ***** UPDATED SWITCH LOGIC FOR RIGHT ALIGNMENT *****
                                <div
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    width: "100%",
                                  }}
                                >
                                  {/* This div will contain the Switch and its Yes/No text, aligned to the right */}
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "flex-end", // Key change: Aligns items to the end (right)
                                      height: "24px", // Maintain consistent height with other inputs
                                      width: "100%", // Ensure this div takes full width for justify-content to work
                                    }}
                                  >
                                    {/* Optional: Display "Yes" or "No" text *before* the switch for right-alignment aesthetics */}
                                    <MuiTypography
                                      component="span"
                                      variant="body2"
                                      sx={{
                                        marginRight: "8px",
                                        lineHeight: "normal",
                                      }}
                                      className="custom-label-typography"
                                    >
                                      {formik.values[formField.id]
                                        ? "Yes"
                                        : "No"}
                                    </MuiTypography>
                                    <Switch
                                      id={formField.id}
                                      name={formField.id}
                                      checked={!!formik.values[formField.id]}
                                      onChange={(event) => {
                                        formik.setFieldValue(
                                          formField.id,
                                          event.target.checked
                                        );
                                      }}
                                      onBlur={() =>
                                        formik.setFieldTouched(
                                          formField.id,
                                          true
                                        )
                                      }
                                      color="primary"
                                      size="small"
                                      sx={{
                                        padding: 0, // Remove internal padding for tighter alignment if needed
                                      }}
                                    />
                                  </div>

                                  {Boolean(
                                    formik.touched[formField.id] &&
                                      formik.errors[formField.id]
                                  ) && (
                                    <p
                                      style={{
                                        color: "red",
                                        margin: "0", // Error message directly below
                                        fontSize: "0.70rem",
                                        lineHeight: "1",
                                        textAlign: "right", // Align error text to the right
                                        width: "100%", // Ensure p tag takes width for textAlign
                                      }}
                                    >
                                      {formik.errors[formField.id]}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <>
                                  <TextField
                                    autoComplete="off"
                                    id={formField.id}
                                    name={formField.id}
                                    type={formField.type}
                                    placeholder={"Enter " + formField.label}
                                    value={formik.values[formField.id]}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    error={Boolean(
                                      formik.touched[formField.id] &&
                                        formik.errors[formField.id]
                                    )}
                                    fullWidth
                                    size="small"
                                    margin="dense"
                                    inputProps={{
                                      min: formField.minNumberToEnter,
                                      max: formField.maxNumberToEnter,
                                    }}
                                    InputProps={{
                                      sx: {
                                        height: "24px", // Adjust height for the input box
                                        padding: "0", // Adjust padding for a more compact look
                                      },
                                    }}
                                    FormHelperTextProps={{
                                      sx: {
                                        marginTop: "1px", // Adjust spacing for helper text
                                        fontSize: "0.75rem", // Optional: reduce the font size of helper text
                                        marginLeft: "0px",
                                        marginRight: "0px",
                                      },
                                    }}
                                    sx={{
                                      ".MuiInputBase-root": {
                                        fontSize: "0.75rem",
                                      },
                                      margin: "0px !important",
                                    }}
                                  />
                                  {Boolean(
                                    formik.touched[formField.id] &&
                                      formik.errors[formField.id]
                                  ) && (
                                    <p
                                      style={{
                                        color: "red",
                                        margin: "0px",
                                        fontSize: "0.70rem",
                                      }}
                                    >
                                      {formik.errors[formField.id]}
                                    </p>
                                  )}
                                </>
                              )}
                            </MuiGrid>
                          </>
                        )}
                      </>
                    ))}
                </>
              )}
            </MuiGrid>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setEditingRecord(formFieldInitialValue);
                onClose();
              }}
              sx={{ width: 70, height: 25, fontSize: 11 }}
            >
              Cancel
            </Button>
            <form onSubmit={formik.handleSubmit}>
              <Button
                type="submit"
                sx={{ width: 70, height: 25, fontSize: 11 }}
              >
                Save
              </Button>
            </form>
          </DialogActions>
        </Dialog>

        <CustomizedSnackbar
          open={isSnackbarOpen}
          bgColor={snackbarBgcolor}
          message={snackbarMessage}
          handleClose={handleSnackbarClose}
        />
      </>
    );
  }
);

export default React.memo(ConfigurePaneDialog);
