const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// --- 全削除 ---
router.get("/all", async (req, res) => {
  try {
    await prisma.student.deleteMany(); // ← Student テーブルの全削除
    res.send("全データを削除しました。");
  } catch (err) {
    console.error(err);
    res.status(500).send("削除に失敗しました");
  }
});

module.exports = router;


// フォーム表示提出後の処理
router.post("/", async function (req, res, next) {
  try {
    await prisma.student.create({
      data: {
        id: Number(req.body.id),
        name: req.body.name,
        StudentNum: Number(req.body.StudentNum),
        Grade: Number(req.body.Grade),
      },
    });
    res.status(201).redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating student");
  }
});

module.exports = router;