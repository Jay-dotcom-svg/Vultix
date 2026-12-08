import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  currency: user.currency,
  createdAt: user.createdAt,
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user account and return a JWT
 * @access  Public
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, currency } = req.body;

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    res.status(400);
    throw new Error('Please provide valid name, email, and password strings');
  }

  if (currency !== undefined && typeof currency !== 'string') {
    res.status(400);
    throw new Error('Currency must be a valid string code');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    ...(currency && { currency }),
  });

  const token = generateToken(user._id.toString());

  res.status(201).json({
    success: true,
    data: {
      user: formatUserResponse(user),
      token,
    },
  });
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user with email & password and return a JWT
 * @access  Public
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    res.status(400);
    throw new Error('Please provide valid email and password strings');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const token = generateToken(user._id.toString());

  res.status(200).json({
    success: true,
    data: {
      user: formatUserResponse(user),
      token,
    },
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user's profile
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: formatUserResponse(req.user),
    },
  });
});

/**
 * @route   PUT /api/auth/me
 * @desc    Update current user's profile (name, currency)
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, currency } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      res.status(400);
      throw new Error('Name must be a non-empty string');
    }
    user.name = name;
  }
  if (currency !== undefined) {
    if (typeof currency !== 'string' || !currency.trim()) {
      res.status(400);
      throw new Error('Currency must be a non-empty string');
    }
    user.currency = currency;
  }

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    data: {
      user: formatUserResponse(updatedUser),
    },
  });
});
