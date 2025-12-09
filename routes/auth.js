const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const bcrypt = require("bcryptjs");

// 新規登録
router.get("/register", (req, res) => {
  res.render("register");
});

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { email, password: hash },
  });

  res.redirect("/login");
});

// ログイン
router.get("/login", (req, res) => {
  res.render("login");
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.send("メールまたはパスワードが違います");

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.send("メールまたはパスワードが違います");

  req.session.userId = user.id;
  res.redirect("/");
});

// ログアウト
router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

module.exports = router;
