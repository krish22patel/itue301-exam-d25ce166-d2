const mongoose = require('mongoose');

const leaveTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Leave type name is required'],
      enum: {
        values: ['Casual', 'Sick', 'Earned', 'CompOff'],
        message: 'Leave type name must be Casual, Sick, Earned, or CompOff',
      },
      unique: true,
      trim: true,
    },
    maxDaysPerYear: {
      type: Number,
      required: [true, 'maxDaysPerYear is required'],
      min: [1, 'maxDaysPerYear must be at least 1'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('LeaveType', leaveTypeSchema);
