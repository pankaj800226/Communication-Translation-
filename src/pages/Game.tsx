import { useState, useEffect } from "react";
import Confetti from "react-confetti";
import { translationData } from "../data";

// normalize
const normalize = (text: string) => text.toLowerCase().trim();

type Category =
  | "all"
  | "present"
  | "past"
  | "future"
  | "communication"
  | "interview"
  | "friends"
  | "house";

export default function App() {
  const [answers, setAnswers] = useState<string[]>(() => {
    const saved = localStorage.getItem("userAnswers");
    return saved ? JSON.parse(saved) : [];
  });

  const [showConfetti, setShowConfetti] = useState(false);
  const [badgeLevel, setBadgeLevel] = useState<"" | "bronze" | "silver" | "gold">("");
  const [streak, setStreak] = useState<number>(0);
  const [category, setCategory] = useState<Category>("all");

  const handleChange = (value: string, index: number) => {
    const newArr = [...answers];
    newArr[index] = value;
    setAnswers(newArr);
    localStorage.setItem("userAnswers", JSON.stringify(newArr));
  };

  const getWordStatus = (user: string, correct: string) => {
    const userWords = normalize(user).split(/\s+/).filter(Boolean);
    const correctWords = normalize(correct).split(/\s+/);
    return correctWords.map((word, i) => {
      if (!userWords[i]) return "pending";
      return userWords[i] === word ? "correct" : "wrong";
    });
  };

  const isComplete = (user: string, correct: string) =>
    normalize(user) === normalize(correct);

  const getScore = () => {
    let totalWords = 0;
    let correctWordsCount = 0;

    translationData.forEach((item, index) => {
      const user = answers[index] || "";
      const userWords = normalize(user).split(/\s+/).filter(Boolean);
      const correctWordsArr = normalize(item.correct).split(/\s+/);

      totalWords += correctWordsArr.length;
      userWords.forEach((word, i) => {
        if (word === correctWordsArr[i]) correctWordsCount++;
      });
    });

    return { correctWordsCount, totalWords };
  };

  const { correctWordsCount, totalWords } = getScore();
  const progressPercent = totalWords
    ? Math.round((correctWordsCount / totalWords) * 100)
    : 0;

  const getMessage = () => {
    if (progressPercent === 100) return "Perfect! Sab sahi hai 🎉";
    if (progressPercent >= 75) return "Bahut achha! Almost there 👍";
    if (progressPercent >= 50) return "Tum sahi kar rahe ho 👍";
    if (progressPercent > 0) return "Thoda dhyan do ⚠️";
    return "Shuru karo 📝";
  };

  // Badge + Confetti
  useEffect(() => {
    if (progressPercent >= 100) {
      setBadgeLevel("gold");
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    } else if (progressPercent >= 75) {
      setBadgeLevel("silver");
    } else if (progressPercent >= 50) {
      setBadgeLevel("bronze");
    } else {
      setBadgeLevel("");
    }
  }, [progressPercent]);

  // Daily streak
  useEffect(() => {
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem("lastPracticeDate");
    let currentStreak = Number(localStorage.getItem("streak")) || 0;

    if (lastDate) {
      const last = new Date(lastDate);
      const diff = Math.floor(
        (new Date(today).getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diff === 1) {
        currentStreak += 1;
      } else if (diff > 1) {
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }

    setStreak(currentStreak);
    localStorage.setItem("streak", currentStreak.toString());
    localStorage.setItem("lastPracticeDate", today);
  }, [progressPercent]);

  // 🔹 Category Filter (index-safe)
  const filteredData = translationData
    .map((item, index) => ({ ...item, originalIndex: index }))
    .filter((item) => {
      if (category === "all") return true;

      if (category === "present" || category === "past" || category === "future") {
        return item.tense === category;
      }

      if (item.category) {
        return item.category.toLowerCase() === category;
      }

      return false;
    });

  return (
    <div className="container">
      <h1>Hindi → English Practice kro</h1>

      {/* 🔹 Filter Buttons */}
      <div className="filters">
        {["all", "present", "past", "future", "communication", "interview", "friends", "house"].map(
          (cat) => (
            <button
              key={cat}
              className={category === cat ? "active" : ""}
              onClick={() => setCategory(cat as Category)}
            >
              {cat.toUpperCase()}
            </button>
          )
        )}
      </div>

      {/* Confetti */}
      {showConfetti && <Confetti recycle={false} numberOfPieces={300} />}

      {/* Sticky Header */}
      <div className="sticky-header">
        <div className="progress-container">
          <div
            className="progress-bar"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="progress-text">
          {correctWordsCount} / {totalWords} words correct - {progressPercent}%
        </p>
        <p className="message">{getMessage()}</p>

        {badgeLevel && (
          <div className={`badge ${badgeLevel}`}>
            {badgeLevel === "gold" && "🏆 Gold Badge!"}
            {badgeLevel === "silver" && "🥈 Silver Badge!"}
            {badgeLevel === "bronze" && "🥉 Bronze Badge!"}
          </div>
        )}

        <p className="streak">
          🔥 Daily Streak: {streak} day{streak > 1 ? "s" : ""}
        </p>
      </div>

      {/* 🔹 Practice List */}
      {filteredData.map((item) => {
        const index = item.originalIndex;
        const userAnswer = answers[index] || "";
        const userWords = userAnswer.trim().split(/\s+/).filter(Boolean);
        const statuses = getWordStatus(userAnswer, item.correct);

        return (
          <div key={index}>
            {item.title && <h2 className="title">{item.title}</h2>}

            <div className="row">
              <div className="hindi">{index + 1} : {item.hindi}</div>

              <input
                type="text"
                value={userAnswer}
                onChange={(e) => handleChange(e.target.value, index)}
                placeholder="Type English here..."
                disabled={isComplete(userAnswer, item.correct)}
              />

              <div className="preview">
                {userWords.map((word, i) => (
                  <span
                    key={i}
                    className={
                      statuses[i] === "correct"
                        ? "word correct"
                        : statuses[i] === "wrong"
                          ? "word wrong"
                          : "word pending"
                    }
                  >
                    {word}{" "}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
