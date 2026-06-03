import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'pulse_cosmic_secret_key';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract JWT from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];
      
      // Decode JWT payload
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Fetch authenticated user, excluding password hash
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ error: 'Not authorized, user profile not found.' });
      }

      next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({ error: 'Not authorized, token verification failed.' });
    }
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized, no session token found.' });
  }
};
export default protect;
