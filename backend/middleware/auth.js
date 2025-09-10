const jwt = require('jsonwebtoken');
const { supabase } = require('../config/database');

// JWT middleware for authentication
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify JWT token
    jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', async (err, user) => {
      if (err) {
        return res.status(403).json({ error: 'Invalid or expired token' });
      }

      // If using Supabase, verify with Supabase auth
      if (supabase) {
        try {
          const { data: { user: supabaseUser }, error } = await supabase.auth.getUser(token);
          
          if (error || !supabaseUser) {
            return res.status(403).json({ error: 'Invalid Supabase token' });
          }
          
          // Get user profile from database
          const { data: userProfile } = await supabase
            .from('users')
            .select('*')
            .eq('email', supabaseUser.email)
            .single();

          req.user = {
            id: supabaseUser.id,
            email: supabaseUser.email,
            ...userProfile
          };
        } catch (error) {
          console.error('Supabase auth error:', error);
          req.user = user; // Fallback to JWT user
        }
      } else {
        req.user = user;
      }

      next();
    });
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication service error' });
  }
};

// Role-based authorization middleware
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

// Admin only middleware
const adminOnly = authorizeRoles('admin');

// Owner and admin middleware
const ownerOrAdmin = authorizeRoles('owner', 'admin');

// All authenticated users
const authenticatedOnly = authenticateToken;

module.exports = {
  authenticateToken,
  authorizeRoles,
  adminOnly,
  ownerOrAdmin,
  authenticatedOnly
};
