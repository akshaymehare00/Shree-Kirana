import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Visibility as ViewIcon } from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.getSales();
      setSales(response.data.results || response.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const getPaymentModeColor = (mode) => {
    switch (mode) {
      case 'CASH': return 'success';
      case 'UPI': return 'primary';
      case 'CARD': return 'info';
      case 'CREDIT': return 'warning';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 3 }}>
        Sales / विक्री
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Invoice No / बिल क्रमांक</TableCell>
                  <TableCell>Customer / ग्राहक</TableCell>
                  <TableCell>Date / दिनांक</TableCell>
                  <TableCell align="right">Amount / रक्कम</TableCell>
                  <TableCell align="center">Payment / पेमेंट</TableCell>
                  <TableCell align="center">Items / वस्तू</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>
                      <Typography variant="body1" fontWeight="medium">
                        {sale.invoice_no}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {sale.customer_name || 'Walk-in Customer'}
                    </TableCell>
                    <TableCell>{apiHelpers.formatDateTime(sale.date)}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold">
                        {apiHelpers.formatCurrency(sale.total_amount)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip 
                        label={sale.payment_mode} 
                        size="small" 
                        color={getPaymentModeColor(sale.payment_mode)}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={`${sale.items_count || 0} items`} size="small" />
                    </TableCell>
                  </TableRow>
                ))}
                {sales.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography color="textSecondary">
                        No sales found / कोणतीही विक्री सापडली नाही
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Sales;