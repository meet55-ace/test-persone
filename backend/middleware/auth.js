// middleware/auth.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Add it to your .env file.');
}

// Verifies the bearer token and attaches the decoded payload to req.user
export function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token is required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    // decoded = { id, user_code, user_name, email, role, user_type }
    req.user = decoded;
    next();
  });
}

// Restricts a route to one or more user_type values (e.g. requireRole('admin'))
// Falls back to checking `role` if `user_type` isn't set, since the legacy
// `user` table uses both columns inconsistently (user_type='admin' for the
// single admin account, `role` for job-title-like values such as 'hr').
export function requireRole(...allowed) {
  return (req, res, next) => {
    const userType = req.user?.user_type;
    const role = req.user?.role;

    const isAllowed = allowed.includes(userType) || allowed.includes(role);

    if (!isAllowed) {
      return res.status(403).json({ error: 'You do not have permission to perform this action' });
    }

    next();
  };
}
