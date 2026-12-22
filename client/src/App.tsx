import { APP_NAME } from "@shared/constants/app.const";

export function App() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <h1 className="text-center text-2xl font-semibold text-slate-800">{APP_NAME}</h1>
    </main>
  );
}
