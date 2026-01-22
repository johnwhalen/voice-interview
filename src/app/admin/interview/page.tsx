"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  getInterviewSettings,
  saveInterviewSettings,
  InterviewSettings,
} from "@/lib/settings-store";

export default function InterviewSettingsPage() {
  const [settings, setSettings] = useState<InterviewSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(getInterviewSettings());
  }, []);

  const handleSave = () => {
    if (settings) {
      saveInterviewSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const updateFollowUp = (index: number, value: string) => {
    if (!settings) return;
    const updated = [...settings.followUpQuestions];
    updated[index] = value;
    setSettings({ ...settings, followUpQuestions: updated });
  };

  const addFollowUp = () => {
    if (!settings) return;
    setSettings({
      ...settings,
      followUpQuestions: [...settings.followUpQuestions, ""],
    });
  };

  const removeFollowUp = (index: number) => {
    if (!settings) return;
    setSettings({
      ...settings,
      followUpQuestions: settings.followUpQuestions.filter((_, i) => i !== index),
    });
  };

  if (!settings) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Interview Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Configure the interview structure and questions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Topic & Duration</CardTitle>
          <CardDescription>
            What is this interview about?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="topic">Interview Topic</Label>
            <Input
              id="topic"
              value={settings.topic}
              onChange={(e) =>
                setSettings({ ...settings, topic: e.target.value })
              }
              placeholder="General UX Feedback"
            />
            <p className="text-xs text-gray-500">
              The main subject of the interview
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between">
              <Label>Target Duration</Label>
              <span className="text-sm text-gray-500">
                {settings.targetDurationMinutes} minutes
              </span>
            </div>
            <Slider
              value={[settings.targetDurationMinutes]}
              onValueChange={(value) =>
                setSettings({ ...settings, targetDurationMinutes: value[0] })
              }
              min={3}
              max={30}
              step={1}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions</CardTitle>
          <CardDescription>
            Define the interview flow
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="opening">Opening Question</Label>
            <Textarea
              id="opening"
              value={settings.openingQuestion}
              onChange={(e) =>
                setSettings({ ...settings, openingQuestion: e.target.value })
              }
              rows={2}
              placeholder="Tell me about a recent experience..."
            />
            <p className="text-xs text-gray-500">
              The first question after the introduction
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Follow-up Questions</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFollowUp}
              >
                + Add
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              Questions the interviewer can use to probe deeper
            </p>
            {settings.followUpQuestions.map((question, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={question}
                  onChange={(e) => updateFollowUp(index, e.target.value)}
                  placeholder="Follow-up question..."
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFollowUp(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  ×
                </Button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="closing">Closing Statement</Label>
            <Textarea
              id="closing"
              value={settings.closingStatement}
              onChange={(e) =>
                setSettings({ ...settings, closingStatement: e.target.value })
              }
              rows={2}
              placeholder="Is there anything else you'd like to share?"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Custom Instructions</CardTitle>
          <CardDescription>
            Additional guidance for the AI interviewer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={settings.customInstructions}
            onChange={(e) =>
              setSettings({ ...settings, customInstructions: e.target.value })
            }
            rows={4}
            placeholder="Any additional instructions or context for the interviewer..."
          />
          <p className="text-xs text-gray-500 mt-2">
            These instructions will be added to the system prompt
          </p>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button onClick={handleSave} className="w-full">
          {saved ? "Saved!" : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
