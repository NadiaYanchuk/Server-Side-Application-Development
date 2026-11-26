const logger = (req, res, next) => {
    const dateTime = new Date().toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).replace(',', '');

    console.log(`${req.method} | ${req.originalUrl} | ${dateTime}`);
    next();
};

module.exports = logger;
