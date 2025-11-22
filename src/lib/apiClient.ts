// Save this file in: Client/src/lib/apiClient.ts

import axios from 'axios';

// Create a new instance of axios with a custom configuration
const apiClient = axios.create({
  // This is the base URL of our Spring Boot backend.
  // All requests made with this client will automatically go to this address.
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;