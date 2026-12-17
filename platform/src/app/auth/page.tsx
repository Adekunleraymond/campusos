import AuthForm from "./AuthForm";

export default async function AuthPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return <AuthForm initialError={params.error} />;
}
