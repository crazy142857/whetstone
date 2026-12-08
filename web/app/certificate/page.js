import CertificateClient from "./CertificateClient";

export const metadata = { title: "Certificate" };

export default async function Page(props) {
  const sp = await props.searchParams;
  const path = typeof sp?.path === "string" && /^[a-z-]{1,40}$/.test(sp.path) ? sp.path : null;
  return <CertificateClient pathId={path} />;
}
