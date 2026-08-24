const Employee = require('../models/Employee');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const employee = await Employee.findOne({ email: email.toLowerCase().trim() });
    if (!employee) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    let isMatch = false;
    if (employee.password.startsWith('$2a$') || employee.password.startsWith('$2b$')) {
      isMatch = await bcrypt.compare(password, employee.password);
    } else {
      isMatch = password === employee.password;
    }

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const jwtSecret = process.env.JWT_SECRET || 'super_secret_jwt_key_itue301_2026';
    const token = jwt.sign(
      {
        id: employee._id,
        email: employee.email,
        name: employee.name,
        role: employee.role,
      },
      jwtSecret,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        leaveBalance: employee.leaveBalance,
        role: employee.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
