import { InterviewPanel } from "@/components/InterviewPanel";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">
            Voice UX Interview
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Have a conversation with Alex, our AI UX researcher
          </p>
        </div>
        <InterviewPanel />
      </main>
    </div>
  );
}
