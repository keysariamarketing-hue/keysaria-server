const express = require('express');
const {
    getDashboardData,
} = require('../../../controller/admin/salesReport/salesReportConntroller');

const router = express.Router();

// Define route for generating sales report
router.get('/', getDashboardData);

module.exports = router;
