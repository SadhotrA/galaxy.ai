Here is the **exact extracted content** from your uploaded “[Web] Workflow Builder” screenshots, cleaned and structured **without changing meaning or missing details**:

---

# **[Web] Workflow Builder**

---

## **Project Overview**

Develop an app called **“NextFlow”** that is a pixel-perfect UI/UX clone of Krea.ai workflow builder, focused exclusively on LLM (Large Language Model) workflows. The application must use **React Flow** for the visual workflow canvas, integrate with **Google's Gemini API** for LLM execution via **Trigger.dev**, and demonstrate engineering excellence with type-safe APIs, proper state management, authentication, and seamless user experience.

**Important:** Before starting, sign up for a free account at Krea.ai and explore the interface to understand the exact UI/UX patterns, interactions, and design language you need to replicate.

---

## **A Note to Applicants**

We’re transforming the way people work with AI. Millions of creators and teams at the world’s most ambitious companies already build with us — but we have much more work to do.

We obsess over talent to an unusual degree and are building a company that’s a haven for self-motivated individual contributors. This work demands our best.

So bring your **A-game**. This could be the beginning of a highly rewarding journey. We can’t wait to see what you build.

---

# **Functional Requirements**

## **Core Workflow Interface (UI/UX)**

| Requirement      | Description                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Pixel-Perfect UI | Match Krea’s UI exactly — background, layout, spacing, fonts, node designs, animations, and scrolling behavior |
| Left Sidebar     | Collapsible sidebar with search and quick access section for node types                                        |
| Right Sidebar    | Workflow History Panel — Shows list of all workflow runs with timestamps                                       |

### Additional UI Requirements

| Requirement       | Description                                                                              |
| ----------------- | ---------------------------------------------------------------------------------------- |
| Workflow Canvas   | Main area using React Flow with dot grid background, smooth panning/zooming, and MiniMap |
| Responsive Design | Full responsiveness with proper overflow handling                                        |

---

## **Node Types (Sidebar Buttons)**

The left sidebar must contain exactly **6 buttons** under Quick Access:

### 1. Text Node

* Simple text input with textarea
* Output handle for text data

### 2. Upload Image Node

* File upload via **Transloadit**
* Accepts: jpg, jpeg, png, webp, gif
* Image preview after upload
* Output handle for image URL

### 3. Upload Video Node

* File upload via **Transloadit**
* Accepts: mp4, mov, webm, m4v
* Video player preview after upload
* Output handle for video URL

### 4. Run Any LLM Node

* Model selector dropdown
* Accepts system prompt, user message, and images (supports multiple)
* Executes via **Trigger.dev task**

### 5. Crop Image Node

* Accepts image input
* Configurable crop parameters (x%, y%, width%, height%)
* Executes via **FFmpeg on Trigger.dev**

### 6. Extract Frame from Video Node

* Accepts video URL input
* Configurable timestamp parameter (seconds or percentage)
* Extracts a single frame as image
* Executes via **FFmpeg on Trigger.dev**

---

# **LLM Integration (Google Gemini API via Trigger.dev)**

