const courses = require('../models/courseModel');

const validateCourse = (req, res, next) => {
    const isEdit = Boolean(req.params.id);

    if (isEdit && !courses.some(course => course.id === Number(req.params.id))) {
        return res.status(404).render('404', {
            pageTitle: '404 Not Found',
            requestedUrl: req.originalUrl
        });
    }

    const getValue = field => typeof req.body[field] === 'string' ? req.body[field].trim() : '';
    const formData = {
        title: getValue('title'),
        teacher: getValue('teacher'),
        credits: getValue('credits'),
        semester: getValue('semester'),
        description: getValue('description')
    };
    const errors = [];

    if (!formData.title) {
        errors.push('Название дисциплины обязательно');
    }

    if (!formData.teacher) {
        errors.push('Преподаватель обязателен');
    }

    if (!formData.credits || !Number.isFinite(Number(formData.credits)) || Number(formData.credits) <= 0) {
        errors.push('Количество кредитов должно быть положительным числом');
    }

    if (!Number.isInteger(Number(formData.semester)) || Number(formData.semester) < 1 || Number(formData.semester) > 8) {
        errors.push('Семестр должен находиться в диапазоне от 1 до 8');
    }

    if (!formData.description) {
        errors.push('Описание дисциплины обязательно');
    }

    if (errors.length > 0) {
        return res.status(400).render(isEdit ? 'courses/edit' : 'courses/create', {
            pageTitle: isEdit ? 'Редактирование курса' : 'Добавление курса',
            course: {
                id: req.params.id,
                ...formData
            },
            errors
        });
    }

    req.courseData = {
        title: formData.title,
        teacher: formData.teacher,
        credits: Number(formData.credits),
        semester: Number(formData.semester),
        description: formData.description
    };

    next();
};

module.exports = validateCourse;
