import React, { useEffect, useState } from 'react';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Select, TextField } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { ColDef } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import dayjs, { Dayjs } from 'dayjs';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { MuiBox } from '../../common/components/box/MuiBox';
import { MuiButton } from '../../common/components/button/MuiButton';
import CommonGrid from '../../common/components/commonGrid/CommonGrid';
import CustomeYNDialog from '../../common/components/dialog/CustomeYNDialog';
import { MuiGrid } from '../../common/components/grid/MuiGrid';
import CustomizedSnackbar from '../../common/components/snackbar/CustomizedSnackbar';
import { MuiStack } from '../../common/components/stack/MuiStack';
import { MuiTooltip } from '../../common/components/tooltip/MuiTooltip';
import { MuiTypography } from '../../common/components/typography/MuiTypography';
import { addUser } from '../../slices/addUserSlice';
import { deleteUser } from '../../slices/deleteUserSlice';
import { getUsers } from '../../slices/getUserSlice';
import { updateUser } from '../../slices/updateUserSlice';
import { AppDispatch, RootState } from '../../store/store';
import { formFieldType } from '../types/dashboard-type';

type FormData = {
  [key: string]: string;
};

const Dashboard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const gridRef = React.useRef<AgGridReact>(null);

  const { users, loading} = useSelector((state: RootState) => state.getUsers);
  const columnPositions = useSelector((state: RootState)=>state.commonGrid.columnPosition);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState<any | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  //Delete Dialog
  const [isConfirmationBoxOpen, setIsConfirmationBoxOpen] = React.useState<boolean>(false);
  const [confirmationBoxMsg, setConfirmationBoxMsg] = React.useState<String | null>(null);
  const [rowIdToDelete, setRowIdToDelete] = React.useState(0);

  const {handleSubmit, control, formState: { errors }, reset} = useForm<FormData>();

  const formFields: formFieldType[] =[
    {
      id: 'name',
      label: 'Name',
      type: 'text',
      rules: {
        required: 'Name is required',
        // minLength: {
        //   value: 4,
        //   message: 'Username must be at least 4 characters long',
        // },
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'email',
      label: 'Email Id',
      type: 'text',
      rules: {
        required: 'Email id is required',
        pattern:{
          value: /\S+@\S+\.\S+/,
          message:'Please enter a valid email id.'
        }
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'phone',
      label: 'Phone',
      type: 'number',
      rules: {
        required: 'Phone number is required',
        pattern:{
          value: /((\+*)((0[ -]*)*|((91 )*))((\d{12})+|(\d{10})+))|\d{5}([- ]*)\d{6}/,
          message:'Please enter a valid phone number.'
        },
        maxLength:{
          value:10,
          message:'Phone number must contain 10 numbers.'
        }
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'address',
      label: 'Address',
      type: 'text',
      rules: {
        required: 'Address is required',
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'city',
      label: 'City',
      type: 'text',
      rules: {
        required: 'City is required',
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'state',
      label: 'State',
      type: 'text',
      rules: {
        required: 'State is required',
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'country',
      label: 'Country',
      type: 'text',
      rules: {
        required: 'Country is required',
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'zip',
      label: 'Zip Code',
      type: 'number',
      rules: {
        required: 'Zip code is required',
        pattern:{
          value: /^\d{3}\s?\d{3}$/,
          message:'Please enter a valid zip code.'
        },
        maxLength:{
          value:6,
          message: 'zip code must contain 6 numbers.'
        }
      },
      helpText:'ZipPin / ZipCode must contain 6 numbers.',
      visible:true,
      selectValues: []
    },
    {
      id: 'company',
      label: 'Company',
      type: 'text',
      rules: {
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'department',
      label: 'Department',
      type: 'text',
      rules: {
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id: 'title',
      label: 'Title',
      type: 'text',
      rules: {
      },
      helpText:'',
      visible:true,
      selectValues: []
    },
    {
      id:'location',
      label:'Location',
      type:'select',
      rules:{
        required:'Location is required.'
      },
      helpText:'',
      visible:false,
      selectValues: ["Mumbai", "Pune", "Bangalore", "hyderabad"]
    },
    {
      id:'dateOfBirth',
      label:'Date Of Birth',
      type:'datePicker',
      rules:{
        required:'Date Of Birth is required.'
      },
      helpText:'',
      visible:false,
      selectValues: []
    }
  ];

  useEffect(() => {
    dispatch(getUsers());
  }, [dispatch]);
   
  function colDefs(): ColDef[]{
    //const colPos = localStorage.getItem("columnPositions")?.split(",");
    console.log(columnPositions);
    var  columnDefs: ColDef[] = [
      { headerName: 'ID', field: 'id', checkboxSelection: true, minWidth:200, flex:1},
      { headerName: 'Name', field: 'name', minWidth:200, flex:2},
      { headerName: 'Email', field: 'email', minWidth:200, flex:2},
      { headerName: 'Phone', field: 'phone', minWidth:200, flex:1},
      { headerName: 'Address', field: 'address', minWidth:200, flex:1},
      { headerName: 'City', field: 'city' , minWidth:200, flex:1},
      { headerName: 'State', field: 'state', minWidth:200, flex:1 },
      { headerName: 'Country', field: 'country', minWidth:200, flex:1 },
      { headerName: 'ZIP', field: 'zip', minWidth:200, flex:1 },
      { headerName: 'Company', field: 'company', minWidth:200, flex:1 },
      { headerName: 'Department', field: 'department', minWidth:200, flex:1 },
      { headerName: 'Title', field: 'title', minWidth:200, flex:1 },
    ];
    if(!columnPositions || columnPositions.length==0 ){
      return columnDefs;
    }
    
    return  columnPositions
    .filter((colPos)=>!colPos.isVisible).map( (colPos, index) => ({
      headerName: colPos.colName.charAt(0).toUpperCase() + colPos.colName.slice(1),
      field:colPos.colName,
      checkboxSelection: index===0,
      sort: colPos.sort || null,
      minWidth: colPos.minWidth || 250,
      pinned: colPos.pinned || null,
      flex: colPos.flex || 1,
    }))
  }
  
  const handleAdd = () => {
    reset();
    setCurrentRow(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (selectedRow: any) => {
  
      setCurrentRow(selectedRow);
      reset({
        name: selectedRow.name,
        email: selectedRow.email,
        phone: selectedRow.phone,
        address: selectedRow.address,
        city: selectedRow.city,
        state: selectedRow.state,
        country: selectedRow.country,
        zip: selectedRow.zip,
        company: selectedRow.company,
        department: selectedRow.department,
        title: selectedRow.title,
      });
      setIsDialogOpen(true);
    
  };

  const handleDelete = async (selectedRow: any) => {
    setConfirmationBoxMsg('Are you sure you want to delete this item?');
    setIsConfirmationBoxOpen(true);
    setRowIdToDelete(selectedRow.id);
  };

  const handleYesBtnClick = async() => {
    try {
      await dispatch(deleteUser(rowIdToDelete)).unwrap();
      dispatch(getUsers());
      setIsConfirmationBoxOpen(false);
      setConfirmationBoxMsg(null);
      handleSnackbar('Item deleted successfully');
    } catch (error: any) {
      const errorMessage = error?.response?.data?.title || 'Failed to delete item';
      setSnackbarMessage(errorMessage);
      setSnackbarOpen(true);
    }
  }
  const handleNoBtnClick = () => {
    setIsConfirmationBoxOpen(false);
    setConfirmationBoxMsg(null);
  }

  const handleCancel = () => {
    reset({});
    setIsDialogOpen(false);
  };

  const handleSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  const onSubmit = async (data: FormData) => {
    
    setIsDialogOpen(false);
    reset();
    if (currentRow) {
      // Update existing row
      try {
        await dispatch(updateUser({ ...currentRow, ...data })).unwrap();
        setSnackbarMessage('Item updated successfully');
        dispatch(getUsers());
        setSnackbarOpen(true);
      } catch (error: any) {
        const errorMessage = error?.response?.data?.title || 'Failed to update item';
        setSnackbarMessage(errorMessage);
        setSnackbarOpen(true);
      }
    } else {
      try {
        await dispatch(addUser(data)).unwrap();
        setSnackbarMessage('Item added successfully');
        dispatch(getUsers());
        setSnackbarOpen(true);
      } catch (error) {
        setSnackbarMessage('Failed to add item');
        setSnackbarOpen(true);
      }
    }
  }

  return (
    <>
      <CommonGrid
        gridRefId={gridRef}
        columnDefs={colDefs()}
        rowData={users}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        enableAdd={true}
        enableEdit={true}
        enableDelete={true}
        enableExport={true}
        enableSearchBox={true}
        loading={loading}
      />

      <Dialog 
        open={isDialogOpen} 
        onClose={()=>setIsDialogOpen(false)} 
        sx={{
          "& .MuiDialog-paper": {
            width: '1000px',
            height: '550px', // You can set specific dimensions
            maxWidth: "1100px", // Optional: Set max width
            //maxHeight: "400px", // Optional: Set max height
          },
        }}
      >
        <DialogTitle sx={{fontWeight:'540'}}>
          {currentRow ? 'Edit User' : 'Add User'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <MuiGrid container rowSpacing={1}>
              {
                formFields.map( (fieldValue, index) => (
                  <>
                    {
                      fieldValue.visible &&
                      <>
                        <MuiGrid size={{sm:11, md:5.5}} key={index}>
                          <MuiStack spacing={1} >
                            <MuiBox 
                              sx={{ 
                                display: "flex", 
                                justifyContent: "space-between", // Space elements apart
                                alignItems: "center", // Align items vertically
                              }}
                            >
                              <MuiTypography variant='body1'>
                                {
                                  <span>
                                    {fieldValue.label}{" "}
                                    <span style={{ color: "red" }}>
                                      {(fieldValue.rules).required === undefined ? "" : "*"}
                                    </span>
                                  </span>
                                }
                              </MuiTypography>
                              {
                                fieldValue.helpText.length>0
                                &&
                                <MuiTooltip title="Delete">
                                  <InfoOutlinedIcon fontSize='small'/>
                                </MuiTooltip>
                              }
                            </MuiBox>
                            {
                              fieldValue.type === 'select' ?
                              <Controller
                                name={fieldValue.id}
                                control={control}
                                defaultValue=""
                                rules={fieldValue.rules} // Apply dynamic validation rules
                                render={({ field: controllerField }) => (
                                  <Select
                                    size='small'
                                    margin="dense"
                                    id={fieldValue.id}
                                    {...controllerField}
                                    error={!!errors[fieldValue.id]}
                                    renderValue={(selected) => {
                                      if (selected.length === 0) {
                                        return <em>Placeholder</em>;
                                      }
                          
                                      return selected;
                                    }}
                                    sx={{
                                      ".MuiInputBase-root": {
                                      },
                                      ".MuiSelect-select": {
                                        padding: "6px 8px", // Reduce padding inside the select
                                        fontSize: "0.9rem", // Reduce font size
                                        height: "10px !important", // Adjust height for the select input
                                        paddingLeft:"14px",
                                        minHeight: "1.3100em !important"
                                      },
                                      margin: "0px !important", // Custom margin
                                    }}
                                  >
                                    <MenuItem disabled value=""><em>{fieldValue.label}</em></MenuItem>
                                    {
                                      fieldValue.selectValues.map( (value, index)=>(
                                        <MenuItem value={value} key={index}>{value}</MenuItem>
                                      ))
                                    }
                                  </Select>
                                
                                )}
                              />
                              :
                              fieldValue.type === 'datePicker' ?
                              <Controller
                                name={fieldValue.id}
                                control={control}
                                defaultValue={undefined} // Initialize with null or Dayjs
                                rules={fieldValue.rules} // Apply dynamic validation rules
                                render={({ field: controllerField, fieldState: { error } }) => (
                                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    {/*<DemoContainer components={['DesktopDatePicker']}>*/}
                                      <DesktopDatePicker
                                        {...controllerField}
                                        value={controllerField.value ? dayjs(controllerField.value) : null} 
                                        onChange={(date: Dayjs | null) => {
                                          controllerField.onChange(date ? date.toISOString() : null); 
                                        }}
                                        slotProps={{
                                          textField: {
                                            size: "small",
                                            margin: "dense",
                                            error: !!error,
                                            helperText: error?.message || '', 
                                            sx: {
                                              '& .MuiOutlinedInput-root': {
                                                height: '30px', 
                                                fontSize: '0.875rem',
                                              },
                                              '& .MuiFormHelperText-root':{
                                                marginLeft:'0px !important'
                                              }
                                            },
                                          },
                                        }}
                                        // sx={{
                                        //   '& .MuiFormControl-root': {
                                        //     marginTop: '0px !important', // Remove margin
                                        //   },
                                        //   '& .MuiStack-root': {
                                        //     marginTop: '0px !important', // Remove margin
                                        //   },
                                        // }}
                                      />
                                    {/* </DemoContainer> */}
                                  </LocalizationProvider>
                                )}
                              />
                              :
                              <Controller
                                name={fieldValue.id}
                                control={control}
                                defaultValue=""
                                rules={fieldValue.rules} // Apply dynamic validation rules
                                render={({ field: controllerField }) => (
                                  <TextField
                                    size='small'
                                    margin="dense"
                                    id={fieldValue.id}
                                    {...controllerField}
                                    type={fieldValue.type}
                                    fullWidth
                                    placeholder={'Enter '+ fieldValue.label}
                                    error={!!errors[fieldValue.id]}
                                    helperText={errors[fieldValue.id]?.message}
                                    variant="outlined"
                                    InputProps={{
                                      sx: {
                                        height: "30px", // Adjust height for the input box
                                        padding: "0",   // Adjust padding for a more compact look
                                      },
                                    }}
                                    FormHelperTextProps={{
                                      sx: {
                                        marginTop: "1px", // Adjust spacing for helper text
                                        fontSize: "0.8rem", // Optional: reduce the font size of helper text
                                        marginLeft:"0px",
                                        marginRight:"0px"
                                      },
                                    }}
                                    sx={{
                                      ".MuiInputBase-root": {
                                        fontSize: "0.9rem", // Optional: adjust the font size
                                      },
                                      margin:"0px !important"
                                    }}
                                  />
                                )}
                              />
                            }
                            
                          </MuiStack>
                        </MuiGrid>
                        <MuiGrid size={{sm:1, md:0.5}} key={index+"space"}/>
                      </>
                    }
                  </>
                ))
              }
            </MuiGrid>
          </DialogContent>
          <DialogActions sx={{marginRight:'10px'}}>
            <MuiButton variant='contained' onClick={handleCancel} color="error">Cancel</MuiButton>
            <MuiButton type='submit' variant='contained' color="success">Save</MuiButton>
          </DialogActions>
        </form>
      </Dialog>
      <CustomizedSnackbar 
        open={snackbarOpen} 
        bgColor='#CCF7CF' 
        message={snackbarMessage}
        handleClose={handleSnackbarClose}
      />
      <CustomeYNDialog 
        open={isConfirmationBoxOpen} 
        handleYesBtnClick={handleYesBtnClick} 
        handleNoBtnClick=   {handleNoBtnClick}
      >
        {confirmationBoxMsg}
      </CustomeYNDialog>
    </>
  );
};

export default Dashboard;
