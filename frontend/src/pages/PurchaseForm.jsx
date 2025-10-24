import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
} from '@mui/material';
import { ArrowBack as BackIcon } from '@mui/icons-material';

const PurchaseForm = () => {
  const navigate = useNavigate();

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate('/purchase')}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h4" component="h1" fontWeight="bold">
          New Purchase / नवीन खरेदी
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <Alert severity="info">
            Purchase form is under development. / खरेदी फॉर्म विकसित केला जात आहे.
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PurchaseForm;