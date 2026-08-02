import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/orders")({ component: () => <main className="flex min-h-screen items-center justify-center bg-cream text-center"><div><p className="font-display text-4xl text-espresso">Orders</p><p className="mt-3 text-espresso/60">Coming soon, beautifully.</p></div></main> });
