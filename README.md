# Research Agent Workflow

An AI-powered research workflow backend that transforms a user query into a concise, grounded research report using web search, content extraction, and LLM orchestration.

This project is designed to demonstrate modern AI workflow engineering concepts using LangChain, Groq, and external research tools — without hiding the orchestration logic behind heavy abstractions.

---

# Features

* Web research workflow powered by Tavily search
* Readable content extraction using Jina Reader
* Cheerio-based extraction fallback for unsupported pages
* LangChain-powered prompt orchestration
* AI-generated summaries and markdown reports
* Lightweight source handling for frontend rendering
* Modular backend architecture using Express + TypeScript
* Token-aware evidence formatting for efficient LLM usage

---

# Workflow Overview

```text
User Query
   ↓
Tavily Web Search
   ↓
Jina Reader Extraction
   ↓
Cheerio Fallback (if extraction fails)
   ↓
Evidence Block Construction
   ↓
Summary Generation (Groq)
   ↓
Markdown Report Generation (Groq)
   ↓
Frontend Response
```

---

# Why This Project Matters

This is more than a simple chatbot.

The project focuses on real-world AI workflow orchestration concepts:

* tool usage
* retrieval pipelines
* prompt chaining
* grounded report generation
* token optimization
* modular AI architecture
* structured backend orchestration

It serves as a strong introduction to LangChain workflows before moving into more advanced systems like multi-agent orchestration and LangGraph.

---

# Tech Stack

## Backend

* Express
* TypeScript
* Axios
* dotenv
* CORS

## AI / Workflow Layer

* LangChain Core
* LangChain Groq Integration
* LangChain Community Tools
* Groq (`llama-3.3-70b-versatile`)
* Tavily Search API
* Jina Reader
* Cheerio

---

# Project Structure

```text
backend/src/
│
├── agents/        # Agent entry points
├── controllers/   # Request validation and orchestration handoff
├── middlewares/   # Express middlewares
├── routes/        # API routes
├── services/      # Reusable business logic
├── tools/         # External tool integrations
├── utils/         # Shared helpers
├── workflows/     # AI workflow orchestration
│
├── app.ts         # Express app composition
└── server.ts      # Server bootstrap
```

---

# Key Backend Components

| File                     | Responsibility                          |
| ------------------------ | --------------------------------------- |
| `server.ts`              | Starts the Express server               |
| `app.ts`                 | Configures middleware and routes        |
| `research.routes.ts`     | Registers research endpoints            |
| `research.controller.ts` | Validates requests and starts workflows |
| `research.workflow.ts`   | Executes the research pipeline          |
| `tavily.tool.ts`         | Tavily search integration               |
| `jina.tool.ts`           | Jina Reader extraction logic            |
| `report.service.ts`      | Evidence formatting and report helpers  |

---

# API Endpoints

## Health Check

```http
GET /health
```

---

## Research Workflow

```http
POST /api/research
```

### Request Body

```json
{
  "query": "best React state management libraries"
}
```

### Response Shape

```json
{
  "query": "...",
  "summary": "...",
  "report": "...",
  "sources": [],
  "generatedAt": "...",
  "usedFallback": false
}
```

The `sources` array intentionally contains lightweight source metadata for frontend rendering efficiency.

---

# Environment Variables

```env
PORT=4000

CORS_ORIGIN=http://localhost:3000

TAVILY_API_KEY=

GROQ_API_KEY=

GROQ_MODEL=llama-3.3-70b-versatile
```

---

# Local Development

```bash
cd backend

npm install

npm run dev
```

---

# Learning Goals Behind This Project

This project was intentionally designed to explore:

* AI workflow orchestration
* LangChain fundamentals
* tool-based agents
* prompt pipelines
* grounded generation
* retrieval engineering
* token-efficient context building

before moving into more advanced concepts like:

* multi-agent systems
* LangGraph
* autonomous workflows
* AI memory systems

---

# Future Improvements

* Streaming responses
* Multi-agent orchestration
* LangGraph state workflows
* Source ranking and reranking
* Structured output parsing
* Persistent workflow memory
* Report export support

---
