import * as Icons from "@mui/icons-material";
import {
  Autocomplete,
  Grid,
  MenuItem,
  Select,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { MuiBox } from "../../common/components/box/MuiBox";
import { MuiButton } from "../../common/components/button/MuiButton";
import { MuiGrid } from "../../common/components/grid/MuiGrid";
import { snackbarBgColorType } from "../../common/components/snackbar/CustomizedSnackbar";
import { MuiTypography } from "../../common/components/typography/MuiTypography";
import {
  addModuleDetail,
  editModuleDetail,
  updateModuleDetail,
} from "../../slices/dashboardLayoutSlice";
import { AppDispatch, RootState } from "../../store/store";
import { moduleCreationSteps } from "../constants/layout-designer-constants";
import { formFieldType } from "../types/dashboard-type";
import {
  moduleDetailForm,
  moduleFormType,
} from "../types/layout-designer-type";
import LayoutDesigner from "./LayoutDesigner";

const ModuleForm: React.FC<moduleFormType> = React.memo((props) => {
  const { isModuleAddOrUpdate, setCreateModule, selectedRow } = props;
  const dispatch = useDispatch<AppDispatch>();
  const { appIconList, moduleInfo: moduleDetailInfo } = useSelector(
    (state: RootState) => state.dashboardLayout
  );
  const { lookupValues } = useSelector(
    (state: RootState) => state.lookupReference
  );
  const [moduleTypeSelectValue, setModuleTypeSelectValue] = useState<
    object[] | null
  >([]);
  const [supportedSecuritySelectValue, setSupportedSecuritySelectValue] =
    useState<object[] | null>([]);
  const [currentScreenName, setCurrentScreenName] = useState<
    "Module" | "layoutConfig"
  >("Module");
  const [isSnackbarOpen, setIsSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [snackbarBgcolor, setSnackbarBgcolor] = useState<snackbarBgColorType>();

  const moduleDetailFormFields: formFieldType[] = [
    {
      id: "moduleName",
      label: "Module Name",
      type: "text",
      rules: {
        required: "Module name is required",
      },
      helpText: "",
      visible: true,
      selectValues: [],
      labelGridSize: 2.5,
      fieldGridSize: 3.5,
    },
    {
      id: "userFriendlyName",
      label: "User Friendly Name",
      type: "text",
      rules: {
        required: "User friendly name is required",
      },
      helpText: "",
      visible: true,
      selectValues: [],
      labelGridSize: 2.5,
      fieldGridSize: 3.5,
    },
    {
      id: "screenTitle",
      label: "Screen Title",
      type: "text",
      rules: {
        required: "Screen title is required",
      },
      helpText: "",
      visible: true,
      selectValues: [],
      labelGridSize: 2.5,
      fieldGridSize: 3.5,
    },
    // {
    //     id: 'screenSubtitle',
    //     label: 'Screen Subtitle',
    //     type: 'text',
    //     rules: {
    //         required: 'Screen subtitle is required',
    //     },
    //     helpText:'',
    //     visible:true,
    //     selectValues: [],
    //     labelGridSize:2.5,
    //     fieldGridSize:3.5,
    // },
    {
      id: "screenTitleIcon",
      label: "Screen Title Icon",
      type: "autocomplete",
      // rules: {
      // required: 'Screen title icon is required',
      // },
      helpText: "",
      visible: true,
      selectValues: appIconList,
      labelGridSize: 2.5,
      fieldGridSize: 3.5,
    },
    {
      id: "screenSequence",
      label: "Screen Sequence",
      type: "number",
      rules: {
        // required: 'Screen sequence is required',
        pattern: {
          value: /^[0-9]*[1-9][0-9]*$/,
          message: "Input must be a number greater than 0.",
        },
      },
      helpText: "",
      visible: true,
      selectValues: [],
      labelGridSize: 2.5,
      fieldGridSize: 3.5,
    },
    {
      id: "moduleType",
      label: "Module Type",
      type: "select",
      rules: {
        required: "Module type is required",
      },
      helpText: "",
      visible: true,
      selectValues: moduleTypeSelectValue,
      labelGridSize: 2.5,
      fieldGridSize: 3.5,
    },
    // {
    //     id: 'supportedSecurity',
    //     label: 'Supported Security',
    //     type: 'select',
    //     rules: {
    //     required: 'Supported security is required',
    //     },
    //     helpText:'',
    //     visible:true,
    //     selectValues: supportedSecuritySelectValue,
    //     labelGridSize:2.5,
    //     fieldGridSize:3.5,
    // },
  ];

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<moduleDetailForm>();

  useEffect(() => {
    console.log("In useEffect of moduleInfo", moduleDetailInfo);
  }, [moduleDetailInfo]);
  useEffect(() => {
    if (isModuleAddOrUpdate === "Add") {
      reset({});
    } else {
      reset(selectedRow);
    }
  }, [selectedRow]);
  useEffect(() => {
    if (lookupValues) {
      setModuleTypeSelectValue(
        lookupValues.filter((val) => val.lookupCategory === "Module Type")
      );

      setSupportedSecuritySelectValue(
        lookupValues.filter(
          (val) => val.lookupCategory === "Supported Security"
        )
      );
    }
  }, [lookupValues]);

  const handleModuleInfoSubmission = async (
    moduleInformation: moduleDetailForm
  ) => {
    console.log("handleModuleInfoSubmission", moduleInformation);
    dispatch(updateModuleDetail(moduleInformation));
    setCurrentScreenName("layoutConfig");
  };

  const handleSaveModule = useCallback(
    (layout: any) => {
      console.log("layout", layout);
      console.log("moduleDetailInfo", moduleDetailInfo);
      const newModuleToAdd = {
        module_name: moduleDetailInfo?.moduleName,
        user_friendly_name: moduleDetailInfo?.userFriendlyName,
        module_type: moduleDetailInfo?.moduleType,
        screen_title: moduleDetailInfo?.screenTitle,
        screen_title_icon: moduleDetailInfo?.screenTitleIcon,
        screen_sequence: moduleDetailInfo?.screenSequence,
        screen_subtitle: moduleDetailInfo?.screenSubTitle,
        supported_security: moduleDetailInfo?.supportedSecurity,
        enabled: true,
        created_by: "System",
        created_on: new Date().toISOString(),
        modified_by: null,
        modified_on: null,
        app_id: 1,
        layout: JSON.stringify(layout),
      };

      if (isModuleAddOrUpdate === "Add") {
        dispatch(addModuleDetail(newModuleToAdd));
      } else if (isModuleAddOrUpdate === "Copy") {
        const newModuleToCopy = {
          module_name: moduleDetailInfo?.moduleName,
          user_friendly_name: moduleDetailInfo?.userFriendlyName,
          module_type: moduleDetailInfo?.moduleType,
          screen_title: moduleDetailInfo?.screenTitle,
          screen_title_icon: moduleDetailInfo?.screenTitleIcon,
          screen_sequence: moduleDetailInfo?.screenSequence,
          screen_subtitle: moduleDetailInfo?.screenSubTitle,
          supported_security: moduleDetailInfo?.supportedSecurity,
          enabled: true,
          created_by: "System",
          created_on: new Date().toISOString(),
          modified_by: null,
          modified_on: null,
          app_id: 1,
          layout: JSON.stringify(layout),
        };
        console.log("newModuleToCopy", newModuleToCopy);
        dispatch(addModuleDetail(newModuleToCopy));
      } else {
        dispatch(
          editModuleDetail({
            moduleDetail: newModuleToAdd,
            moduleID: moduleDetailInfo.moduleId,
          })
        );
      }

      setCreateModule(false);
      //console.log("newModuleToAdd",newModuleToAdd, layout);
    },
    [moduleDetailInfo, isModuleAddOrUpdate]
  );
  const fieldStyles = {
    // Keep the previous styling for consistency
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      backgroundColor: "grey.50",
      "& fieldset": { borderColor: "grey.300" },
      "&:hover fieldset": { borderColor: "primary.main" },
    },

    // Target the input element itself to reduce its height
    "& .MuiInputBase-input": {
      // Reduce the vertical padding to make the text box shorter
      padding: "5.5px 10px",
    },
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <MuiBox sx={{ width: "80%" }}>
          <Stepper activeStep={currentScreenName === "Module" ? 0 : 1}>
            {moduleCreationSteps.map((label) => (
              <Step key={label}>
                <StepLabel sx={{ padding: "8px 16px 8px 16px" }}>
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </MuiBox>
      </div>
      {currentScreenName === "Module" ? (
        <>
          {/* <MuiGrid container sx={{margin:'10px'}}>
                    {
                        moduleDetailFormFields.map((formField) =>(
                            <>
                                <MuiGrid size={formField.labelGridSize} 
                                    style={{ padding:'10px 5px 5px 5px',}}
                                >
                                    <MuiTypography variant='body1' className="custom-label-typography">
                                        <span>
                                            {formField.label}{" "}
                                            <span style={{ color: "red" }}>
                                                {formField.rules?.required === undefined
                                                ? ""
                                                : "*"}
                                            </span>
                                        </span>
                                        
                                    </MuiTypography>
                                </MuiGrid>
                                <MuiGrid size={formField.fieldGridSize} 
                                    style={{ padding:'10px 5px 5px 5px',}}
                                >
                                {
                                    formField.type === 'select' ?
                                    <>
                                        <Controller
                                            name={formField.id}
                                            control={control}
                                            defaultValue={null} // Ensure a default value
                                            rules={formField?.rules} // Apply dynamic validation rules
                                            render={({ field: { onChange, value, ...controllerField } }) => (
                                                <Select
                                                    size="small"
                                                    margin="dense"
                                                    autoComplete="off" 
                                                    id={formField.id}
                                                    fullWidth
                                                    value={value || ""} // Ensure value is never undefined
                                                    onChange={(event) => {
                                                        onChange(event.target.value);
                                                    }}
                                                    {...controllerField}
                                                    error={!!errors[formField.id]}
                                                    renderValue={(selected) => {
                                                        if (!selected) return <em>Select an option</em>;
                                                        const selectedItem = formField.selectValues.find(
                                                            (item) => item.lookupId === selected
                                                        );
                                                        return selectedItem ? selectedItem.lookupValue : null;
                                                    }}
                                                    sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "8px",
                              backgroundColor: "grey.50",
                            },
                          }}
                                                >
                                                    {
                                                        formField.selectValues.map((option, index) => (
                                                            <MenuItem value={option.lookupId} key={index}>
                                                                {option.lookupValue}
                                                            </MenuItem>
                                                        ))
                                                    }
                                                </Select>
                                            )}
                                        />

                                        {
                                            !!errors[formField.id] && 
                                            <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                {errors[formField.id]?.message}
                                            </p>
                                        }
                                    </>
                                    :
                                    formField.type === 'text' || formField.type==='number'?
                                    <>
                                        <Controller
                                            name={formField.id}
                                            control={control}
                                            defaultValue=""
                                            rules={formField?.rules} // Apply dynamic validation rules
                                            render={({ field: controllerField }) => (
                                                <TextField
                                                    size='small'
                                                    margin="dense"
                                                    autoComplete="off" 
                                                    id={formField.id}
                                                    {...controllerField}
                                                    type={formField.type}
                                                    fullWidth
                                                    placeholder={'Enter '+ formField.label}
                                                    error={!!errors[formField.id]}
                                                    //helperText={errors[formField.id]?.message}
                                                    variant="outlined"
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
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "8px",
                                backgroundColor: "grey.50",
                                "& fieldset": { borderColor: "grey.300" },
                                "&:hover fieldset": {
                                  borderColor: "primary.main",
                                },
                              },
                            }}
                                                />
                                            )}
                                            />
                                        {
                                            !!errors[formField.id] && 
                                            <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                {errors[formField.id]?.message}
                                            </p>
                                        }
                                    </>
                                    :
                                    <>
                                        <Controller
                                            name={formField.id}
                                            control={control}
                                            defaultValue={null}
                                            rules={formField?.rules}
                                            render={({ field: { onChange, value, ...controllerField } }) => (
                                                <Autocomplete
                                                    size="small"
                                                    id={formField.id}
                                                    options={
                                                        formField.selectValues
                                                    }
                                                    renderOption={(props, option, )=>{
                                                        const { key, ...optionProps } = props;
                                                        if(formField.id==='screenTitleIcon'){
                                                            var IconComponent = (Icons as any)[option];
                                                            return(
                                                                <li key={key} {...optionProps}>
                                                                    {IconComponent ? <IconComponent /> : <Icons.Dashboard/>}
                                                                    &nbsp;&nbsp;&nbsp;&nbsp;
                                                                    {option}
                                                                </li>
                                                            );
                                                        }
                                                    }}
                                                    value={
                                                        formField.id==='screenTitleIcon' ? value : null
                                                    }
                                                    onChange={(_, newValue) => {
                                                        onChange(newValue ? newValue : null);
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            {...controllerField}
                                                            error={!!errors[formField.id]}
                                                            variant="outlined"
                                                            margin="dense"
                                                            fullWidth
                                                            FormHelperTextProps={{
                                                                sx: {
                                                                    marginTop: "1px",
                                                                    fontSize: "0.75rem",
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
                                                    )}
                                                    sx={{
                                                        ".MuiInputBase-root": {
                                                            height: "25px !important",
                                                        },
                                                        ".MuiAutocomplete-input": {
                                                            fontSize: "0.75rem",
                                                            paddingLeft: "14px",
                                                        },
                                                    }}
                                                />
                                            )}
                                        />
                                        {
                                            !!errors[formField.id] && 
                                            <p style={{color:'red', margin:'0px', fontSize:'0.70rem'}}>
                                                {errors[formField.id]?.message}
                                            </p>
                                        }
                                    </>
                                }
                                </MuiGrid>
                            </>
                        )) 
                    }
                    </MuiGrid> */}
          <Grid container spacing={2} sx={{ padding: "10px" }}>
            {moduleDetailFormFields.map((formField) => (
              <Grid item xs={12} sm={6} key={formField.id}>
                <Grid container alignItems="center" spacing={{ xs: 2, sm: 2 }}>
                  {/* --- Label --- */}
                  <Grid item xs={12} sm={4}>
                    <Typography
                      variant="body1"
                      className="custom-label-typography"
                    >
                      {formField.label}{" "}
                      <span style={{ color: "red" }}>
                        {formField.rules?.required ? "*" : ""}
                      </span>
                    </Typography>
                  </Grid>

                  {/* --- Input Field --- */}
                  <Grid item xs={12} sm={8}>
                    {formField.type === "select" ? (
                      <Controller
                        name={formField.id}
                        control={control}
                        defaultValue=""
                        rules={formField?.rules}
                        render={({ field, fieldState: { error } }) => (
                          <TextField
                            {...field}
                            select
                            fullWidth
                            variant="outlined"
                            size="small"
                            error={!!error}
                            helperText={error?.message}
                            FormHelperTextProps={{ sx: { marginLeft: 0 } }}
                            sx={fieldStyles}
                          >
                            <MenuItem value="">
                              <em>Select an option</em>
                            </MenuItem>
                            {formField.selectValues.map((option, index) => (
                              <MenuItem value={option.lookupId} key={index}>
                                {option.lookupValue}
                              </MenuItem>
                            ))}
                          </TextField>
                        )}
                      />
                    ) : formField.type === "text" ||
                      formField.type === "number" ? (
                      <Controller
                        name={formField.id}
                        control={control}
                        defaultValue=""
                        rules={formField?.rules}
                        render={({ field, fieldState: { error } }) => (
                          <TextField
                            {...field}
                            fullWidth
                            type={formField.type}
                            variant="outlined"
                            size="small"
                            placeholder={"Enter " + formField.label}
                            error={!!error}
                            helperText={error?.message}
                            FormHelperTextProps={{ sx: { marginLeft: 0 } }}
                            sx={fieldStyles}
                          />
                        )}
                      />
                    ) : (
                      // Assuming the only other type is 'autocomplete'
                      <Controller
                        name={formField.id}
                        control={control}
                        defaultValue={null}
                        rules={formField?.rules}
                        render={({
                          field: { onChange, value, ...controllerField },
                          fieldState: { error },
                        }) => (
                          <Autocomplete
                            {...controllerField}
                            size="small"
                            id={formField.id}
                            options={formField.selectValues}
                            value={value || null}
                            onChange={(_, newValue) => {
                              onChange(newValue || null);
                            }}
                            getOptionLabel={(option) => option || ""}
                            renderOption={(props, option) => {
                              if (formField.id === "screenTitleIcon") {
                                const IconComponent = Icons[option];
                                return (
                                  <li {...props}>
                                    {IconComponent ? (
                                      <IconComponent sx={{ mr: 1.5 }} />
                                    ) : (
                                      <Icons.Dashboard sx={{ mr: 1.5 }} />
                                    )}
                                    {option}
                                  </li>
                                );
                              }
                              return <li {...props}>{option}</li>;
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                error={!!error}
                                helperText={error?.message}
                                FormHelperTextProps={{ sx: { marginLeft: 0 } }}
                                sx={[
                                  fieldStyles, // 1. Apply the base styles
                                  {
                                    // 2. Add the specific override ONLY for this component
                                    "& .MuiOutlinedInput-root": {
                                      height: "30.5px",
                                    },
                                  },
                                ]}
                              />
                            )}
                          />
                        )}
                      />
                    )}
                  </Grid>
                </Grid>
              </Grid>
            ))}
          </Grid>
          <div
            style={{
              position: "fixed",
              bottom: "5px",
              right: "10px",
              display: "flex",
              gap: 3,
            }}
          >
            <MuiButton
              variant="contained"
              onClick={() => {
                setCreateModule(false);
              }}
            >
              Back
            </MuiButton>
            <form onSubmit={handleSubmit(handleModuleInfoSubmission)}>
              <MuiButton variant="contained" type="submit">
                Next
              </MuiButton>
            </form>
          </div>
        </>
      ) : (
        <LayoutDesigner
          handleSaveModule={handleSaveModule}
          setCurrentScreenName={setCurrentScreenName}
          isModuleAddOrUpdate={isModuleAddOrUpdate}
          moduleId={selectedRow != null ? selectedRow["moduleId"] : null}
        />
      )}
    </>
  );
});

export default React.memo(ModuleForm);
