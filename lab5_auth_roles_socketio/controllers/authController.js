const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const { User } = require('../models');

const showRegisterForm = (req, res) => {
    if (req.session.user) {
        return res.redirect('/profile');
    }

    res.render('auth/register', {
        pageTitle: 'Регистрация',
        formData: { name: '', email: '' },
        errors: []
    });
};

const register = async (req, res, next) => {
    try {
        const errors = validationResult(req).array().map(error => error.msg);
        const formData = {
            name: typeof req.body.name === 'string' ? req.body.name.trim() : '',
            email: typeof req.body.email === 'string' ? req.body.email : ''
        };

        if (errors.length > 0) {
            return res.status(400).render('auth/register', {
                pageTitle: 'Регистрация',
                formData,
                errors
            });
        }

        const existingUser = await User.findOne({ where: { email: formData.email } });
        if (existingUser) {
            return res.status(409).render('auth/register', {
                pageTitle: 'Регистрация',
                formData,
                errors: ['Пользователь с таким email уже зарегистрирован']
            });
        }

        const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;
        const hashedPassword = await bcrypt.hash(req.body.password, rounds);

        await User.create({
            name: formData.name,
            email: formData.email,
            password: hashedPassword,
            role: 'user'
        });

        res.redirect('/login?registered=1');
    } catch (error) {
        next(error);
    }
};

const showLoginForm = (req, res) => {
    if (req.session.user) {
        return res.redirect('/profile');
    }

    res.render('auth/login', {
        pageTitle: 'Вход',
        email: '',
        errors: [],
        registered: req.query.registered === '1'
    });
};

const login = async (req, res, next) => {
    try {
        const errors = validationResult(req).array().map(error => error.msg);
        const email = typeof req.body.email === 'string' ? req.body.email : '';

        if (errors.length > 0) {
            return res.status(400).render('auth/login', {
                pageTitle: 'Вход',
                email,
                errors,
                registered: false
            });
        }

        const user = await User.findOne({ where: { email } });
        const passwordMatches = user ? await bcrypt.compare(req.body.password, user.password) : false;

        if (!user || !passwordMatches) {
            return res.status(401).render('auth/login', {
                pageTitle: 'Вход',
                email,
                errors: ['Неверный email или пароль'],
                registered: false
            });
        }

        await user.update({ lastLogin: new Date() });

        await new Promise((resolve, reject) => {
            req.session.regenerate(error => error ? reject(error) : resolve());
        });

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        await new Promise((resolve, reject) => {
            req.session.save(error => error ? reject(error) : resolve());
        });

        res.redirect('/profile');
    } catch (error) {
        next(error);
    }
};

const logout = async (req, res, next) => {
    try {
        await new Promise((resolve, reject) => {
            req.session.destroy(error => error ? reject(error) : resolve());
        });

        res.clearCookie('connect.sid');
        res.redirect('/login');
    } catch (error) {
        next(error);
    }
};

const showProfile = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.session.user.id, {
            attributes: ['id', 'name', 'email', 'role', 'lastLogin', 'createdAt']
        });

        if (!user) {
            return res.status(404).render('404', {
                pageTitle: '404 Not Found',
                requestedUrl: req.originalUrl
            });
        }

        res.render('profile', {
            pageTitle: 'Профиль',
            user
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    showRegisterForm,
    register,
    showLoginForm,
    login,
    logout,
    showProfile
};
