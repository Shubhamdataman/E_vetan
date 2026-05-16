// components/DmFooter/index.tsx
import { Box, Typography, Grid } from '@mui/material';
import { styled } from '@mui/material/styles';

export interface FooterItem {
  label: string;
  value: string;
  subValue?: string;
}

export interface DmFooterProps {
  showPrepared?: boolean;
  showModified?: boolean;
  showApproved?: boolean;
  preparedData?: FooterItem;
  modifiedData?: FooterItem;
  approvedData?: FooterItem;
  spacing?: number;
  sx?: any;
  compact?: boolean;
}

const FooterContainer = styled(Box)(({ theme }) => ({
  backgroundColor: '#2C3E50',
  padding: theme.spacing(1.5, 3),
  marginTop: 'auto',
  height: 'fit-content',
  minHeight: '64px',
  display: 'flex',
  alignItems: 'center',
}));

const CompactFooterContainer = styled(Box)(({ theme }) => ({
  backgroundColor: '#2C3E50',
  padding: theme.spacing(1, 2),
  marginTop: 'auto',
  height: 'fit-content',
  minHeight: '48px',
  display: 'flex',
  alignItems: 'center',
}));

const FooterItemContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  height: '100%',
}));

const CenteredFooterItemContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
}));

const RightAlignedFooterItemContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  justifyContent: 'center',
  height: '100%',
  textAlign: 'right',
}));

const FooterItemLabel = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  fontSize: '0.7rem',
  color: '#fff',
  letterSpacing: '0.5px',
  marginBottom: theme.spacing(0.25),
  whiteSpace: 'nowrap',
}));

const CompactFooterItemLabel = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  fontSize: '0.65rem',
  color: '#fff',
  letterSpacing: '0.3px',
  marginBottom: theme.spacing(0.1),
  whiteSpace: 'nowrap',
}));

const FooterItemValue = styled(Typography)(({ theme }) => ({
  fontSize: '0.8rem',
  color: '#fff',
  fontWeight: 500,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
}));

const CompactFooterItemValue = styled(Typography)(({ theme }) => ({
  fontSize: '0.75rem',
  color: '#fff',
  fontWeight: 500,
  lineHeight: 1.1,
  whiteSpace: 'nowrap',
}));

const FooterItemSubValue = styled(Typography)(({ theme }) => ({
  fontSize: '0.7rem',
  color: '#B0BEC5',
  fontStyle: 'italic',
  marginTop: theme.spacing(0.1),
  whiteSpace: 'nowrap',
}));

const CompactFooterItemSubValue = styled(Typography)(({ theme }) => ({
  fontSize: '0.65rem',
  color: '#B0BEC5',
  fontStyle: 'italic',
  marginTop: theme.spacing(0.05),
  whiteSpace: 'nowrap',
}));

export const DmFooter = (props: DmFooterProps) => {
  const {
    showPrepared = true,
    showModified = true,
    showApproved = true,
    preparedData = { label: 'Prepared By & Date', value: '', subValue: '' },
    modifiedData = { label: 'Modified By & Date', value: '', subValue: '' },
    approvedData = { label: 'Approved By & Date', value: '', subValue: '' },
    spacing = 4,
    sx = {},
    compact = false,
  } = props;

  const Container = compact ? CompactFooterContainer : FooterContainer;
  const Label = compact ? CompactFooterItemLabel : FooterItemLabel;
  const Value = compact ? CompactFooterItemValue : FooterItemValue;
  const SubValue = compact ? CompactFooterItemSubValue : FooterItemSubValue;

  const renderFooterItem = (
    item: FooterItem,
    alignment: 'left' | 'center' | 'right'
  ) => {
    let ContainerComponent;

    switch (alignment) {
      case 'center':
        ContainerComponent = CenteredFooterItemContainer;
        break;
      case 'right':
        ContainerComponent = RightAlignedFooterItemContainer;
        break;
      default:
        ContainerComponent = FooterItemContainer;
    }

    return (
      <ContainerComponent>
        <Label>{item.label}</Label>
        <Value>{item.value}</Value>
        {item.subValue && <SubValue>{item.subValue}</SubValue>}
      </ContainerComponent>
    );
  };

  const visibleItems = [
    { show: showPrepared, data: preparedData, alignment: 'left' as const },
    { show: showModified, data: modifiedData, alignment: 'left' as const },
    // { show: showApproved, data: approvedData, alignment: 'left' as const },
  ].filter((item) => item.show);

  if (visibleItems.length === 0) return null;

  return (
    <Container sx={sx}>
      <Grid
        container
        spacing={1}
        style={{ height: '100%' }}
        sx={{...sx}}
      >
        {visibleItems.map((item, index) => (
          <Grid
            item
            xs={2}
            key={index}
            sx={{
              padding: compact ? '0 8px' : '0 16px',
            }}
          >
            {renderFooterItem(item.data, item.alignment)}
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default DmFooter;
