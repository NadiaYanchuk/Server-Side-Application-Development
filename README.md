# Лабораторные работы по серверной разработке

**Автор:** [Nadejda Ianciuc (IAFR2302)](https://github.com/NadiaYanchuk)

## Лабораторные №1 и №2

Первые две работы находятся в отдельных репозиториях:

1. **Создание простого HTTP-сервера на Node.js** — <https://github.com/NadiaYanchuk/Creating-a-Simple-HTTP-Server-with-Node.js>.
2. **Создание REST API на Express.js** — <https://github.com/NadiaYanchuk/Creating-a-REST-API-Server-with-Express.js>.

## Лабораторные №3–5

В лабораторных №3–5 последовательно разрабатывается одно приложение — **«Система управления учебными курсами»**:

- **Лабораторная №3 (`lab3_express_ejs_middleware`)** — Express.js, EJS, MVC, middleware и хранение курсов в массиве.
- **Лабораторная №4 (`lab4_postgresql_sequelize_crud`)** — PostgreSQL, Sequelize, преподаватели и связь один-ко-многим.
- **Лабораторная №5 (`lab5_auth_roles_socketio`)** — регистрация, bcrypt, сессии, роли, защита маршрутов, журналы и Socket.IO.

Версии находятся в отдельных папках, поскольку требования работ различаются. В `lab3_express_ejs_middleware` основные данные должны храниться в массиве, а в `lab4_postgresql_sequelize_crud` и `lab5_auth_roles_socketio` — в PostgreSQL. Каждая папка представляет отдельный этап разработки проекта.

Для проверки ролей в пятой лабораторной подготовлены демонстрационные аккаунты:

- **user:** `user@example.com`, пароль `user123`;
- **admin:** `admin@example.com`, пароль `admin123`.

## Технологии

- Node.js и Express.js;
- EJS;
- PostgreSQL и Sequelize — начиная с лабораторной №4;
- dotenv — начиная с лабораторной №4;
- bcrypt, express-session и express-validator — лабораторная №5;
- Morgan и файловый журнал запросов — лабораторная №5;
- Socket.IO — лабораторная №5;
- HTML, CSS и JavaScript.

## Структура

```text
.
├── README.md
├── lab3_express_ejs_middleware/              # CRUD курсов, массив, поиск и фильтрация
├── lab4_postgresql_sequelize_crud/           # PostgreSQL, курсы и преподаватели, статистика
└── lab5_auth_roles_socketio/                 # Пользователи, роли, защищённый CRUD, WebSocket
```

Внутри каждой версии используется MVC:

- `models` — модели и данные;
- `controllers` — обработка запросов и операции с данными;
- `routes` — маршруты и подключение middleware;
- `middleware` — проверка данных, прав доступа, логирование и ошибки;
- `views` — EJS-страницы и повторно используемые partials;
- `public` — CSS и клиентский JavaScript;
- `config` — подключение Sequelize в лабораторных №4–5.

## Общие требования

- Node.js;
- npm;
- PostgreSQL для лабораторных №4 и №5.

## Лабораторная №3

### Возможности

- просмотр списка и отдельного курса;
- добавление, редактирование и удаление;
- автоматический ID;
- поиск по названию и преподавателю;
- фильтрация по семестру;
- серверная валидация;
- журнал запросов в терминале;
- страницы ошибок, EJS partials и CSS.

Данные находятся в массиве и возвращаются к исходному состоянию после перезапуска.

### Запуск

```bash
cd lab3_express_ejs_middleware
npm install
npm start
```

Открыть: <http://localhost:3000>.

PostgreSQL и `.env` для этой версии не нужны.

## Лабораторная №4

### Возможности

- хранение преподавателей и курсов в PostgreSQL;
- модели `Teacher` и `Course`;
- связь `Teacher 1 → Many Courses`;
- CRUD преподавателей и курсов;
- выбор преподавателя из списка;
- получение связанных данных через Sequelize `include`;
- поиск и фильтрация запросами Sequelize;
- проверка уникальности email;
- запрет удаления преподавателя, у которого есть курсы;
- статистика по семестрам и преподавателям.

### Настройка PostgreSQL

Создать базу данных:

```sql
CREATE DATABASE node_courses;
```

Скопировать `.env.example` в `.env` внутри `lab4_postgresql_sequelize_crud` и указать параметры своего PostgreSQL:

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_NAME=node_courses
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3001
```

Файл `.env` содержит локальные секреты, добавлен в `.gitignore` и не должен передаваться вместе с проектом.

### Запуск

```bash
cd lab4_postgresql_sequelize_crud
npm install
npm start
```

Открыть: <http://localhost:3001>.

Приложение выполняет `sequelize.authenticate()` и `sequelize.sync()`. Таблицы `Teachers` и `Courses` создаются автоматически. Опция `force: true` не используется, поэтому существующие данные не удаляются при запуске.

## Лабораторная №5

### Возможности

- регистрация, вход и выход через POST;
- хранение только bcrypt-хеша пароля;
- сессия с ID, именем, email и ролью пользователя;
- поле `lastLogin` и профиль;
- роли `user` и `admin`;
- middleware `isAuthenticated` и `isAdmin`;
- валидация через express-validator;
- централизованные middleware 404 и ошибок;
- Morgan с выводом в терминал и записью в `logs/requests.log`;
- журнал действий администратора;
- Socket.IO-уведомление `courseCreated` всем открытым клиентам.

### Права доступа

| Действие | Гость | user | admin |
|---|---:|---:|---:|
| Просмотр курсов и преподавателей | Да | Да | Да |
| Поиск и фильтрация | Да | Да | Да |
| Профиль | Нет | Да | Да |
| Статистика | Нет | Да | Да |
| Добавление и изменение курсов | Нет | Нет | Да |
| Добавление и изменение преподавателей | Нет | Нет | Да |

Ограничения применяются не только в EJS, но и к самим маршрутам. Скрытие кнопки не заменяет серверную проверку прав.

### Настройка

Используется та же база `node_courses`. Скопировать `lab5_auth_roles_socketio/.env.example` в `lab5_auth_roles_socketio/.env` и указать локальные параметры:

```dotenv
DB_HOST=localhost
DB_PORT=5432
DB_NAME=node_courses
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3002
SESSION_SECRET=your_long_random_secret
BCRYPT_ROUNDS=10
```

`SESSION_SECRET` должен содержать минимум 32 символа. Пароли пользователей и содержимое `.env` нельзя показывать на страницах приложения или включать в репозиторий.

### Запуск

```bash
cd lab5_auth_roles_socketio
npm install
npm start
```

Открыть: <http://localhost:3002>.

Приложение использует HTTP-сервер и Socket.IO, а не только `app.listen()`. `sequelize.sync()` дополнит существующую базу таблицей `Users` без удаления данных.

### Создание администратора

При регистрации роль всегда устанавливается сервером как `user`. Чтобы получить администратора:

1. Зарегистрировать обычного пользователя.
2. Выполнить в PostgreSQL, подставив его email:

   ```sql
   UPDATE "Users"
   SET role = 'admin'
   WHERE email = 'user@example.com';
   ```

3. Выйти и снова войти, чтобы роль обновилась в сессии.

Для демонстрации хранения пароля:

```sql
SELECT id, name, email, password, role, "lastLogin"
FROM "Users";
```

В колонке `password` должен находиться bcrypt-хеш, а не исходный пароль.

### Проверка WebSocket

1. Открыть приложение в двух окнах браузера.
2. Войти администратором в одном из них.
3. Добавить курс.
4. Во втором окне без перезагрузки появится уведомление с названием курса, именем преподавателя и временем.

