const LeaveType = require('../models/LeaveType');

exports.getLeaveTypes = async (req, res, next) => {
  try {
    const leaveTypes = await LeaveType.find({});
    res.status(200).json({
      success: true,
      count: leaveTypes.length,
      data: leaveTypes,
    });
  } catch (error) {
    next(error);
  }
};
