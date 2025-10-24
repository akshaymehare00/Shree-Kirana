import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
} from '@mui/material';
import {
  TrendingUp,
  Inventory,
  Warning,
  Schedule,
  People,
  Refresh,
} from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const SimpleDashboard = () => {
  const [stats, setStats] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [expiringProducts, setExpiringProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching dashboard data...');

      // Fetch dashboard stats
      try {
        const statsRes = await apiEndpoints.dashboardStats();
        console.log('Stats response:', statsRes.data);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      }

      // Fetch low stock products
      try {
        const lowStockRes = await apiEndpoints.getLowStockProducts();
        console.log('Low stock response:', lowStockRes.data);
        setLowStockProducts(lowStockRes.data || []);
      } catch (err) {
        console.error('Error fetching low stock:', err);
      }

      // Fetch expiring products
      try {
        const expiringRes = await apiEndpoints.getExpiringProducts();
        console.log('Expiring response:', expiringRes.data);
        setExpiringProducts(expiringRes.data || []);
      } catch (err) {
        console.error('Error fetching expiring products:', err);
      }

    } catch (err) {
      console.error('Dashboard error:', err);
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, icon, color = 'primary', subtitle }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="textSecondary" gutterBottom variant="body2">
              {title}
            </Typography>
            <Typography variant="h4" component="div" color={color}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ color: `${color}.main` }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Dashboard / डॅशबोर्ड
        </Typography>
        <IconButton onClick={fetchDashboardData} color="primary">
          <Refresh />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
          <IconButton onClick={fetchDashboardData} size="small" sx={{ ml: 1 }}>
            <Refresh />
          </IconButton>
        </Alert>
      )}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today Sales / आजची विक्री"
            value={stats ? apiHelpers.formatCurrency(stats.today_sales || 0) : '₹0'}
            icon={<TrendingUp sx={{ fontSize: 40 }} />}
            color="success"
            subtitle={stats ? `Profit: ${apiHelpers.formatCurrency(stats.today_profit || 0)}` : 'Profit: ₹0'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Sales / मासिक विक्री"
            value={stats ? apiHelpers.formatCurrency(stats.month_sales || 0) : '₹0'}
            icon={<TrendingUp sx={{ fontSize: 40 }} />}
            color="primary"
            subtitle={stats ? `Profit: ${apiHelpers.formatCurrency(stats.month_profit || 0)}` : 'Profit: ₹0'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Products / एकूण उत्पादने"
            value={stats?.total_products || 0}
            icon={<Inventory sx={{ fontSize: 40 }} />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Customers / एकूण ग्राहक"
            value={stats?.total_customers || 0}
            icon={<People sx={{ fontSize: 40 }} />}
            color="secondary"
          />
        </Grid>
      </Grid>

      {/* Alerts */}
      <Grid container spacing={3}>
        {/* Low Stock Alert */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Warning color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Low Stock / कमी स्टॉक ({stats?.low_stock_count || 0})
                </Typography>
              </Box>
              <List dense>
                {lowStockProducts.slice(0, 5).map((product) => (
                  <ListItem key={product.id}>
                    <ListItemIcon>
                      <Warning color="warning" />
                    </ListItemIcon>
                    <ListItemText
                      primary={product.name}
                      secondary={`${product.available_quantity} ${product.unit_name}`}
                    />
                  </ListItem>
                ))}
                {lowStockProducts.length === 0 && (
                  <Typography variant="body2" color="textSecondary">
                    All products are well stocked! / सर्व उत्पादने पुरेशी आहेत!
                  </Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Expiring Soon Alert */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Schedule color="error" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Expiring Soon / लवकर संपणारे ({stats?.expiring_soon_count || 0})
                </Typography>
              </Box>
              <List dense>
                {expiringProducts.slice(0, 5).map((product) => (
                  <ListItem key={product.id}>
                    <ListItemIcon>
                      <Schedule color="error" />
                    </ListItemIcon>
                    <ListItemText
                      primary={product.name}
                      secondary={`Expires: ${apiHelpers.formatDate(product.expiry_date)}`}
                    />
                  </ListItem>
                ))}
                {expiringProducts.length === 0 && (
                  <Typography variant="body2" color="textSecondary">
                    No products expiring soon! / कोणतेही उत्पादन लवकर संपत नाही!
                  </Typography>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Yearly Summary */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
                Yearly Performance / वार्षिक कामगिरी
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="primary">
                      {stats ? apiHelpers.formatCurrency(stats.year_sales || 0) : '₹0'}
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                      Total Sales / एकूण विक्री
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="success.main">
                      {stats ? apiHelpers.formatCurrency(stats.year_profit || 0) : '₹0'}
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                      Total Profit / एकूण नफा
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="info.main">
                      {stats?.year_profit && stats?.year_sales ? 
                        ((stats.year_profit / stats.year_sales) * 100).toFixed(1) : 0}%
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                      Profit Margin / नफा मार्जिन
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SimpleDashboard;