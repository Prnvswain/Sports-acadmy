import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SAMS — Sports Academy Management SaaS",
  description:
    "Manage your sports academy with ease. Coaches, students, fees, attendance, and performance — all in one platform.",
};

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          SAMS
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Sports Academy Management SaaS — Landing page coming in Phase 24
        </p>
      </div>
    </main>
  );
}
