import DailyGame from "./DailyGame";

export const metadata = { title: "Daily puzzle" };

export default async function Page(props) {
  const sp = await props.searchParams;
  const date = typeof sp?.seed === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.seed) ? sp.seed : null;
  return <DailyGame linkDate={date} />;
}
