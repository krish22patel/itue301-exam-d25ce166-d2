const LeaveRequest = require('../models/LeaveRequest');
const Employee = require('../models/Employee');
const LeaveType = require('../models/LeaveType');

// Apply for leave (POST /api/v1/leaves)
exports.applyLeave = async (req, res, next) => {
  try {
    const { leaveTypeId, fromDate, toDate, days, reason } = req.body;
    const employeeId = req.employee.id;

    if (!leaveTypeId || !fromDate || !toDate || !days) {
      return res.status(400).json({
        success: false,
        message: 'Please provide leaveTypeId, fromDate, toDate, and days',
      });
    }

    const numericDays = Number(days);
    if (isNaN(numericDays) || numericDays <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Days must be a positive number',
      });
    }

    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    // Task 5 validation: validate days <= employee.leaveBalance
    if (numericDays > employee.leaveBalance) {
      return res.status(400).json({
        success: false,
        message: `Insufficient leave balance. You requested ${numericDays} days, but only have ${employee.leaveBalance} days remaining.`,
      });
    }

    // Validate leaveTypeId exists
    const leaveTypeExists = await LeaveType.findById(leaveTypeId);
    if (!leaveTypeExists) {
      return res.status(404).json({
        success: false,
        message: 'Invalid LeaveType ID',
      });
    }

    // Create Leave Request
    const leaveRequest = await LeaveRequest.create({
      employeeId,
      leaveTypeId,
      fromDate,
      toDate,
      days: numericDays,
      reason: reason || '',
      status: 'pending',
    });

    // Deduct leave balance
    employee.leaveBalance -= numericDays;
    await employee.save();

    const populatedRequest = await LeaveRequest.findById(leaveRequest._id)
      .populate('leaveTypeId', 'name maxDaysPerYear')
      .populate('employeeId', 'name email department designation');

    res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully',
      data: populatedRequest,
      remainingBalance: employee.leaveBalance,
    });
  } catch (error) {
    next(error);
  }
};

// Get current employee's own requests (GET /api/v1/leaves/my)
exports.getMyLeaves = async (req, res, next) => {
  try {
    const employeeId = req.employee.id;

    // Task 5 requirement: must use .populate('leaveTypeId', 'name maxDaysPerYear')
    const leaves = await LeaveRequest.find({ employeeId })
      .populate('leaveTypeId', 'name maxDaysPerYear')
      .sort({ createdAt: -1 });

    const employee = await Employee.findById(employeeId).select('-password');

    res.status(200).json({
      success: true,
      count: leaves.length,
      leaveBalance: employee ? employee.leaveBalance : 0,
      employee,
      data: leaves,
    });
  } catch (error) {
    next(error);
  }
};

// Update leave request status (PATCH /api/v1/leaves/:id/status)
exports.updateLeaveStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Task 3 requirement: accept only 'approved' | 'rejected'
    const ALLOWED = ['approved', 'rejected'];
    if (!status || !ALLOWED.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value. Allowed status values are 'approved' or 'rejected'.",
      });
    }

    const leaveRequest = await LeaveRequest.findById(id);
    if (!leaveRequest) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found',
      });
    }

    // If status changes to rejected, refund the deducted days
    if (status === 'rejected' && leaveRequest.status !== 'rejected') {
      const employee = await Employee.findById(leaveRequest.employeeId);
      if (employee) {
        employee.leaveBalance += leaveRequest.days;
        await employee.save();
      }
    }

    leaveRequest.status = status;
    await leaveRequest.save();

    const updatedRequest = await LeaveRequest.findById(id)
      .populate('leaveTypeId', 'name maxDaysPerYear')
      .populate('employeeId', 'name email department designation');

    res.status(200).json({
      success: true,
      message: `Leave request status updated to ${status}`,
      data: updatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

// Get all leave requests for HR Panel (GET /api/v1/leaves/all)
exports.getAllLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveRequest.find({})
      .populate('leaveTypeId', 'name maxDaysPerYear')
      .populate('employeeId', 'name email department designation leaveBalance')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leaves.length,
      data: leaves,
    });
  } catch (error) {
    next(error);
  }
};