| Requirement      | Description                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------- |
| API Provider     | Google Generative AI (Gemini) — Free tier available via Google AI Studio                     |
| Execution        | All LLM calls MUST run as Trigger.dev tasks                                                  |
| Supported Models | [https://ai.google.dev/gemini-api/docs/models](https://ai.google.dev/gemini-api/docs/models) |
| Vision Support   | Accept images for multimodal prompts                                                         |
| System Prompts   | Support optional system instructions per request                                             |
| Input Chaining   | Aggregate text/image inputs from connected nodes into the prompt                             |
| Error Handling   | Graceful error display with user-friendly messages                                           |
| Loading States   | Visual feedback during API calls (spinner, disabled button)                                  |

---

### **Running Node Effect**

* Nodes currently executing must have a **pulsating glow effect** to indicate active processing

---

# **LLM Node Specification**

### Input Handles (3):

1. **system_prompt** — optional
2. **user_message** — required
3. **images** — optional (supports multiple)

### Output Handle:

* **output** — Text response from LLM

### Result Display:

* Results must be displayed **directly on the LLM node itself**
* Do NOT create a separate output node

---

# **Crop Image Node Specification (FFmpeg on Trigger.dev)**

| Requirement | Description                                  |
| ----------- | -------------------------------------------- |
| Provider    | Internal (FFmpeg via Trigger.dev task)       |
| Output      | Cropped image URL (uploaded via Transloadit) |

### Input Handles (5):

* image_url (required, accepts jpg, jpeg, png, webp, gif)
* x_percent (optional, default: 0)
* y_percent (optional, default: 0)
* width_percent (optional, default: 100)
* height_percent (optional, default: 100)

### Output:

* Cropped image URL

---

# **Extract Frame from Video Node Specification**

| Requirement   | Description                                      |
| ------------- | ------------------------------------------------ |
| Provider      | Internal (FFmpeg via Trigger.dev task)           |
| Input Handles | video_url, timestamp                             |
| Output        | Extracted frame image (uploaded via Transloadit) |

### Input Handles:

* video_url — required (mp4, mov, webm, m4v)
* timestamp — optional (seconds or %), default: 0

### Output:

* Extracted frame image URL (jpg/png)

---

# **Workflow Features**

| Feature               | Description                                                  |
| --------------------- | ------------------------------------------------------------ |
| Drag & Drop Nodes     | Add nodes from sidebar to canvas via click or drag           |
| Node Connections      | Connect output handles to input handles with animated edges  |
| Configurable Inputs   | Parameters configurable via handles or manual entry          |
| Connected Input State | Disable manual input when connected (greyed out)             |
| Type-Safe Connections | Prevent invalid connections (e.g., image → text not allowed) |

---

### Additional Features

| Feature              | Description                                    |
| -------------------- | ---------------------------------------------- |
| DAG Validation       | Workflows must be DAG (no cycles)              |
| Node Deletion        | Delete via menu or keyboard (Delete/Backspace) |
| Canvas Navigation    | Pan, zoom, fit view                            |
| MiniMap              | Bottom-right navigation minimap                |
| Undo/Redo            | For node operations                            |
| Selective Execution  | Run single node / multiple / full workflow     |
| Parallel Execution   | Independent branches execute concurrently      |
| Workflow Persistence | Save/load workflows to PostgreSQL              |

---

# **Workflow History (Right Sidebar)**

| Requirement     | Description                                |
| --------------- | ------------------------------------------ |
| History Panel   | Shows list of all workflow runs            |
| Execution Scope | Tracks full, single node, and partial runs |
| Run Entry       | Shows timestamp, status, duration, scope   |

### Additional Details

| Requirement        | Description                                  |
| ------------------ | -------------------------------------------- |
| Click to Expand    | View node-level execution details            |
| Node-Level History | Inputs, outputs, status, execution time      |
| Partial Runs       | Show successful nodes even if workflow fails |
| Visual Indicators  | Green=success, Red=failed, Yellow=running    |
| Persistence        | All history stored in PostgreSQL             |

---

# **Execution Example**

### Node-Level Example:

* Text Node → Output: "Generate a product description..."
* Image Node → Output: image URL
* Crop Image Node → Output: processed image
* LLM Node → Output: "Introducing our premium..."
* Extract Frame Node → Failed → Error: "Invalid timestamp parameter"

---

### Selected Nodes Run Example:

* Run #124
* Crop Image → success
* LLM → success

---

### Single Node Run Example:

* Run #125
* LLM Node → Output: "Quick test response..."

---

# **Technical Specifications**

## **Project Stack (Required)**

| Technology | Purpose                         |
| ---------- | ------------------------------- |
| Next.js    | React framework with App Router |
| TypeScript | Type safety                     |
| PostgreSQL | Database (use Neon)             |
| Prisma     | ORM                             |
| Clerk      | Authentication                  |

---

## **Additional Tech**

| Technology               | Purpose                                 |
| ------------------------ | --------------------------------------- |
| React Flow               | Workflow graph UI                       |
| Trigger.dev              | ALL node execution MUST use Trigger.dev |
| Transloadit              | File uploads/media processing           |
| FFmpeg                   | Image/video processing                  |
| Tailwind CSS             | Styling                                 |
| Zustand                  | State management                        |
| Zod                      | Schema validation                       |
| Google Generative AI SDK | @google/generative-ai                   |
| Lucide React             | Icons                                   |

---

# **Trigger.dev Requirements**

Every node execution MUST be a Trigger.dev task.

| Node Type     | Task                    |
| ------------- | ----------------------- |
| LLM Node      | Calls Gemini API        |
| Crop Image    | FFmpeg crop             |
| Extract Frame | FFmpeg frame extraction |

---

## **Parallel Task Execution**

* Independent nodes must run concurrently
* Nodes wait only for direct dependencies
* Example: If Node A & B are independent → run simultaneously

---

# **Required Sample Workflow**

### Product Marketing Kit Generator

* Demonstrates all 6 node types
* Parallel execution + convergence

---

## **Branch A: Image Processing + Description**

1. Upload Image
2. Crop Image
3. Text Node (prompt)
4. LLM Node → outputs description

---

## **Branch B: Video Frame Extraction**

1. Upload Video
2. Extract Frame → outputs image

---

## **Convergence Node (LLM #2)**

### Inputs:

* system_prompt → marketing instruction
* user_message → description
* images → product + frame

### Output:

* Final marketing post

---

## **Execution Timeline**

| Phase | Branch A            | Branch B      | Convergence |
| ----- | ------------------- | ------------- | ----------- |
| 1     | Upload Image + Text | Upload Video  | —           |
| 2     | Crop Image          | Extract Frame | —           |
| 3     | LLM #1              | Complete      | —           |
| 4     | Complete            | Complete      | LLM #2      |

---

## **Key Demonstration**

* Parallel execution (Phase 1–3)
* Convergence waits for both branches
* Executes only when dependencies satisfied

---

# **Deliverables Checklist (Required)**

* Pixel-perfect UI (Krea clone)
* Clerk authentication
* Sidebar with 6 nodes
* Workflow history panel
* Node execution history
* React Flow canvas
* Functional nodes (all 6)
* Trigger.dev execution
* Pulsating execution glow
* Animated edges
* Zod validation
* Gemini integration (vision)
* TypeScript strict mode
* PostgreSQL + Prisma
* Save/load workflows
* Export/import JSON
* Deploy on Vercel

---

# **Getting API Keys**

1. Google AI → Google AI Studio
2. Clerk → clerk.com
3. Trigger.dev → trigger.dev
4. Transloadit → transloadit.com
5. PostgreSQL → Neon

---

# **Submission Requirements**

1. GitHub Repository (access to: [blueroctekinfo@gmail.com](mailto:blueroctekinfo@gmail.com))
2. Vercel Deployment (live URL)
3. Demo Video (3–5 min) covering:

   * Authentication
   * Workflow creation
   * File uploads
   * Execution with real-time status
   * Single node execution
   * Workflow history
   * Node-level details
   * Export/import JSON

---

# **Resources**

* Krea.ai
* React Flow Docs
* Trigger.dev Docs
* Clerk Docs
* Transloadit Docs
* Prisma Docs
* Google AI Studio
* Gemini API Docs
* Zustand Docs
* Zod Docs
* FFmpeg Docs

---

If you want, I can now:

* Break this into a **step-by-step implementation plan (VERY IMPORTANT for selection)**
* Or give you **complete project folder structure + starter code** 🚀
