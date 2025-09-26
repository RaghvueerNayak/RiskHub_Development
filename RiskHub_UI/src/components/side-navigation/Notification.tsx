import * as React from 'react';
import { useRef, useState } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Box from '@mui/material/Box';
import Transitions from './Transitions';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import "../../global.css";
import ViewAllNotification from './ViewAllNotification'

type NotificationProps = {};

const Notification: React.FC<NotificationProps> = () => {
  const theme = useTheme();
  const matchesXs = useMediaQuery(theme.breakpoints.down('md'));

  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const [read, setRead] = useState<number>(2);
  const [open, setOpen] = useState<boolean>(false);
  const [openViewAll, setOpenViewAll] = useState<boolean>(false);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: MouseEvent | TouchEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as Node)) {
      return;
    }
    setOpen(false);
  };

  const handleViewAllModal = () => {
    setOpen(false);
    setOpenViewAll(true);
  }

  const handleViewAllClose = () =>{
    setOpenViewAll(false);
  }

  return (
    <React.Fragment>
      <Box sx={{ flexShrink: 0, ml: 0.75, }}>
        <IconButton
          color="secondary"
          //sx={{ color: 'text.primary', bgcolor: open ? iconBackColorOpen : 'transparent' }}
          aria-label="open profile"
          ref={anchorRef}
          aria-controls={open ? 'profile-grow' : undefined}
          aria-haspopup="true"
          onClick={handleToggle}
        >
          <Badge badgeContent={read} color="primary">
            <NotificationsNoneOutlinedIcon fontSize='medium'/>
          </Badge>
        </IconButton>
        <Popper
          open={open}
          placement={matchesXs ? 'bottom' : 'bottom-end'}
          //anchorEl={anchorRef.current}
          role={undefined}
          transition
          disablePortal
          sx={{p:2}}
          popperOptions={{ modifiers: [{ name: 'offset', options: { offset: [matchesXs ? -5 : 0, 9] } }] }}
        >
          {(TransitionProps) => (
            <Transitions type="grow" position={matchesXs ? 'top' : 'top-right'} in={open} {...TransitionProps}>
              <Paper sx={{ boxShadow: theme.shadows[1],  width: '100%', minWidth: 285, maxWidth: { xs: 285, md: 420 } }}>
                {/* <ClickAwayListener onClickAway={handleClose}>
                  <MainCard
                    title="Notification"
                    elevation={0}
                    border={false}
                    content={false}
                    secondary={
                      <>
                        {read > 0 && (
                          <Tooltip title="Mark as all read">
                            <IconButton color="success" size="small" onClick={() => setRead(0)}>
                              <CheckCircleOutlined style={{ fontSize: '1.15rem' }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    }
                  >
                    <List
                      component="nav"
                      sx={{
                        p: 0,
                        '& .MuiListItemButton-root': {
                          py: 0.5,
                          '&.Mui-selected': { bgcolor: 'grey.50', color: 'text.primary' },
                          '& .MuiAvatar-root': avatarSX,
                          '& .MuiBox-root': { ...actionSX, position: 'relative' }
                        }
                      }}
                    >
                      <ListItemButton selected={read > 0}>
                        <ListItemAvatar>
                          <Avatar sx={{ color: 'success.main', bgcolor: 'success.lighter' }}>
                            <GiftOutlined />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1">
                              It&apos;s{' '}
                              <Typography component="span" variant="subtitle1">
                                Cristina danny&apos;s
                              </Typography>{' '}
                              birthday today.
                            </Typography>
                          }
                          secondary="2 min ago"
                        />
                        <Box sx={{ ml: 'auto' }}>$1</Box>
                      </ListItemButton>
                      <Divider />
                      <ListItemButton>
                        <ListItemAvatar>
                          <Avatar sx={{ color: 'primary.main', bgcolor: 'primary.lighter' }}>
                            <MessageOutlined />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1">
                              <Typography component="span" variant="subtitle1">
                                Aida Burg
                              </Typography>{' '}
                              commented your post.
                            </Typography>
                          }
                          secondary="5 August"
                        />
                        <Box sx={{ ml: 'auto' }}>$1</Box>
                      </ListItemButton>
                      <Divider />
                      <ListItemButton selected={read > 0}>
                        <ListItemAvatar>
                          <Avatar sx={{ color: 'error.main', bgcolor: 'error.lighter' }}>
                            <SettingOutlined />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1">
                              Your Profile is Complete &nbsp;
                              <Typography component="span" variant="subtitle1">
                                60%
                              </Typography>{' '}
                            </Typography>
                          }
                          secondary="7 hours ago"
                        />
                        <Box sx={{ ml: 'auto' }}>
                          <Typography variant="caption" noWrap>
                            2:45 PM
                          </Typography>
                        </Box>
                      </ListItemButton>
                      <Divider />
                      <ListItemButton>
                        <ListItemAvatar>
                          <Avatar sx={{ color: 'primary.main', bgcolor: 'primary.lighter' }}>C</Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1">
                              <Typography component="span" variant="subtitle1">
                                Cristina Danny
                              </Typography>{' '}
                              invited to join{' '}
                              <Typography component="span" variant="subtitle1">
                                Meeting.
                              </Typography>
                            </Typography>
                          }
                          secondary="Daily scrum meeting time"
                        />
                        
                      </ListItemButton>
                      <Divider />
                      <ListItemButton sx={{ textAlign: 'center', py: `${12}px !important` }} onClick={handleViewAllModal}>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle1" color="primary">
                              View All
                            </Typography>
                          }
                        />
                      </ListItemButton>
                    </List>
                  </MainCard>
                </ClickAwayListener> */}
              </Paper>
            </Transitions>
          )}
        </Popper>
      </Box>
      <ViewAllNotification isOpen={openViewAll} handleClose={handleViewAllClose} open/>
    </React.Fragment>
  );
};

export default Notification;
