const fs = require('fs');
const path = require('path');
const morgan = require('morgan');

const formatDate = date => date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
}).replace(',', '');

morgan.token('requestDate', () => formatDate(new Date()));

const logsDirectory = path.join(__dirname, '..', 'logs');
fs.mkdirSync(logsDirectory, { recursive: true });
const requestsStream = fs.createWriteStream(path.join(logsDirectory, 'requests.log'), { flags: 'a' });

const consoleLogger = morgan('dev');
const fileLogger = morgan(':method :url | :status | :response-time ms | :requestDate', {
    stream: requestsStream
});

const logAdminAction = (req, action, entityType, entityId) => {
    const email = req.session.user.email;
    const entityName = entityType.toUpperCase();
    console.log(`ADMIN ACTION | ${email} | ${action} ${entityName} | ${entityType} ID: ${entityId} | ${formatDate(new Date())}`);
};

module.exports = {
    consoleLogger,
    fileLogger,
    logAdminAction
};
