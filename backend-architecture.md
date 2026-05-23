# Backend Architecture Documentation

## Purpose

This backend is a research-agent system that automates the full research workflow:

1. Accept a question
2. Search the web
3. Extract readable content
4. Build evidence
5. Summarize with an LLM
6. Generate a final markdown report
7. Return lightweight sources to the frontend

The design is intentionally a **single-agent workflow first**. That makes the system easier to debug, easier to teach, and easier to scale later into LangGraph if the project grows.

## Why We Built It This Way

We chose this architecture because it matches how real AI research systems work:

- search is external to the model
- extraction is separate from reasoning
- summarization is separate from report writing
- response shaping is separate from generation

This separation keeps the code clean, testable, and scalable.

## High-Level Flow

```mermaid
flowchart TD
  A[User Query] --> B[Controller]
  B --> C[Workflow]
  C --> D[Tavily Search]
  D --> E[Jina Reader]
  E --> F[Cheerio Fallback]
  C --> G[Evidence Builder]
  G --> H[Groq Summary]
  H --> I[Groq Final Report]
  I --> J[Public API Response]
```

## Tech Stack and Why We Use It

### Express

We use Express for the backend API because it is simple, familiar, and fast to compose.
It is the right choice for a request-driven research service.

### TypeScript

TypeScript is used for type safety across the workflow, tools, services, and response objects.
It reduces runtime mistakes and makes the project easier to scale.

### LangChain Core

`@langchain/core` is used for:

- `ChatPromptTemplate`
- `StringOutputParser`

Why:

- it keeps prompt logic structured
- it makes model chaining readable
- it standardizes the input/output pipeline

### Groq

`@langchain/groq` provides the LLM used for summary and report generation.
We use it because it is fast and good for iterative multi-step workflows.

### Tavily

Tavily is the search tool.
It gives search results, URLs, titles, and snippets in a way that is useful for AI workflows.

### Jina Reader

Jina Reader is the main extraction layer.
It converts a web page into readable text without us needing browser automation.

### Cheerio

Cheerio is the fallback extractor.
If Jina fails or blocks a page, Cheerio fetches the HTML and removes noisy tags.

### Axios

Axios is used for HTTP calls to Tavily and Jina.

### dotenv

`dotenv` loads configuration from `.env` so secrets are not hardcoded.

### CORS

CORS allows the frontend to call the backend during local development.

### tsx

`tsx` runs the backend in watch mode with modern ESM/TypeScript support.

### @langchain/community

This package is installed in the backend, but the current runtime workflow does not directly depend on it.
It is available for future expansion if you want community integrations or more LangChain utilities later.

## Project Structure

```text
src/
├── agents/
├── tools/
├── services/
├── workflows/
├── routes/
├── controllers/
├── utils/
├── middlewares/
├── app.ts
└── server.ts
```

## File-by-File Breakdown

### `src/server.ts`

Bootstraps the backend.
It loads `.env`, creates the Express app, gets the port, and starts the server.

### `src/app.ts`

Creates the Express app and registers:

- CORS
- JSON parsing
- `/health`
- `/api/research`
- centralized error handling

### `src/routes/research.routes.ts`

Defines the research endpoint.

- `POST /api/research`

### `src/controllers/research.controller.ts`

Validates the request body and calls the agent.
This layer keeps HTTP validation separate from business logic.

### `src/agents/research.agent.ts`

Thin agent entry point.
This abstraction makes it easier to extend to multiple agents later.

### `src/workflows/research.workflow.ts`

This is the core orchestration file.
It performs:

1. query logging
2. Tavily search
3. source extraction
4. evidence building
5. summary generation
6. report generation
7. public response assembly

### `src/services/search.service.ts`

Wraps the Tavily tool so the workflow does not deal with search API details.

### `src/services/extraction.service.ts`

Runs extraction across the top results.
It also handles extraction failures gracefully.

### `src/services/llm.service.ts`

Creates the Groq model only when `GROQ_API_KEY` exists.
This supports fallback mode when the key is missing.

### `src/services/report.service.ts`

Builds the evidence block, fallback report, and lightweight public source list.

### `src/tools/tavily.tool.ts`

Calls the Tavily API and normalizes the returned search results.

### `src/tools/jina.tool.ts`

Uses Jina Reader first and Cheerio as fallback to extract readable content.

### `src/utils/text.ts`

Contains shared text helpers:

- `normalizeWhitespace`
- `truncateText`
- `buildSourcesMarkdownList`

### `src/utils/errors.ts`

Defines `HttpError` and an error type guard.

### `src/middlewares/error.middleware.ts`

Centralized Express error handler.

### `src/types.ts`

Defines all shared data contracts used in the backend.

## Detailed Workflow

```text
User question
  -> validate request
  -> Tavily search
  -> Jina extract readable content
  -> Cheerio fallback if needed
  -> build evidence block
  -> Groq summary prompt
  -> Groq report prompt
  -> return concise response
```

### Step 1: Request Validation

The controller accepts a body like:

```json
{
  "query": "best React state management libraries"
}
```

It validates:

- `query` exists
- `query` is a string
- `query` is between 3 and 300 characters

This prevents invalid requests from reaching the workflow.

### Step 2: Search with Tavily

`searchWithTavily()` sends the query to Tavily.

Important options:

