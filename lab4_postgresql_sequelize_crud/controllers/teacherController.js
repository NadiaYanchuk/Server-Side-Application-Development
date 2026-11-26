const { sequelize, Course, Teacher } = require('../models');

const isValidId = id => Number.isInteger(Number(id)) && Number(id) > 0;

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
    include: [{
        model: Course,
        as: 'courses',
        attributes: []
    }],
    group: ['Teacher.id'],
    order: [['name', 'ASC']]
});

const listTeachers = async (req, res, next) => {
    try {
        const teachers = await getTeachersWithCourseCount();

        res.render('teachers/index', {
            pageTitle: 'Преподаватели',
            teachers,
            errorMessage: null
        });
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
            include: {
                model: Course,
                as: 'courses'
            },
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
        teacher: {
            name: '',
            email: '',
            department: '',
            academicDegree: ''
        },
        errors: []
    });
};

const createTeacher = async (req, res, next) => {
    try {
        await Teacher.create(req.teacherData);
        res.redirect('/teachers');
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).render('teachers/create', {
                pageTitle: 'Добавление преподавателя',
                teacher: req.teacherData,
                errors: ['Преподаватель с таким email уже существует']
            });
        }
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

        await teacher.update(req.teacherData);
        res.redirect(`/teachers/${teacher.id}`);
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).render('teachers/edit', {
                pageTitle: 'Редактирование преподавателя',
                teacher: {
                    id: req.params.id,
                    ...req.teacherData
                },
                errors: ['Преподаватель с таким email уже существует']
            });
        }
        next(error);
    }
};

const deleteTeacher = async (req, res, next) => {
    try {
        if (!isValidId(req.params.id)) {
            return renderNotFound(req, res);
        }

        const teacher = await Teacher.findByPk(req.params.id, {
            include: {
                model: Course,
                as: 'courses'
            }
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
