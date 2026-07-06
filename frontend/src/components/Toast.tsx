export function Toast({ message }: { message: string }) {
  if (!message) return null;
  return <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-idbi-ink px-4 py-3 text-sm font-semibold text-white shadow-soft">{message}</div>;
}
