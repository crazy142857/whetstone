import DeclutterGame from "./DeclutterGame";

export const metadata = { title: "Dashboard Declutter" };

export default async function Page(props) {
  const sp = await props.searchParams;
  const seed = typeof sp?.seed === "string" && /^[a-z0-9-]{1,32}$/i.test(sp.seed) ? sp.seed : null;
  return <DeclutterGame challengeSeed={seed} />;
}
