const notFound = (req, res, next) => {
  const error = new Error('Route not found');
  error.statusCode = 404;
  next(error);
};

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Internal server error';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors).map((validationError) => validationError.message);
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${error.path}`;
  } else if (error.type === 'entity.parse.failed' && statusCode === 400) {
    message = 'Invalid JSON body';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Internal server error';
  }

  return res.status(statusCode).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
