const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// 新規作成ページ
router.get("/new", (req, res) => {
  res.render("newItem");
});

// 作成POST
router.post("/new", async (req, res) => {
  const { amount, type, event, memo } = req.body;

  await prisma.item.create({
    data: {
      userId: req.session.userId,
      amount: Number(amount),
      type,
      event,
      memo
    }
  });

  res.redirect("/");
});

// 編集ページ
router.get("/:id/edit", async (req, res) => {
  const item = await prisma.item.findUnique({
    where: { id: Number(req.params.id) }
  });
  res.render("editItem", { item });
});

// 更新
router.post("/:id/edit", async (req, res) => {
  const { amount, type, event, memo } = req.body;

  await prisma.item.update({
    where: { id: Number(req.params.id) },
    data: { amount: Number(amount), type, event, memo }
  });

  res.redirect("/");
});

// 削除
router.post("/:id/delete", async (req, res) => {
  await prisma.item.delete({ where: { id: Number(req.params.id) } });
  res.redirect("/");
});

module.exports = router;
