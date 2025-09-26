import React, { forwardRef, ReactElement, Ref } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  Stack,
  Chip,
  Slide,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DoNotDisturbOnIcon from '@mui/icons-material/DoNotDisturbOn';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TaskAltIcon from '@mui/icons-material/TaskAlt';

import { TransitionProps } from '@mui/material/transitions';

// Replace your old Transition function with this one
const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: ReactElement<any, any>;
  },
  ref: Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
const ImportResultModal = ({ open, onClose, result }) => {
  if (!result) return null;

  const { validation, insertion } = result;
  const hasFailedRows = validation?.failed_rows?.length > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      TransitionComponent={Transition}
      PaperProps={{ sx: { borderRadius: 3 } }} // Rounded corners for the dialog
    >
      <DialogTitle sx={{ m: 0 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <TaskAltIcon color="primary" sx={{ fontSize: '2rem' }} />
          <Typography variant="h6" component="div" fontWeight="bold">
            Import Summary
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent dividers sx={{ bgcolor: 'background.default', p: 2 }}>
        <Stack spacing={2}>
          {/* Validation Section */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary" fontWeight="bold" sx={{ mb: 1 }}>
              VALIDATION
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Box sx={{ p: 1, textAlign: 'center', bgcolor: alpha("#2e7d32", 0.1), borderRadius: 2 }}>
                  <CheckCircleOutlineIcon color="success" sx={{ fontSize: 36 }} />
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.dark' }}>
                    {validation.success_count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Passed</Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ p: 1, textAlign: 'center', bgcolor: alpha("#d32f2f", 0.1), borderRadius: 2 }}>
                  <ErrorOutlineIcon color="error" sx={{ fontSize: 36 }} />
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'error.dark' }}>
                    {validation.fail_count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Failed</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Failed Rows Accordion */}
          {hasFailedRows && (
            <Accordion
              disableGutters
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography fontWeight="medium">View Failed Row Details</Typography>
                <Chip label={validation.fail_count} color="error" size="small" sx={{ ml: 1.5 }} />
              </AccordionSummary>
              <AccordionDetails sx={{ maxHeight: 200, overflowY: 'auto', p: 0 }}>
                <List dense>
                  {validation.failed_rows.map((row, index) => (
                    <ListItem key={index} divider>
                      <Box
                        component="pre"
                        sx={{
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-all',
                          p: 1,
                          fontSize: '0.8rem',
                          fontFamily: 'monospace',
                          bgcolor: 'grey.100',
                          borderRadius: 1,
                          width: '100%',
                          my: 0.5,
                        }}
                      >
                        {JSON.stringify(row, null, 2)}
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {/* Insertion Section */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary" fontWeight="bold" sx={{ mb: 1.5 }}>
              INSERTION
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <Box sx={{ p: 1, textAlign: 'center', bgcolor: alpha("#0288d1", 0.1), borderRadius: 2 }}>
                  <AddCircleOutlineIcon color="info" sx={{ fontSize: 36 }} />
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.dark' }}>
                    {insertion.inserted}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Inserted</Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ p: 1, textAlign: 'center', bgcolor: alpha("#ed6c02", 0.1), borderRadius: 2 }}>
                  <DoNotDisturbOnIcon color="warning" sx={{ fontSize: 36 }} />
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.dark' }}>
                    {insertion.skipped}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Skipped</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: '16px 24px' }}>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImportResultModal;