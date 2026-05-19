# Storyteller by Sagar 🌟

Storyteller is an autonomous enterprise agent designed for publishing houses and EdTech companies. It automates the drafting, illustration, and safety-verification of children's literature, reducing content creation time by 90% while strictly enforcing brand safety and reading-level constraints using a complex multi-agent architecture.

## The Architecture

Unlike simple LLM wrappers that generate a text block in one shot, **Storyteller** utilizes a sophisticated stateful narrative execution engine. 
It treats structured state as the source of truth, employing four distinct agent roles:

1. **The Planner:** Constructs a dependency Directed Acyclic Graph (DAG) representing the story's scenes and acts.
2. **The Generator:** Drafts the creative scene content based on filtered context.
3. **The Extractor:** Analyzes scenes to extract character emotions, locations, and updates to the global "Narrative State".
4. **The Verifier:** Checks the generated scenes against strict constraints (like fear-level, violence, and vocabulary). If a scene fails verification, it automatically triggers a repair loop.

By utilizing high-tier models like **DeepSeek-V4-Pro** for creative generation and blazing-fast models like **Kimi-k2p5** for verification and state extraction, the engine is optimized for both speed and unparalleled story quality.

## Features

- ✨ **Premium B2B Dashboard**: A gorgeous React frontend featuring animations, intuitive controls, and a responsive review timeline.
- 🧠 **Agentic Orchestration**: Uses explicit state propagation, verification, and repair loops.
- ⚡ **Multi-Model Routing**: Automatically routes tasks to the best LLM depending on the complexity of the task.
- 🛡️ **Enterprise Safety Guardrails**: Strict enforcement of reading levels, brand safety parameters, and content genres.

## Quick Start

### 1. Start the Python Engine
```bash
pip install -e ".[dev]"
uvicorn story_engine.api.main:app --reload
```
*Make sure your `.env` file contains your `FIREWORKS_API_KEY`.*

### 2. Start the React Frontend
Open a separate terminal window:
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` in your browser to experience the magic!

---
*Created and maintained by Sagar.*
