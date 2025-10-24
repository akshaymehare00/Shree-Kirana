import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Button,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add as AddIcon, Visibility as ViewIcon } from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const Purchase = () => {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.getPurchases();
      setPurchases(response.data.results || response.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Purchase / खरेदी
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/purchase/new')}
          size="large"
        >
          New Purchase / नवीन खरेदी
        </Button>
      </Box>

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
                  <TableCell>Supplier / पुरवठादार</TableCell>
                  <TableCell>Date / दिनांक</TableCell>
                  <TableCell align="right">Amount / रक्कम</TableCell>
                  <TableCell align="center">Items / वस्तू</TableCell>
                  <TableCell align="center">Actions / क्रिया</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {purchases.map((purchase) => (
                  <TableRow key={purchase.id}>
                    <TableCell>
                      <Typography variant="body1" fontWeight="medium">
                        {purchase.invoice_no}
                      </Typography>
                    </TableCell>
                    <TableCell>{purchase.supplier_name}</TableCell>
                    <TableCell>{apiHelpers.formatDate(purchase.date)}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body1" fontWeight="bold">
                        {apiHelpers.formatCurrency(purchase.total_amount)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={`${purchase.items_count || 0} items`} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ViewIcon />}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {purchases.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography color="textSecondary">
                        No purchases found / कोणतीही खरेदी सापडली नाही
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

export default Purchase;