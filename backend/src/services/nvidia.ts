import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[]): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: 4096 }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}: ${await res.text()}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function detectSyntheticVideo(base64Video: string): Promise<Record<string, unknown>> {
  const res = await fetch(`${BASE_URL}/nvidia/synthetic-video-detector`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ input: base64Video }),
  });
  if (!res.ok) throw new Error(`Synthetic video detector ${res.status}`);
  return (await res.json()) as Record<string, unknown>;
}

export async function analyzeFrameArtifacts(base64Frame: string, context: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "meta/llama-3.2-90b-vision-instruct",
      messages: [
        {
          role: "user",
          content: `${context} Analyze this video frame for deepfake artifacts: unnatural lighting, impossible physics, blending artifacts, inconsistent shadows, facial anomalies, texture inconsistencies. Return a JSON with: anomalies[], confidence (0-1), verdict. <img src="data:image/jpeg;base64,${base64Frame}" />`,
        },
      ],
      max_tokens: 1024,
    }),
  });
  if (!res.ok) throw new Error(`Vision analysis ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function transcribeAudio(base64Audio: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/parakeet-ctc-1.1b-asr`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ audio: base64Audio }),
  });
  if (!res.ok) throw new Error(`ASR ${res.status}`);
  const d = (await res.json()) as any;
  return d.text ?? d.transcript ?? "";
}

export async function synthesizeDetectionResults(signals: Record<string, unknown>, content: string): Promise<string> {
  return chat("nvidia/nemotron-3-ultra-550b-a55b", [
    {
      role: "system",
      content: "You are a world-class forensic AI analyst specializing in synthetic media detection. Synthesize all detection signals into a definitive forensic report.",
    },
    {
      role: "user",
      content: `Content description: ${content}\n\nDetection signals:\n${JSON.stringify(signals, null, 2)}\n\nProvide a comprehensive forensic report with:\n1. Overall authenticity verdict (Real/Synthetic/Uncertain)\n2. Confidence score (0-100)\n3. Key evidence supporting the verdict\n4. Anomalies detected\n5. Technical explanation suitable for legal proceedings\n6. Recommendation for further investigation if needed`,
    },
  ]);
}

export async function checkContentSafety(text: string): Promise<string> {
  return chat("nvidia/nemotron-3.5-content-safety", [{ role: "user", content: text }]);
}
