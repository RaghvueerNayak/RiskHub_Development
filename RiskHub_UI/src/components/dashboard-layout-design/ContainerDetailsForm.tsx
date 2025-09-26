import { Divider, MenuItem, Select, TextField } from "@mui/material";
import { useFormik } from "formik";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import { MuiButton } from "../../common/components/button/MuiButton";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import { updateLayout } from "../../slices/dashboardLayoutSlice";
import { AppDispatch, RootState } from "../../store/store";
import { ContainerDetailsFieldConfig, ContainerDetailsFormProps } from "../types/dashboard-layout-design-type";



const ContainerDetailsForm: React.FC<ContainerDetailsFormProps> = (props) =>{
    const {selectedContainer, isTemplateInUsed} = props;
    const dispatch = useDispatch<AppDispatch>();

    const {layout} = useSelector((state:RootState)=>state.dashboardLayout);
    const {containerDataSourceList} = useSelector((state:RootState)=> state.dataSourceDetails);
    const {lookupValues} = useSelector((state:RootState)=>state.lookupReference);

    const [containerContentSelectValue, setContainerContentSelectValue] = useState<object[] | null>([]);
    const [chartTypeSelectValue, setChartTypeSelectValue] = useState<object[] | null>([]);
    const [booleanSelectValue, setBooleanSelectValue] = useState<object[] | null>([]);
    const [dataSourceSelectValue, setDataSourceSelectValue] = useState<object[] | null>([]);
    const [sourceFieldSelection, setSourceFieldSelection] = useState<object[] | null>([]);
    const [editingRecord, setEditingRecord] = useState<Object >({
        addIcon: '',
        chartTitle:'',
        xAxisField:'',
        yAxisField:'',
        yAxisSeries1:'',
        yAxisSeries2:'',
        chartType: '',
        containerName: '',
        isTemplate: '',
        content: '',
        deleteIcon: '',
        editIcon: '',
        gridBtmPadding: '',
        noOfCards: '',
        noOfColLg: '',
        noOfColMd: '',
        noOfColSm: '',
        noOfColXs: '',
        saveIcon: '',
        searchBox: '',
        selectColumns:[],
        dataSource:'',
        switchTo: [],
        yAxisTitle: '',
    });
    const [chartSwitchableOpt, setChartSwitchableOpt] = useState<string[]>([]);
    const [contentOfCont, setContentForCont] = useState<string | null>(null);
    

    const containerDetailsForm: ContainerDetailsFieldConfig[] = [
        {
            id: 'containerName',
            label: 'Container Name',
            type: 'text',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:false,
            rule: Yup.string(),
            conditionalRule:  Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'noOfColLg',
            label: 'No. of columns lg',
            type: 'number',
            minNumberToEnter:1,
            maxNumberToEnter:12,
            isConditionalRule:false,
            rule: Yup.string().required('No. of columns lg is required').min(1, 'Value must be in between 1 to 12').max(12, 'Value must be in between 1 to 12'),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'noOfColMd',
            label: 'No. of columns md',
            type: 'number',
            minNumberToEnter:1,
            maxNumberToEnter:12,
            isConditionalRule:false,
            rule: Yup.string().required('No. of columns md is required').min(1,'Value must be in between 1 to 12').max(12,'Value must be in between 1 to 12'),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'noOfColSm',
            label: 'No. of columns sm',
            type: 'number',
            minNumberToEnter:1,
            maxNumberToEnter:12,
            isConditionalRule:false,
            rule: Yup.string().required('No. of columns sm is required').min(1,'Value must be in between 1 to 12').max(12,'Value must be in between 1 to 12'),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'noOfColXs',
            label: 'No. of columns xs',
            type: 'number',
            minNumberToEnter:1,
            maxNumberToEnter:12,
            isConditionalRule:false,
            rule: Yup.string().required('No. of columns xs is required').min(1,'Value must be in between 1 to 12').max(12,'Value must be in between 1 to 12'),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'content',
            label: 'Content',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:false,
            rule: Yup.string().required('Content is required'),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: containerContentSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'dataSource',
            label: 'Data Source',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:false,
            rule: Yup.string(),//.required('Data Source is required'),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: dataSourceSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:null,
            isTemplate: false
        },
        {
            id: 'chartType',
            label: 'Chart Type',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule:Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('Chart type is required')
                :
                Yup.string()
            ),
            selectValues: chartTypeSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'switchTo',
            label: 'Switch To',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'xAxisField',
            label: 'X-Axis Field',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('X-Axis Field is required')
                :
                Yup.string()
            ),
            selectValues: sourceFieldSelection,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'yAxisField',
            label: 'Y-Axis Field',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('Y-Axis Field is required')
                :
                Yup.string()
            ),
            selectValues: sourceFieldSelection,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'yAxisSeries1',
            label: 'Y-Axis Series1',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('Y-Axis Series1 is required')
                :
                Yup.string()
            ),
            selectValues: sourceFieldSelection,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'yAxisSeries2',
            label: 'Y-Axis Series2',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('Y-Axis Series2 is required')
                :
                Yup.string()
            ),
            selectValues: sourceFieldSelection,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        
        {
            id: 'chartTitle',
            label: 'Chart Title',
            type: 'text',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('Chart title is required')
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'yAxisTitle',
            label: 'Y-Axis Title',
            type: 'text',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string().required('Y-axis title is required')
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'gridBtmPadding',
            label: 'Grid Bottom Padding',
            type: 'number',
            minNumberToEnter:-1000,
            maxNumberToEnter:1000,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Chart" ?
                Yup.string()
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Chart',
            isTemplate: false
        },
        {
            id: 'selectColumns',
            label: 'Select Columns',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Grid" ?
                Yup.string().required('Column selection is required')
                :
                Yup.string()
            ),
            selectValues: sourceFieldSelection,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Grid',
            isTemplate: false
        },
        {
            id: 'addIcon',
            label: 'Add Icon',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Grid" ?
                Yup.string().required('Field is required')
                :
                Yup.string()
            ),
            selectValues: booleanSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Grid',
            isTemplate: false
        },
        {
            id: 'editIcon',
            label: 'Edit Icon',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Grid" ?
                Yup.string().required('Field is required')
                :
                Yup.string()
            ),
            selectValues: booleanSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Grid',
            isTemplate: false
        },
        {
            id: 'deleteIcon',
            label: 'Delete Icon',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Grid" ?
                Yup.string().required('Field is required')
                :
                Yup.string()
            ),
            selectValues: booleanSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Grid',
            isTemplate: false
        },
        {
            id: 'saveIcon',
            label: 'Save Icon',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Grid" ?
                Yup.string().required('Field is required')
                :
                Yup.string()
            ),
            selectValues: booleanSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Grid',
            isTemplate: false
        },
        {
            id: 'searchBox',
            label: 'Search Box',
            type: 'select',
            minNumberToEnter:0,
            maxNumberToEnter:0,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Grid" ?
                Yup.string().required('Field is required')
                :
                Yup.string()
            ),
            selectValues: booleanSelectValue,
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Grid',
            isTemplate: false
        },
        {
            id: 'noOfCards',
            label: 'No. Of Card',
            type: 'number',
            minNumberToEnter:1,
            maxNumberToEnter:100,
            isConditionalRule:true,
            rule: Yup.string(),
            conditionalRule: Yup.string().when("content", (contentType) =>
                typeof contentType==='string' && contentType === "Card" ?
                Yup.string().required('No. of cards is required')
                :
                Yup.string()
            ),
            selectValues: [],
            labelGridSize:2.5,
            fieldGridSize:3.5,
            content:'Card',
            isTemplate: false
        },
    ];

    const validationSchema = Yup.object(
        containerDetailsForm.reduce((acc, field) => {
            if (!field.isConditionalRule) {
                acc[field.id] = field.rule;
            }
            return acc;
        }, {})
    );
    useEffect(()=>{
        
        if(selectedContainer!=null && layout.length > 0){
            const cont = layout.find( (cont) => cont.name===selectedContainer);

            setEditingRecord({
                addIcon: cont?.component?.addIcon ?? null,
                chartTitle: cont?.component?.chartTitle ?? null,
                xAxisField: cont?.component?.xAxisField ?? null,
                yAxisField: cont?.component?.yAxisField ?? null,
                yAxisSeries1: cont?.component?.yAxisSeries1 ?? null,
                yAxisSeries2: cont?.component?.yAxisSeries2 ?? null,
                chartType: cont?.component?.chartType ?? null,
                containerName: cont?.name ?? '',
                content: cont?.content ?? null,
                dataSource: cont?.dataSource ?? '',
                deleteIcon: cont?.component?.deleteIcon ?? null,
                editIcon: cont?.component?.editIcon ?? null,
                gridBtmPadding: cont?.component?.gridBtmPadding ?? null,
                selectColumns: cont?.component?.selectColumns ?? [],
                noOfCards: cont?.component?.noOfCards ?? null,
                noOfColLg: cont?.lg ?? 0,
                noOfColMd: cont?.md ?? 0,
                noOfColSm: cont?.sm ?? 0,
                noOfColXs: cont?.xs ?? 0,
                saveIcon: cont?.component?.saveIcon ?? null,
                searchBox: cont?.component?.searchBox ?? false,
                switchTo: cont?.component?.switchTo ?? null,
                yAxisTitle: cont?.component?.yAxisTitle ?? null
            });
            
            if(cont?.content!=undefined && (cont?.content.length>0 || typeof cont?.content === 'number')){
                const selectedContentType = lookupValues.find((val)=>val.lookupId===cont.content && val.lookupCategory==='Component Type');
                setContentForCont(selectedContentType.lookupValue);
            }else{
                setContentForCont(null);
            }

            if(cont?.dataSource!= undefined){
                const selectedDataSource = containerDataSourceList.find( 
                    (dataSource) => dataSource.datasource_id === Number(cont.dataSource)
                );
                const dsColumn = JSON.parse(selectedDataSource.columns)
                const sourceFieldForSelection = dsColumn.map((colDetail)=>(
                    {
                        lookupId: colDetail.display_name,
                        lookupCategory: 'Datasource Column',
                        lookupValue: colDetail.display_name
                    }
                ))
                setSourceFieldSelection(sourceFieldForSelection);
            }
            
        }
    },[selectedContainer, layout]);
    useEffect(()=>{
        console.log("editingRecord", editingRecord);
    },[editingRecord]);
    useEffect(() => {
        if (lookupValues) {
            setContainerContentSelectValue(
                lookupValues.filter(val => val.lookupCategory === 'Component Type')
            );
            setChartTypeSelectValue(
                lookupValues.filter(val => val.lookupCategory === 'Chart Type')
            );
            setBooleanSelectValue(
                [
                    {lookupId: 1, lookupCategory: 'Boolean Value', lookupValue: 'Yes',},
                    {lookupId: 2, lookupCategory: 'Boolean Value', lookupValue: 'No',}
                ]
            );
        }
        if(containerDataSourceList){
            const newDataSourceSelectValue = containerDataSourceList.map((dataSource)=>(
                {
                    lookupId: dataSource.datasource_id,
                    lookupCategory: 'Datasource',
                    lookupValue: dataSource.datasource_name
                }
            ));
            setDataSourceSelectValue(newDataSourceSelectValue);
        }
    }, [lookupValues, containerDataSourceList]);


    const formik = useFormik({
        initialValues: editingRecord,
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values) => {
            console.log("ContainerDetails-",values);
            dispatch(updateLayout({ contDetails: values, componentType: contentOfCont }));
        },
    });
    const handleContentOnChange = (selectedValue) => {
        
        const selectedContentType = lookupValues.find((val)=>val.lookupId===selectedValue && val.lookupCategory==='Component Type');
        setContentForCont(selectedContentType.lookupValue);
    }
    const handleDataSourceOnChange = (selectedValue) => {
        const selectedDataSource = containerDataSourceList.find( 
            (dataSource) => dataSource.datasource_id === selectedValue
        );
        const dsColumn = JSON.parse(selectedDataSource.columns);
        const sourceFieldForSelection = dsColumn.map((colDetail)=>(
            {
                lookupId: colDetail.display_name,
                lookupCategory: 'Datasource Column',
                lookupValue: colDetail.display_name
            }
        ))
        formik.setFieldValue("xAxisField","");
        formik.setFieldValue("yAxisField",""); 
        formik.setFieldValue("yAxisSeries1",""); 
        formik.setFieldValue("yAxisSeries2",""); 
        formik.setFieldValue("selectField","");
        setSourceFieldSelection(sourceFieldForSelection);
    }


    return(
        <form onSubmit={formik.handleSubmit}>
            <MuiGrid container spacing={1}>
            {
                containerDetailsForm.filter((cont)=>cont.content===null).map((formField) =>(
                <>
                    <MuiGrid size={formField.labelGridSize} style={{ padding:'5px',}}>
                        <MuiTypography variant='body1'>
                            {formField.label}
                        </MuiTypography>
                    </MuiGrid>
                    <MuiGrid size={formField.fieldGridSize} style={{ padding:'5px',}}>
                    {
                        formField.type === 'select' ?
                        <>
                            <Select
                                size='small'
                                margin="dense"
                                id={formField.id}
                                name={formField.id}
                                error={Boolean(formik.touched[formField.id] && formik.errors[formField.id])}
                                value={
                                    formik.values[formField.id]
                                }
                                onChange={(event)=>{
                                    formField.id==='content' && handleContentOnChange(event.target.value);
                                    formField.id==='dataSource' && handleDataSourceOnChange(event.target.value);
                                    formik.handleChange(event)
                                }}
                                onBlur={formik.handleBlur}
                                fullWidth
                                sx={{
                                    ".MuiInputBase-root": {
                                        height: "25px !important"
                                    },
                                    ".MuiSelect-select": {
                                        padding: "4px 8px",
                                        fontSize: "0.75rem", // Reduce font size
                                        height: "10px !important",
                                        paddingLeft:"14px",
                                        minHeight: "1.3100em !important"
                                    },
                                    margin: "0px !important",
                                }}
                            >
                                <MenuItem disabled value='null'><em>{formField.label}</em></MenuItem>
                                {
                                    formField.selectValues.map( (value, index)=>(
                                       <MenuItem value={value['lookupId']} key={index}>
                                            {value['lookupValue']}
                                        </MenuItem>
                                    ))
                                }
                            </Select>
                            {
                                Boolean(formik.touched[formField.id] && formik.errors[formField.id]) && 
                                <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                    {formik.errors[formField.id]}
                                </p>
                            }
                        </>
                            :
                        <>
                            <TextField
                                disabled={
                                    formField.id==='containerName' ||
                                    isTemplateInUsed && 
                                    ['containerName', 'noOfColLg', 'noOfColMd', 'noOfColSm', 'noOfColXs'].includes(formField.id)
                                }
                                id={formField.id}
                                name={formField.id}
                                type={formField.type}
                                placeholder= {"Enter "+formField.label}
                                value={formik.values[formField.id]}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={ Boolean(!!formik.errors[formField.id] && formik.touched[formField.id])}
                                fullWidth
                                size="small"
                                margin="dense"
                                inputProps={{
                                    min: formField.minNumberToEnter,
                                    max: formField.maxNumberToEnter
                                }}
                                InputProps={{
                                    sx: {
                                    height: "25px", // Adjust height for the input box
                                    padding: "0",   // Adjust padding for a more compact look
                                    },
                                }}
                                FormHelperTextProps={{
                                    sx: {
                                        marginTop: "1px", // Adjust spacing for helper text
                                        fontSize: "0.75rem", // Optional: reduce the font size of helper text
                                        marginLeft:"0px",
                                        marginRight:"0px"
                                    },
                                }}
                                sx={{
                                    ".MuiInputBase-root": {
                                        fontSize: "0.75rem", 
                                    },
                                    margin:"0px !important"
                                }}
                            />
                            {
                                Boolean(formik.touched[formField.id] && formik.errors[formField.id]) && 
                                <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                    {formik.errors[formField.id]}
                                </p>
                            }
                        </>
                        }
                    </MuiGrid>
                    </>
                )) 
            }
            {
                contentOfCont != null && contentOfCont != '' &&
                <>
                    <MuiGrid size={12} sx={{margin:'10px'}}>
                        <Divider  />
                    </MuiGrid>
                    {
                        containerDetailsForm.filter((cont)=>cont.content===contentOfCont).map((formField) =>(
                            <>
                                <MuiGrid size={formField.labelGridSize} style={{ padding:'5px',}}>
                                    <MuiTypography variant='body1'>
                                        {formField.label}
                                    </MuiTypography>
                                </MuiGrid>
                                <MuiGrid size={formField.fieldGridSize} style={{ padding:'5px',}}>
                                {
                                    formField.type === 'select' ?
                                    <>
                                        <Select
                                            size='small'
                                            margin="dense"
                                            id={formField.id}
                                            name={formField.id}
                                            error={Boolean(formik.touched[formField.id] && formik.errors[formField.id])}
                                            value={formik.values[formField.id]}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            fullWidth
                                            sx={{
                                                ".MuiInputBase-root": {
                                                    height: "25px !important"
                                                },
                                                ".MuiSelect-select": {
                                                    padding: "4px 8px",
                                                    fontSize: "0.75rem", // Reduce font size
                                                    height: "10px !important",
                                                    paddingLeft:"14px",
                                                    minHeight: "1.3100em !important"
                                                },
                                                margin: "0px !important",
                                            }}
                                        >
                                            <MenuItem disabled value='null'><em>{formField.label}</em></MenuItem>
                                            {
                                                formField.selectValues.map( (value, index)=>(
                                                    <MenuItem value={value['lookupId']} key={index}>
                                                         {value['lookupValue']}
                                                     </MenuItem>
                                                 ))
                                            }
                                        </Select>
                                        {
                                            Boolean(formik.touched[formField.id] && formik.errors[formField.id]) && 
                                            <p style={{color:'red', margin:'0px', fontSize:'0.75rem'}}>
                                                {formik.errors[formField.id]}
                                            </p>
                                        }
                                    </>
                                    :
                                    <>
                                        <TextField
                                            id={formField.id}
                                            name={formField.id}
                                            type={formField.type}
                                            placeholder={"Enter "+formField.label}
                                            value={formik.values[formField.id]}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            error={Boolean(formik.touched[formField.id] && formik.errors[formField.id])}
                                            fullWidth
                                            size="small"
                                            margin="dense"
                                            inputProps={{
                                                min: formField.minNumberToEnter,
                                                max: formField.maxNumberToEnter
                                            }}
                                            InputProps={{
                                                sx: {
                                                height: "25px", // Adjust height for the input box
                                                padding: "0",   // Adjust padding for a more compact look
                                                },
                                            }}
                                            FormHelperTextProps={{
                                                sx: {
                                                    marginTop: "1px", // Adjust spacing for helper text
                                                    fontSize: "0.75rem", // Optional: reduce the font size of helper text
                                                    marginLeft:"0px",
                                                    marginRight:"0px"
                                                },
                                            }}
                                            sx={{
                                                ".MuiInputBase-root": {
                                                    fontSize: "0.75rem", 
                                                },
                                                margin:"0px !important"
                                            }}
                                        />
                                        {
                                            Boolean(formik.touched[formField.id] && formik.errors[formField.id]) && 
                                            <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                {formik.errors[formField.id]}
                                            </p>
                                        }
                                    </>
                                }
                                </MuiGrid>
                            </>
                        )) 
                    }
                </>
            }
            </MuiGrid>
            <div style={{display:'flex', justifyContent:'right', marginRight:'10px'}}>
               <MuiButton className="muiButtonCss" type="submit">
                   Save
               </MuiButton>
            </div>
        </form>
    );
}

export default ContainerDetailsForm;