// route/delete.js
var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// 削除用のフォーム表示
router.get("/all", async (req, res) => {
  try {
    // Student テーブルの全データを削除
    await prisma.student.deleteMany();

    // 確認用メッセージをブラウザに表示（必要に応じて変更OK）
    res.send("✅ 全データを削除しました。");
  } catch (error) {
    console.error("❌ 削除中にエラー:", error);
    res.status(500).send("エラーが発生しました。");
  }
});

module.exports = router;

