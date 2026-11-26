const socket = io();
const notificationList = document.getElementById('notification-list');

socket.on('courseCreated', data => {
    const notification = document.createElement('article');
    notification.className = 'notification';

    const content = document.createElement('div');
    const title = document.createElement('strong');
    const teacher = document.createElement('span');
    const time = document.createElement('small');
    const closeButton = document.createElement('button');

    title.textContent = `Добавлен новый курс: ${data.title}`;
    teacher.textContent = `Преподаватель: ${data.teacherName}`;
    time.textContent = new Date(data.createdAt).toLocaleString('ru-RU');
    closeButton.type = 'button';
    closeButton.className = 'notification-close';
    closeButton.setAttribute('aria-label', 'Закрыть уведомление');
    closeButton.textContent = '×';
    closeButton.addEventListener('click', () => notification.remove());

    content.append(title, teacher, time);
    notification.append(content, closeButton);
    notificationList.prepend(notification);

    setTimeout(() => notification.remove(), 10000);
});
