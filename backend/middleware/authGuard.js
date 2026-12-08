const jwt = require('jsonwebtoken');

const unauthorized = (res) =>
  res.status(401).json({ success: false, message: 'Invalid or expired authentication token' });

const authGuard = (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ success: false, message: 'Bearer token is required' });
  }

  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return unauthorized(res);
  }

  if (!payload || typeof payload !== 'object' || !payload.id || !payload.role) {
    return unauthorized(res);
  }

  req.user = { id: payload.id, role: payload.role };
  return next();
};

module.exports = authGuard;
