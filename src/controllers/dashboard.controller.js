const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const dashboardService = require('../services/dashboardService');

exports.getDashboard = catchAsync(async (req, res) => {
  const data = await dashboardService.getDashboardData();
  success(res, data, 'Dashboard data fetched');
});
