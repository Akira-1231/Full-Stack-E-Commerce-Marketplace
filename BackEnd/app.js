var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
require('dotenv').config();
var mongoose = require('mongoose');
const cors    = require('cors')

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var adminRouter = require('./routes/admin');
var cartRouter = require('./routes/cart');
var orderRouter = require('./routes/order');
var wishlistRouter = require('./routes/wishlist')
var photoRouter = require('./routes/photo')

var app = express();

const User = require('./models/user');
let sseClients = [];
app.locals.sseClients = sseClients;

app.use(cors({
  origin: 'http://localhost:9528',   
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true
}));
app.options('*', cors());

mongoose.connect(process.env.MONGO_URL)
.then(() => {
  console.log('MongoDB connected');
})
.catch(err => {
  console.error('MongoDB connection error:', err);
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/admin', adminRouter);
app.use('/cart', cartRouter);
app.use('/order', orderRouter);
app.use('/wishlist', wishlistRouter);
app.use('/photo', photoRouter);

var imageRouter = require('./routes/image')
app.use('/image', imageRouter)

app.get('/events', async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).send('Missing userId');

  const isAdmin = req.query.isAdmin;

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write('\n');

  sseClients.push({ userId, isAdmin, res });
  // console.log(sseClients)
  app.locals.sseClients = sseClients;

  req.on('close', () => {
    sseClients = sseClients.filter(c => c.res !== res);
    app.locals.sseClients = sseClients;
  });
});


function broadcastToAdmins(payload) {
  // console.log(payload)
  const sseClients = app.locals.sseClients || [];
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  sseClients.forEach(client => {
    if (client.isAdmin) {
      // console.log(client)
      client.res.write(data);
    }
  });
}

function sendToUser(userId, payload) {
  const sseClients = app.locals.sseClients || [];
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  sseClients.forEach(client => {
    if (client.userId === userId) {
      client.res.write(data);
    }
  });
}


app.locals.broadcastToAdmins = broadcastToAdmins;
app.locals.sendToUser = sendToUser;

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});



module.exports = app;
