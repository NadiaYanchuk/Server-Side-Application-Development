require('dotenv').config();

const express = require('express');
const session = require('express-session');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const { consoleLogger, fileLogger } = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('io', io);

const startServer = async () => {
    try {
        if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
            throw new Error('SESSION_SECRET должен быть задан в .env и содержать минимум 32 символа');
        }

        await sequelize.authenticate();
        console.log('Database connection established');
        await sequelize.sync();
        console.log('Database tables synchronized');

        app.use(consoleLogger);
        app.use(fileLogger);
        app.use(express.urlencoded({ extended: true }));
        app.use(express.static(path.join(__dirname, 'public')));
        app.use(session({
            secret: process.env.SESSION_SECRET,
            resave: false,
            saveUninitialized: false,
            cookie: {
                maxAge: 1000 * 60 * 60,
                httpOnly: true,
                sameSite: 'lax'
            }
        }));
        app.use((req, res, next) => {
            res.locals.currentUser = req.session.user || null;
            next();
        });

        app.use('/', authRoutes);
        app.use('/', courseRoutes);
        app.use('/', teacherRoutes);
        app.use(notFound);
        app.use(errorHandler);

        server.listen(port, () => {
            console.log(`Сервер запущен: http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Application startup failed:', error.message);
        process.exitCode = 1;
    }
};

startServer();
