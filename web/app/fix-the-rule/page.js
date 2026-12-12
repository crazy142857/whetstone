import FixRuleGame from "./FixRuleGame";

export const metadata = { title: "Fix the Rule" };

export default async function Page(props) {
  const sp = await props.searchParams;
  const seed = typeof sp?.seed === "string" && /^[a-z0-9-]{1,32}$/i.test(sp.seed) ? sp.seed : null;
  return <FixRuleGame challengeSeed={seed} />;
}
