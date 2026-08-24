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

    // 2. Seed Employees with updated names (Alok & Krish Patel)
    const hashedPassword = await bcrypt.hash('password123', 10);

    let emp1 = await Employee.findOne({ email: 'alok@techsolutions.com' });
    if (!emp1) {
      emp1 = await Employee.create({
        name: 'Alok',
        email: 'alok@techsolutions.com',
        password: hashedPassword,
        department: 'Engineering',
        designation: 'Software Engineer',
        leaveBalance: 16,
        role: 'employee',
      });
    } else {
      emp1.name = 'Alok';
      await emp1.save();
    }

    // Also support fallback john@techsolutions.com mapped to Alok
    let john = await Employee.findOne({ email: 'john@techsolutions.com' });
    if (john) {
      john.name = 'Alok';
      await john.save();
    }

    let hr1 = await Employee.findOne({ email: 'krish@techsolutions.com' });
    if (!hr1) {
      hr1 = await Employee.create({
        name: 'Krish Patel',
        email: 'krish@techsolutions.com',
        password: hashedPassword,
        department: 'Human Resources',
        designation: 'HR Lead',
        leaveBalance: 20,
        role: 'hr',
      });
    } else {
      hr1.name = 'Krish Patel';
      await hr1.save();
    }

    // Also support fallback hr@techsolutions.com mapped to Krish Patel
    let hrOld = await Employee.findOne({ email: 'hr@techsolutions.com' });
    if (hrOld) {
      hrOld.name = 'Krish Patel';
      await hrOld.save();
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
      }
    }
  } catch (error) {
    console.error('Seed Data Error:', error.message);
  }
};

module.exports = seedData;
