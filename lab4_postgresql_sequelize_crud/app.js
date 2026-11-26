require('dotenv').config();

const express = require('express');
const path = require('path');
const { sequelize } = require('./models');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const logger = require('./middleware/logger');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(logger);
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', courseRoutes);
app.use('/', teacherRoutes);

app.use((req, res) => {
    res.status(404).render('404', {
        pageTitle: '404 Not Found',
        requestedUrl: req.originalUrl
    });
});

app.use((err, req, res, next) => {
    console.error('Application error:', err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render('error', {
        pageTitle: 'Ошибка сервера'
    });
});

const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');

        await sequelize.sync();
        console.log('Database tables synchronized');

        app.listen(port, () => {
            console.log(`Сервер запущен: http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Database connection failed. Проверьте PostgreSQL и настройки в .env');
        console.error(error.message);
        process.exitCode = 1;
    }
};

startServer();