- `max_results: 5`
- `include_answer: false`
- `include_raw_content: false`
- `search_depth: "basic"`

Why:

- keeps search targeted
- reduces token usage
- avoids unnecessary raw payloads

### Step 3: Extract with Jina Reader

`extractReadableText()` tries Jina Reader first.

Why Jina first:

- it returns cleaner text
- it removes most boilerplate
- it is more token efficient than feeding raw HTML

### Step 4: Cheerio Fallback

If Jina fails, the extractor uses Cheerio.

Why:

- some pages block reader extraction
- Cheerio gives a reliable fallback
- it keeps the workflow resilient

### Step 5: Evidence Block

`buildEvidenceBlock()` creates the prompt input for the LLM.
It normalizes whitespace and truncates each source’s content.

Why:

- keeps the prompt compact
- avoids noisy input
- improves answer quality

### Step 6: Summary Generation

The first LLM call writes a compact summary.
This is meant to extract the main insights before the report is written.

### Step 7: Report Generation

The second LLM call uses the summary plus evidence to create a structured markdown report.

### Step 8: Public Response

The backend returns only the fields the frontend needs:

- query
- summary
- report
- sources
- generatedAt
- usedFallback

The `sources` array is intentionally lightweight and includes only the source link metadata, not the full extracted article text.

## Imports and Their Use Cases

### External Imports

#### `express`

Used for server creation, routing, middleware, and error handling.

#### `cors`

Used to allow the frontend to call the backend during development.

#### `dotenv/config`

Used to load environment variables from `.env`.

#### `axios`

Used for Tavily and Jina HTTP requests.

#### `cheerio`

Used to parse HTML in the fallback extraction path.

#### `@langchain/core/output_parsers`

Provides `StringOutputParser`.

#### `@langchain/core/prompts`

Provides `ChatPromptTemplate`.

#### `@langchain/groq`

Provides the Groq chat model class.

### Internal Imports

#### `../tools/tavily.tool.js`

Search integration.

#### `../tools/jina.tool.js`

Primary extraction and fallback extraction.

#### `../services/search.service.js`

Search abstraction.

#### `../services/extraction.service.js`

Extraction orchestration.

#### `../services/llm.service.js`

Groq model setup.

#### `../services/report.service.js`

Evidence and public response helpers.

#### `../controllers/research.controller.js`

HTTP request handling.

#### `../agents/research.agent.js`

Agent entry point.

#### `../middlewares/error.middleware.js`

Centralized error formatting.

#### `../utils/text.js`

Whitespace cleanup and truncation.

#### `../utils/errors.js`

Typed HTTP errors.

#### `../types.js`

Shared data types.

## Token Optimization Strategy

This project is optimized to reduce token waste and keep LLM usage focused.

### 1. Limit the search results

Only the top 5 results are used.

### 2. Avoid raw HTML in the prompt

Raw HTML is too noisy and expensive.
We use readable text instead.

### 3. Use Jina Reader first

Jina returns cleaner content than scraping raw page markup.

### 4. Use Cheerio only when necessary

Cheerio is a fallback, not the main path.

### 5. Truncate content before prompting

Each source is trimmed to a manageable size.

### 6. Normalize whitespace

This removes unnecessary prompt noise.

### 7. Keep prompts concise and specific

The prompts ask for:

- short bullet summaries
- grounded markdown reports
- no unsupported claims
- no filler text

### 8. Return lightweight source objects

The frontend gets source links only, not huge extracted content blobs.

### 9. Two-step generation

The workflow first summarizes, then writes the final report.
This is better than one large unstructured generation step.

## Public Response Shape

The response is designed for the UI.

```json
{
  "query": "best React state management libraries",
  "summary": "...",
  "report": "...",
  "sources": [
    {
      "title": "...",
      "sourceLink": "https://...",
      "url": "https://..."
    }
  ],
  "generatedAt": "2026-05-23T00:00:00.000Z",
  "usedFallback": false
}
```

Why only links:

- keeps the API response small
- the UI only needs clickable sources
- the extracted text is only needed internally for the model

## Fallback Mode

If `GROQ_API_KEY` is missing:

- search still runs
- extraction still runs
- a fallback markdown report is returned
- `usedFallback` becomes `true`

This is useful during development and demoing the system without the LLM key.

## Logging Behavior

The backend logs progress for debugging:

- workflow started
- Tavily request started/finished
- extraction started/finished
- summary generation
- report generation
- fallback mode
- workflow completion

This makes it easy to see where a request is spending time.

## Why This Architecture Is Scalable

This design is scalable because each responsibility is isolated:

- routes handle HTTP
- controllers validate input
- workflows orchestrate steps
- services reuse logic
- tools wrap external APIs
- utils stay shared and tiny

That means you can later add:

- LangGraph orchestration
- source deduplication
- caching
- database persistence
- streaming responses
- multi-agent workflows

## Why We Used LangChain Here

LangChain is useful because this project is not just a chat API.
It is a tool-using workflow with:

- prompt composition
- output parsing
- staged generation
- reusable model wiring

That is exactly the type of workload LangChain helps structure.

## Summary

This backend is a practical AI research agent workflow built with:

- Express
- TypeScript
- LangChain Core
- Groq
- Tavily
- Jina Reader
- Cheerio fallback
- Axios
- dotenv
- CORS

It is optimized for clean extraction, compact prompts, lightweight API responses, and easy debugging.