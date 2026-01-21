import { useState } from "react";
import { translationData } from "../data";

// normalize text
const normalize = (text: string) => text.toLowerCase().trim();

const () {
  const [answers, setAnswers] = useState<string[]>([]);

  const handleChange = (value: string, index: number) => {
    const newArr = [...answers];
    newArr[index] = value;
    setAnswers(newArr);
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

  // calculate score and progress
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
    if (progressPercent >= 50) return "Tum sahi kar rahe ho 👍";
    if (progressPercent > 0) return "Thoda dhyan do ⚠️";
    return "Shuru karo 📝";
  };

  return (
    <div className="container">
      <h1>Hindi → English Practice</h1>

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
      </div>

      {translationData.map((item, index) => {
        const userAnswer = answers[index] || "";
        const userWords = userAnswer.trim().split(/\s+/).filter(Boolean);
        const statuses = getWordStatus(userAnswer, item.correct);

        return (
          <div key={index}>
            {item.title && <h2 className="title">{item.title}</h2>}

            <div className="row">
              <div className="hindi">{item.hindi}</div>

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
