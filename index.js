const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const teamRoutes = require('./routes/teams');
const requestLogger = require('./middleware/requestLogger');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/teams', teamRoutes);

sequelize.sync({ force: false }).then(() => {
    logger.info('Database synced');
    app.listen(PORT, () => {
        logger.info(`Server running on port ${PORT}`);
    });
}).catch(err => {
    logger.error(`Database sync error: ${err.message}`);
});
