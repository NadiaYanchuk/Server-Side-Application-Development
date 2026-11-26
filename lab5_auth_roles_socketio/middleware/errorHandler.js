const errorHandler = (err, req, res, next) => {
    console.error('Application error:', err.message);

    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.status || 500;
    let errorMessage = 'Внутренняя ошибка сервера. Попробуйте ещё раз позже';

    if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 409;
        errorMessage = 'Запись с такими данными уже существует';
    } else if (err.name === 'SequelizeValidationError') {
        statusCode = 400;
        errorMessage = 'Переданы некорректные данные';
    } else if (statusCode === 401) {
        errorMessage = 'Необходимо войти в приложение';
    } else if (statusCode === 403) {
        errorMessage = 'Недостаточно прав для выполнения действия';
    } else if (statusCode === 404) {
        errorMessage = 'Запрошенная страница или запись не найдена';
    } else if (statusCode === 409) {
        errorMessage = 'Конфликт с существующими данными';
    }

    res.status(statusCode).render('error', {
        pageTitle: `${statusCode} Ошибка`,
        statusCode,
        errorMessage
    });
};

module.exports = errorHandler;
