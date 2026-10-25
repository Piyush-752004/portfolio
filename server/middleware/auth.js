import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    jwt.verify(
      token,
      config.jwtSecret,
      {
        algorithms: ['HS256'],
        issuer: config.jwtIssuer,
        audience: config.jwtAudience,
      },
      (error, user) => {
        if (error || !user) {
          return res.status(401).json({ error: 'Invalid or expired token' });
        }

        req.user = user;
        return next();
      }
    );
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};
