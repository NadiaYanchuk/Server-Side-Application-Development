const { Op } = require('sequelize');
const { Course, Teacher } = require('../models');

const isValidId = id => Number.isInteger(Number(id)) && Number(id) > 0;

const renderNotFound = (req, res) => {
    res.status(404).render('404', {
        pageTitle: '404 Not Found',
        requestedUrl: req.originalUrl
    });
};

const getFormData = body => {
    const getValue = field => typeof body[field] === 'string' ? body[field].trim() : '';

    return {
        title: getValue('title'),
        credits: getValue('credits'),
        semester: getValue('semester'),
        description: getValue('description'),
        teacherId: getValue('teacherId'),
        name: getValue('name'),
        email: getValue('email').toLowerCase(),
        department: getValue('department'),
        academicDegree: getValue('academicDegree')
    };
};

const validateCourse = async (req, res, next) => {
    try {
        const isEdit = req.params.id !== undefined;

        if (isEdit && (!isValidId(req.params.id) || !await Course.findByPk(req.params.id))) {
            return renderNotFound(req, res);
        }

        const formData = getFormData(req.body);
        const errors = [];

        if (!formData.title) {
            errors.push('Название дисциплины обязательно');
        }

        if (!formData.credits || !Number.isInteger(Number(formData.credits)) || Number(formData.credits) <= 0) {
            errors.push('Количество кредитов должно быть положительным целым числом');
        }

        if (!Number.isInteger(Number(formData.semester)) || Number(formData.semester) < 1 || Number(formData.semester) > 8) {
            errors.push('Семестр должен находиться в диапазоне от 1 до 8');
        }

        if (!formData.description) {
            errors.push('Описание дисциплины обязательно');
        }

        let selectedTeacher = null;
        if (!isValidId(formData.teacherId)) {
            errors.push('Выберите преподавателя');
        } else {
            selectedTeacher = await Teacher.findByPk(formData.teacherId);
            if (!selectedTeacher) {
                errors.push('Выбранный преподаватель не существует');
            }
        }

        if (errors.length > 0) {
            const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
            return res.status(400).render(isEdit ? 'courses/edit' : 'courses/create', {
                pageTitle: isEdit ? 'Редактирование курса' : 'Добавление курса',
                course: {
                    id: req.params.id,
                    title: formData.title,
                    credits: formData.credits,
                    semester: formData.semester,
                    description: formData.description,
                    teacherId: formData.teacherId
                },
                teachers,
                errors
            });
        }

        req.courseData = {
            title: formData.title,
            credits: Number(formData.credits),
            semester: Number(formData.semester),
            description: formData.description,
            teacherId: selectedTeacher.id
        };
        next();
    } catch (error) {
        next(error);
    }
};

const validateTeacher = async (req, res, next) => {
    try {
        const isEdit = req.params.id !== undefined;

        if (isEdit && (!isValidId(req.params.id) || !await Teacher.findByPk(req.params.id))) {
            return renderNotFound(req, res);
        }

        const formData = getFormData(req.body);
        const errors = [];

        if (!formData.name) {
            errors.push('Имя преподавателя обязательно');
        }

        if (!formData.email) {
            errors.push('Email обязателен');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.push('Введите корректный email');
        }

        if (!formData.department) {
            errors.push('Кафедра обязательна');
        }

        if (!formData.academicDegree) {
            errors.push('Учёная степень обязательна');
        }

        if (formData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            const where = { email: formData.email };
            if (isEdit) {
                where.id = { [Op.ne]: Number(req.params.id) };
            }

            if (await Teacher.findOne({ where })) {
                errors.push('Преподаватель с таким email уже существует');
            }
        }

        if (errors.length > 0) {
            return res.status(400).render(isEdit ? 'teachers/edit' : 'teachers/create', {
                pageTitle: isEdit ? 'Редактирование преподавателя' : 'Добавление преподавателя',
                teacher: {
                    id: req.params.id,
                    name: formData.name,
                    email: formData.email,
                    department: formData.department,
                    academicDegree: formData.academicDegree
                },
                errors
            });
        }

        req.teacherData = {
            name: formData.name,
            email: formData.email,
            department: formData.department,
            academicDegree: formData.academicDegree
        };
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    validateCourse,
    validateTeacher
};
