require('./listeners/reminderListener');

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const apiRoutes = require('./routes');

const app = express();

app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use('/api/v1', apiRoutes);
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  await connectDB();
  const port = Number(process.env.PORT) || 5000;

  return app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Server failed to start: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
