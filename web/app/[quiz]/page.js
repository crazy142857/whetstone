import { notFound } from "next/navigation";
import QuizGame from "@/components/QuizGame";
import { QUIZ_BY_SLUG } from "@/lib/quiz";

// Every quiz game lives at /<slug>. Fixed routes (/spin, /charts, ...) win
// over this one, so a quiz slug must not clash with them (tests check).
export async function generateMetadata(props) {
  const { quiz } = await props.params;
  const game = QUIZ_BY_SLUG[quiz];
  return game ? { title: game.name } : {};
}

export default async function Page(props) {
  const { quiz } = await props.params;
  if (!QUIZ_BY_SLUG[quiz]) notFound();
  const sp = await props.searchParams;
  const seed = typeof sp?.seed === "string" && /^[a-z0-9-]{1,32}$/i.test(sp.seed) ? sp.seed : null;
  return <QuizGame slug={quiz} challengeSeed={seed} />;
}
