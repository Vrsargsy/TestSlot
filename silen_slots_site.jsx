// Простая версия локального сайта-казино без реальных денег
// Используется React (Next.js/CRA), Tailwind для стилей
// Бэкенд должен быть реализован отдельно на Node.js или Flask
// Ниже - только фронтенд (основа слота + баланс по ссылке)

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function SlotPage() {
  const [token, setToken] = useState("");
  const [balance, setBalance] = useState(null);
  const [result, setResult] = useState("");
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromURL = urlParams.get("token");
    if (!tokenFromURL) {
      alert("Персональная ссылка недействительна.");
      return;
    }
    setToken(tokenFromURL);
    fetchBalance(tokenFromURL);
  }, []);

  const fetchBalance = async (token) => {
    const res = await fetch(`/api/get_balance?token=${token}`);
    const data = await res.json();
    setBalance(data.balance);
  };

  const spin = async () => {
    if (spinning || balance === null || balance <= 0) return;
    setSpinning(true);
    setResult("...");

    const res = await fetch(`/api/spin?token=${token}`, { method: "POST" });
    const data = await res.json();

    setTimeout(() => {
      setBalance(data.newBalance);
      setResult(data.result);
      setSpinning(false);
    }, 1000);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
      <Card className="w-full max-w-md text-center bg-gray-800 shadow-xl rounded-2xl p-6">
        <CardContent>
          <h1 className="text-2xl font-bold mb-4">Silen Slots</h1>
          <p className="mb-2">Ваш баланс: <strong>{balance !== null ? balance : "..."}</strong></p>
          <motion.div
            className="text-3xl font-mono my-6"
            animate={{ rotate: spinning ? 360 : 0 }}
            transition={{ repeat: spinning ? Infinity : 0, duration: 1 }}
          >
            🎰 {result || ""}
          </motion.div>
          <Button disabled={spinning || balance <= 0} onClick={spin}>
            Крутить слот
          </Button>
        </CardContent>
      </Card>
    </main>
  );
} // конец компонента

// Пример API-ответа для /api/spin:
// {
//   "result": "🔔🍋🍒",
//   "newBalance": 980
// }

// Бэкенд реализует:
// GET /api/get_balance?token=abc123
// POST /api/spin?token=abc123 -> списывает 10 очков, шанс выигрыша
// Хранение токенов и баланса в JSON или базе
