const sequelize = require('../config/database');
const User = require('./User');
const Teacher = require('./Teacher');
const Course = require('./Course');

Teacher.hasMany(Course, {
    foreignKey: 'teacherId',
    as: 'courses',
    onDelete: 'RESTRICT'
});

Course.belongsTo(Teacher, {
    foreignKey: 'teacherId',
    as: 'teacher'
});

module.exports = {
    sequelize,
    User,
    Teacher,
    Course
};
