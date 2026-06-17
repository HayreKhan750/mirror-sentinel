[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT) [![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/sentinel/pulls)

# SENTINEL — Real-Time Deepfake & Misinformation Detection Network

> The forensic AI that tells truth from synthetic in under 60 seconds.

SENTINEL analyzes video, audio, image, and text content using 14 NVIDIA NIM endpoints and returns a forensic authenticity report with confidence scores, anomaly heatmaps, and court-ready explanations.

## Features

- **AI Video Detection** — NVIDIA's `synthetic-video-detector` (unique to NVIDIA platform)
- **Frame-by-Frame Analysis** — LLaMA-3.2-Vision for physical impossibility detection
- **Audio Forensics** — Parakeet ASR + Studio Voice to detect voice clone signatures
- **Lip-Sync Verification** — Active Speaker Detection for deepfake audio/video sync
- **Multi-Signal Reasoning** — Nemotron-Ultra synthesizes all detection signals
- **Multilingual Reports** — RIVA translate + Magpie TTS for accessibility
- **Forensic Export** — PDF reports suitable for legal proceedings

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express + TypeScript + Multer
- **AI**: 14 NVIDIA NIM endpoints
- **Video Processing**: FFmpeg (frame extraction)

## Quick Start

```bash
git clone https://github.com/HayreBuilds/sentinel.git
cd sentinel
cp .env.example .env
# Add NVIDIA_API_KEY to .env

cd backend && npm install
cd ../frontend && npm install

# Start
cd backend && npm run dev     # Terminal 1
cd ../frontend && npm run dev  # Terminal 2
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/analyze/video` | Full video deepfake analysis |
| POST | `/api/analyze/image` | Image authenticity check |
| POST | `/api/analyze/audio` | Audio deepfake detection |
| POST | `/api/analyze/text` | Text AI-generation detection |
| GET | `/api/report/:id` | Get forensic report |
| GET | `/api/report/:id/pdf` | Download PDF report |

## NVIDIA Endpoints Used

- `nvidia/ai-synthetic-video-detector` — AI video detection engine
- `llama-3.2-90b-vision-instruct` — Frame artifact analysis
- `paligemma` — Visual pattern cross-referencing
- `parakeet-ctc-1.1b-asr` — Audio transcription
- `canary-1b-asr` — Multilingual audio transcription
- `Studio Voice` — Voice isolation and analysis
- `Background Noise Removal` — Audio preprocessing
- `Active Speaker Detection` — Lip-sync verification
- `nemotron-3-ultra-550b-a55b` — Multi-signal synthesis
- `nv-embedqa-e5-v5` — Known fake content matching
- `nemotron-rerank-1b-v2` — Detection confidence ranking
- `nemotron-3.5-content-safety` — Harmful content flagging
- `riva-translate-4b-instruct` — Report localization
- `magpie-tts-zeroshot` — Spoken report generation

## License

MIT
