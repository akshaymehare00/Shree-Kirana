import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Chip,
  Avatar,
  IconButton,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warning as WarningIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const Products = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, product: null });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching products and categories...');
      
      const [productsRes, categoriesRes] = await Promise.all([
        apiEndpoints.getProducts(),
        apiEndpoints.getCategories(),
      ]);
      
      console.log('Products response:', productsRes.data);
      console.log('Categories response:', categoriesRes.data);
      
      setProducts(productsRes.data.results || productsRes.data || []);
      setCategories(categoriesRes.data.results || categoriesRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteProduct = async (product) => {
    try {
      await apiEndpoints.deleteProduct(product.id);
      setProducts(products.filter(p => p.id !== product.id));
      setDeleteDialog({ open: false, product: null });
    } catch (err) {
      setError(apiHelpers.handleError(err));
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const ProductCard = ({ product }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" component="h3" sx={{ mb: 1, fontSize: '1.1rem' }}>
              {product.name}
            </Typography>
            <Chip 
              label={product.category_name} 
              size="small" 
              color="primary" 
              variant="outlined"
              sx={{ mb: 1 }}
            />
          </Box>
          <Avatar
            src={product.image}
            sx={{ width: 60, height: 60, bgcolor: 'grey.200' }}
          >
            <InventoryIcon />
          </Avatar>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="textSecondary">
            Cost Price / खरेदी किंमत: {apiHelpers.formatCurrency(product.cost_price)}
          </Typography>
          <Typography variant="body1" fontWeight="bold" color="primary">
            Selling Price / विक्री किंमत: {apiHelpers.formatCurrency(product.selling_price)}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Stock / स्टॉक
            </Typography>
            <Typography 
              variant="body1" 
              fontWeight="bold"
              color={product.is_low_stock ? 'error' : 'success'}
            >
              {product.available_quantity} {product.unit_name}
              {product.is_low_stock && <WarningIcon sx={{ ml: 0.5, fontSize: 16 }} />}
            </Typography>
          </Box>
          <Box>
            <Typography variant="body2" color="textSecondary">
              Profit / नफा
            </Typography>
            <Typography variant="body1" fontWeight="bold" color="success.main">
              {apiHelpers.formatCurrency(product.selling_price - product.cost_price)}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <IconButton 
            size="small" 
            color="primary"
            onClick={() => navigate(`/products/edit/${product.id}`)}
          >
            <EditIcon />
          </IconButton>
          <IconButton 
            size="small" 
            color="error"
            onClick={() => setDeleteDialog({ open: true, product })}
          >
            <DeleteIcon />
          </IconButton>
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
          Products / उत्पादने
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

      {/* Filters */}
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
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Category / श्रेणी</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Category / श्रेणी"
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <MenuItem value="">All Categories / सर्व श्रेणी</MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="body2" color="textSecondary">
                Total: {filteredProducts.length} products
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Products Grid */}
      <Grid container spacing={3}>
        {filteredProducts.map((product) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
            <ProductCard product={product} />
          </Grid>
        ))}
      </Grid>

      {filteredProducts.length === 0 && !loading && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <InventoryIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h6" color="textSecondary">
            No products found / कोणतेही उत्पादन सापडले नाही
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/products/new')}
            sx={{ mt: 2 }}
          >
            Add First Product / पहिले उत्पादन जोडा
          </Button>
        </Box>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, product: null })}
      >
        <DialogTitle>
          Delete Product / उत्पादन हटवा
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{deleteDialog.product?.name}"? This action cannot be undone.
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            तुम्हाला खात्री आहे की तुम्ही हे उत्पादन हटवू इच्छिता? ही क्रिया पूर्ववत केली जाऊ शकत नाही.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, product: null })}>
            Cancel / रद्द करा
          </Button>
          <Button 
            onClick={() => handleDeleteProduct(deleteDialog.product)} 
            color="error"
            variant="contained"
          >
            Delete / हटवा
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Products;