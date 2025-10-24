import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Alert,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  Receipt as ReceiptIcon,
  MonetizationOn as MoneyIcon,
  Calculate as CalculateIcon,
} from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const POS = () => {
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [invoiceDialog, setInvoiceDialog] = useState({ open: false, sale: null });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await apiEndpoints.getProducts();
      setProducts(response.data.results || response.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    }
  };

  const addToCart = () => {
    if (!selectedProduct) return;

    let finalQuantity = parseFloat(quantity) || 0;
    
    // If amount is provided, calculate quantity
    if (amountInput && selectedProduct.selling_price > 0) {
      finalQuantity = parseFloat(amountInput) / selectedProduct.selling_price;
    }

    if (finalQuantity <= 0) {
      setError('Please enter valid quantity or amount / कृपया वैध प्रमाण किंवा रक्कम प्रविष्ट करा');
      return;
    }

    if (finalQuantity > selectedProduct.available_quantity) {
      setError(`Insufficient stock. Available: ${selectedProduct.available_quantity} ${selectedProduct.unit_name}`);
      return;
    }

    const existingItem = cartItems.find(item => item.product.id === selectedProduct.id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + finalQuantity;
      if (newQuantity > selectedProduct.available_quantity) {
        setError(`Insufficient stock. Available: ${selectedProduct.available_quantity} ${selectedProduct.unit_name}`);
        return;
      }
      
      setCartItems(cartItems.map(item =>
        item.product.id === selectedProduct.id
          ? { ...item, quantity: newQuantity, total: newQuantity * selectedProduct.selling_price }
          : item
      ));
    } else {
      setCartItems([...cartItems, {
        product: selectedProduct,
        quantity: finalQuantity,
        unit: selectedProduct.unit_name,
        price: selectedProduct.selling_price,
        total: finalQuantity * selectedProduct.selling_price,
      }]);
    }

    // Reset inputs
    setSelectedProduct(null);
    setQuantity('');
    setAmountInput('');
    setError(null);
  };

  const updateCartItemQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(index);
      return;
    }

    const item = cartItems[index];
    if (newQuantity > item.product.available_quantity) {
      setError(`Insufficient stock. Available: ${item.product.available_quantity} ${item.unit}`);
      return;
    }

    const updatedItems = [...cartItems];
    updatedItems[index] = {
      ...item,
      quantity: newQuantity,
      total: newQuantity * item.price,
    };
    setCartItems(updatedItems);
    setError(null);
  };

  const removeFromCart = (index) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
    const discountAmount = (subtotal * discount) / 100;
    const total = subtotal - discountAmount;
    const totalProfit = cartItems.reduce((sum, item) => 
      sum + ((item.price - item.product.cost_price) * item.quantity), 0
    );

    return { subtotal, discountAmount, total, totalProfit };
  };

  const processSale = async () => {
    if (cartItems.length === 0) {
      setError('Cart is empty / कार्ट रिकामी आहे');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { total } = calculateTotals();
      const invoiceNo = apiHelpers.generateInvoiceNumber('SALE');

      const saleData = {
        invoice_no: invoiceNo,
        date: new Date().toISOString(),
        total_amount: total,
        payment_mode: paymentMode,
        discount_amount: (cartItems.reduce((sum, item) => sum + item.total, 0) * discount) / 100,
        customer_name: customerName || null,
        customer_phone: customerPhone || null,
        items: cartItems.map(item => ({
          product: item.product.id,
          quantity: item.quantity,
          unit: item.product.unit,
          selling_price_per_unit: item.price,
          discount: 0,
        }))
      };

      const response = await apiEndpoints.createSale(saleData);
      
      setSuccess('Sale completed successfully! / विक्री यशस्वीरित्या पूर्ण झाली!');
      setInvoiceDialog({ open: true, sale: response.data });
      
      // Reset form
      setCartItems([]);
      setCustomerName('');
      setCustomerPhone('');
      setDiscount(0);
      
      // Refresh products to update stock
      fetchProducts();
      
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const { subtotal, discountAmount, total, totalProfit } = calculateTotals();

  return (
    <Box>
      {/* Header */}
      <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 3 }}>
        POS / बिलिंग सिस्टम
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Product Selection */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Add Product / उत्पादन जोडा
              </Typography>
              
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={4}>
                  <Autocomplete
                    options={products}
                    getOptionLabel={(option) => option.name}
                    value={selectedProduct}
                    onChange={(_, newValue) => setSelectedProduct(newValue)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Product / उत्पादन"
                        placeholder="Search product..."
                        fullWidth
                      />
                    )}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <Box>
                          <Typography variant="body1">{option.name}</Typography>
                          <Typography variant="body2" color="textSecondary">
                            {apiHelpers.formatCurrency(option.selling_price)} | 
                            Stock: {option.available_quantity} {option.unit_name}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Quantity / प्रमाण"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    inputProps={{ step: 0.001, min: 0 }}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Amount / रक्कम"
                    type="number"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    InputProps={{
                      startAdornment: <MoneyIcon sx={{ mr: 1, color: 'action.active' }} />,
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={addToCart}
                    startIcon={<AddIcon />}
                    disabled={!selectedProduct}
                    size="large"
                  >
                    Add / जोडा
                  </Button>
                </Grid>
                
                {selectedProduct && (
                  <Grid item xs={12}>
                    <Chip
                      label={`${selectedProduct.name} - ${apiHelpers.formatCurrency(selectedProduct.selling_price)}/${selectedProduct.unit_name} - Stock: ${selectedProduct.available_quantity}`}
                      color="primary"
                      variant="outlined"
                    />
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>

          {/* Cart Items */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Cart Items / कार्ट आयटम ({cartItems.length})
              </Typography>
              
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product / उत्पादन</TableCell>
                      <TableCell align="center">Quantity / प्रमाण</TableCell>
                      <TableCell align="right">Price / किंमत</TableCell>
                      <TableCell align="right">Total / एकूण</TableCell>
                      <TableCell align="center">Actions / क्रिया</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {cartItems.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Typography variant="body1">{item.product.name}</Typography>
                          <Typography variant="body2" color="textSecondary">
                            {item.product.category_name}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <IconButton
                              size="small"
                              onClick={() => updateCartItemQuantity(index, item.quantity - 0.1)}
                            >
                              <RemoveIcon />
                            </IconButton>
                            <TextField
                              size="small"
                              value={item.quantity}
                              onChange={(e) => updateCartItemQuantity(index, parseFloat(e.target.value) || 0)}
                              inputProps={{ 
                                style: { textAlign: 'center', width: '80px' },
                                step: 0.001,
                                min: 0
                              }}
                              type="number"
                            />
                            <IconButton
                              size="small"
                              onClick={() => updateCartItemQuantity(index, item.quantity + 0.1)}
                            >
                              <AddIcon />
                            </IconButton>
                          </Box>
                          <Typography variant="caption" display="block" textAlign="center">
                            {item.unit}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {apiHelpers.formatCurrency(item.price)}
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body1" fontWeight="bold">
                            {apiHelpers.formatCurrency(item.total)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => removeFromCart(index)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                    
                    {cartItems.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                          <Typography color="textSecondary">
                            Cart is empty / कार्ट रिकामी आहे
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Billing Summary */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Bill Summary / बिल सारांश
              </Typography>
              
              {/* Customer Details */}
              <Box sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  label="Customer Name / ग्राहक नाव"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <TextField
                  fullWidth
                  label="Phone / फोन"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  sx={{ mb: 2 }}
                />
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Payment Mode / पेमेंट मोड</InputLabel>
                  <Select
                    value={paymentMode}
                    label="Payment Mode / पेमेंट मोड"
                    onChange={(e) => setPaymentMode(e.target.value)}
                  >
                    <MenuItem value="CASH">Cash / रोख</MenuItem>
                    <MenuItem value="UPI">UPI / युपीआय</MenuItem>
                    <MenuItem value="CARD">Card / कार्ड</MenuItem>
                    <MenuItem value="CREDIT">Credit / उधार</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  fullWidth
                  label="Discount % / सूट %"
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  inputProps={{ min: 0, max: 100, step: 0.1 }}
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Bill Calculation */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography>Subtotal / उप-एकूण:</Typography>
                  <Typography>{apiHelpers.formatCurrency(subtotal)}</Typography>
                </Box>
                
                {discount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography color="error">Discount ({discount}%):</Typography>
                    <Typography color="error">-{apiHelpers.formatCurrency(discountAmount)}</Typography>
                  </Box>
                )}
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" fontWeight="bold">Total / एकूण:</Typography>
                  <Typography variant="h6" fontWeight="bold" color="primary">
                    {apiHelpers.formatCurrency(total)}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="success.main">Profit / नफा:</Typography>
                  <Typography variant="body2" color="success.main">
                    {apiHelpers.formatCurrency(totalProfit)}
                  </Typography>
                </Box>
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={processSale}
                disabled={cartItems.length === 0 || loading}
                startIcon={<ReceiptIcon />}
                sx={{ mb: 2 }}
              >
                {loading ? 'Processing...' : 'Complete Sale / विक्री पूर्ण करा'}
              </Button>
              
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setCartItems([])}
                disabled={cartItems.length === 0}
              >
                Clear Cart / कार्ट साफ करा
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Invoice Dialog */}
      <Dialog
        open={invoiceDialog.open}
        onClose={() => setInvoiceDialog({ open: false, sale: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ReceiptIcon sx={{ mr: 1 }} />
            Invoice Generated / बिल तयार झाले
          </Box>
        </DialogTitle>
        <DialogContent>
          {invoiceDialog.sale && (
            <Box>
              <Typography variant="h6" align="center" sx={{ mb: 2 }}>
                श्री किराणा स्टोअर
              </Typography>
              <Typography align="center" sx={{ mb: 3 }}>
                Invoice No: {invoiceDialog.sale.invoice_no}
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography><strong>Date:</strong> {apiHelpers.formatDateTime(invoiceDialog.sale.date)}</Typography>
                {invoiceDialog.sale.customer_name && (
                  <Typography><strong>Customer:</strong> {invoiceDialog.sale.customer_name}</Typography>
                )}
                <Typography><strong>Payment:</strong> {invoiceDialog.sale.payment_mode}</Typography>
              </Box>
              
              <Typography variant="h6" align="center" color="primary">
                Total Amount: {apiHelpers.formatCurrency(invoiceDialog.sale.total_amount)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInvoiceDialog({ open: false, sale: null })}>
            Close / बंद करा
          </Button>
          <Button variant="contained" startIcon={<PrintIcon />}>
            Print / प्रिंट करा
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default POS;