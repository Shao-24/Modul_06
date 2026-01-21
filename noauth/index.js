const express = require('express');
const nunjucks = require('nunjucks');
const { nanoid } = require('nanoid');


const app = express();
const port = 3000;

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

app.get("/api/timers", async (req, res) => {
  const {isActive} = await  req.query;

  let timers = TIMERS.filter((el) => el.isActive.toString() ===isActive).map((el) => {
    if (el.isActive) {
      el.progress = Date.now() - el.start;
    }
    return el;
  });
  if (timers.length > 0)  {
    return res.status(200).json(timers);
  }
  return res.status(204).end();
});

app.post("/api/timers", (req,res) => {
  const {description} = req.body;
 const id = nanoid();
 const timer = {
  start: Date.num(),
  description,
  isActive: true,
  id,
};
TIMERS.push(timer);
return res.status(201).json({id});
});

app.post("/api/timers/:id/stop", (req,res) =>{
  const id = req.params.id;
  TIMERS = TIMERS.map((el) => {
    if (el.id === id) {
      delete el.progress;
      el.end = Date.now();
      el.duration = el.end - el.start;
      el.isActive = false;
    }
    return el;
  });
  return res.status(200).json({id});
});


app.use(express.urlencoded({ extended: true }));

// Настройка nunjucks
nunjucks.configure('views', {
    autoescape: true,
    express: app
});

// Хранилище таймеров
const timers = {};

// Главная страница — форма создания таймера
app.get('/', (req, res) => {
    res.render('index.njk');
});

// Обработка создания таймера
app.post('/create', (req, res) => {
    const { minutes } = req.body;
    const id = nanoid();
    const duration = parseInt(minutes, 10) * 60 * 1000;
    const expiresAt = Date.now() + duration;

    timers[id] = { expiresAt };
    res.redirect(`/timer/${id}`);
});

// Страница таймера
app.get('/timer/:id', (req, res) => {
    const { id } = req.params;
    const timer = timers[id];

    if (!timer) {
        return res.status(404).send('Таймер не найден');
    }

    res.render('timer.njk', {
        timerId: id,
        expiresAt: timer.expiresAt
    });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`Сервер запущен: http://localhost:${port}`);
});  
