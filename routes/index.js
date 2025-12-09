var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// メインページ（家計簿）
router.get("/", async (req, res) => {
  try {
    // ログインしているか確認
    const userId = req.session.userId;
    if (!userId) {
      return res.redirect("/login");
    }

    // クエリパラメータを取得
    const { type, start, end } = req.query;

    // 検索条件のベース（ログイン中のユーザーだけ）
    const where = { userId };

    // 収支タイプフィルタ
if (type && type !== "all") {
  where.type = type;
}

// 日付フィルタ
if (start && end) {
  const startDate = new Date(start + "T00:00:00+09:00");
  const endDate   = new Date(end   + "T23:59:59+09:00");

  where.createdAt = {
    gte: startDate,
    lte: endDate
  };
}


    // アイテム取得（新しい順）
    const items = await prisma.item.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });

    // サマリー計算
    const income = items
      .filter((i) => i.type === "income")
      .reduce((a, b) => a + b.amount, 0);

    const expense = items
      .filter((i) => i.type === "expense")
      .reduce((a, b) => a + b.amount, 0);

    const balance = income - expense;

    // テンプレートに渡す値
    res.render("index", {
      items,
      income,
      expense,
      balance,
      queryType: type || "all",
      queryStart: start || "",
      queryEnd: end || ""
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error rendering index page");
  }
});

module.exports = router;
