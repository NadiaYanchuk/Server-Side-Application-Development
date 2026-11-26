const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { sequelize, Course, Teacher } = require('../models');
const { logAdminAction } = require('../middleware/logger');

const isValidId = id => Number.isInteger(Number(id)) && Number(id) > 0;
const getValue = (body, field) => typeof body[field] === 'string' ? body[field].trim() : '';

const renderNotFound = (req, res) => {
    res.status(404).render('404', {
        pageTitle: '404 Not Found',
        requestedUrl: req.originalUrl
    });
};

const getTeachersWithCourseCount = () => Teacher.findAll({
    attributes: {
        include: [[sequelize.fn('COUNT', sequelize.col('courses.id')), 'courseCount']]
    },
    include: [{ model: Course, as: 'courses', attributes: [] }],
    group: ['Teacher.id'],
    order: [['name', 'ASC']]
});

const getTeacherInput = async req => {
    const errors = validationResult(req).array().map(error => error.msg);
    const formData = {
        name: getValue(req.body, 'name'),
        email: getValue(req.body, 'email'),
        department: getValue(req.body, 'department'),
        academicDegree: getValue(req.body, 'academicDegree')
    };
    let hasConflict = false;

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        const where = { email: formData.email };
        if (req.params.id) {
            where.id = { [Op.ne]: Number(req.params.id) };
        }

        const existingTeacher = await Teacher.findOne({ where });
        if (existingTeacher) {
            errors.push('Преподаватель с таким email уже существует');
            hasConflict = true;
        }
    }

    return { errors, formData, hasConflict };
};

const listTeachers = async (req, res, next) => {
    try {
        const teachers = await getTeachersWithCourseCount();
        res.render('teachers/index', { pageTitle: 'Преподаватели', teachers });
    } catch (error) {
        next(error);
    }
};

const showTeacher = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const teacher = await Teacher.findByPk(req.params.id, {
            include: { model: Course, as: 'courses' },
            order: [[{ model: Course, as: 'courses' }, 'id', 'ASC']]
        });

        if (!teacher) {
            return renderNotFound(req, res);
        }

        res.render('teachers/details', {
            pageTitle: teacher.name,
            teacher,
            courseCount: teacher.courses.length,
            errorMessage: null
        });
    } catch (error) {
        next(error);
    }
};

const showCreateForm = (req, res) => {
    res.render('teachers/create', {
        pageTitle: 'Добавление преподавателя',
        teacher: { name: '', email: '', department: '', academicDegree: '' },
        errors: []
    });
};

const createTeacher = async (req, res, next) => {
    try {
        const input = await getTeacherInput(req);
        if (input.errors.length > 0) {
            return res.status(input.hasConflict ? 409 : 400).render('teachers/create', {
                pageTitle: 'Добавление преподавателя',
                teacher: input.formData,
                errors: input.errors
            });
        }

        const teacher = await Teacher.create(input.formData);
        logAdminAction(req, 'CREATE', 'Teacher', teacher.id);
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
};

const showEditForm = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const teacher = await Teacher.findByPk(req.params.id);
        if (!teacher) {
            return renderNotFound(req, res);
        }

        res.render('teachers/edit', {
            pageTitle: 'Редактирование преподавателя',
            teacher,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const updateTeacher = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const teacher = await Teacher.findByPk(req.params.id);
        if (!teacher) {
            return renderNotFound(req, res);
        }

        const input = await getTeacherInput(req);
        if (input.errors.length > 0) {
            return res.status(input.hasConflict ? 409 : 400).render('teachers/edit', {
                pageTitle: 'Редактирование преподавателя',
                teacher: { id: teacher.id, ...input.formData },
                errors: input.errors
            });
        }

        await teacher.update(input.formData);
        logAdminAction(req, 'UPDATE', 'Teacher', teacher.id);
        res.redirect(`/teachers/${teacher.id}`);
    } catch (error) {
        next(error);
    }
};

const deleteTeacher = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const teacher = await Teacher.findByPk(req.params.id, {
            include: { model: Course, as: 'courses' }
        });

        if (!teacher) {
            return renderNotFound(req, res);
        }

        if (teacher.courses.length > 0) {
            return res.status(409).render('teachers/details', {
                pageTitle: teacher.name,
                teacher,
                courseCount: teacher.courses.length,
                errorMessage: 'Невозможно удалить преподавателя, у которого есть курсы'
            });
        }

        await teacher.destroy();
        logAdminAction(req, 'DELETE', 'Teacher', teacher.id);
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
};

module.exports = {
    listTeachers,
    showTeacher,
    showCreateForm,
    createTeacher,
    showEditForm,
    updateTeacher,
    deleteTeacher
};
