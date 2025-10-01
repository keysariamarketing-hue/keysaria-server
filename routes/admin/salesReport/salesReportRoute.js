const express = require('express');
const {
  getSalesReport,
} = require('../../../controller/admin/salesReport/salesReportConntroller');

const router = express.Router();

// Define route for generating sales report
router.get('/sales-report', getSalesReport);

module.exports = router;
