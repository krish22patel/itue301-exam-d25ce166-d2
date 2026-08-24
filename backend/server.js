const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const seedData = require('./utils/seedData');

// Load environment variables
dotenv.config();

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Task 3: Custom requestLogger applied globally
app.use(requestLogger);

// Connect Database and Seed Initial Data
connectDB().then(() => {
  seedData();
});

// API Routes
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/leave-types', require('./routes/leaveTypeRoutes'));
app.use('/api/v1/leaves', require('./routes/leaveRoutes'));

// Root endpoint for status check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'ITUE301 Set C - Employee Leave Management System API',
    endpoints: {
      login: 'POST /api/v1/auth/login',
      leaveTypes: 'GET /api/v1/leave-types',
      applyLeave: 'POST /api/v1/leaves',
      myLeaves: 'GET /api/v1/leaves/my',
      updateStatus: 'PATCH /api/v1/leaves/:id/status',
    },
  });
});

// Task 3: Global error-handling middleware as the LAST middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
