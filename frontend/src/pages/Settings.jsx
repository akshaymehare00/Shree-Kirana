import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Alert,
} from '@mui/material';

const Settings = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 3 }}>
        Settings / सेटिंग्ज
      </Typography>

      <Card>
        <CardContent>
          <Alert severity="info">
            Settings page is under development. / सेटिंग्ज पृष्ठ विकसित केले जात आहे.
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;