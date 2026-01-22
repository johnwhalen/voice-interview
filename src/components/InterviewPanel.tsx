"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import {
  getInterviewerSettings,
  getInterviewSettings,
  generateSystemPrompt,
  InterviewerSettings,
  InterviewSettings,
} from "@/lib/settings-store";

interface TranscriptEntry {
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

export function InterviewPanel() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [interviewerSettings, setInterviewerSettings] = useState<InterviewerSettings | null>(null);
  const [interviewSettings, setInterviewSettings] = useState<InterviewSettings | null>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load settings on mount
  useEffect(() => {
    setInterviewerSettings(getInterviewerSettings());
    setInterviewSettings(getInterviewSettings());
  }, []);

  const addTranscript = useCallback((role: "user" | "assistant", text: string) => {
    setTranscript((prev) => [...prev, { role, text, timestamp: new Date() }]);
  }, []);

  const startInterview = useCallback(async () => {
    if (!interviewerSettings || !interviewSettings) return;

    setIsConnecting(true);
    setError(null);
    setTranscript([]);

    try {
      // Get ephemeral token from our API
      const tokenResponse = await fetch("/api/session", { method: "POST" });
      if (!tokenResponse.ok) {
        throw new Error("Failed to get session token");
      }
      const { client_secret } = await tokenResponse.json();

      if (!client_secret?.value) {
        throw new Error("Invalid session response - no client_secret");
      }

      // Create peer connection
      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      // Set up audio element for playback
      const audioEl = document.createElement("audio");
      audioEl.autoplay = true;
      audioRef.current = audioEl;

      pc.ontrack = (e) => {
        audioEl.srcObject = e.streams[0];
      };

      // Get microphone access
      const ms = await navigator.mediaDevices.getUserMedia({ audio: true });
      pc.addTrack(ms.getTracks()[0]);

      // Create data channel for events
      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;

      // Generate dynamic system prompt from settings
      const systemPrompt = generateSystemPrompt(interviewerSettings, interviewSettings);

      dc.onopen = () => {
        // Send session configuration with interview prompt
        dc.send(
          JSON.stringify({
            type: "session.update",
            session: {
              instructions: systemPrompt,
              modalities: ["text", "audio"],
              voice: interviewerSettings.voice,
              turn_detection: {
                type: "server_vad",
                threshold: 0.5,
                prefix_padding_ms: 300,
                silence_duration_ms: interviewerSettings.silenceDurationMs,
              },
              input_audio_transcription: {
                model: "whisper-1",
              },
            },
          })
        );

        // Trigger initial response to start the interview
        dc.send(JSON.stringify({ type: "response.create" }));
      };

      dc.onmessage = (e) => {
        const event = JSON.parse(e.data);

        // Handle different event types
        switch (event.type) {
          case "response.audio_transcript.done":
            if (event.transcript) {
              addTranscript("assistant", event.transcript);
            }
            break;
          case "conversation.item.input_audio_transcription.completed":
            if (event.transcript) {
              addTranscript("user", event.transcript);
            }
            break;
          case "response.audio.delta":
            setIsSpeaking(true);
            break;
          case "response.audio.done":
            setIsSpeaking(false);
            break;
          case "error":
            console.error("Realtime API error:", event);
            setError(event.error?.message || "Unknown error");
            break;
        }
      };

      // Create and set local description
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Connect to OpenAI Realtime API
      const baseUrl = "https://api.openai.com/v1/realtime";
      const model = "gpt-4o-realtime-preview-2024-12-17";

      const sdpResponse = await fetch(`${baseUrl}?model=${model}`, {
        method: "POST",
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${client_secret.value}`,
          "Content-Type": "application/sdp",
        },
      });

      if (!sdpResponse.ok) {
        throw new Error("Failed to connect to OpenAI Realtime API");
      }

      const answer: RTCSessionDescriptionInit = {
        type: "answer",
        sdp: await sdpResponse.text(),
      };
      await pc.setRemoteDescription(answer);

      setIsConnected(true);
    } catch (err) {
      console.error("Connection error:", err);
      setError(err instanceof Error ? err.message : "Failed to connect");
    } finally {
      setIsConnecting(false);
    }
  }, [addTranscript, interviewerSettings, interviewSettings]);

  const endInterview = useCallback(() => {
    if (dcRef.current) {
      dcRef.current.close();
    }
    if (pcRef.current) {
      pcRef.current.close();
    }
    if (audioRef.current) {
      audioRef.current.srcObject = null;
    }
    setIsConnected(false);
    setIsSpeaking(false);
  }, []);

  const interviewerName = interviewerSettings?.name || "Alex";
  const topic = interviewSettings?.topic || "your experiences";

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Voice Interview</span>
            <div className="flex items-center gap-4">
              {isConnected && (
                <span className="flex items-center gap-2 text-sm font-normal">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      isSpeaking ? "bg-green-500 animate-pulse" : "bg-gray-300"
                    }`}
                  />
                  {isSpeaking ? "AI Speaking" : "Listening"}
                </span>
              )}
              <Link
                href="/admin"
                className="text-sm text-blue-600 hover:text-blue-800 font-normal"
              >
                Settings
              </Link>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
              {error}
            </div>
          )}

          {!isConnected && (
            <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
              <p className="font-medium">{interviewerName} will interview you about:</p>
              <p className="mt-1">{topic}</p>
            </div>
          )}

          <div className="flex gap-2">
            {!isConnected ? (
              <Button
                onClick={startInterview}
                disabled={isConnecting || !interviewerSettings}
                className="w-full"
              >
                {isConnecting ? "Connecting..." : "Start Interview"}
              </Button>
            ) : (
              <Button
                onClick={endInterview}
                variant="destructive"
                className="w-full"
              >
                End Interview
              </Button>
            )}
          </div>

          {isConnected && (
            <p className="text-sm text-muted-foreground text-center">
              Speak naturally - {interviewerName} will ask you questions about {topic.toLowerCase()}.
            </p>
          )}
        </CardContent>
      </Card>

      {transcript.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Transcript</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {transcript.map((entry, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-lg ${
                    entry.role === "assistant"
                      ? "bg-blue-50 border-l-4 border-blue-400 dark:bg-blue-950"
                      : "bg-gray-50 border-l-4 border-gray-400 dark:bg-gray-800"
                  }`}
                >
                  <div className="text-xs text-muted-foreground mb-1">
                    {entry.role === "assistant" ? `${interviewerName} (AI)` : "You"} -{" "}
                    {entry.timestamp.toLocaleTimeString()}
                  </div>
                  <div className="text-sm">{entry.text}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
