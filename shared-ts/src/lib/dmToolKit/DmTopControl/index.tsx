import {
  AppBar,
  Box,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  IconButton,
} from '@mui/material';
import { useState } from 'react';
import MoreVertIcon from '@mui/icons-material/MoreVert';

interface DmTopControlProps {
  formName: string;
  permission?: string;
  isDocId: boolean;
  isFormData: boolean;
  onAdd: () => void;
  OnEdit: () => void;
  onClose: () => void;
  onSave: () => void;
  onDelete: () => void;
  onRefresh: () => void;
  onPrint: () => void;
  onSearch: () => void;
}

function DmTopControl({
  formName,
  permission = 'AEDPVS',
  isDocId,
  isFormData,
  onAdd,
  OnEdit,
  onClose,
  onSave,
  onDelete,
  onRefresh,
  onPrint,
  onSearch,
}: DmTopControlProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  return (
    <AppBar position="static">
      <Toolbar variant="dense">
        <Typography>{formName}</Typography>
        <Box flexGrow={1} />

        <IconButton onClick={onSearch}>Search</IconButton>
        <IconButton onClick={onAdd}>Add</IconButton>

        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
          <MoreVertIcon />
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem onClick={OnEdit}>Edit</MenuItem>
          <MenuItem onClick={onDelete}>Delete</MenuItem>
          <MenuItem onClick={onPrint}>Print</MenuItem>
          <MenuItem onClick={onSave}>Save</MenuItem>
          <MenuItem onClick={onClose}>Close</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}

export default DmTopControl;
