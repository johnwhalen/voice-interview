import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Admin Panel
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Configure your voice interview experience
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/admin/interviewer">
          <Card className="hover:border-blue-500 transition-colors cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🎙️</span>
                Interviewer
              </CardTitle>
              <CardDescription>
                Customize the AI interviewer&apos;s personality, voice, and behavior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Name and voice selection</li>
                <li>• Personality traits</li>
                <li>• Speaking style and pacing</li>
              </ul>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/interview">
          <Card className="hover:border-blue-500 transition-colors cursor-pointer h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📋</span>
                Interview
              </CardTitle>
              <CardDescription>
                Configure the interview structure and questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Topic and duration</li>
                <li>• Opening and follow-up questions</li>
                <li>• Custom instructions</li>
              </ul>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
