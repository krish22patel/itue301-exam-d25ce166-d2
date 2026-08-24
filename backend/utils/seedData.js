const Employee = require('../models/Employee');
const LeaveType = require('../models/LeaveType');
const LeaveRequest = require('../models/LeaveRequest');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    // 1. Seed LeaveTypes if missing
    const leaveTypesCount = await LeaveType.countDocuments();
    if (leaveTypesCount === 0) {
      const defaultTypes = [
        { name: 'Casual', maxDaysPerYear: 12 },
        { name: 'Sick', maxDaysPerYear: 10 },
        { name: 'Earned', maxDaysPerYear: 15 },
        { name: 'CompOff', maxDaysPerYear: 8 },
      ];
      await LeaveType.insertMany(defaultTypes);
      console.log('Seed: Default LeaveTypes created.');
    }

    // 2. Seed Employees if missing
    const employeesCount = await Employee.countDocuments();
    let emp1, hr1;
    if (employeesCount === 0) {
      const hashedPassword = await bcrypt.hash('password123', 10);

      emp1 = await Employee.create({
        name: 'John Doe',
        email: 'john@techsolutions.com',
        password: hashedPassword,
        department: 'Engineering',
        designation: 'Senior Frontend Developer',
        leaveBalance: 16,
        role: 'employee',
      });

      hr1 = await Employee.create({
        name: 'Sarah Jenkins',
        email: 'hr@techsolutions.com',
        password: hashedPassword,
        department: 'Human Resources',
        designation: 'HR Lead',
        leaveBalance: 20,
        role: 'hr',
      });

      console.log('Seed: Demo employees created (john@techsolutions.com & hr@techsolutions.com).');
    } else {
      emp1 = await Employee.findOne({ email: 'john@techsolutions.com' });
      hr1 = await Employee.findOne({ email: 'hr@techsolutions.com' });
    }

    // 3. Seed Sample Leave Requests if missing
    const requestsCount = await LeaveRequest.countDocuments();
    if (requestsCount === 0 && emp1) {
      const casualType = await LeaveType.findOne({ name: 'Casual' });
      const sickType = await LeaveType.findOne({ name: 'Sick' });
      const earnedType = await LeaveType.findOne({ name: 'Earned' });

      if (casualType && sickType) {
        await LeaveRequest.create([
          {
            employeeId: emp1._id,
            leaveTypeId: casualType._id,
            fromDate: new Date('2026-09-01'),
            toDate: new Date('2026-09-03'),
            days: 2,
            reason: 'Attending family function',
            status: 'approved',
          },
          {
            employeeId: emp1._id,
            leaveTypeId: sickType._id,
            fromDate: new Date('2026-09-10'),
            toDate: new Date('2026-09-11'),
            days: 2,
            reason: 'Medical checkup and recovery',
            status: 'pending',
          },
          {
            employeeId: emp1._id,
            leaveTypeId: earnedType ? earnedType._id : casualType._id,
            fromDate: new Date('2026-08-01'),
            toDate: new Date('2026-08-05'),
            days: 4,
            reason: 'Personal vacation',
            status: 'rejected',
          },
        ]);
        console.log('Seed: Demo LeaveRequests created.');
      }
    }
  } catch (error) {
    console.error('Seed Data Error:', error.message);
  }
};

module.exports = seedData;
