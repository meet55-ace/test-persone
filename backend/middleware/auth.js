// middleware/auth.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'change_this_to_a_long_random_string_later'; // must match auth.js exactly

// This runs BEFORE any route it's attached to.
// It checks: is there a valid token? If yes, attach the decoded info to req.user
// and call next() to let the real route run. If no, stop here and send 401.
export function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization']; // e.g. "Bearer eyJhbGciOi..."

  if (!authHeader) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1]; // splits "Bearer <token>" and takes the token part

  if (!token) {
    return res.status(401).json({ error: 'Invalid token format' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET); // throws if invalid or expired
    req.user = decoded; // now every route after this can read req.user.role, req.user.id, etc.
    next(); // pass control to the actual route handler
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// A second layer: checks if req.user.role is allowed at all.
// Usage: requireRole('admin') only lets admins through.
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
}