const isAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
};

const isAdmin = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).render('error', {
            pageTitle: '401 Unauthorized',
            statusCode: 401,
            errorMessage: 'Для выполнения этого действия необходимо войти в приложение'
        });
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).render('403', {
            pageTitle: '403 Forbidden'
        });
    }

    next();
};

module.exports = {
    isAuthenticated,
    isAdmin
};
