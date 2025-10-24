import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Avatar,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Category as CategoryIcon,
} from '@mui/icons-material';
import { apiEndpoints, apiHelpers } from '../services/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dialog, setDialog] = useState({ open: false, category: null, isEdit: false });
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await apiEndpoints.getCategories();
      setCategories(response.data.results || response.data);
    } catch (err) {
      setError(apiHelpers.handleError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (dialog.isEdit) {
        await apiEndpoints.updateCategory(dialog.category.id, formData);
      } else {
        await apiEndpoints.createCategory(formData);
      }
      
      setDialog({ open: false, category: null, isEdit: false });
      setFormData({ name: '', description: '' });
      fetchCategories();
    } catch (err) {
      setError(apiHelpers.handleError(err));
    }
  };

  const handleDelete = async (category) => {
    if (window.confirm(`Are you sure you want to delete "${category.name}"?`)) {
      try {
        await apiEndpoints.deleteCategory(category.id);
        fetchCategories();
      } catch (err) {
        setError(apiHelpers.handleError(err));
      }
    }
  };

  const openDialog = (category = null) => {
    setDialog({ 
      open: true, 
      category, 
      isEdit: Boolean(category) 
    });
    setFormData(category ? {
      name: category.name,
      description: category.description || ''
    } : { name: '', description: '' });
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
          Categories / श्रेणी
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => openDialog()}
          size="large"
        >
          Add Category / श्रेणी जोडा
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {categories.map((category) => (
          <Grid item xs={12} sm={6} md={4} key={category.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                    <CategoryIcon />
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h6">{category.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {category.products_count || 0} products
                    </Typography>
                  </Box>
                </Box>
                
                {category.description && (
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {category.description}
                  </Typography>
                )}
                
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => openDialog(category)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(category)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog
        open={dialog.open}
        onClose={() => setDialog({ open: false, category: null, isEdit: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {dialog.isEdit ? 'Edit Category / श्रेणी संपादित करा' : 'Add Category / श्रेणी जोडा'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Category Name / श्रेणीचे नाव"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
            required
          />
          <TextField
            fullWidth
            label="Description / वर्णन"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog({ open: false, category: null, isEdit: false })}>
            Cancel / रद्द करा
          </Button>
          <Button onClick={handleSave} variant="contained" disabled={!formData.name}>
            {dialog.isEdit ? 'Update / अपडेट करा' : 'Save / जतन करा'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Categories;