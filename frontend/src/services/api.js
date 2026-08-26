import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // System Health
  checkHealth: async () => {
    const res = await client.get('/health');
    return res.data;
  },

  // Overview KPIs
  getOverview: async () => {
    const res = await client.get('/analytics/overview');
    return res.data;
  },

  // Churn Summary (SQL window functions)
  getChurnSummary: async () => {
    const res = await client.get('/analytics/churn-summary');
    return res.data;
  },

  // At-Risk Customers
  getAtRisk: async (threshold = 0.60, limit = 50) => {
    const res = await client.get('/analytics/at-risk', {
      params: { threshold, limit },
    });
    return res.data;
  },

  // Churn Drivers / Feature Importances
  getDrivers: async () => {
    const res = await client.get('/analytics/drivers');
    return res.data;
  },

  // Model Evaluation & Comparison Metrics
  getModelMetrics: async () => {
    const res = await client.get('/analytics/model-metrics');
    return res.data;
  },

  // Paginated & Filtered Customers Directory
  getCustomers: async (params = {}) => {
    const res = await client.get('/customers', { params });
    return res.data;
  },

  // Single Customer Detailed Dossier
  getCustomerDetail: async (customerId) => {
    const res = await client.get(`/customers/${customerId}`);
    return res.data;
  },

  // Real-time Churn Prediction
  predictChurn: async (customerData) => {
    const res = await client.post('/predict', customerData);
    return res.data;
  },
};

export default api;
