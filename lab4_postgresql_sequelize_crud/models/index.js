const sequelize = require('../config/database');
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
    Teacher,
    Course
};
