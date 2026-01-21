const express = require("express");
const session = require('express-session');
const cookieParser = require('cookie-parser');
const bodyParser = require('body-parser');
const nunjucks = require("nunjucks");
const { nanoid } = require("nanoid");
const app = express();



nunjucks.configure("views", {
  autoescape: true,
  express: app,
  tags: {
    blockStart: "[%",
    blockEnd: "%]",
    variableStart: "[[",
    variableEnd: "]]",
    commentStart: "[#",
    commentEnd: "#]",
  },
});

app.set("view engine", "njk");

app.use(express.json());
app.use(express.static("public"));

const hash = (d) => null;

const DB = {
  users: [
    {
      _id: nanoid(),
      username: "admin",
      password: hash("pwd007"),
    },
  ],
  sessions: {},
  timers: [],
};


app.get("/api/timers", (req, res) => {
  const { isActive } = req.query;

  if (isActive === undefined) {
    res.status(400).json({
      message: "isActive не передан в GET атрибутах"
    });
  }

  const timers = isActive === 'true' ? getActiveTimers() : getOldTimers();

  res.status(200).json(timers);
});

app.post("/api/timers", (req, res) => {
      const { time } = req.body;

    if (!time) {
        return res.status(200).json({ true:'Время передано.' });
    }

    console.log('Получено время от клиента:', time);

    // Можно обработать время, сохранить в БД и т.д.

    res.json({ message: 'Время успешно получено на сервере.', receivedTime: time });
});
app.post("/api/timers/${id}/stop", (req, res) => {
   const serverTime = new Date().toISOString();
    res.json({ serverTime });
});

app.get("/", (req, res) => {
  res.render("index", {
    user: req.user,
    authError: req.query.authError === "true" ? "Wrong username or password" : req.query.authError,
  });
});


app.use(bodyParser.json());

// Временное "хранилище" пользователей (вместо базы данных)

const users = {}; // { username: { passwordHash: '...' } }

// Middlewares
app.use(bodyParser.json());
app.use(cookieParser());
app.use(session({
  secret: 'your_secret_key_here', // Лучше вынести в .env
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false, // true только при HTTPS
    maxAge: 1000 * 60 * 60, // 1 час
  }
}));

//  Эндпоинт для регистрации
app.post('/signup', async (req, res) => {
    const { username, password } = req.body;

    // Проверка на наличие данных
    if (!username || !password) {
        return res.status(400).json({ message: 'Username и password обязательны.' });
    }

    // Проверка на дубликат пользователя
    const existingUser = users.find(user => user.username === username);
    if (existingUser) {
        return res.status(409).json({ message: 'Пользователь уже существует.' });
    }

    try {
        // Хешируем пароль
        const hashedPassword = await bcrypt.hash(password, 10);

        // Сохраняем пользователя
        const newUser = { username, password: hashedPassword };
        users.push(newUser);

        res.status(201).json({ message: 'Пользователь успешно зарегистрирован.' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера при регистрации.' });
    }
});

//  Logout endpoint
app.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed' });
    }
    res.clearCookie('connect.sid'); // Удалить cookie
    res.json({ message: 'Logged out successfully' });
  });
});

//  Пример защищенного route
app.get('/profile', (req, res) => {
  if (!req.session.username) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  res.json({ message: `Welcome, ${req.session.username}` });
});



// Пример "базы данных" с пользователем
const USER = {
  username: "admin",
  password: "1234"  // ⚠️ Никогда не храните пароли в открытом виде в реальных проектах!
};

// Проверка, вошел ли пользователь при загрузке страницы
// windows.onload = function () {
//   const isLoggedIn = localStorage.getItem("loggedIn");

//   if (isLoggedIn === "true") {
//     showLoggedInState();
//   } else {
//     showLoggedOutState();
//   }
// };

function login() {
  const inputUsername = document.getElementById("username").value;
  const inputPassword = document.getElementById("password").value;

  if (inputUsername === USER.username && inputPassword === USER.password) {
    localStorage.setItem("loggedIn", "true");
    showLoggedInState();
  } else {
    alert("Неверные имя пользователя или пароль");
  }
}

function logout() {
  localStorage.removeItem("loggedIn");
  showLoggedOutState();
}

function showLoggedInState() {
  document.getElementById("status").innerText = "Вы вошли как: " + USER.username;
  document.getElementById("loginForm").style.display = "none";
  document.getElementById("logoutForm").style.display = "block";
}

function showLoggedOutState() {
  document.getElementById("status").innerText = "Пожалуйста, войдите";
  document.getElementById("loginForm").style.display = "block";
  document.getElementById("logoutForm").style.display = "none";

}

function signup() {
  localStorage.removeItem("SignedIn");
  showLoggedOutState();
}

function showLoggedInState() {
  document.getElementById("status").innerText = "Вы зарегистрировались как: " + USER.username;
  document.getElementById("SigninForm").style.display = "none";
  document.getElementById("SignoutForm").style.display = "block";
}

function showLoggedOutState() {
  document.getElementById("status").innerText = "Пожалуйста, войдите";
  document.getElementById("SigninForm").style.display = "block";
  document.getElementById("SignoutForm").style.display = "none";


  // Создание ссылки
const link = document.createElement('a');
// Задание атрибута href
link.href = '../noauth/index.js';
// Задание текста ссылки
link.textContent = 'Перейти к модулю noauth';
// Добавление ссылки в документ (например, в элемент с id="links")
document.getElementById('links').appendChild(link);
}




const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`  Listening on http://localhost:${port}`);
});



