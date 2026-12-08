# Insta Search

A browser extension for collecting, archiving, and searching
Instagram posts using local AI-powered semantic search.

Search posts by their meaning rather than exact keywords,
without endlessly scrolling through Instagram.

## Features

- Automatic Instagram post collection
- AI-powered semantic search using natural language
- Filter posts by account and date range
- Local storage using IndexedDB
- Bundled AI model — no separate model download required
- On-device inference without external AI APIs
- No API keys or subscriptions required

## Automatic Post Collection

Visit an Instagram profile and automatically collect posts.
The extension displays real-time collection progress and
allows you to stop the process at any time.

![Post Collection](screenshots/image.png)

## Semantic Search

Insta Search uses text embeddings to find relevant posts
based on the meaning of a search query.

### Example 1: Searching for trophy-related posts

**Query:** `ronaldo won trophy`

![Trophy Search](screenshots/view.png)

### Example 2: Searching for promotional posts

**Query:** `ronaldo promoting an app`

![Promotion Search](screenshots/view2.png)

## How It Works

1. Collect posts from an Instagram profile.
2. Store post information locally using IndexedDB.
3. Generate embeddings from post captions.
4. Convert the user's search query into an embedding.
5. Rank archived posts using cosine similarity.

The extension uses the `all-MiniLM-L6-v2` model to generate
384-dimensional text embeddings directly in the browser.

The model is bundled with the extension, so users do not
need to download it separately.

## Tech Stack

- **Frontend:** React, TypeScript
- **Build Tool:** Vite
- **Browser Extension:** Manifest V3
- **Database:** IndexedDB, Dexie.js
- **AI Inference:** Transformers.js, ONNX Runtime Web
- **Embedding Model:** all-MiniLM-L6-v2
- **Similarity Metric:** Cosine Similarity

## Installation

1. Clone this repository.
2. Install the dependencies and build the extension.
3. Open `chrome://extensions` or `brave://extensions`.
4. Enable Developer Mode.
5. Click **Load unpacked**.
6. Select the built extension directory.

## Privacy

All archived post data and search embeddings are stored
locally on the user's device. AI inference runs directly
in the browser without external AI services.

## Limitations

- Semantic search currently relies on post captions.
- Images and videos are not directly analyzed by the AI model.
- Search results may include loosely related posts.
- Changes to Instagram's interface may affect post collection.

## Disclaimer

This project is independently developed and is not affiliated
with Instagram or Meta.