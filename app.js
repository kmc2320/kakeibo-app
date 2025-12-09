var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

var indexRouter = require("./routes/index");
var createRouter = require("./routes/create");
var updateRouter = require("./routes/update");
var deleteRouter = require("./routes/delete");
var itemRouter = require("./routes/item");

// 🔽 追加：家計簿アプリ用ルーター
var authRouter = require("./routes/auth");
var itemsRouter = require("./routes/items");

// 🔽 追加：セッション管理（ログイン用）
const session = require("express-session");

var app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// 🔽 追加：ログイン機能に必要
app.use(
  session({
    secret: "kakeibo-secret-key",
    resave: false,
    saveUninitialized: false,
  })
);

// 🔽 追加：認証ルート（/login, /register, /logout）
app.use("/", authRouter);

// 既存の機能（壊さない！）
app.use("/", indexRouter);
app.use("/create", createRouter);
app.use("/update", updateRouter);
app.use("/delete", deleteRouter);
app.use("/item", itemRouter);

// 🔽 追加：家計簿の CRUD ルート
app.use("/items", itemsRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};
  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
