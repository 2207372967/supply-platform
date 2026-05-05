"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-4">
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-rose-800">
        <h1 className="text-lg font-semibold">页面出现错误</h1>
        <p className="mt-2 text-sm">{error.message}</p>
        <button
          className="mt-4 rounded-md bg-rose-700 px-4 py-2 text-sm font-semibold text-white"
          onClick={reset}
          type="button"
        >
          重试
        </button>
      </div>
    </main>
  );
}
