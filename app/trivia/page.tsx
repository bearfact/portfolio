"use client";
import { useState } from "react";
import clsx from "clsx";
import Link from "next/link";
import BackToButton from "@/app/ui/back-tobutton";
import DigSite from "@/app/ui/dig-site";
import { CATEGORIES } from "./categories";

const API_URL = "https://opentdb.com/api.php?amount=10";

type ApiQuestion = {
  type: "multiple" | "boolean";
  difficulty: string;
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

type ApiResponse = {
  response_code: number;
  results: ApiQuestion[];
};

type TriviaQuestion = ApiQuestion & { answers: string[] };

// Long enough for the digger to hop and break ground, however fast the API is.
const MIN_LOADING_MS = 1100;

const STREAK = 3;

type Status = "idle" | "loading" | "playing" | "finished" | "error";

// Sampled from the same d3 interpolateRainbow palette the home page's
// hover-block effect draws from (see app/ui/blocks.tsx).
const CATEGORY_BADGE_COLOR = "rgb(228, 65, 157)";
const DIFFICULTY_BADGE_COLOR = "rgb(26, 199, 194)";

function Badge({ color, children }: { color: string; children: string }) {
  return (
    <span
      className="rounded-full border px-3 py-1 text-xs font-semibold"
      style={{
        color,
        borderColor: color,
        backgroundColor: color.replace("rgb(", "rgba(").replace(")", ", 0.12)"),
      }}
    >
      {children}
    </span>
  );
}

function CategoryPicker({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex w-full max-w-xs flex-col gap-2 text-sm text-gray-400">
      Category
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-lg border-2 border-gray-500 bg-gray-900 px-3 py-2 text-base text-gray-200 transition-colors enabled:hover:border-gray-300 disabled:opacity-50"
      >
        <option value="">All</option>
        {CATEGORIES.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function decodeHtml(html: string) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

const minimumLoadingTime = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? Promise.resolve()
    : new Promise<void>((resolve) => setTimeout(resolve, MIN_LOADING_MS));

/** How many of the latest answers in a row were correct. */
function currentStreak(results: boolean[]) {
  return results.length - 1 - results.lastIndexOf(false);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TriviaPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]); // one per answer
  const [selected, setSelected] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [category, setCategory] = useState(""); // category id, "" for all

  const correct = results.filter(Boolean).length;
  const incorrect = results.length - correct;
  const streak = currentStreak(results);
  const waiting =
    status === "idle" || status === "loading" || status === "error";

  const loadQuestions = async () => {
    setStatus("loading");
    setErrorMsg("");
    const minimum = minimumLoadingTime();
    try {
      const res = await fetch(
        category ? `${API_URL}&category=${category}` : API_URL
      );
      if (!res.ok) throw new Error("Network error, please try again.");
      const data: ApiResponse = await res.json();
      if (data.response_code !== 0 || !data.results?.length) {
        throw new Error("Could not load questions, please try again.");
      }
      const prepared: TriviaQuestion[] = data.results.map((q) => {
        const category = decodeHtml(q.category);
        const question = decodeHtml(q.question);
        const correct_answer = decodeHtml(q.correct_answer);
        const incorrect_answers = q.incorrect_answers.map(decodeHtml);
        return {
          ...q,
          category,
          question,
          correct_answer,
          incorrect_answers,
          answers: shuffle([correct_answer, ...incorrect_answers]),
        };
      });
      await minimum;
      setQuestions(prepared);
      setIndex(0);
      setResults([]);
      setSelected(null);
      setStatus("playing");
    } catch (err) {
      await minimum;
      setErrorMsg(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setStatus("error");
    }
  };

  const current = questions[index];

  const handleAnswer = (answer: string) => {
    if (selected !== null) return;
    setSelected(answer);
    setResults((r) => [...r, answer === current.correct_answer]);
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      setStatus("finished");
    }
  };

  return (
    <div className="py-6 sm:py-8">
      <div className="mx-auto max-w-3xl px-6 lg:px-8">
        <BackToButton href="/" title="Home" align="start" />

        <h1 className="text-4xl font-bold mb-8 text-center">Trivia</h1>

        {/* The button stands on the dig site's ground, next to the digger. */}
        {waiting && (
          <div className="flex flex-col items-center gap-24 mt-16">
            <div className="flex w-full flex-col items-center gap-8">
              <p
                role="status"
                className={clsx(
                  "text-center max-w-md",
                  status === "error" ? "text-red-400" : "text-gray-300"
                )}
              >
                {status === "idle" &&
                  "Answer 10 trivia questions and see how you do."}
                {status === "loading" && "Digging up questions\u2026"}
                {status === "error" && errorMsg}
              </p>
              <CategoryPicker
                value={category}
                onChange={setCategory}
                disabled={status === "loading"}
              />
            </div>
            <button
              onClick={loadQuestions}
              disabled={status === "loading"}
              className="w-36 rounded-lg border-2 border-emerald-500/60 py-3 text-xl font-semibold text-gray-200 transition-colors enabled:hover:border-emerald-400 enabled:hover:text-gray-100 disabled:opacity-50 bg-emerald-500/5"
            >
              {status === "error" ? "Try Again" : "Begin"}
            </button>
          </div>
        )}

        {status === "playing" && current && (
          <div>
            <div className="flex justify-between items-center text-sm text-gray-400 mb-4">
              <span>
                Question {index + 1} of {questions.length}
              </span>
              <div className="flex gap-2">
                <Badge color={CATEGORY_BADGE_COLOR}>{current.category}</Badge>
                <Badge color={DIFFICULTY_BADGE_COLOR}>{current.difficulty}</Badge>
              </div>
            </div>
            <div className="rounded-lg border-2 border-gray-500 p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-semibold mb-6">
                {current.question}
              </h2>
              <div className="flex flex-col gap-3">
                {current.answers.map((answer) => {
                  const isSelected = selected === answer;
                  const isCorrectAnswer = answer === current.correct_answer;
                  const showResult = selected !== null;
                  return (
                    <button
                      key={answer}
                      onClick={() => handleAnswer(answer)}
                      disabled={selected !== null}
                      className={clsx(
                        "text-left rounded-lg border-2 px-5 py-3 transition-colors",
                        !showResult &&
                          "border-gray-500 hover:border-gray-300 text-gray-300 hover:text-gray-100",
                        showResult &&
                          isCorrectAnswer &&
                          "border-emerald-500 bg-emerald-500/10 text-gray-100",
                        showResult &&
                          isSelected &&
                          !isCorrectAnswer &&
                          "border-red-500 bg-red-500/10 text-gray-100",
                        showResult &&
                          !isSelected &&
                          !isCorrectAnswer &&
                          "border-gray-700 text-gray-500"
                      )}
                    >
                      {answer}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center mt-4 min-h-11">
              <div
                aria-live="polite"
                className="text-sm font-semibold text-emerald-400"
              >
                {streak >= STREAK && `${streak} in a row!`}
              </div>
              {selected !== null && (
                <button
                  onClick={handleNext}
                  className="rounded-lg border-2 border-emerald-500/60 px-6 py-2 font-semibold text-gray-200 transition-colors hover:border-emerald-400 hover:text-gray-100 bg-emerald-500/5"
                >
                  {index + 1 < questions.length ? "Next Question" : "See Results"}
                </button>
              )}
            </div>
          </div>
        )}

        {status === "finished" && (
          <div className="mt-16 flex flex-col items-center gap-6">
            <h2 className="text-2xl font-semibold">
              You scored {correct} / {questions.length}
            </h2>
            <div className="text-gray-300">
              {correct} correct &middot; {incorrect} incorrect
            </div>
            <CategoryPicker value={category} onChange={setCategory} />
            <div className="flex gap-4 mt-4">
              <button
                onClick={loadQuestions}
                className="rounded-lg border-2 border-emerald-500/60 px-6 py-2 font-semibold text-gray-200 transition-colors hover:border-emerald-400 hover:text-gray-100 bg-emerald-500/5"
              >
                Play Again
              </button>
              <Link
                href="/"
                className="rounded-lg border-2 border-gray-500 px-6 py-2 font-semibold text-gray-300 transition-colors hover:border-gray-300 hover:text-gray-100"
              >
                I&apos;m Done
              </Link>
            </div>
          </div>
        )}

        <DigSite
          mode={status}
          results={results}
          index={index}
          total={questions.length || 10}
          streakLength={STREAK}
          // Launch: pull the ground line up to the bottom of the button.
          // Playing: tuck the empty sky above the digger under the buttons.
          className={
            waiting ? "-mt-[136px]" : status === "playing" ? "-mt-8" : "mt-2"
          }
        />
      </div>
    </div>
  );
}
