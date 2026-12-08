const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const SALT_ROUNDS = 10;

// The only customer fields that are ever sent to a client (no password hash).
function toPublicCustomer(customer) {
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

// POST /api/v1/auth/register
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, phone } = req.body || {};

  if (typeof password !== 'string' || password.length < 6) {
    return next(httpError(400, 'Password must be at least 6 characters'));
  }

  const hash = await bcrypt.hash(password, SALT_ROUNDS);

  // role is deliberately not read from the body: the schema default
  // ('customer') always applies, whatever the client sends.
  const customer = await Customer.create({ name, email, password: hash, phone });

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: toPublicCustomer(customer),
  });
});

// GET /api/v1/auth/customers  (admin)
// password is select:false, so the hash is not included.
const listCustomers = asyncHandler(async (req, res) => {
  const customers = await Customer.find().select('name email phone role createdAt').sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: customers.length, data: customers });
});

// POST /api/v1/auth/login
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body || {};

  // The type check also stops query-operator objects such as { "$gt": "" }.
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return next(httpError(400, 'Email and password are required'));
  }

  // password is select:false in the schema, so it must be requested explicitly.
  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');

  // Same message for "no such email" and "wrong password" so that the
  // response does not reveal which emails are registered.
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return next(httpError(401, 'Invalid email or password'));
  }

  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });

  res.status(200).json({
    success: true,
    token,
    customer: toPublicCustomer(customer),
  });
});

module.exports = { register, login, listCustomers };
