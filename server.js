const express = require('express');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();

// Importing middleware and routes
const allowedOrigins = require('./config/allowedOrigins');
const errorHandler = require('./middlewares/errorHandler');
const { notFound } = require('./middlewares/notFoundHandler');
const routes = require('./routes/index');

// Initializing Express app
const app = express();
const Port = process.env.PORT || 3500;

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(bodyParser.json());
app.use(cookieParser());

//file upload directory
const uploadFileDir = process.env.UPLOAD_FILE_DIR;
app.use('/uploads', express.static(uploadFileDir));

// cors - allow all origins
app.use(cors({
  origin: true, // Allow all origins
  credentials: true
}));

// Routes
app.get('/', (req, res) => {
  res.status(200).json({ message: 'HELLO' });
});

app.use('/api/v1/', routes); // API routes

// Error handling middleware
app.use(notFound); // Not found handler
app.use(errorHandler); // Error handler

// Start server
app.listen(Port, () => {
  console.log(`Server running on port ${Port}`);
});
