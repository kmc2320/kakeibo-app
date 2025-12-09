// routes/item.js
const express = require("express");
const router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// 認証チェック用のヘルパー
function requireLogin(req, res) {
  if (!req.session.userId) {
    res.redirect("/login");
    return false;
  }
  return true;
}

// =============================
// 新規作成ページ表示  GET /item/new
// =============================
router.get("/new", (req, res) => {
  if (!requireLogin(req, res)) return;
  res.render("newItem");
});

// =============================
// 新規作成 POST /item/create
// =============================
router.post("/create", async (req, res) => {
  try {
    if (!requireLogin(req, res)) return;

    const userId = req.session.userId;
    let { type, event, amount, memo, date } = req.body;

    // ---- 日付の扱い（JSTで保存する）----
    // フォームで日付が空なら「今日（日本時間）」を使う
    if (!date) {
      const now = new Date();
      now.setHours(now.getHours() + 9); // UTC → JST に補正
      date = now.toISOString().slice(0, 10); // "yyyy-mm-dd"
    }
    // "yyyy-mm-ddT00:00:00+09:00" として Date に変換
    const createdAt = new Date(date + "T00:00:00+09:00");

    await prisma.item.create({
      data: {
        userId,
        type,
        event,
        amount: Number(amount),
        memo: memo || "",
        createdAt,          // ★ 日本時間ベースの日付で保存
      },
    });

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating item");
  }
});

// =============================
// 編集ページ表示 GET /item/edit/:id
// =============================
router.get("/edit/:id", async (req, res) => {
  try {
    if (!requireLogin(req, res)) return;

    const userId = req.session.userId;
    const id = Number(req.params.id);

    const item = await prisma.item.findUnique({ where: { id } });

    if (!item || item.userId !== userId) {
      return res.status(404).send("Not found");
    }

    res.render("editItem", { item });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading edit page");
  }
});

// =============================
// 編集 POST /item/edit/:id
// =============================
router.post("/edit/:id", async (req, res) => {
  try {
    if (!requireLogin(req, res)) return;

    const userId = req.session.userId;
    const id = Number(req.params.id);
    let { type, event, amount, memo, date } = req.body;

    const data = {
      type,
      event,
      amount: Number(amount),
      memo: memo || "",
    };

    // 編集フォームで日付が送られてきた場合のみ、createdAt も更新
    if (date) {
      const newDate = new Date(date + "T00:00:00+09:00");
      data.createdAt = newDate;
    }

    // （本番なら userId チェックも入れるとより安全）
    await prisma.item.update({
      where: { id },
      data,
    });

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating item");
  }
});

// =============================
// 削除 GET /item/delete/:id
// =============================
router.get("/delete/:id", async (req, res) => {
  try {
    if (!requireLogin(req, res)) return;

    const userId = req.session.userId;
    const id = Number(req.params.id);

    // （本番なら userId チェックも推奨）
    await prisma.item.delete({
      where: { id },
    });

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting item");
  }
});

// =============================
// 詳細表示 GET /item/detail?id=◯
// =============================
router.get("/detail", async (req, res) => {
  try {
    if (!requireLogin(req, res)) return;

    const userId = req.session.userId;
    const id = Number(req.query.id); // ★ URLパラメータ（query）から取得

    if (!id) {
      return res.status(400).send("Invalid id");
    }

    const item = await prisma.item.findUnique({
      where: { id },
    });

    // 自分のデータ以外は見せない
    if (!item || item.userId !== userId) {
      return res.status(404).send("Not found");
    }

    res.render("itemDetail", { item });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading detail page");
  }
});

module.exports = router;
