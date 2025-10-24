import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Inventory as ProductsIcon,
  Assessment as StockIcon,
  ShoppingCart as PurchaseIcon,
  Receipt as SalesIcon,
  PointOfSale as POSIcon,
  Analytics as ReportsIcon,
  Category as CategoryIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';

const drawerWidth = 280;

const menuItems = [
  {
    text: 'Dashboard / डॅशबोर्ड',
    icon: <DashboardIcon />,
    path: '/dashboard',
  },
  {
    text: 'Products / उत्पादने',
    icon: <ProductsIcon />,
    path: '/products',
  },
  {
    text: 'Stock / स्टॉक',
    icon: <StockIcon />,
    path: '/stock',
  },
  {
    text: 'Purchase / खरेदी',
    icon: <PurchaseIcon />,
    path: '/purchase',
  },
  {
    text: 'Sales / विक्री',
    icon: <SalesIcon />,
    path: '/sales',
  },
  {
    text: 'POS / बिलिंग',
    icon: <POSIcon />,
    path: '/pos',
  },
  {
    text: 'Reports / अहवाल',
    icon: <ReportsIcon />,
    path: '/reports',
  },
  {
    text: 'Categories / श्रेणी',
    icon: <CategoryIcon />,
    path: '/categories',
  },
  {
    text: 'Settings / सेटिंग्ज',
    icon: <SettingsIcon />,
    path: '/settings',
  },
];

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleItemClick = (path) => {
    navigate(path);
    onClose();
  };

  const drawer = (
    <Box>
      <Box sx={{ p: 2, mt: 8 }}>
        <Typography variant="h6" color="primary" fontWeight="bold">
          Menu / मेनू
        </Typography>
      </Box>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => handleItemClick(item.path)}
              sx={{
                mx: 1,
                my: 0.5,
                borderRadius: 2,
                '&.Mui-selected': {
                  backgroundColor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'primary.dark',
                  },
                  '& .MuiListItemIcon-root': {
                    color: 'white',
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText 
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: '0.9rem',
                  fontWeight: location.pathname === item.path ? 600 : 400,
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Drawer
      variant="temporary"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile.
      }}
      sx={{
        display: { xs: 'block' },
        '& .MuiDrawer-paper': {
          boxSizing: 'border-box',
          width: drawerWidth,
        },
      }}
    >
      {drawer}
    </Drawer>
  );
};

export default Sidebar;