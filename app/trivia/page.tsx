"use client";
import { useState } from "react";
import clsx from "clsx";
import Link from "next/link";
import { SOIL_COLOR, blockButton } from "@/app/ui/block-button";
import BlockTitle from "@/app/ui/block-title";
import { RAINBOW_COLORS } from "@/app/ui/colors";
import DigSite from "@/app/ui/dig-site";
import { pixelFont } from "@/app/ui/pixel-font";
import styles from "@/app/ui/dig.module.css";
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

const QUESTION_COLOR = RAINBOW_COLORS[18];
const GO_COLOR = RAINBOW_COLORS[50];
const WRONG_COLOR = RAINBOW_COLORS[78];

const CHECK = ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."];
const CROSS = ["#....#", "##..##", ".####.", ".####.", "##..##", "#....#"];

/** A small pixel drawing, one square per #. */
function PixelIcon({ rows }: { rows: string[] }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      className="h-5 w-6 shrink-0"
      shapeRendering="crispEdges"
    >
      {rows.flatMap((row, y) =>
        Array.from(row).map(
          (cell, x) =>
            cell === "#" && (
              <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
            )
        )
      )}
    </svg>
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
    <label className="flex w-full max-w-xs flex-col gap-2 text-gray-300">
      Category
      <span className="relative block">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={clsx(
            styles.block,
            "w-full cursor-pointer appearance-none py-3 pr-12 pl-4 text-base font-medium focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-default disabled:opacity-50"
          )}
          style={{ "--block": SOIL_COLOR } as React.CSSProperties}
        >
          <option value="">All</option>
          {CATEGORIES.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[#1a0d12]">
          <svg
            aria-hidden="true"
            viewBox="0 0 7 4"
            className="w-4"
            fill="currentColor"
            shapeRendering="crispEdges"
          >
            <path d="M0 0h7v1H0zM1 1h5v1H1zM2 2h3v1H2zM3 3h1v1H3z" />
          </svg>
        </span>
      </span>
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
    <div className="relative isolate flex min-h-screen flex-col overflow-x-clip">
      <div className="mx-auto flex w-full max-w-3xl grow flex-col px-4 pt-24 sm:px-6">
        <main className="flex grow flex-col">
          <div
            className={clsx(
              "mx-auto w-full",
              status === "playing" ? "mb-6 max-w-44" : "mt-4 mb-10 max-w-lg"
            )}
          >
            <BlockTitle text="Trivia" />
          </div>

          {/* The button stands on the soil, next to the digger. */}
          {waiting && (
            <div className="flex grow flex-col items-center">
              <div className="mb-24 flex w-full flex-col items-center gap-8">
                <p
                  role="status"
                  className={clsx(
                    "max-w-md text-center text-lg",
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
                {...blockButton(
                  GO_COLOR,
                  "mt-auto w-36 px-2! whitespace-nowrap disabled:opacity-50"
                )}
              >
                {status === "error" ? "Try Again" : "Begin"}
              </button>
            </div>
          )}

          {status === "playing" && current && (
            <div>
              <div
                className={clsx(styles.block, "p-5 sm:p-8")}
                style={
                  {
                    "--block": QUESTION_COLOR,
                    height: "auto",
                  } as React.CSSProperties
                }
              >
                <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm font-medium tabular-nums">
                  <span>
                    Question {index + 1} of {questions.length}
                  </span>
                  <span>
                    {current.category} &middot;{" "}
                    <span className="capitalize">{current.difficulty}</span>
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold text-balance sm:text-2xl">
                  {current.question}
                </h2>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                {current.answers.map((answer) => {
                  const showResult = selected !== null;
                  const right = showResult && answer === current.correct_answer;
                  const wrong = selected === answer && !right;
                  const spent = showResult && !right && !wrong;
                  return (
                    <button
                      key={answer}
                      onClick={() => handleAnswer(answer)}
                      disabled={showResult}
                      className={clsx(
                        styles.block,
                        styles.loose,
                        "flex min-h-16 cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left font-semibold disabled:cursor-default"
                      )}
                      style={
                        {
                          "--block": right
                            ? GO_COLOR
                            : wrong
                              ? WRONG_COLOR
                              : spent
                                ? "#33211c"
                                : SOIL_COLOR,
                          "--lift": "3px",
                          color: spent ? SOIL_COLOR : undefined,
                        } as React.CSSProperties
                      }
                    >
                      <span className="min-w-0 wrap-break-word">{answer}</span>
                      {right && (
                        <>
                          <PixelIcon rows={CHECK} />
                          <span className="sr-only">(correct answer)</span>
                        </>
                      )}
                      {wrong && (
                        <>
                          <PixelIcon rows={CROSS} />
                          <span className="sr-only">
                            (your answer, incorrect)
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex min-h-14 items-center justify-between gap-4">
                <div
                  aria-live="polite"
                  className={clsx(pixelFont.className, "text-3xl leading-none")}
                  style={{ color: GO_COLOR }}
                >
                  {streak >= STREAK && `${streak} in a row!`}
                </div>
                {selected !== null && (
                  <button onClick={handleNext} {...blockButton(GO_COLOR)}>
                    {index + 1 < questions.length
                      ? "Next Question"
                      : "See Results"}
                  </button>
                )}
              </div>
            </div>
          )}

          {status === "finished" && (
            <div className="flex flex-col items-center gap-6">
              <div className="text-center">
                <h2
                  className={clsx(
                    pixelFont.className,
                    "text-6xl leading-none sm:text-7xl"
                  )}
                >
                  You scored{" "}
                  <span className="whitespace-nowrap">
                    {correct} / {questions.length}
                  </span>
                </h2>
                <p className="mt-3 text-lg text-gray-300">
                  {correct} correct &middot; {incorrect} incorrect
                </p>
              </div>
              <CategoryPicker value={category} onChange={setCategory} />
              <div className="mt-2 flex flex-wrap justify-center gap-4">
                <button onClick={loadQuestions} {...blockButton(GO_COLOR)}>
                  Play Again
                </button>
                <Link href="/" {...blockButton(SOIL_COLOR)}>
                  I&apos;m Done
                </Link>
              </div>
            </div>
          )}
        </main>

        <DigSite
          mode={status}
          results={results}
          index={index}
          total={questions.length || 10}
          streakLength={STREAK}
          // Launch: pull the ground line up to the bottom of the button.
          // Playing: tuck the empty sky above the digger under the buttons.
          // The bottom margin puts the soil at the canvas's ground line.
          className={clsx(
            "mb-[-22px]",
            waiting ? "-mt-[136px]" : status === "playing" ? "-mt-8" : "mt-2"
          )}
        />
      </div>

      <div aria-hidden="true" className="relative -z-10">
        <div className={clsx(styles.layer, styles.layer1, "h-24")} />
        <div className={clsx(styles.layer, styles.layer2, "h-20")} />
      </div>
    </div>
  );
}
