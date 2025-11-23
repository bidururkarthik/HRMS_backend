const sequelize = require('../config/database');
const User = require('./User');
const Employee = require('./Employee');
const Team = require('./Team');
const Log = require('./Log');

// Associations
Employee.belongsToMany(Team, { through: 'EmployeeTeams' });
Team.belongsToMany(Employee, { through: 'EmployeeTeams' });

User.hasMany(Log, { foreignKey: 'userId' });
Log.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
    sequelize,
    User,
    Employee,
    Team,
    Log
};
