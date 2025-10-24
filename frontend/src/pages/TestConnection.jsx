import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import { apiEndpoints } from '../services/api';

const TestConnection = () => {
  const [status, setStatus] = useState('testing');
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const runTests = async () => {
    setStatus('testing');
    setResults([]);
    setError(null);

    const tests = [
      {
        name: 'Backend Connection',
        test: () => fetch('http://localhost:8000/api/products/').then(r => r.json())
      },
      {
        name: 'Products API',
        test: () => apiEndpoints.getProducts()
      },
      {
        name: 'Categories API', 
        test: () => apiEndpoints.getCategories()
      },
      {
        name: 'Units API',
        test: () => apiEndpoints.getUnits()
      }
    ];

    const testResults = [];

    for (const test of tests) {
      try {
        const result = await test.test();
        testResults.push({
          name: test.name,
          status: 'success',
          data: result.data || result
        });
      } catch (err) {
        testResults.push({
          name: test.name,
          status: 'error',
          error: err.message
        });
      }
    }

    setResults(testResults);
    setStatus('complete');
  };

  useEffect(() => {
    runTests();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        System Connection Test
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              Connection Status: {status}
            </Typography>
            <Button variant="contained" onClick={runTests} disabled={status === 'testing'}>
              {status === 'testing' ? <CircularProgress size={20} /> : 'Retest'}
            </Button>
          </Box>

          {results.length > 0 && (
            <List>
              {results.map((result, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={result.name}
                    secondary={
                      result.status === 'success' 
                        ? `✅ Success - ${Array.isArray(result.data?.results) ? result.data.results.length : 'OK'} items`
                        : `❌ Error - ${result.error}`
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default TestConnection;