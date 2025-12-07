const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// メインページ：一覧＋投稿フォーム
router.get("/", async (req, res) => {
  try {
    const blogs = await prisma.blog.findMany({
      orderBy: { postedAt: "desc" },
    });
    res.render("index", { blogs });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading blogs");
  }
});

// 新規投稿（タイトル・投稿日・内容）
// <form action="/" method="POST"> に合わせてルートは "/" の POST にしています
router.post("/", async (req, res) => {
  const { title, postedAt, content } = req.body;
  try {
    // postedAt は <input type="date"> から "YYYY-MM-DD" で来る想定
    // ずれ防止のため 00:00:00 を UTC 扱いで入れる
    const date = postedAt ? new Date(`${postedAt}T00:00:00Z`) : new Date();

    await prisma.blog.create({
      data: { title, postedAt: date, content },
    });
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating blog");
  }
});

// 検索結果表示ページ（POSTのみ） /search
router.post("/search", async (req, res) => {
  const q = (req.body.q || "").trim();
  try {
    const results = await prisma.blog.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { content: { contains: q, mode: "insensitive" } },
        ],
      },
      orderBy: { postedAt: "desc" },
    });
    res.render("search", { q, results });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error searching");
  }
});

module.exports = router;
