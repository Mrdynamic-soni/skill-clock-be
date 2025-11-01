import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { generateToken } from '../config/auth';
import { AuthError, ConflictError, NotFoundError } from '../utils/errors';
import { ApiResponse, JwtPayload } from '../types';

export const register = async (req: Request, res: Response<ApiResponse>) => {
  const { email, password, name } = req.body;
  
  // Check if user already exists
  const existingUser = await UserModel.findByEmail(email);
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }
  
  // Create user
  const user = await UserModel.create({ email, password, name });
  
  // Generate token
  const token = generateToken({ userId: user.id, email: user.email });
  
  res.status(201).json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profession: user.profession,
        company: user.company,
        location: user.location,
        bio: user.bio,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      token,
    },
  });
};

export const login = async (req: Request, res: Response<ApiResponse>) => {
  const { email, password } = req.body;
  
  // Find user with password
  const user = await UserModel.findByEmail(email);
  if (!user || !user.password_hash) {
    throw new AuthError('Invalid email or password');
  }
  
  // Verify password
  const isValidPassword = await UserModel.verifyPassword(password, user.password_hash);
  if (!isValidPassword) {
    throw new AuthError('Invalid email or password');
  }
  
  // Generate token
  const token = generateToken({ userId: user.id, email: user.email });
  
  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        profession: user.profession,
        company: user.company,
        location: user.location,
        bio: user.bio,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
      token,
    },
  });
};

export const getProfile = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  
  res.json({
    success: true,
    data: { user },
  });
};

export const updateProfile = async (req: Request, res: Response<ApiResponse>) => {
  const userId = req.user!.userId;
  const updates = req.body;
  
  const user = await UserModel.update(userId, updates);
  
  res.json({
    success: true,
    data: { user },
  });
};