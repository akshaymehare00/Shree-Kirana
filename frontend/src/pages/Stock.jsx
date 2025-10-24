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
  Chip,
  Alert,
  CircularProgress,
  TextField,
  InputAdornment,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Warning as WarningIcon,
  TrendingDown as LowStockIcon,
  Schedule as ExpiryIcon,
  Edit as EditIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const Stock = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [adjustDialog, setAdjustDialog] = useState({ open: false, product: null });
  const [adjustQuantity, setAdjustQuantity] = useState('');
  const [adjustNote, setAdjustNote] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.getProducts();
      setProducts(response.data.results || response.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleStockAdjustment = async () => {
    try {
      const quantity = parseFloat(adjustQuantity);
      if (isNaN(quantity) || quantity === 0) {
        setError('Please enter a valid quantity');
        return;
      }

      await apiEndpoints.adjustStock(adjustDialog.product.id, {
        quantity_change: quantity,
        note: adjustNote
      });

      setAdjustDialog({ open: false, product: null });
      setAdjustQuantity('');
      setAdjustNote('');
      fetchProducts(); // Refresh the list
    } catch (err) {
      setError(apiHelpers.handleError(err));
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStockStatus = (product) => {
    if (product.available_quantity <= 0) {
      return { label: 'Out of Stock', color: 'error', icon: <WarningIcon /> };
    } else if (product.is_low_stock) {
      return { label: 'Low Stock', color: 'warning', icon: <LowStockIcon /> };
    } else {
      return { label: 'In Stock', color: 'success', icon: null };
    }
  };

  const isExpiringSoon = (expiryDate) => {
    if (!expiryDate) return false;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays >= 0;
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
          Stock Management / स्टॉक व्यवस्थापन
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/products/new')}
          size="large"
        >
          Add Product / उत्पादन जोडा
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search products... / उत्पादने शोधा..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="textSecondary">
                Total Products: {filteredProducts.length}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Stock Table */}
      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product / उत्पादन</TableCell>
                  <TableCell>Category / श्रेणी</TableCell>
                  <TableCell align="center">Current Stock / सध्याचा स्टॉक</TableCell>
                  <TableCell align="center">Reorder Level / पुन्हा ऑर्डर</TableCell>
                  <TableCell align="center">Status / स्थिती</TableCell>
                  <TableCell align="center">Expiry / समाप्ती</TableCell>
                  <TableCell align="center">Actions / क्रिया</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((product) => {
                  const stockStatus = getStockStatus(product);
                  const expiringSoon = isExpiringSoon(product.expiry_date);
                  
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Typography variant="body1" fontWeight="medium">
                          {product.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {apiHelpers.formatCurrency(product.selling_price)} per {product.unit_name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={product.category_name} 
                          size="small" 
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography 
                          variant="body1" 
                          fontWeight="bold"
                          color={stockStatus.color}
                        >
                          {product.available_quantity} {product.unit_name}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2">
                          {product.reorder_level} {product.unit_name}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={stockStatus.label}
                          color={stockStatus.color}
                          size="small"
                          icon={stockStatus.icon}
                        />
                      </TableCell>
                      <TableCell align="center">
                        {product.expiry_date ? (
                          <Box>
                            <Typography 
                              variant="body2"
                              color={expiringSoon ? 'error' : 'textSecondary'}
                            >
                              {apiHelpers.formatDate(product.expiry_date)}
                            </Typography>
                            {expiringSoon && (
                              <Chip
                                label="Expiring Soon"
                                color="error"
                                size="small"
                                icon={<ExpiryIcon />}
                              />
                            )}
                          </Box>
                        ) : (
                          <Typography variant="body2" color="textSecondary">
                            No Expiry
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<EditIcon />}
                          onClick={() => setAdjustDialog({ open: true, product })}
                        >
                          Adjust
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Stock Adjustment Dialog */}
      <Dialog
        open={adjustDialog.open}
        onClose={() => setAdjustDialog({ open: false, product: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Adjust Stock / स्टॉक समायोजित करा
        </DialogTitle>
        <DialogContent>
          {adjustDialog.product && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {adjustDialog.product.name}
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                Current Stock: {adjustDialog.product.available_quantity} {adjustDialog.product.unit_name}
              </Typography>
              
              <TextField
                fullWidth
                label="Quantity Change / प्रमाण बदल"
                type="number"
                value={adjustQuantity}
                onChange={(e) => setAdjustQuantity(e.target.value)}
                helperText="Use positive numbers to add stock, negative to reduce"
                sx={{ mb: 2 }}
                inputProps={{ step: 0.001 }}
              />
              
              <TextField
                fullWidth
                label="Note / टीप"
                multiline
                rows={3}
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder="Reason for adjustment..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAdjustDialog({ open: false, product: null })}>
            Cancel / रद्द करा
          </Button>
          <Button 
            onClick={handleStockAdjustment}
            variant="contained"
            disabled={!adjustQuantity}
          >
            Adjust Stock / स्टॉक समायोजित करा
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Stock;