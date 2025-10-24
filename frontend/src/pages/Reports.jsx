import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
} from '@mui/material';

const Reports = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 3 }}>
        Reports / अहवाल
      </Typography>

      <Card>
        <CardContent>
          <Alert severity="info">
            Reports page is under development. / अहवाल पृष्ठ विकसित केले जात आहे.
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Reports;