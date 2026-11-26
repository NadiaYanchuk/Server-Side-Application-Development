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

const getCourseInput = async req => {
    const errors = validationResult(req).array().map(error => error.msg);
    const formData = {
        title: getValue(req.body, 'title'),
        credits: getValue(req.body, 'credits'),
        semester: getValue(req.body, 'semester'),
        description: getValue(req.body, 'description'),
        teacherId: getValue(req.body, 'teacherId')
    };

    let selectedTeacher = null;
    if (isValidId(formData.teacherId)) {
        selectedTeacher = await Teacher.findByPk(formData.teacherId);
        if (!selectedTeacher) {
            errors.push('Выбранный преподаватель не существует');
        }
    }

    if (errors.length > 0) {
        return {
            errors,
            formData,
            teachers: await Teacher.findAll({ order: [['name', 'ASC']] })
        };
    }

    return {
        errors,
        data: {
            title: formData.title,
            credits: Number(formData.credits),
            semester: Number(formData.semester),
            description: formData.description,
            teacherId: selectedTeacher.id
        }
    };
};

const redirectToCourses = (req, res) => {
    res.redirect('/courses');
};

const listCourses = async (req, res, next) => {
    try {
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
        const teacherId = typeof req.query.teacherId === 'string' ? req.query.teacherId.trim() : '';
        const semester = typeof req.query.semester === 'string' ? req.query.semester.trim() : '';
        const where = {};

        if (search) {
            where.title = { [Op.iLike]: `%${search}%` };
        }
        if (teacherId) {
            where.teacherId = isValidId(teacherId) ? Number(teacherId) : 0;
        }
        if (semester) {
            where.semester = isValidId(semester) && Number(semester) <= 8 ? Number(semester) : 0;
        }

        const [courses, teachers] = await Promise.all([
            Course.findAll({
                where,
                include: { model: Teacher, as: 'teacher' },
                order: [['id', 'ASC']]
            }),
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);

        res.render('courses/index', {
            pageTitle: 'Учебные курсы',
            courses,
            teachers,
            search,
            teacherId,
            semester,
            semesters: [1, 2, 3, 4, 5, 6, 7, 8]
        });
    } catch (error) {
        next(error);
    }
};

const showCourse = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const course = await Course.findByPk(req.params.id, {
            include: { model: Teacher, as: 'teacher' }
        });

        if (!course) {
            return renderNotFound(req, res);
        }

        res.render('courses/details', { pageTitle: course.title, course });
    } catch (error) {
        next(error);
    }
};

const showCreateForm = async (req, res, next) => {
    try {
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/create', {
            pageTitle: 'Добавление курса',
            course: { title: '', credits: '', semester: '', description: '', teacherId: '' },
            teachers,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const createCourse = async (req, res, next) => {
    try {
        const input = await getCourseInput(req);

        if (input.errors.length > 0) {
            return res.status(400).render('courses/create', {
                pageTitle: 'Добавление курса',
                course: input.formData,
                teachers: input.teachers,
                errors: input.errors
            });
        }

        const course = await Course.create(input.data);
        const createdCourse = await Course.findByPk(course.id, {
            include: { model: Teacher, as: 'teacher' }
        });

        logAdminAction(req, 'CREATE', 'Course', course.id);
        req.app.get('io').emit('courseCreated', {
            title: createdCourse.title,
            teacherName: createdCourse.teacher.name,
            createdAt: new Date().toISOString()
        });

        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
};

const showEditForm = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const [course, teachers] = await Promise.all([
            Course.findByPk(req.params.id),
            Teacher.findAll({ order: [['name', 'ASC']] })
        ]);

        if (!course) {
            return renderNotFound(req, res);
        }

        res.render('courses/edit', {
            pageTitle: 'Редактирование курса',
            course,
            teachers,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const updateCourse = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const course = await Course.findByPk(req.params.id);
        if (!course) {
            return renderNotFound(req, res);
        }

        const input = await getCourseInput(req);
        if (input.errors.length > 0) {
            return res.status(400).render('courses/edit', {
                pageTitle: 'Редактирование курса',
                course: { id: course.id, ...input.formData },
                teachers: input.teachers,
                errors: input.errors
            });
        }

        await course.update(input.data);
        logAdminAction(req, 'UPDATE', 'Course', course.id);
        res.redirect(`/courses/${course.id}`);
    } catch (error) {
        next(error);
    }
};

const deleteCourse = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const course = await Course.findByPk(req.params.id);
        if (!course) {
            return renderNotFound(req, res);
        }

        await course.destroy();
        logAdminAction(req, 'DELETE', 'Course', course.id);
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
};

const showStatistics = async (req, res, next) => {
    try {
        const [teacherCount, courseCount, semesterRows, teacherStats] = await Promise.all([
            Teacher.count(),
            Course.count(),
            Course.findAll({
                attributes: ['semester', [sequelize.fn('COUNT', sequelize.col('Course.id')), 'count']],
                group: ['semester'],
                raw: true
            }),
            Teacher.findAll({
                attributes: ['id', 'name', [sequelize.fn('COUNT', sequelize.col('courses.id')), 'courseCount']],
                include: [{ model: Course, as: 'courses', attributes: [] }],
                group: ['Teacher.id'],
                order: [['name', 'ASC']]
            })
        ]);

        const semesterStats = Array.from({ length: 8 }, (_, index) => {
            const row = semesterRows.find(item => item.semester === index + 1);
            return { semester: index + 1, count: row ? Number(row.count) : 0 };
        });
        const topTeacher = teacherStats.reduce((top, teacher) => {
            return !top || Number(teacher.get('courseCount')) > Number(top.get('courseCount')) ? teacher : top;
        }, null);

        res.render('statistics', {
            pageTitle: 'Статистика',
            teacherCount,
            courseCount,
            semesterStats,
            teacherStats,
            topTeacher
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    redirectToCourses,
    listCourses,
    showCourse,
    showCreateForm,
    createCourse,
    showEditForm,
    updateCourse,
    deleteCourse,
    showStatistics
};
