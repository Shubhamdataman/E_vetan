import React from 'react';
import { Card, CardContent, Typography, Grid, Box } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import ReservationIcon from '@mui/icons-material/Receipt';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import InfoRow from './InfoRow';

/* ----------------------------- Types ----------------------------- */

interface MobileCardRow {
  id: string | number;
  reason?: string;
  remark?: string;
  mode?: string;
  dateTime?: string;
  userName?: string;
  accountUnit?: string;
}

interface MobileCardProps {
  data: MobileCardRow[];
}

/* ---------------------------------------------------------------- */

function MobileCard({ data }: MobileCardProps) {
  return (
    <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
      <Grid container spacing={2}>
        {data.map((gadget, index) => (
          <Grid item xs={12} key={index}>
            <Card>
              <Box sx={{ p: 2, borderBottom: '1px solid #eee' }}>
                <Typography fontWeight="bold">
                  S.No: {gadget.id}
                </Typography>
                <Typography>{gadget.reason || '-'}</Typography>
              </Box>

              <CardContent>
                <Grid container spacing={2}>
                  <InfoRow
                    icon={<CategoryIcon fontSize="small" />}
                    label="Remark"
                    value={gadget.remark || '-'}
                  />
                  <InfoRow
                    icon={<CategoryIcon fontSize="small" />}
                    label="Mode"
                    value={gadget.mode || '-'}
                  />
                  <InfoRow
                    icon={<CalendarMonthOutlinedIcon fontSize="small" />}
                    label="Date/Time"
                    value={gadget.dateTime || '-'}
                  />
                  <InfoRow
                    icon={<ReservationIcon fontSize="small" />}
                    label="User Name"
                    value={gadget.userName || '-'}
                  />
                  <InfoRow
                    icon={<ReservationIcon fontSize="small" />}
                    label="A/c Unit"
                    value={gadget.accountUnit || '-'}
                  />
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default MobileCard;
