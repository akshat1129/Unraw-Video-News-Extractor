# UNRAW: Video News Extractor

**UNRAW** turns raw, unedited video footage into structured, scene-by-scene metadata. Upload a clip and it finds the scene cuts, transcribes the audio, describes each scene with a vision-language model, and returns a table of labels, people, topics, and an editorial **usable / not usable** verdict for every scene. It's built for news and media teams sorting through hours of raw footage.

Everything runs on **local, open-source models** (Whisper, LLaVA via Ollama, PySceneDetect). No paid or external AI APIs are involved.

![UNRAW dashboard](docs/screenshots/05-dashboard.png)

---

## Features

- **Automatic scene detection** with an adaptive detector plus a fade detector, which catches hard cuts and fades and drops sub-second false positives
- **Speech transcription** with Whisper (medium); each scene's transcript is scoped to its own time window
- **Two-stage vision analysis**: LLaVA first writes a free-form description of each scene's key frame, then a second pass extracts strict JSON from that description and the transcript
- **Usability scoring** that weighs both technical quality (blur, darkness, shake) and editorial value, so shaky but newsworthy footage is still marked usable
- **Live progress** streamed to the browser over Server-Sent Events (upload → transcription → scene detection → per-scene analysis)
- **Click-to-seek dashboard**: click a scene to jump the video player to it
- **Export** results as CSV, JSON, or a formatted PDF (generated entirely in the browser)
- **History**: past analyses are saved to SQLite on Google Drive and can be reopened, exported, or deleted

## How it works

![UNRAW pipeline](docs/pipeline.png)

1. **Ingest**: the React app uploads the `.mp4` to the FastAPI backend.
2. **Audio path**: ffmpeg extracts 16 kHz mono audio, and Whisper transcribes it into timestamped segments.
3. **Visual path**: PySceneDetect (`AdaptiveDetector` + `ThresholdDetector`) finds scene boundaries, and ffmpeg grabs a frame from the midpoint of each scene.
4. **Scene analysis**: LLaVA 7B (served by Ollama) describes each frame in free text. A second call turns that description and the scene's transcript into JSON.
5. **Delivery**: progress events stream back over SSE, and the final scene list renders in the dashboard and is saved to the history database.

Each scene comes back as an object like this (illustrative values). `scene_type` is one of `action`, `dialogue`, `establishing`, `closeup`, `crowd`, or `other`:

```json
{
  "scene_id": 4,
  "start": "00:01:04",
  "end": "00:01:31",
  "scene_label": "Firefighter in outdoor setting",
  "scene_type": "other",
  "people_detected": ["firefighter"],
  "topics": ["emergency services", "outdoor activities"],
  "usable_clip": true,
  "usable_reason": "Clear shot of emergency personnel with news value",
  "raw_description": "..."
}
```

## Screenshots

| Upload | Live progress |
|---|---|
| ![Upload footage](docs/screenshots/01-upload.png) | ![Uploading](docs/screenshots/02-uploading.png) |
| ![Analyzing scenes](docs/screenshots/03-processing.png) | ![Analysis complete](docs/screenshots/04-complete.png) |

**Full scene breakdown with export options**

![Scene table](docs/screenshots/06-scene-table.png)

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, jsPDF |
| Backend | Python, FastAPI, SSE streaming, run in Google Colab (T4 GPU) |
| Vision-language model | LLaVA 7B via [Ollama](https://ollama.com) |
| Speech-to-text | [OpenAI Whisper](https://github.com/openai/whisper) (medium) |
| Scene detection | [PySceneDetect](https://www.scenedetect.com), ffmpeg |
| Storage | SQLite on Google Drive |
| Tunnel | ngrok (exposes the Colab backend to the local frontend) |

## Project structure

```
news-metadata-generator/
├── backend/
│   ├── News_Extractor_V2.ipynb      # Backend notebook (the one used in Colab)
│   ├── Unraw_V1.ipynb               # Condensed version of the same backend
│   ├── experiments/
│   │   └── Model_Comparison.ipynb   # LLaVA vs Qwen2.5-VL evaluation runs
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx                  # View state machine (upload → processing → dashboard)
    │   ├── components/              # Upload, progress, video player, scene tables, history
    │   └── utils/                   # PDF / JSON export
    └── .env.example
docs/                                # README images
```

## Getting started

### 1. Run the backend in Google Colab

The backend runs in a Colab notebook so it can use a free GPU.

1. Open [`news-metadata-generator/backend/News_Extractor_V2.ipynb`](news-metadata-generator/backend/News_Extractor_V2.ipynb) in Colab: [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/akshat1129/Unraw-Video-News-Extractor/blob/main/news-metadata-generator/backend/News_Extractor_V2.ipynb). It opens in your own Colab account; use *File → Save a copy in Drive* to keep your changes.
2. Set the runtime to **GPU (T4)**: *Runtime → Change runtime type*.
3. Add your [ngrok authtoken](https://dashboard.ngrok.com/get-started/your-authtoken) as the `NGROK_AUTHTOKEN` environment variable. The token is never stored in the notebook.
4. Run every cell **once, top to bottom**. The cells that upload a file or run a single-frame test are only for manual testing and can be skipped. Re-running the FastAPI cell without restarting the runtime creates a second app instance, and new routes then return 404.
5. Copy the public ngrok URL printed by the last cell.

> Google Drive is mounted to keep the history database (`MyDrive/unraw_data/unraw.db`) across sessions.

### 2. Run the frontend locally

Requires Node.js 20.19+ or 22.12+.

```bash
cd news-metadata-generator/frontend
cp .env.example .env          # then set VITE_API_URL to your ngrok URL
npm install
npm run dev
```

Open http://localhost:5173, upload an `.mp4`, and click **Unraw your footage**.

> The free ngrok URL changes every Colab session, so update `VITE_API_URL` and restart `npm run dev` each time.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/analyze` | Upload a video; streams progress and results as SSE |
| `POST` | `/save` | Save a completed analysis to history |
| `GET` | `/history` | List past analyses |
| `GET` | `/history/{id}` | Full scene data for one analysis |
| `DELETE` | `/history/{id}` | Delete one analysis |
| `DELETE` | `/history` | Delete all history |
| `PATCH` | `/scene/{id}` | Edit a scene's label or usability (backend only for now) |
| `GET` | `/` | Health check |

## Model choice

LLaVA 7B, Qwen2.5-VL 7B, and MiniCPM-V were compared on raw emergency-response footage. Qwen2.5-VL was often more specific but sometimes confidently wrong. MiniCPM-V invented whole storylines. LLaVA was chosen because, when unsure, it gives vaguer but accurate descriptions, which is the safer failure mode for editorial decisions. Splitting description and JSON extraction into two calls fixed the frequent broken-JSON output of a single combined prompt.

## Limitations

- Each scene is judged from a single key frame, so motion within a scene isn't seen.
- The backend depends on a live Colab session and a temporary ngrok URL.
- There is no authentication, and CORS is open. Don't expose the backend URL publicly.
- Only metadata is saved to history, not the video, so past analyses show no playback.
- Model evaluation was qualitative (manual review), not a labeled benchmark.

## Roadmap

- Video-native multi-frame models (e.g. LLaVA-Video, Qwen2.5-Omni)
- Editable scene labels in the UI (the backend `PATCH /scene/{id}` already exists)
- Permanent deployment (frontend on Vercel, backend on a hosted GPU) instead of Colab + ngrok

## License

Released under the [MIT License](LICENSE).
