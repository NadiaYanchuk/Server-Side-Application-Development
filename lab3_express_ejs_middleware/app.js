const express = require('express');
const path = require('path');
const courseRoutes = require('./routes/courseRoutes');
const logger = require('./middleware/logger');

const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(logger);
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', courseRoutes);

app.use((req, res) => {
    res.status(404).render('404', {
        pageTitle: '404 Not Found',
        requestedUrl: req.originalUrl
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render('error', {
        pageTitle: 'Ошибка сервера'
    });
});

app.listen(port, () => {
    console.log(`Сервер запущен: http://localhost:${port}`);
});
