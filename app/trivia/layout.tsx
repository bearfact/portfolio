import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trivia",
  description:
    "A ten-question trivia game. Pick a category and dig up a block for every correct answer.",
};

export default function TriviaLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
