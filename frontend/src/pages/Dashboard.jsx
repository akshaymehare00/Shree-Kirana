import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Alert,
  CircularProgress,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Inventory,
  Warning,
  Schedule,
  People,
  Refresh,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { apiEndpoints, apiHelpers } from '../services/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [expiringProducts, setExpiringProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartPeriod, setChartPeriod] = useState('daily');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all dashboard data in parallel
      const [statsRes, chartRes, lowStockRes, expiringRes] = await Promise.all([
        apiEndpoints.dashboardStats(),
        apiEndpoints.salesChartData(chartPeriod),
        apiEndpoints.getLowStockProducts(),
        apiEndpoints.getExpiringProducts(),
      ]);

      setStats(statsRes.data);
      setChartData(chartRes.data);
      setLowStockProducts(lowStockRes.data);
      setExpiringProducts(expiringRes.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [chartPeriod]);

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

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
        <IconButton onClick={fetchDashboardData} size="small" sx={{ ml: 1 }}>
          <Refresh />
        </IconButton>
      </Alert>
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

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today Sales / आजची विक्री"
            value={apiHelpers.formatCurrency(stats?.today_sales || 0)}
            icon={<TrendingUp sx={{ fontSize: 40 }} />}
            color="success"
            subtitle={`Profit: ${apiHelpers.formatCurrency(stats?.today_profit || 0)}`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Monthly Sales / मासिक विक्री"
            value={apiHelpers.formatCurrency(stats?.month_sales || 0)}
            icon={<TrendingUp sx={{ fontSize: 40 }} />}
            color="primary"
            subtitle={`Profit: ${apiHelpers.formatCurrency(stats?.month_profit || 0)}`}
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

      {/* Charts and Alerts */}
      <Grid container spacing={3}>
        {/* Sales Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  Sales Trend / विक्री ट्रेंड
                </Typography>
                <Box>
                  {['daily', 'monthly', 'yearly'].map((period) => (
                    <Chip
                      key={period}
                      label={period.charAt(0).toUpperCase() + period.slice(1)}
                      onClick={() => setChartPeriod(period)}
                      color={chartPeriod === period ? 'primary' : 'default'}
                      sx={{ mr: 1 }}
                    />
                  ))}
                </Box>
              </Box>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      apiHelpers.formatCurrency(value), 
                      name === 'sales' ? 'Sales' : 'Profit'
                    ]}
                  />
                  <Line type="monotone" dataKey="sales" stroke="#2e7d32" strokeWidth={2} />
                  <Line type="monotone" dataKey="profit" stroke="#ff6f00" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Alerts */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            {/* Low Stock Alert */}
            <Grid item xs={12}>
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
                          <TrendingDown color="warning" />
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
            <Grid item xs={12}>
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
        </Grid>
      </Grid>

      {/* Yearly Comparison */}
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
                      {apiHelpers.formatCurrency(stats?.year_sales || 0)}
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                      Total Sales / एकूण विक्री
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="success.main">
                      {apiHelpers.formatCurrency(stats?.year_profit || 0)}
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

export default Dashboard;