import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { FormControl, FormLabel, TextField } from '@mui/material';
import { ForgotPasswordProps } from '../types/sign-in-type';

export default function ForgotPassword({ open, handleClose }: ForgotPasswordProps) {
    const [showPasswordField, setShowPasswordField] = React.useState<boolean>(false);
    const emailRef = React.useRef<HTMLDivElement | null>(null);
    const passwordRef = React.useRef<HTMLDivElement | null>(null);
    const handleContinueBtnClick = () => {
    }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        component: 'form',
         sx: { backgroundImage: 'none', width:'50%'},
      }}
    >
      <DialogTitle>Reset password</DialogTitle>
      <DialogContent
        sx={{ display: 'flex', flexDirection: 'column',gap:1}}
      >
        <FormControl>
            <FormLabel htmlFor="email">Enter Email</FormLabel>
            <TextField
                size='small'
                ref={emailRef}
                id="emailId"
                type="emailId"
                name="emailId"
                placeholder="your@email.com"
                autoComplete="emailId"
                autoFocus
                required
                fullWidth
                variant="outlined"
            />
        </FormControl>
        {
            showPasswordField &&
            <FormControl>
                <FormLabel htmlFor="password">Enter Password</FormLabel>
                <TextField
                    size='small'
                    ref={passwordRef}
                    name="password"
                    placeholder="••••••"
                    type="password"
                    id="password"
                    autoComplete="current-password"
                    autoFocus
                    required
                    fullWidth
                    variant="outlined"
                />
            </FormControl>
        }
      </DialogContent>
      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button variant="contained" onClick={handleClose}>Cancel</Button>
        <Button variant="contained" onClick={handleContinueBtnClick}>
          Continue
        </Button>
      </DialogActions>
    </Dialog>
  );
}