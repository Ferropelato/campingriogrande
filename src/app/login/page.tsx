import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-xl text-white">
            🏕
          </div>
          <h1 className="font-serif text-xl font-semibold text-stone-900">
            Camping Río Grande
          </h1>
          <p className="mt-1 text-sm text-stone-500">Panel interno</p>
        </div>
        <LoginForm next={next ?? "/admin"} />
      </div>
    </main>
  );
}
