const courses = require('../models/courseModel');

const findCourse = id => courses.find(course => course.id === Number(id));

const renderNotFound = (req, res) => {
    res.status(404).render('404', {
        pageTitle: '404 Not Found',
        requestedUrl: req.originalUrl
    });
};

const redirectToCourses = (req, res) => {
    res.redirect('/courses');
};

const listCourses = (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const semester = typeof req.query.semester === 'string' ? req.query.semester.trim() : '';
    const normalizedSearch = search.toLowerCase();

    const filteredCourses = courses.filter(course => {
        const matchesSearch = !normalizedSearch ||
            course.title.toLowerCase().includes(normalizedSearch) ||
            course.teacher.toLowerCase().includes(normalizedSearch);
        const matchesSemester = !semester || course.semester === Number(semester);

        return matchesSearch && matchesSemester;
    });

    res.render('courses/index', {
        pageTitle: 'Учебные курсы',
        courses: filteredCourses,
        search,
        semester,
        semesters: [1, 2, 3, 4, 5, 6, 7, 8]
    });
};

const showCourse = (req, res) => {
    const course = findCourse(req.params.id);

    if (!course) {
        return renderNotFound(req, res);
    }

    res.render('courses/details', {
        pageTitle: course.title,
        course
    });
};

const showCreateForm = (req, res) => {
    res.render('courses/create', {
        pageTitle: 'Добавление курса',
        course: {
            title: '',
            teacher: '',
            credits: '',
            semester: '',
            description: ''
        },
        errors: []
    });
};

const createCourse = (req, res) => {
    const id = courses.reduce((maxId, course) => Math.max(maxId, course.id), 0) + 1;

    courses.push({
        id,
        ...req.courseData
    });

    res.redirect('/courses');
};

const showEditForm = (req, res) => {
    const course = findCourse(req.params.id);

    if (!course) {
        return renderNotFound(req, res);
    }

    res.render('courses/edit', {
        pageTitle: 'Редактирование курса',
        course,
        errors: []
    });
};

const updateCourse = (req, res) => {
    const courseIndex = courses.findIndex(course => course.id === Number(req.params.id));

    if (courseIndex === -1) {
        return renderNotFound(req, res);
    }

    courses[courseIndex] = {
        id: courses[courseIndex].id,
        ...req.courseData
    };

    res.redirect(`/courses/${req.params.id}`);
};

const deleteCourse = (req, res) => {
    const courseIndex = courses.findIndex(course => course.id === Number(req.params.id));

    if (courseIndex === -1) {
        return renderNotFound(req, res);
    }

    courses.splice(courseIndex, 1);
    res.redirect('/courses');
};

module.exports = {
    redirectToCourses,
    listCourses,
    showCourse,
    showCreateForm,
    createCourse,
    showEditForm,
    updateCourse,
    deleteCourse
};
