"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getInterviewerSettings,
  saveInterviewerSettings,
  InterviewerSettings,
  VOICE_OPTIONS,
} from "@/lib/settings-store";

export default function InterviewerSettingsPage() {
  const [settings, setSettings] = useState<InterviewerSettings | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setSettings(getInterviewerSettings());
  }, []);

  const handleSave = () => {
    if (settings) {
      saveInterviewerSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const currentVoice = VOICE_OPTIONS.find(v => v.value === settings?.voice);
  const previewSupported = currentVoice?.previewSupported ?? false;

  const previewVoice = async () => {
    if (!settings || isPreviewing || !previewSupported) return;

    setIsPreviewing(true);

    try {
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const voiceLabel = currentVoice?.label.split(" ")[0] || settings.voice;

      const response = await fetch("/api/preview-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voice: settings.voice,
          name: voiceLabel,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate preview");
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setIsPreviewing(false);
        URL.revokeObjectURL(audioUrl);
      };

      audio.onerror = () => {
        setIsPreviewing(false);
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (error) {
      console.error("Preview error:", error);
      setIsPreviewing(false);
    }
  };

  if (!settings) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Interviewer Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Customize how the AI interviewer presents themselves
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Identity</CardTitle>
          <CardDescription>
            Basic information about the interviewer
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Interviewer Name</Label>
            <Input
              id="name"
              value={settings.name}
              onChange={(e) =>
                setSettings({ ...settings, name: e.target.value })
              }
              placeholder="Alex"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="voice">Voice</Label>
            <div className="flex gap-2">
              <Select
                value={settings.voice}
                onValueChange={(value) =>
                  setSettings({ ...settings, voice: value as InterviewerSettings["voice"] })
                }
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                  {VOICE_OPTIONS.map((voice) => (
                    <SelectItem key={voice.value} value={voice.value}>
                      {voice.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="outline"
                onClick={previewVoice}
                disabled={isPreviewing || !previewSupported}
                className="shrink-0"
              >
                {isPreviewing ? "Playing..." : "Preview"}
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              {previewSupported
                ? "Click Preview to hear how this voice sounds"
                : "Preview not available for this voice (Realtime API only)"
              }
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Personality</CardTitle>
          <CardDescription>
            Define how the interviewer behaves and interacts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="personality">Personality Traits</Label>
            <Textarea
              id="personality"
              value={settings.personality}
              onChange={(e) =>
                setSettings({ ...settings, personality: e.target.value })
              }
              rows={4}
              placeholder="Warm, curious, empathetic..."
            />
            <p className="text-xs text-gray-500">
              Describe the interviewer&apos;s demeanor and approach
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="style">Speaking Style</Label>
            <Textarea
              id="style"
              value={settings.speakingStyle}
              onChange={(e) =>
                setSettings({ ...settings, speakingStyle: e.target.value })
              }
              rows={3}
              placeholder="Conversational, relaxed..."
            />
            <p className="text-xs text-gray-500">
              How the interviewer should speak and pace the conversation
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timing</CardTitle>
          <CardDescription>
            Control conversation pacing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex justify-between">
              <Label>Silence Detection (ms)</Label>
              <span className="text-sm text-gray-500">
                {settings.silenceDurationMs}ms
              </span>
            </div>
            <Slider
              value={[settings.silenceDurationMs]}
              onValueChange={(value) =>
                setSettings({ ...settings, silenceDurationMs: value[0] })
              }
              min={200}
              max={1500}
              step={100}
            />
            <p className="text-xs text-gray-500">
              How long to wait after the user stops speaking before responding.
              Higher values give users more time to think.
            </p>
          </div>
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
