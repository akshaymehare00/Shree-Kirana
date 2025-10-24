import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    cost_price: '',
    selling_price: '',
    unit: '',
    available_quantity: '',
    reorder_level: '',
    expiry_date: '',
    is_weighted: false,
    barcode: '',
  });

  const [categories, setCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
    if (isEdit) {
      fetchProduct();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const [categoriesRes, unitsRes] = await Promise.all([
        apiEndpoints.getCategories(),
        apiEndpoints.getUnits(),
      ]);
      setCategories(categoriesRes.data.results || categoriesRes.data);
      setUnits(unitsRes.data.results || unitsRes.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.getProduct(id);
      const product = response.data;
      setFormData({
        name: product.name,
        category: product.category,
        cost_price: product.cost_price,
        selling_price: product.selling_price,
        unit: product.unit,
        available_quantity: product.available_quantity,
        reorder_level: product.reorder_level,
        expiry_date: product.expiry_date || '',
        is_weighted: product.is_weighted,
        barcode: product.barcode || '',
      });
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const submitData = { ...formData };
      if (!submitData.expiry_date) {
        delete submitData.expiry_date;
      }

      if (isEdit) {
        await apiEndpoints.updateProduct(id, submitData);
      } else {
        await apiEndpoints.createProduct(submitData);
      }

      navigate('/products');
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/products')}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h4" component="h1" fontWeight="bold">
          {isEdit ? 'Edit Product / उत्पादन संपादित करा' : 'Add Product / उत्पादन जोडा'}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Product Name / वस्तूचे नाव"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Category / श्रेणी</InputLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    label="Category / श्रेणी"
                    onChange={handleChange}
                  >
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Cost Price / खरेदी किंमत"
                  name="cost_price"
                  type="number"
                  value={formData.cost_price}
                  onChange={handleChange}
                  required
                  inputProps={{ step: 0.01, min: 0 }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Selling Price / विक्री किंमत"
                  name="selling_price"
                  type="number"
                  value={formData.selling_price}
                  onChange={handleChange}
                  required
                  inputProps={{ step: 0.01, min: 0 }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Unit / युनिट</InputLabel>
                  <Select
                    name="unit"
                    value={formData.unit}
                    label="Unit / युनिट"
                    onChange={handleChange}
                  >
                    {units.map((unit) => (
                      <MenuItem key={unit.id} value={unit.id}>
                        {unit.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Available Quantity / उपलब्ध प्रमाण"
                  name="available_quantity"
                  type="number"
                  value={formData.available_quantity}
                  onChange={handleChange}
                  required
                  inputProps={{ step: 0.001, min: 0 }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Reorder Level / पुन्हा ऑर्डर पातळी"
                  name="reorder_level"
                  type="number"
                  value={formData.reorder_level}
                  onChange={handleChange}
                  inputProps={{ step: 0.001, min: 0 }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Expiry Date / समाप्ती दिनांक"
                  name="expiry_date"
                  type="date"
                  value={formData.expiry_date}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Barcode (Optional)"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleChange}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.is_weighted}
                      onChange={handleChange}
                      name="is_weighted"
                    />
                  }
                  label="Is Weighted Item / वजनाने विकले जाणारे"
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/products')}
                    disabled={loading}
                  >
                    Cancel / रद्द करा
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : (isEdit ? 'Update / अपडेट करा' : 'Save / जतन करा')}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ProductForm;