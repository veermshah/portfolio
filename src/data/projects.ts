/**
 * Every project on the site lives here. The home page lists them in editorial
 * order, and each one gets a page at /projects/<slug>.
 *
 * Images go in src/assets/projects/<slug>/ and are referenced by file name.
 * Astro converts them to responsive WebP at build time.
 */

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectImage {
  /** File name inside src/assets/projects/<slug>/ */
  file: string;
  alt: string;
  caption?: string;
}

export interface ProjectVideo {
  /** Path under public/, e.g. /demos/<slug>/demo.mp4 */
  src: string;
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  /** One line for the home page list. */
  pitch: string;
  award?: string;
  /** Year it was started. Hackathon wins take theirs from hackathons.ts; leave out when unsure. */
  year?: number;
  /** Hackathon, course or context, shown next to the role. */
  context?: string;
  /** Short research prototypes; they sort after shipped work and award winners. */
  prototype?: boolean;
  role: { kind: 'Solo' } | { kind: 'Team'; size?: number; mine?: string };
  stack: string[];
  live?: string;
  code: string;
  /** Renders "Code (soon)" without a link until the repo is public. */
  codePrivate?: boolean;
  /** Extra links shown on the project page (reports, docs, videos). */
  extra?: ProjectLink[];
  problem: string;
  built: string[];
  results: string[];
  images: ProjectImage[];
  /** Short muted demo clip shown under the lead image. */
  video?: ProjectVideo;
}

export const projects: Project[] = [
  {
    slug: 'proofsnap',
    title: 'ProofSnap',
    year: 2026,
    pitch: 'Snap a photo of a handwritten proof and see exactly which step breaks: each step is translated into Lean 4 and checked by the proof assistant.',
    role: { kind: 'Solo' },
    stack: ['TypeScript', 'Next.js', 'Lean 4', 'Mathlib', 'AI SDK', 'Vercel Sandbox', 'Zod', 'Tailwind CSS'],
    live: 'https://proofsnap-tan.vercel.app',
    code: 'https://github.com/veermshah/proofsnap',
    problem:
      'Students get proofs back marked wrong with little detail on which step failed or why. A language model alone can grade confidently and still be wrong, so a formal proof checker decides each step and the model only translates and explains.',
    built: [
      'A vision model transcribes the theorem and splits the proof into numbered steps without fixing anything. The model then writes a Lean 4 + Mathlib file where every student step is its own `have` claim, so a false or unjustified step fails in Lean.',
      'Lean runs in a Vercel Sandbox microVM booted from a snapshot with Mathlib and its build cache already in place, with all network access denied and a 150-second limit per check.',
      'Lean errors are mapped back to steps. The model gets up to two repair passes for Lean technicalities without changing what any step claims, and `#print axioms` confirms no `sorry` or non-standard axiom slipped in.',
      'Lean’s per-step result is the ground truth. The model explains each failing step in plain math, with a counterexample when there is one, and flags it when the formal statement doesn’t match what the student set out to prove.',
    ],
    results: [
      'Live on Vercel.',
      'A hand-labeled set of 9 proofs (correct ones, plus ones with a known first wrong step) runs through an admin route that checks whether the verdict and the first wrong step match. A daily cron keeps Lean warm.',
    ],
    images: [{ file: 'landing.webp', alt: 'ProofSnap home page: upload a photo of a handwritten proof or type it, with sample proofs to try', caption: 'Upload a photo or type the proof, then check it' }],
  },
  {
    slug: 'riff',
    title: 'Riff',
    pitch: 'A music studio where Claude writes a multitrack loop from a described vibe, builds a band around chords you play on your laptop keyboard, and co-writes lyrics around your lines.',
    role: { kind: 'Solo' },
    stack: ['TypeScript', 'Electron', 'React', 'Tone.js', 'Anthropic SDK', 'Vite', 'Vitest'],
    live: 'https://riff-studio-one.vercel.app',
    code: 'https://github.com/veermshah/riff',
    problem:
      'Getting from an idea for a beat to something playable takes a DAW and a lot of clicking. Riff turns a described vibe or a few played chords into an editable multitrack loop, without the AI overwriting the parts you made yourself.',
    built: [
      'The composer sends the current song and recent chat to Claude with a JSON schema for the reply, so edits build on what exists. `normalizeSong()` clamps and cleans every response before it reaches the editor.',
      'The home row plays chords in the song’s key, single notes or drums. Recorded parts are locked, and the app puts them back exactly after every model reply.',
      'In the Lyrics tab, Claude finishes verses or writes choruses in your rhyme scheme. With “Keep my lines exactly” on, the app checks your lines came back word for word and warns about missing ones. It can also write a vocal melody, one note per syllable.',
      'A Tone.js engine with synthesized instruments, swing, mute/solo and live edits; a piano roll; undo/redo; and Standard MIDI File export.',
      'Runs as an Electron app (API key encrypted with `safeStorage`) or as a static site on Vercel, where the key stays in the browser and requests go straight to Anthropic.',
    ],
    results: [
      'Live in the browser with your own Anthropic API key.',
      '16 unit tests cover song normalization, MIDI output, music theory, locked tracks and lyric matching.',
    ],
    images: [{ file: 'demo-loop.webp', alt: 'Riff with its Late Night Tape demo loop open at 84 BPM in A minor, with drum, bass, Rhodes and melody tracks and the Claude composer panel', caption: 'The demo loop, ready to remix' }, { file: 'studio.webp', alt: 'Riff studio in the browser: composer panel, transport with BPM, key, bars and swing, and Arrange and Lyrics tabs', caption: 'The web build, before a loop is composed' }],
  },
  {
    slug: 'speed-heads',
    title: 'Speed Heads',
    year: 2026,
    pitch:
      'A small draft model, trained on one DGX Spark, that makes a 33B language model write 1.5 to 2.2 times faster by guessing the next few tokens for it to check.',
    role: { kind: 'Solo' },
    stack: ['Python', 'PyTorch', 'vLLM', 'EAGLE-3', 'Speculative decoding', 'CUDA', 'DGX Spark'],
    code: 'https://github.com/veermshah/speed-heads',
    extra: [
      { label: 'Model on Hugging Face', href: 'https://huggingface.co/veermshah/Nanbeige4.3-33B-EAGLE3' },
      { label: 'Write-up', href: 'https://github.com/veermshah/speed-heads/blob/main/docs/blog/speed-heads-v0.md' },
      { label: 'Benchmark results', href: 'https://github.com/veermshah/speed-heads/blob/main/docs/results/spark-m3-m4.md' },
    ],
    problem:
      'A 33B model at full BF16 precision is about 66 GB, and a DGX Spark has to read all of it from memory for every token. That capped Nanbeige4.3-33B at 3.7 tokens per second for one request, with the GPU mostly waiting on memory. If a small model guesses several tokens and the big one checks them in a single pass, each read can produce more than one token.',
    built: [
      'An EAGLE-3 draft head: one transformer layer that reads the big model’s hidden states at three depths and proposes the next few tokens. The big model keeps the guesses it agrees with and replaces the first one it doesn’t.',
      'Training data in the model’s own voice. Nanbeige4.3-33B wrote the answers to 10,000 prompts on a rented H200, and I trimmed them to 25 million tokens. The prompts were checked against the benchmark sets so no test questions leaked in.',
      'Training on one Spark with vLLM’s `speculators` library: 1.43 TB of saved hidden states, then three epochs in 20 h 56 min. The CPU and GPU share one pool of memory, so every long job ran under a guard that stops it before the machine runs out.',
      'A benchmark harness for vLLM that compares token IDs, not just text, and builds every results table from the run logs. It caught a doubled start token that vLLM was adding to each prompt.',
    ],
    results: [
      'Faster than plain decoding by 1.87 to 2.21 times on math (GSM8K), 1.93 to 2.04 times on code (HumanEval) and 1.54 to 1.61 times on chat (MT-Bench), at batch sizes 1, 4 and 16.',
      'Ahead of DFlash2, another draft model for the same LLM, in all nine tests, by 3% to 22%. I tuned the draft length for my head and ran DFlash2 at the length it was trained with.',
      'In vLLM’s batch-invariant mode, all 516 outputs compared matched the big model’s own output token for token.',
      'Each speed test ran once, on a DGX Spark only. My goal was 2 times faster at batch sizes 1 and 4; it got there on code, on math only at batch size 1, and not on chat.',
    ],
    images: [
      { file: 'speedup.png', alt: 'Bar chart of speedup over plain decoding at 1, 4 and 16 requests at once. The EAGLE-3 head reaches 2.21, 1.87 and 1.91 on math, 2.03, 2.04 and 1.93 on code, and 1.61, 1.61 and 1.54 on chat; DFlash2 is lower in every case.', caption: 'Speedup over plain decoding, for this head and DFlash2' },
      { file: 'acceptance.png', alt: 'Line chart of how often drafted tokens are accepted. The first guess is accepted 67% of the time on math, 62% on code and 46% on chat, falling to between 7% and 19% by the fourth guess.', caption: 'How often each guess in a row is accepted' },
    ],
  },
  {
    slug: 'goldennotch',
    title: 'GoldenNotch',
    year: 2026,
    pitch:
      'A Mac app that turns the notch into a drop-down panel: park files there, see what’s playing and what’s next, and ask Claude about whatever is on your screen.',
    role: { kind: 'Solo' },
    stack: ['Swift', 'SwiftUI', 'AppKit', 'ScreenCaptureKit', 'Claude API', 'Sparkle', 'GitHub Actions'],
    live: 'https://goldennotch.veermickey.com',
    code: 'https://github.com/veermshah/notch-shelf',
    problem:
      'The notch takes up the middle of the menu bar and does nothing. It’s also the easiest spot on the screen to reach, because the pointer stops at the top edge. I wanted the small things I kept switching apps for to live there. It began as a file shelf called Notch Shelf, and the repo still has that name.',
    built: [
      'Drag a file onto the notch and it opens to hold it. The shelf keeps a reference to the file instead of a copy, so you can drag one file or the whole stack back out, AirDrop it or zip it.',
      'Closed, the notch shows small live activities on either side of the camera: the song playing, a timer, a call about to start. The window is resized to the shape you can see, so it doesn’t block clicks on the menu bar.',
      'Buddy, off by default, answers questions about your screen with your own Claude API key. Hold Control and Option, ask out loud, and a second cursor flies to the button it means and circles it. Speech is transcribed on the Mac, and the key stays in the Keychain.',
      'Claude Code can ask for permission in the notch, where you pick Allow Once or Deny. Nothing is approved for you, and if you ignore it the question goes back to the terminal.',
      'A release workflow builds one app for Apple silicon and Intel, renders new screenshots, and updates the download page and the update feed.',
    ],
    results: [
      'Free to download for macOS 13 or later, with or without a notch. Version 0.9.20 came out in December 2026.',
      'No accounts and no analytics. The README lists every network request the app makes and what is in it.',
      'It isn’t notarized by Apple yet, so macOS asks you to approve it the first time you open it.',
      'The feature ideas came partly from other notch apps, which the README credits. Playback from browsers and other apps uses the open-source mediaremote-adapter.',
    ],
    images: [
      { file: 'home.webp', alt: 'The open notch panel: a song with playback controls, the weather, the next meeting with a Join button, and 5 hours 10 minutes of battery left', caption: 'The Home section, rendered by the app with sample data' },
      { file: 'shelf.webp', alt: 'The file shelf holding six files, with a stack tile for dragging them all and an AirDrop All button', caption: 'The shelf. The first tile drags out all the files at once' },
      { file: 'agents.webp', alt: 'A Claude Code request to run a build command, with Allow Once and Deny buttons and a countdown', caption: 'A Claude Code request waiting for an answer' },
      { file: 'buddy.webp', alt: 'A short chat in the notch where Claude explains a build error in the terminal', caption: 'Asking Buddy about an error on screen (sample chat)' },
    ],
  },
  {
    slug: 'agent-job-tracker-mcp',
    title: 'Agent Job Tracker MCP',
    year: 2026,
    pitch: 'A self-hosted MCP server that lets several AI agents share one job search: each claims a posting before working on it, and every change keeps its evidence.',
    role: { kind: 'Solo' },
    stack: ['TypeScript', 'Next.js', 'MCP', 'PostgreSQL', 'Drizzle', 'OAuth 2.1', 'Vercel'],
    code: 'https://github.com/veermshah/agent-job-tracker-mcp',
    extra: [{ label: 'Design notes', href: 'https://github.com/veermshah/agent-job-tracker-mcp/blob/main/docs/design.md' }],
    problem:
      'When more than one AI agent helps with a job search, two of them can work on the same posting, and nobody can tell later why a record changed. I wanted one place that all of them write to, with rules the server enforces.',
    built: [
      'One MCP endpoint with 17 tools. Agents sign in over OAuth 2.1 or with a hashed personal API key, and a read-only key never sees the write tools.',
      'Neon’s HTTP driver has no interactive transactions, so claims rely on unique indexes, dedupe keys and upserts. Stale claims expire, and per-company caps are enforced in the same insert.',
      'Applications have an append-only timeline. A stage inferred from email only moves forward and carries the message and confidence behind it; uncertain emails go to a review queue. Mail access is read-only, and follow-ups come back as drafts.',
      'A poller reads public job boards (Greenhouse, Lever, Ashby, Workday and others) every 15 minutes, most overdue first. Anything the server fetches for an agent goes through an SSRF guard. A private Kanban board shows me the same data.',
    ],
    results: [
      '376 tests run against an in-process Postgres (PGlite) with a fake Gmail, so they need no network or secrets.',
      'Open source under MIT. Each person hosts their own copy.',
    ],
    images: [{ file: 'architecture.png', alt: 'Architecture: AI agents and a private board write to one Next.js server on Vercel, which stores claims, events and postings in Neon Postgres and reads job boards and Gmail', caption: 'How the pieces fit together' }],
  },
  {
  "slug": "fog-map",
  "title": "Fog Map",
  "year": 2026,
  "pitch": "Compare interpretations of a spec and rank the decisions that need clarification.",
  "stack": [
    "Python",
    "LLM APIs",
    "Ollama",
    "HTML"
  ],
  "problem": "Small ambiguities in a spec can produce incompatible data models, APIs and behavior. A ranked comparison makes those decisions visible before implementation.",
  "built": [
    "An AI-assisted prototype makes three independent model calls with backend, frontend and QA personas, preserving data models, endpoint sketches and line-attributed implementation assumptions.",
    "The CLI groups decisions by source line and topic and exports ranked HTML, Markdown and JSON evidence. Severity combines disagreement and impact. Live Ollama and API adapters are implemented."
  ],
  "results": [
    "Three real Qwen3 1.7B Q4 CPU calls produce six ranked line/topic findings across five topics, including concrete conflicts over day boundaries, grace policies, historical edits and notification timing. Total usage: 2,876 tokens (1,444 input and 1,432 output).",
    "Five tests pass, including provider evidence capture, attribution, scoring and HTML escaping. Earlier failed small-model and interrupted runtime attempts are retained. The comparison is textual; the live result is a sample demonstration, not an accuracy estimate on arbitrary specifications.",
    "The GitHub Pages exhibit displays the recorded model run with downloadable evidence; new model analyses remain a local CLI operation."
  ],
  "context": "Spec ambiguity checker",
  "prototype": true,
  "role": {
    "kind": "Solo"
  },
  "live": "https://fog-map-pi.vercel.app/",
  "code": "https://github.com/veermshah/fog-map",
  "images": [{"file": "report.png", "alt": "Fog Map HTML report ranking ambiguous spec decisions, with backend, frontend and QA interpretations side by side", "caption": "The generated report from the live Qwen3 run"}],
  "extra": [
    {
      "label": "Measured ambiguity report",
      "href": "/demos/fog-map/"
    }
  ]
},
  {
  "slug": "dynaflow-orchestrator",
  "title": "DynaFlow-style Orchestrator",
  "year": 2026,
  "pitch": "Executable agent coordination with an honest solo-versus-pipeline cost comparison.",
  "stack": [
    "Python",
    "AST interpreter",
    "Ollama",
    "LLM evaluation"
  ],
  "problem": "Agent teams add calls and context. The useful question is whether task-specific coordination improves cost per solved task against the same model running alone.",
  "built": [
    "An AI-assisted prototype prompts a lead to emit constrained executable Python workflows. Frozen solvers can run in parallel, followed by verification and aggregation, with full original context and prior outputs. Real Qwen3 0.6B Q4 CPU calls exercise the coordination.",
    "An AST interpreter permits only coordination functions. Two separately reported datasets compare solo, fixed planner/solver/reviewer and generated workflows: six published AIME plus six HotpotQA questions, and twelve original easy calibration tasks. Raw responses, programs, token usage and failed plans are retained."
  ],
  "results": [
    "On the published subset, every setup scores 0/6 AIME; HotpotQA scores are 0/6 solo, 1/6 fixed and 0/6 generated. The run uses 87 successful provider calls and 84,774 actual tokens, with no provider errors. Cost per solved task is undefined when no task is solved.",
    "On the separate easier calibration, math accuracy is 1/6 for every setup; actual tokens per solved task are 1,039 solo, 4,875 fixed and 3,257 generated. Multi-hop is 4/6, 4/6 and 1/6, at 292, 1,060.5 and 2,915 tokens per solved task. Generated orchestration loses token efficiency by 3.13× and 9.98×.",
    "Local API fees are $0, excluding hardware and energy. All unsolved-task and invalid-plan tokens are charged. Ten tests pass. These tiny-model results, with different output budgets for the two datasets, do not reproduce the trained 27B paper’s headline accuracy.",
    "The GitHub Pages explorer exposes both saved datasets, measured tables, actual workflows and complete call traces. It runs no live model inference."
  ],
  "context": "Agent orchestration benchmark",
  "prototype": true,
  "role": {
    "kind": "Solo"
  },
  "live": "https://veermshah.github.io/dynaflow-orchestrator/",
  "code": "https://github.com/veermshah/dynaflow-orchestrator",
  "images": [{"file": "tokens-per-solved.png", "alt": "Bar chart of actual tokens per solved task for solo, fixed and generated workflows on math and multi-hop calibration tasks", "caption": "Tokens per solved task on the easy calibration set, from RESULTS.md"}],
  "extra": [
    {
      "label": "Published-subset measurements",
      "href": "https://github.com/veermshah/dynaflow-orchestrator/blob/main/results-qwen3-cpu/RESULTS.md"
    },
    {
      "label": "Separate calibration measurements",
      "href": "https://github.com/veermshah/dynaflow-orchestrator/blob/main/results-qwen3-toy/RESULTS.md"
    }
  ]
},
  {
  "slug": "popup-optimizer",
  "title": "Pop-Up Optimizer",
  "year": 2026,
  "pitch": "Rank civic-service stops on a Dallas map using need-weighted clustering.",
  "stack": [
    "Python",
    "JavaScript",
    "SVG",
    "Weighted k-means"
  ],
  "problem": "Pop-up health vans, food banks and vaccine clinics need locations that balance population, need and travel distance. A transparent placement heuristic makes those tradeoffs inspectable.",
  "built": [
    "An AI-assisted offline web app offers three services, one to ten stops and adjustable travel windows. Weighted k-means proposes centers, snaps them to sample locations and ranks them by incremental need-weighted coverage.",
    "An SVG geographic map and plain-English explanations show coverage and high-need counts. Shared residents are counted only once in the overall served total."
  ],
  "results": [
    "The default five-stop health demo covers 96,805 of 269,985 synthetic residents. Population, need indicators and clinic flags are invented demo data, not Dallas demographic estimates.",
    "All 1,230 Python/JavaScript parity cases pass across services, stop counts and travel windows. Chromium checks cover fully offline browser controls, map links and a 390px mobile viewport. The GitHub Pages version computes locally in the browser and needs no Python server. Data remain synthetic; travel times are approximate and venues unverified."
  ],
  "context": "Civic service placement map",
  "prototype": true,
  "role": {
    "kind": "Solo"
  },
  "live": "https://veermshah.github.io/popup-optimizer/",
  "code": "https://github.com/veermshah/popup-optimizer",
  "images": [{"file": "map.png", "alt": "Pop-Up Optimizer page: Dallas map with five ranked health-van stops and their estimated reach", "caption": "Default saved placement: five health-van stops, synthetic data"}],
  "extra": [
    {
      "label": "Default placement snapshot",
      "href": "/demos/popup-optimizer/"
    }
  ]
},
  {
  "slug": "statebench-harness",
  "title": "StateBench-style Harness",
  "year": 2026,
  "pitch": "State-tracking chains, bounded replay controls and exact memory tools with reproducible curves.",
  "stack": [
    "Python",
    "Matplotlib",
    "Ollama",
    "State tracking"
  ],
  "problem": "Long assignment chains test whether a model can preserve changing state. A useful harness must separate reasoning failure from context truncation and tool-assisted execution.",
  "built": [
    "An AI-assisted generator produces immutable, overwrite, self-referential and aliased-reference/swap chains from 8 to 64,000 assignments, with explicit semantics and an exact interpreter. Real Qwen3 0.6B and 1.7B Q4 CPU models are evaluated at 8, 32 and 128 assignments.",
    "The live experiment compares direct answers, model-written JSON scratchpads passed between chunks, and model-delegated execution with persisted state. Model-written values are never repaired from the answer key. Exact token/context guards prevent silent input truncation."
  ],
  "results": [
    "Both models’ direct accuracy falls from 75% at 8 assignments to 25% at 32 and 0% at 128. Each point contains only four cases, one per difficulty level; all 72 model/method records are audited, with 171 actual calls and zero transport or context errors.",
    "Model-written state does not improve aggregate accuracy: 2/12 correct for 0.6B and 3/12 for 1.7B. The separate execution-tool method reaches 12/12 for 1.7B, recovering 100 percentage points at 128 assignments. The 0.6B model gets only 1/12 because it frequently fails the tool protocol.",
    "Tool delegation offloads tracking to a deterministic interpreter, then requires the model to read its output; it is not improved intrinsic memory. Twelve tests pass, including all four generators at 64K. The frontier 13% figure, official dataset, 64K live inference and recurrent hybrid were not reproduced.",
    "The GitHub Pages explorer provides model/difficulty filters, the actual failure curve, tables and recorded traces. New experiments still run through the local CLI."
  ],
  "context": "LLM state-tracking benchmark",
  "prototype": true,
  "role": {
    "kind": "Solo"
  },
  "live": "https://veermshah.github.io/statebench-harness/",
  "code": "https://github.com/veermshah/statebench-harness",
  "images": [
    {
      "file": "accuracy.png",
      "alt": "Measured Qwen3 0.6B and 1.7B accuracy versus assignment length, comparing direct answers, model-written state and execution-tool delegation",
      "caption": "Actual CPU runs: four cases per point, seed 42, 8/32/128 assignments. The raw curves coincide. Tool delegation helps 1.7B; model-written state does not."
    }
  ],
  "extra": [
    {
      "label": "Measurements and protocol",
      "href": "https://github.com/veermshah/statebench-harness/blob/main/MEASUREMENTS.md"
    }
  ]
},




  {
    slug: 'lumvar',
    title: 'Lumvar',
    year: 2026,
    pitch:
      'A programming language for AI agents whose compiler rejects prompt-injection flows to privileged tools and proves KV-cache memory and token cost before anything runs.',
    role: { kind: 'Solo' },
    stack: ['Rust', 'Type systems', 'Abstract interpretation', 'LLM inference'],
    live: 'https://lumvar-lang.vercel.app',
    code: 'https://github.com/veermshah/lumvar',
    extra: [
      { label: 'Blog post', href: 'https://blog.veermshah.com/lumvar-language' },
      { label: 'Docs site source', href: 'https://github.com/veermshah/veer-site' },
      { label: 'PyPI package', href: 'https://pypi.org/project/lumvar/' },
      { label: 'Release binaries', href: 'https://github.com/veermshah/veer-site/releases' },
    ],
    problem:
      'Agents, RAG pipelines and tree search are limited by KV-cache memory and prefill time. Serving engines guess at cache reuse, editing an agent’s history quietly re-prefills thousands of tokens, and the only way to know whether a quantized model is still accurate enough is to run evals. Agents also act on text an attacker can write, like an email, with nothing but the model’s judgment between that text and a privileged tool. I wanted both the costs and those flows to be visible in the program and checked by a compiler.',
    built: [
      'Information-flow labels mark every value trusted or untrusted, public or secret. A `@privileged` tool (send, pay, merge) only accepts trusted data and an `@egress` tool never receives secret data, so a prompt injection that could pick a tool’s arguments is a compile error.',
      'Contexts are linear values. Every operation (append, generate, fork, splice, speculate, drop) consumes its context, so leaks, use-after-free and ambiguous edits are compile errors.',
      'A static planner, written as an abstract interpreter over paged KV segments, proves upper bounds on peak KV bytes, prefill and decode tokens, context length and splice re-prefill cost. `@budget(kv = 2GiB, prefill = 12000)` is a compile-time contract.',
      'Precision types carry a proven error bound through quantization, matmul and activations across FP8, INT8, MXFP4 and NVFP4, so `@accuracy(rel <= 0.25)` is also checked at compile time.',
      'A Rust workspace of seven crates and about 16,000 lines: parser and diagnostics, bit-exact quantization simulators, type checker, planner, a runtime with a simulated engine and an OpenAI-compatible HTTP engine, a WebAssembly build, and the `lumvar` CLI (`check`, `plan`, `run`, `audit`, `explain`).',
    ],
    results: [
      'On npm and PyPI (`npx lumvar init` starts a project), with binaries for macOS (arm64, x64), Windows (x64) and Linux (x64, arm64).',
      '150 tests run in CI. They include soundness property tests for the planner and error-bound algebra, and every program in the docs is compiled in CI.',
    ],
    images: [{ file: 'compile-error.png', alt: 'Terminal output of lumvar check: error L0400, the body of a send_email call may be controlled by untrusted data, with the path from read_email through the model’s reply', caption: 'lumvar check refusing to compile an agent that emails a reply it drafted from an untrusted message' }],
  },
  {
    slug: 'wander',
    title: 'Wander',
    year: 2026,
    pitch:
      'Indoor navigation for blind and low-vision people: a chest-worn iPhone, a scanned 3D map of the building, and a voice guide.',
    context: 'Hack the North 2026',
    role: {
      kind: 'Team',
      size: 4,
      mine: 'navigation backend, agent tools, Modal pipeline, assistant chat',
    },
    stack: ['Swift', 'ARKit', 'Python', 'FastAPI', 'Modal', 'Next.js', 'OpenAI', 'Elasticsearch'],
    live: 'https://wander.veermshah.com',
    code: 'https://github.com/veermshah/Wander',
    extra: [
      { label: 'Hackathon code', href: 'https://github.com/veermshah/hackthenorth' },
      { label: 'Original demo', href: 'https://wander-htn.vercel.app' },
      { label: 'Blog post', href: 'https://blog.veermshah.com/wander-hack-the-north' },
      { label: 'Devpost', href: 'https://devpost.com/software/wander-hlqxz2' },
    ],
    problem:
      'GPS stops at the door. A white cane finds the ground in front of you, but it can’t say which hallway leads to room 3B. We wanted to add the layer the cane was never meant to cover, and let someone you trust help from anywhere.',
    built: [
      'A sighted helper scans the building once. The scan becomes a Gaussian splat for the web app and a Niantic VPS map that the phone localizes against. The backend proposes a walkable waypoint graph from the mesh, and the helper reviews and publishes it.',
      'The wearer talks to a voice agent (“guide me to room 101”). The model decides what to do; routing is plain A* over the waypoint graph, so no position or path ever comes from a model. Obstacle detection runs on the phone with LiDAR and never touches the network.',
      'My part was mostly the backend. I wrote the first version of the FastAPI navigation backend with the OpenAI Responses agent and its function tools, and the Elasticsearch retrieval layer behind it. I automated the Modal scan pipeline, added self-hosted visual localization and Gaussian splat training on Modal, and set up CI that tests the backend and deploys to Modal when main is green.',
      'In the web app I built the Ask tab: a streaming chat with the building assistant that grounds “what’s in view” in the web camera and has a mobile voice-call mode. I also made detected scene objects turn into searchable note pins.',
      'Caleb Bae led the web app, Alan Roybal led the iOS app and the Niantic SDK integration, and Ayro Escobar built the marketing site.',
    ],
    results: [
      'Four of us built the original app in one weekend. The current version lets you practice a route in your browser and runs on your phone.',
      'End to end: scan, align, propose the graph, publish, localize at about 5 Hz, route, and speak cues while walking.',
    ],
    images: [
      { file: 'site.webp', alt: 'The Wander landing page', caption: 'wander-htn.vercel.app' },
      { file: 'architecture.webp', alt: 'Architecture diagram: chest-worn iPhone, Niantic VPS, FastAPI backend on Modal, OpenAI, Elasticsearch, Next.js web app', caption: 'Architecture' },
    ],
  },
  {
    slug: 'cambrian',
    title: 'Cambrian',
    year: 2026,
    pitch:
      'A self-evolving swarm of DeFi trading agents on Solana and Base, written in Go: losing agents are killed, profitable ones reproduce with mutated strategies.',
    role: { kind: 'Solo' },
    stack: ['Go', 'Solana', 'Base', 'PostgreSQL', 'Redis', 'Gin', 'LLM APIs', 'Docker'],
    live: 'https://cambrian-phi.vercel.app',
    code: 'https://github.com/veermshah/Cambrian',
    extra: [{ label: 'Blog post', href: 'https://blog.veermshah.com/cambrian-agent-swarm' }],
    problem:
      'Yield strategies go stale and are tedious to babysit. I wanted to test whether an evolutionary setup could manage itself: many small agents, capital flowing to the ones that make money after their own LLM and infrastructure costs, and mutated copies of the winners, with hard guardrails and devnet only until it proves stable.',
    built: [
      'Each agent is a genome: a task (yield rotation, liquidity provision, liquidation hunting or momentum), a chain, an LLM strategist with its own prompt and model, and economic parameters. A fast deterministic loop trades, with a Thompson-sampling bandit; a slow LLM loop tunes the config.',
      'Once an epoch, an orchestrator settles every agent’s books, kills or pauses the losers, and lets profitable agents reproduce by mutation or crossover. Offspring pass a solvency check, an LLM quality check, an adversarial bull/bear review and a backtest before they get capital.',
      'The LLM never builds transactions. A security layer validates every transaction against per-chain allowlists and encrypts keys with AES-256-GCM. Agents share signals over Redis, weighted by each agent’s track record.',
      'One Go process boots everything: Postgres migrations, chain clients (Jupiter, Kamino and marginfi on Solana; 1inch, Aave and Morpho on Base), a REST and WebSocket API, Telegram alerts and a monthly budget cap.',
    ],
    results: [
      '637 passing tests and subtests across 17 packages, `go vet` clean, in CI on every push.',
      '18 acceptance suites pass (evolution, bandit convergence, budget, transaction validation and more); 5 live suites are waiting on a full devnet run, so there are no trading results yet.',
    ],
    images: [{ file: 'architecture.webp', alt: 'Cambrian architecture: swarm runtime, per-agent loops, orchestrator, chain and security layers, Postgres and Redis', caption: 'Architecture, from the repo README' }],
  },
  {
    slug: 'kaggle-agent',
    title: 'kaggle-agent',
    year: 2026,
    pitch:
      'An autonomous agent for Kaggle competitions: it profiles the data, freezes validation, runs experiments for hours, and submits only with my approval.',
    role: { kind: 'Solo' },
    stack: ['Python', 'LightGBM', 'XGBoost', 'CatBoost', 'Optuna', 'PyTorch', 'SQLite', 'Streamlit'],
    live: 'https://kaggle.veermshah.com',
    code: 'https://github.com/veermshah/kaggle-agent',
    extra: [{ label: 'Blog post', href: 'https://blog.veermshah.com/kaggle-agent' }],
    problem:
      'Most of the work in a tabular competition is careful bookkeeping: a validation scheme you don’t quietly break, experiments you can compare, and submissions you don’t waste. I wanted an agent to do the grinding while keeping the decisions that can go wrong (rules, submissions) with me.',
    built: [
      'Onboarding pulls metadata from the Kaggle API, profiles the files, detects the task and submission format, and runs integrity checks: target leakage, duplicates, train/test overlap and adversarial validation for distribution shift.',
      'The validation scheme is chosen from the data and frozen. Folds are hashed, scores are only compared within one validation version, and a 10% holdout is hidden from every listing and agent.',
      'A scheduler daemon keeps one GPU job and several CPU jobs running. A bandit over experiment “arms” (baselines, Optuna tuning, feature recipes, ensembling, calibration, seed bagging) picks what to try next. All state is in SQLite, so the loop survives restarts.',
      'Submissions are prepared and validated automatically but need approval from an interactive terminal.',
    ],
    results: [
      'Tabular classification and regression are complete; image classification has a working GPU training adapter.',
    ],
    images: [{"file": "dashboard.png", "alt": "kaggle-agent Streamlit dashboard for the offline mock binary competition: best CV 0.940949 after 15 experiments, with a score progression chart", "caption": "Dashboard after an offline mock-competition run on CPU (simulated data)"}],
  },
  {
    slug: 'dishbrain-playground',
    title: 'DishBrain Playground',
    year: 2026,
    pitch:
      'A thousand simulated spiking neurons on a virtual electrode array play Pong in the browser. The paper’s feedback teaches them nothing; feedback the network can switch off itself does.',
    role: { kind: 'Solo' },
    stack: ['TypeScript', 'Vite', 'Canvas', 'Vitest', 'Statistics'],
    live: 'https://veermshah.github.io/dishbrain-playground/',
    code: 'https://github.com/veermshah/dishbrain-playground',
    problem:
      'In 2022 Kagan et al. connected cultured neurons to Pong and reported that cultures given predictable feedback after hits and unpredictable noise after misses rallied longer over time. I wanted to know whether plain spike-timing-dependent plasticity in a generic spiking network is enough to produce that.',
    built: [
      '1000 Izhikevich neurons (80% excitatory) with STDP, sitting under an 8×8 virtual electrode array with sensory and motor regions, place and rate coding for the ball, and a population-rate decoder for the paddle.',
      'The paper’s feedback protocol (a predictable burst after a hit, 4 s of random stimulation after a miss) plus three ablations that change only what follows a miss: predictable, unpredictable and silent.',
      'Two candidate mechanisms as extra modes: stimulation avoidance (stimulation that stops within 1 ms once the paddle steers toward the ball) and reward-modulated STDP with eligibility traces, each with a matched control.',
      'A browser playground with a live raster, electrode map and rally curves with 95% confidence bands, plus a headless `npm run experiment` that runs paired seeds and Mann-Whitney U tests.',
    ],
    results: [
      'Paper protocol, 12 paired seeds, 20 simulated minutes each: no learning. Rally length stayed near 0.3 hits per rally, the same as with plasticity off (DishBrain vs silent, p = 0.30). STDP links spikes about 20 ms apart, and the feedback arrives seconds later regardless of what the network did.',
      'Stimulation avoidance, on held-out seeds after tuning only on separate dev seeds: the correct sensory-to-motor wiring formed (mapping index 0.75 vs 0.01 with STDP off, p < 0.001) and late rallies beat the STDP-off control on 10 of 12 seeds (p = 0.002). The gain is real but modest: median late rally 0.56 vs about 0.35.',
      'Reward-modulated STDP did not beat its shuffled-reward control (p = 0.53). Each reward nudges about 64,000 synapses and a session has only about 230 rewards. I report both nulls as they came out.',
    ],
    images: [
      { file: 'playground.webp', alt: 'DishBrain Playground: the Pong game next to a spike raster and electrode map', caption: 'The playground in the browser' },
    ],
  },
  {
    slug: 'jev-calibration-lab',
    title: 'Jev Calibration Lab',
    year: 2026,
    pitch:
      'An independent benchmark that checks whether a decision model’s probabilities match human labels, against frontier LLMs and a cheap baseline.',
    role: { kind: 'Solo' },
    stack: ['Python', 'scikit-learn', 'Calibration metrics', 'GitHub Pages'],
    live: 'https://veermshah.github.io/jev-calibration-lab/',
    code: 'https://github.com/veermshah/jev-calibration-lab',
    extra: [{ label: 'Report', href: 'https://github.com/veermshah/jev-calibration-lab/blob/main/report/report.md' }],
    problem:
      'TypeSafe’s Jev returns decisions with a probability attached and is trained for calibration, but its published benchmark defines ground truth as the average of two frontier LLMs. That measures agreement with those LLMs, not whether a 0.8 is right 80% of the time against people. I couldn’t find an independent check, so I wrote one.',
    built: [
      'Five public datasets labeled by people (SST-2, BoolQ, LIAR, banking77, SMS Spam), 300 fixed-seed evaluation items each.',
      'One interface for every model arm: Jev, Claude Haiku and Sonnet with stated probabilities through structured output, and a TF-IDF logistic regression floor. New models are a config entry.',
      'Metrics: accuracy, ECE and adaptive ECE, Brier, NLL, reliability diagrams, risk-coverage curves, latency, cost per 1,000 decisions, and post-hoc recalibration baselines. Results publish to a static leaderboard.',
    ],
    results: [
      'The harness is complete; real Jev and Claude runs are waiting on API keys. Their numbers on the leaderboard come from labeled synthetic generators, not from the APIs.',
      'Real baseline numbers: TF-IDF logistic regression reaches 0.807 accuracy on SST-2 and 0.967 on SMS Spam, and is underconfident on banking77, where temperature scaling cuts ECE from 0.119 to 0.038.',
    ],
    images: [
      { file: 'site.webp', alt: 'The calibration leaderboard page', caption: 'The leaderboard. Jev and Claude rows are synthetic until the real runs happen.' },
    ],
  },
  {
    slug: 'wetware-emulator',
    title: 'Wetware Emulator',
    year: 2026,
    pitch:
      'Practice a neuron experiment on 1,000 simulated cells before you use living ones. Try it in the browser, or script it with the Python SDK and HTTP API.',
    role: { kind: 'Solo' },
    stack: ['Python', 'NumPy', 'Pyodide', 'HDF5', 'HTTP API', 'pytest'],
    live: 'https://veermshah.github.io/wetware-emulator/',
    code: 'https://github.com/veermshah/wetware-emulator',
    problem:
      'Living neurons on electrode arrays can now be reached over the internet, but access is scarce and slow, and I don’t have a wet lab. I wanted somewhere to write and debug a whole experiment first (stimulation protocol, closed loop, analysis, file handling) against something that fails the way a real culture does.',
    built: [
      'A NumPy simulation core: Izhikevich neurons placed in 2D, distance-dependent wiring, short-term plasticity, STDP and spontaneous bursts.',
      'A virtual MEA that turns spikes into extracellular signals with noise, stimulation artifacts and blanking, plus biphasic stimulation that raises on unsafe waveforms instead of clipping them.',
      'Closed loops on the simulation clock, culture aging (neurons and electrodes die), HDF5 export, YAML protocols, an HTTP server with a matching client, and a live bench.',
      'A public site that runs the same Python package in the visitor’s browser with Pyodide: stimulate the culture, watch it respond, edit and run code, and export the session as a script. No server.',
    ],
    results: [
      'A 1000-neuron culture runs about 15× faster than real time on one laptop core.',
      'Frequency tuning: the evoked response falls from 14.8 spikes per pulse at 1 Hz to 2.9 at 10 Hz and 0.4 at 80 Hz, from synaptic depression.',
      'Closed-loop Pong, 6 cultures per condition: no learning (0.57 hits per rally with feedback, 0.48 without). I kept it as an example of wiring a closed loop, not as evidence the model learns.',
    ],
    images: [
      { file: 'dashboard.webp', alt: 'An oscilloscope-style bench: spikes on 64 electrodes, one voltage trace, an electrode grid and knobs for current, rate and pulses', caption: 'The bench, running in a browser' },
      { file: 'frequency_tuning.webp', alt: 'Plots of evoked response against stimulation frequency and amplitude', caption: 'Frequency tuning example' },
    ],
  },
  {
    slug: 'organoid-reservoir',
    title: 'Organoid Reservoir',
    year: 2026,
    pitch:
      'Can a blob of simulated brain cells tell who’s talking? Play a voice into 400 neurons in your browser, then take them away and see how little changes.',
    role: { kind: 'Solo' },
    stack: ['Python', 'NumPy', 'PyTorch', 'scikit-learn', 'JavaScript', 'WebGL'],
    live: 'https://organoid-reservoir.vercel.app',
    code: 'https://github.com/veermshah/organoid-reservoir',
    extra: [{ label: 'Full report', href: 'https://github.com/veermshah/organoid-reservoir/blob/main/report.md' }],
    problem:
      'In 2023 Cai et al. used a human brain organoid as the reservoir in a reservoir computer and reported vowel recognition and chaotic time-series prediction. When a setup like that scores well, it is hard to tell whether the cells did the work or the test was easy. I built a simulated version, where the cells can be taken out, to find out what they add.',
    built: [
      '400 Izhikevich neurons wired inside a sphere with distance-dependent connections and background noise. Electrodes on the surface turn a voice into pulses; only a linear readout is trained.',
      'A browser demo that runs the real network live: pick one of nine speakers, watch the cells fire, then test all 370 voices with and without the cells.',
      'A command that runs the same check on any reservoir: yours against no reservoir at all and against an echo state network, plus a memory measurement.',
      'A Python study behind it: speaker recognition, three signal-prediction tasks and memory capacity, compared with an echo state network, an LSTM and linear models, with ablations on plasticity, size, stimulation and noise.',
    ],
    results: [
      'With the cells, 96.5% of voices are named correctly. With the same pulses sent straight to the readout and no cells, 97.6% (5 seeds). An echo state network gets 98.1% and plain logistic regression 99.1%.',
      'The simulated organoid holds about 0.6 steps of past input against 10.1 for the echo state network, so it does poorly on signals that need history.',
      'This is a simulation, not living tissue. `make reproduce` regenerates every number and figure in about 13 minutes on a laptop CPU.',
    ],
    images: [
      { file: 'demo.webp', alt: 'A translucent pink sphere of simulated neurons lighting up in shallow water, next to nine jars that fill with the network’s guess', caption: 'The live demo listening to a voice' },
      { file: 'without_cells.webp', alt: 'Two grids of 370 dots, one per voice, showing 356 right with the cells and 361 right without them', caption: 'One run of all 370 test voices, with and without the cells' },
    ],
  },
  {
    slug: 'adaptrees',
    title: 'Adaptrees',
    year: 2026,
    pitch:
      'A database index that stores the text its keys share only once per page. Up to 2× faster inserts than a textbook B+tree, in C++20, with a demo that runs in the browser.',
    context: 'CS 6360, Database Design',
    role: { kind: 'Solo' },
    stack: ['C++20', 'WebAssembly', 'CMake', 'Benchmarking'],
    live: 'https://adaptrees.vercel.app',
    code: 'https://github.com/veermshah/Adaptrees',
    problem:
      'Databases find rows through B+trees: sorted pages of keys. Keys like URLs and titles on one page usually start the same way, and a textbook tree stores and compares that text every time. In “B-Trees Are Back” (SIGMOD 2025), Müller, Benson and Leis showed that careful node layout closes much of the gap to in-memory structures while keeping pages pageable. I implemented their main techniques to measure them myself.',
    built: [
      'Fixed 4 KB slotted pages with 16-byte slots, static per-node prefix truncation, 4-byte key heads for fast comparison, and a 16-entry hint array to narrow binary search.',
      'Iterative descent with a fixed path stack and a fast path for ascending inserts.',
      'A plain baseline B-tree used as a correctness oracle, synthetic integer, URL and Wikipedia-title datasets, and insert, point-lookup and range-scan benchmarks.',
      'A browser demo that compiles both trees to WebAssembly. You can race them, follow a lookup, look at a page byte by byte or paste your own keys.',
    ],
    results: [
      'At 1M keys on an Apple M5 Pro (median of 5 runs): 1.3–2.0× faster inserts and 1.2–1.6× faster point lookups than the baseline B+tree.',
      'The gains are largest on long shared-prefix keys: Wikipedia-title inserts run 2.04× faster, URL lookups 1.56×.',
      'Range scans over short integer keys are slower (0.70×) because each row rebuilds the full key into a new string. A later scan that returns views instead beat the baseline by 1.25× on a Linux VM.',
      'Lookup and scan checksums match the baseline on every dataset.',
    ],
    images: [
      { file: 'drawers.webp', alt: 'Two card catalogue drawers with the same keys. The textbook B+tree repeats the shared start on every card; Adaptrees writes it once on the label', caption: 'One page of keys, stored both ways' },
      { file: 'benchmark.webp', alt: 'Bar charts of throughput for adaptive and baseline B-trees on integer, URL and Wikipedia keys', caption: 'Throughput at 1M keys, million operations per second' },
    ],
  },
  {
    slug: 'destina',
    title: 'Destina',
    pitch:
      'A party game for a table of friends: a robot suggests challenges, a Vision Pro game master approves them, and scores and badges live on Solana.',
    award: 'Meta track 3rd place, HackTX 2026',
    context: 'HackTX 2026',
    role: { kind: 'Team', size: 4, mine: 'Solana program, badge firmware and NFC tooling, WebSocket relay' },
    stack: ['Solana', 'Anchor', 'Rust', 'C++', 'ESP32', 'Raspberry Pi', 'WebSockets', 'React'],
    code: 'https://github.com/veermshah/hacktx_26',
    extra: [
      { label: 'Blog post', href: 'https://blog.veermshah.com/destina-hacktx' },
      { label: 'Devpost', href: 'https://devpost.com/software/destina' },
      { label: 'My pull requests', href: 'https://github.com/Dhivyeshp/hacktx_26/pulls?q=is%3Apr+author%3Aveermshah' },
    ],
    problem:
      'Players at a table join from their phones, tap physical relic chips to get prompts, and a game master on Vision Pro runs the round. The hardware, the phones, the headset and the chain all had to agree on game state in real time.',
    built: [
      'Tina, a tabletop robot, listens to the room and suggests challenges built around what the group has in common. Players join by scanning Tina’s QR code and open challenges by tapping NFC “relic” chips. Elijah Walker built the web app and Meta AI pipeline, Arnav Vedula the Vision Pro game master, and Dhivyesh Prithiviraj the robot controls.',
      'I wrote the Solana program: an Anchor program on Token-2022, deployed to devnet, with a table coin, soulbound player badges whose level and achievements update on chain, round attestations with capped, double-pay-proof awards, kudos, a shop that burns coin, a shared table goal and keepsake NFTs. A chain service on Render and a browser SDK expose it to the web app.',
      'I also wrote the ESP32-C3 firmware that turns the Hack the North badge into Tina’s animated face and reads and writes NFC relic tags (refusing to write with two tags in the field, targeting by UID, batch programming), the Raspberry Pi tooling that drives it, and the WebSocket relay between the Pi, the Vision Pro and the game hub.',
    ],
    results: ['Meta track, 3rd place at HackTX 2026.', 'Seven merged pull requests from me covering the chain, relay and badge work. The program is live on devnet at `DqqLyrxUPAiJ2m3Fu4uLL6GirTH2cSXXS9wJHmGngaZX`.'],
    images: [{ file: 'architecture.webp', alt: 'Destina architecture: web app, Vision Pro, Raspberry Pi, ESP32 badges and Solana devnet', caption: 'Architecture' }],
  },
  {
    slug: 'quantumloans',
    title: 'QuantumLoans',
    pitch: 'Overcollateralized crypto lending: borrow cash against BTC or ETH without selling it, and track loan health with live market data.',
    award: 'Winner, Fintech Hackathon Challenge, HackFin 2024',
    context: 'HackFin 2024',
    role: { kind: 'Team', size: 3, mine: 'Landing, Lend, Borrow and Crypto Health pages, the AI risk chat, most of the UI' },
    stack: ['React', 'Vite', 'Tailwind', 'Flask', 'Solidity', 'Hardhat', 'MetaMask SDK'],
    live: 'https://quantumloans.vercel.app/dashboard',
    code: 'https://github.com/veermshah/QuantumLoans',
    extra: [
      { label: 'Blog post', href: 'https://blog.veermshah.com/quantumloans-hackfin' },
      { label: 'Devpost', href: 'https://devpost.com/software/quantumloans' },
      { label: 'Demo video', href: 'https://www.youtube.com/watch?v=nQ28joUHcSc' },
    ],
    problem:
      'Selling crypto to get cash triggers taxes and gives up the position. An overcollateralized loan lets you borrow against more collateral than you take out, with liquidation if the collateral falls too far.',
    built: [
      'Borrow against BTC or ETH with live CoinGecko prices, loan-to-value and the rate shown before you commit. Lend tokens for a fixed term at a rate that rises with the amount. A dashboard with wallet assets, a TradingView chart and transaction history, and MetaMask connection.',
      'Crypto Health scores an asset from its market data and opens a chat that explains the risk in plain language.',
      'My part: the Landing, Lend, Borrow and Crypto Health pages, the AI risk chat, and most of the UI. Alan Roybal built the navbar, dashboard, wallet assets and transaction history; Viswa Kotra built the Flask backend, the protocol model and the Solidity contract that supplies ETH to Compound and borrows USDC.',
    ],
    results: [
      'Won the Fintech Hackathon Challenge at HackFin 2024.',
      'Top contributor on the team (14 of 36 commits).',
      'The hosted demo runs in a labeled demo mode: the backend isn’t hosted, so lend, borrow and history are answered in the browser by a port of its logic. Market data is live.',
    ],
    images: [
      { file: 'borrow.webp', alt: 'Borrow page with live Bitcoin price, loan-to-value and the resulting transaction', caption: 'Borrow' },
      { file: 'home.webp', alt: 'QuantumLoans home page', caption: 'Home' },
    ],
  },
  {
    slug: 'firelens',
    title: 'FireLens',
    year: 2026,
    pitch:
      'Building-level wildfire damage assessment: Gemini compares pre- and post-fire satellite crops of every building, and the results go on a map with a chat assistant.',
    context: 'CS 4485 capstone, UT Dallas',
    role: { kind: 'Team', size: 6, mine: 'dashboard UI, chatbot integration, live evaluation endpoint, deploys' },
    stack: ['Next.js', 'Mapbox GL', 'FastAPI', 'Gemini', 'Cloudflare R2', 'Vercel', 'Render'],
    live: 'https://firelens-umber.vercel.app',
    code: 'https://github.com/veermshah/CS4485-Capstone',
    problem:
      'After a wildfire, responders and insurers need to know which buildings are gone, which are damaged and which are fine, and much of that is still people comparing aerial photos one building at a time. We tested how far a general-purpose vision-language model gets on that comparison with no task-specific training.',
    built: [
      'A pipeline that crops every building footprint from the xBD Santa Rosa wildfire tiles before and after the fire, and asks Gemini for a damage level, confidence and short reason as strict JSON.',
      'A Next.js and Mapbox dashboard with pre/post imagery layers, footprints colored by predicted damage, a building inspector with the model’s label next to the FEMA label, metrics, and a chat assistant grounded in the results and the current map view. A FastAPI backend serves chat and live evaluation; data lives in Cloudflare R2.',
      'My part (top committer): I built the first dashboard UI (map panel, building list, details drawer, filters), set up the Vercel and Render deployments, added building flagging, summaries and street addresses, integrated the chatbot into the backend and dashboard, added the live `/v1/evaluate` endpoint and rate-limit handling, and fixed the map and pre/post layer rendering.',
    ],
    results: [
      'Zero-shot on 4,214 labeled buildings: 81.6% accuracy. No-damage F1 is 0.89.',
      'When the model calls a building destroyed it is right 74% of the time, but it finds only 47% of destroyed buildings. The minor and major damage classes (28 buildings) are too rare to say anything about.',
      'The live demo’s data backend is currently down, so the map on the live site may be empty. The screenshot is from the repo.',
    ],
    images: [{ file: 'dashboard.webp', alt: 'FireLens dashboard with the map, building list, damage filters and assistant', caption: 'The dashboard (screenshot from the repo)' }],
  },
  {
    slug: 'habla',
    title: 'Habla',
    year: 2025,
    pitch: 'A Spanish tutor you talk to, in the browser or on a scheduled phone call, that writes reading lessons at your level and remembers you.',
    role: { kind: 'Solo' },
    stack: ['Next.js', 'TypeScript', 'Supabase', 'pg_cron', 'ElevenLabs', 'Twilio', 'Gemini'],
    live: 'https://habla-two.vercel.app/',
    code: 'https://github.com/veermshah/spAInish',
    problem:
      'Apps teach vocabulary, but speaking is the hard part, and practice with a person is expensive or awkward. I wanted a tutor that talks, remembers what you struggled with, and calls you.',
    built: [
      'Voice practice with an ElevenLabs conversational agent on the page, or as an outbound phone call through Twilio. Calls can be scheduled daily, on weekdays or weekly in your timezone; an hourly pg_cron job in Supabase triggers them.',
      'Every conversation is saved with its transcript and audio. Memories you add (your job, a trip) go into the agent’s knowledge base so the tutor brings them up later.',
      'Reading lessons: Gemini writes a 300 to 500 word article at your level, read aloud with word highlighting from timestamped TTS. You write a summary that Gemini grades on accuracy, grammar, vocabulary and coherence, then take a generated quiz.',
      'Supabase auth, a streak dashboard computed in Postgres functions, and analytics over lesson attempts.',
    ],
    results: ['Deployed on Vercel and usable end to end: sign up, practice by voice or phone, take lessons, track streaks.'],
    images: [{ file: 'landing.webp', alt: 'Habla landing page with a 3D globe', caption: 'Landing page' }],
  },
  {
    slug: 'hack-stash',
    title: 'Hack Stash',
    pitch:
      'A getaway driving game through downtown San Antonio, steered with your hands, where each landmark vault opens a challenge on real hardware or a phone call.',
    context: 'RowdyHacks 2026',
    award: 'Overall Track 3rd place and MLH Best Use of Presage, RowdyHacks XII',
    role: {
      kind: 'Team',
      size: 4,
      mine: 'the Alamo vault challenge (Arduino and Raspberry Pi relay, servo, LCD, sensor protocol, server logic and tests), the Render and Vercel deployment, and the architecture diagram',
    },
    stack: ['Python', 'Flask-SocketIO', 'Raspberry Pi', 'Arduino', 'React Three Fiber', 'MediaPipe'],
    live: 'https://sa-night-drive.vercel.app',
    code: 'https://github.com/veermshah/rowdyhacks',
    extra: [
      { label: 'Blog post', href: 'https://blog.veermshah.com/hack-stash-rowdyhacks' },
      { label: 'Devpost', href: 'https://devpost.com/software/hackstash' },
      { label: 'Demo video', href: 'https://youtu.be/Odbm37fi118' },
    ],
    problem:
      'We wanted a heist game that used real San Antonio streets, needed no controller, and spilled out of the browser: each landmark vault opens a challenge on physical hardware or a real phone call.',
    built: [
      'The game: a React Three Fiber city built from OpenStreetMap, MediaPipe hand steering, and a police car that chases you on the same A* road graph used for navigation. Jagadeep Kalluri built the driving game; Ishita Saran built the Riverwalk face-scan challenge, and Dhivyesh Prithiviraj the Tower of the Americas phone-call challenge.',
      'My part was the Alamo vault, end to end: a Simon-says puzzle against a physical rig, where a Raspberry Pi relays an Arduino’s light sensor, joystick, LCD and vault-door servo to the Flask-SocketIO game server. I wrote the relay, the sensor protocol, the server logic and its tests.',
      'I also set up the Render and Vercel deployment and drew the architecture diagram.',
    ],
    results: [
      'Top committer on the repo (41 of 94 commits).',
      'The driving game is live. The vault challenges needed the game server and hardware, which ran on-site, so the hosted version shows “heist server offline” inside each challenge.',
    ],
    images: [
      { file: 'landing.webp', alt: 'Hack Stash start screen', caption: 'Start screen' },
      { file: 'architecture.webp', alt: 'Architecture: browser game, Flask-SocketIO server, Raspberry Pi and Arduino rig, face-scan and phone-call challenges', caption: 'Architecture' },
    ],
  },
  {
    slug: 'hack-odds',
    title: 'Hack Odds',
    pitch: 'A free-to-play prediction market for hackathons on Solana: trade in-app credits on outcomes, settled on devnet.',
    award: 'Most Innovative Idea, HackSMU VII',
    context: 'HackSMU VII (2026)',
    role: { kind: 'Solo' },
    stack: ['Solana', 'Anchor', 'Rust', 'Next.js', 'TypeScript', 'Supabase', 'Gemini'],
    live: 'https://hackodds.vercel.app',
    code: 'https://github.com/veermshah/hacksmu26',
    extra: [
      { label: 'Blog post', href: 'https://blog.veermshah.com/hack-odds-hacksmu' },
      { label: 'Devpost', href: 'https://devpost.com/software/hackodds' },
      { label: 'Program on Solana Explorer', href: 'https://explorer.solana.com/address/5L1zpnbgDyqcWeqKXp3cBmxhZ3kkX9GmsuZuajSxwme5?cluster=devnet' },
    ],
    problem:
      'Hackathons are full of guesses: will submissions pass 120, which track gets the most entries. I wanted to see what a small market for those questions takes when the chain, not a database, is the source of truth, with no real money involved.',
    built: [
      'An Anchor program with eight instructions (config, market and outcome setup, buy, sell, close, resolve, claim), PDAs per market, outcome and position, and a token vault per market. Prices follow a deterministic linear curve and all arithmetic is checked.',
      'A Next.js app with wallet adapters and a demo wallet, a server-side faucet for the devnet token, portfolio and leaderboard pages linked to Solana Explorer, and Supabase as a cache for search and the activity feed.',
      'Gemini drafts a market from one sentence against a JSON schema, and the draft is validated before it can be published.',
    ],
    results: ['Won Most Innovative Idea at HackSMU VII.', 'Live on Vercel against the devnet program `5L1zpnbgDyqcWeqKXp3cBmxhZ3kkX9GmsuZuajSxwme5`, with Anchor integration tests and Vitest tests for odds and market drafts.'],
    images: [
      { file: 'home.webp', alt: 'Hack Odds home page', caption: 'Home' },
      { file: 'markets.webp', alt: 'Markets list with binary and multi-outcome markets', caption: 'Markets' },
    ],
  },
  {
    slug: 'chainfund',
    title: 'ChainFund',
    year: 2026,
    pitch: 'All-or-nothing crowdfunding on Ethereum: creators withdraw only if the goal is met, and backers can reclaim their ETH if it isn’t.',
    context: 'Blockchain course project, UT Dallas',
    role: { kind: 'Team', size: 2, mine: 'the Solidity contract and its tests, the Sepolia deployment, and wiring the frontend to the chain' },
    stack: ['Solidity', 'Hardhat', 'viem', 'wagmi', 'Next.js', 'TypeScript', 'Tailwind'],
    live: 'https://chainfunded.vercel.app',
    code: 'https://github.com/veermshah/CrowdfundingDapp',
    extra: [
      { label: 'Contract on Etherscan (Sepolia)', href: 'https://sepolia.etherscan.io/address/0xe0B93a16313F71B77A73de546557F6483e20B408' },
    ],
    problem:
      'On a normal crowdfunding site the platform holds the money and decides when the creator gets it. We wanted the rules themselves (the goal, the deadline, who can take the money out and when) to be enforced by a contract anyone can read.',
    built: [
      'A Solidity contract where anyone can create a campaign with a goal and deadline. Contributions are tracked per backer. The creator can withdraw once, and only after the goal is reached; if the deadline passes short of the goal, each backer can pull back exactly what they put in. State is updated before ETH is sent, so a second withdraw or refund reverts.',
      'Thirteen Hardhat tests cover the happy paths and every revert: contributing after the deadline, withdrawing early, withdrawing twice, a non-creator withdrawing, and refunds when the goal was met, the campaign is still open, or the caller never contributed.',
      'My part: the contract, the tests, the Sepolia deployment with Hardhat Ignition, and connecting the Next.js app to the chain with wagmi and viem: wallet connection, create and contribute flows, and campaign history read from the contract’s events. Casey Nguyen built the first version of the web UI.',
    ],
    results: [
      'Live on Vercel against the Sepolia contract `0xe0B93a16313F71B77A73de546557F6483e20B408`, with real test-ETH campaigns, backers and USD conversions from CoinGecko.',
    ],
    images: [
      { file: 'explore.webp', alt: 'ChainFund explore page listing three on-chain campaigns with goals, amounts raised and funding progress', caption: 'Campaigns read from the Sepolia contract' },
      { file: 'home.webp', alt: 'ChainFund home page with a featured campaign and totals raised', caption: 'Home' },
    ],
  },
  {
    slug: 'ebby',
    title: 'Ebby',
    pitch: 'A student well-being app: an AI health assistant, anonymous peer support groups, and webcam exercise tracking that counts your reps.',
    award: 'OIT Track winner and MLH Best Use of PropelAuth, HackSMU VI',
    context: 'HackSMU VI (2024)',
    role: { kind: 'Team', mine: 'the Next.js app, PropelAuth login, the design, the support-groups flow and questionnaire, and the exercise pages' },
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'PropelAuth', 'TalkJS', 'Flask-SocketIO', 'MediaPipe', 'OpenAI'],
    code: 'https://github.com/sachi-jh/hacksmu',
    extra: [{ label: 'Devpost', href: 'https://devpost.com/software/ibm-please-hire-us' }],
    problem:
      'Students juggle mental and physical health on their own, and campus resources are scattered across pages nobody reads. We wanted one place to ask questions, find people going through the same thing, and keep moving.',
    built: [
      'Ebby, a chat assistant for wellness questions. Peer support groups: a short questionnaire recommends groups, and members chat anonymously through TalkJS. Exercise tracking: the webcam stream goes over a WebSocket to a Flask server that uses MediaPipe pose landmarks and joint angles to count squats and bends.',
      'My part (top committer): I set up the Next.js app and its design system, added PropelAuth login and route protection, built the questionnaire and the support-groups pages (group recommendations, joining, and the anonymous TalkJS group chat), and reworked the exercise pages and rep-counter UI. Caleb Bae built the pose-detection server and sachi-jh the chat assistant.',
    ],
    results: [
      'Won the OIT Track and MLH’s Best Use of PropelAuth at HackSMU VI.',
      'We also scraped university resources into a retrieval index for the assistant, but didn’t get it wired into the frontend before judging.',
    ],
    images: [
      { file: 'landing.webp', alt: 'Ebby landing page: “Welcome to Ebby, your personal health secretary” above an animated wave', caption: 'Landing page' },
      { file: 'groups.webp', alt: 'Recommended support groups with cards to join depression, anxiety, stress and anger management groups', caption: 'Support groups recommended from the questionnaire' },
    ],
  },
  {
    slug: 'moneyplant',
    title: 'Moneyplant',
    pitch: 'A robo-advisor that turns a risk questionnaire into a sector portfolio, using LSTM forecasts as the views in a Black-Litterman model.',
    award: 'Third place, PIMCO Challenge, TAMUhack X',
    context: 'TAMUhack X (2024)',
    role: { kind: 'Team', mine: 'the React app, the Django REST backend and login, and the risk questionnaire' },
    stack: ['React', 'Django REST Framework', 'Python', 'Keras', 'Black-Litterman', 'IBM watsonx'],
    live: '/demos/moneyplant/',
    code: 'https://github.com/veermshah/TAMUhacks',
    extra: [
      { label: 'Devpost', href: 'https://devpost.com/software/moneyplant-vjar92' },
      { label: 'Demo video', href: 'https://www.youtube.com/watch?v=qsREk5vVNe8' },
    ],
    problem:
      'PIMCO’s challenge asked for a robo-advisor. Big firms automate allocation for their clients; we wanted a version anyone could use, which starts from how much risk you can stomach rather than from a ticker list.',
    built: [
      'A risk-tolerance questionnaire sets the investor’s risk aversion. An LSTM trained on historical prices forecasts each of the 11 S&P sectors, and those forecasts become the views in a Black-Litterman model that starts from a near-equal prior and ten years of sector covariance. The output is a set of sector weights.',
      'A React app with the questionnaire, a portfolio page with allocation charts and a TradingView chart, a watsonx Assistant chatbot, and breathing reminders to keep investing calm. A Django REST Framework backend with registration, JWT login and portfolio endpoints.',
      'My part: the whole React frontend, the Django backend and auth, and the questionnaire. Sourish Pasula built the LSTM and Black-Litterman optimizer, and Noel Emmanuel the portfolio API model.',
    ],
    results: [
      'Third place in the PIMCO Challenge at TAMUhack X.',
      'Built in 24 hours. In the submitted code the Advisor page’s call to the portfolio API is commented out, so the optimizer ran as its own script rather than end to end from the questionnaire.',
      'The live link is the React frontend only, rebuilt from the repo with compressed media. Login and registration need the Django backend, which is not hosted.',
    ],
    images: [
      { file: 'home.webp', alt: 'Moneyplant home page with a jungle illustration and the watsonx chat assistant open', caption: 'Home, with the chat assistant' },
      { file: 'questionnaire.webp', alt: 'Risk tolerance questionnaire with multiple-choice questions about risk', caption: 'Risk tolerance questionnaire' },
    ],
  },
  {
    "slug": "jev-support-desk",
    "title": "Jev Support Desk",
    "year": 2026,
    "pitch": "Developer-support tooling that routes tickets by confidence, prepares shift handoffs, and diagnoses API requests offline.",
    "role": {
      "kind": "Solo"
    },
    "stack": [
      "Python",
      "TypeSafe Jev",
      "CLI",
      "Evaluation"
    ],
    "code": "https://github.com/veermshah/jev-support-desk",
    "extra": [
      {
        "label": "Evaluation report",
        "href": "https://github.com/veermshah/jev-support-desk/blob/main/results/eval.md"
      }
    ],
    "problem": "Support queues mix judgment calls with rules about priorities, deadlines and escalation. I wanted to measure which decisions a model can handle and send uncertain cases to a person.",
    "built": [
      "One Jev request asks seven typed questions per ticket. Python handles priorities, SLAs and escalation, with a confidence gate before automatic routing.",
      "An offline request doctor checks API request shapes, authentication headers and error responses, then produces a reproduction command without the customer’s key.",
      "A CLI shares cached results across triage, shift handoff and evaluation commands."
    ],
    "results": [
      "On 36 synthetic labeled tickets, Jev routed 33 correctly (92%), versus 27 (75%) for keyword rules. At a 0.8 confidence threshold, 81% were auto-routed with no routing errors in that sample.",
      "This is a small synthetic evaluation, not a production accuracy estimate."
    ],
    "images": [{"file": "doctor.png", "alt": "Terminal running jev-desk doctor on a failing API request: errors for the Authorization header and criteria, then a key-free curl reproduction", "caption": "The offline request doctor"}],
    "video": {"src": "/demos/jev-support-desk/demo.mp4", "caption": "Terminal demo: the request doctor, the committed evaluation report and the shift handoff"}
  },
  {
    "slug": "utdlang",
    "title": "UTDLang Compiler",
    "year": 2026,
    "pitch": "A Java compiler front-end with a generated lexer and parser, an AST, scoped symbol tables and semantic type checking.",
    "role": {
      "kind": "Solo"
    },
    "stack": [
      "Java",
      "JFlex",
      "CUP",
      "Compilers"
    ],
    "code": "https://github.com/veermshah/CompilerProject",
    "problem": "A parser can recognize a program without knowing whether it makes sense. This project connects parsing to scoped name resolution and semantic checks.",
    "built": [
      "Lexer and parser specifications in JFlex and CUP build an abstract syntax tree.",
      "Symbol tables, type information and a semantic-analysis pass check programs after parsing.",
      "A Makefile regenerates the front-end and runs test drivers against sample programs and expected outputs."
    ],
    "results": [
      "The repository includes lexer, scanner and type-checking drivers, plus test inputs and expected semantic-analysis outputs."
    ],
    "images": [{"file": "type-check.png", "alt": "Terminal showing a UTDLang program with a float and bool ternary, and the type checker reporting incompatible branches", "caption": "The type checker rejecting incompatible ternary branches"}],
    "video": {"src": "/demos/utdlang/demo.mp4", "caption": "Terminal demo: the compiler rejecting two invalid programs and accepting a 70-line valid one"}
  },
  {
    "slug": "midpoint",
    "title": "Midpoint",
    "pitch": "An AI group travel planner that brings friends’ preferences, budgets and schedules into one trip plan.",
    "context": "HackUPC 2025",
    "award": "MLH Best Use of MongoDB Atlas, HackUPC",
    "role": {
      "kind": "Team"
    },
    "stack": [
      "Next.js",
      "React",
      "Gemini",
      "Auth0",
      "MongoDB",
      "Chart.js",
      "Spline"
    ],
    "code": "https://github.com/veermshah/HackUPC",
    "extra": [
      {
        "label": "Devpost",
        "href": "https://devpost.com/software/a-wk0ple"
      }
    ],
    "problem": "Planning with friends means reconciling different budgets, schedules and ideas about where to go.",
    "built": [
      "We built a group travel planner where each friend enters their preferences, budget and available dates in one shared form.",
      "Gemini reads the group’s answers and recommends destinations, activities and timing.",
      "For each option, the app shows typical restaurants, local events during the trip and its CO2 emissions.",
      "The Next.js and React frontend uses Chart.js for charts and Spline for 3D elements, with Auth0 for login and MongoDB for user data."
    ],
    "results": [
      "Won the MLH Best Use of MongoDB Atlas prize at HackUPC 2025."
    ],
    "images": [
      {
        "file": "cover.jpg",
        "alt": "Midpoint landing page: Plan your next trip with your friends"
      }
    ]
  },
  {
    "slug": "whatdoesdafoxsay",
    "title": "WhatDoesDaFoxSay",
    "pitch": "A playful reading companion for children with dyslexia, using speech, gaze and emotion-aware feedback.",
    "context": "HackUTA 7",
    "award": "MLH Best Use of Auth0, HackUTA 7",
    "role": {
      "kind": "Team"
    },
    "stack": [
      "Gemini",
      "ElevenLabs",
      "OpenFace",
      "MediaPipe",
      "Firebase",
      "Auth0"
    ],
    "code": "https://github.com/veermshah/hackuta25",
    "extra": [
      {
        "label": "Devpost",
        "href": "https://devpost.com/software/whatdoesdafoxsay"
      }
    ],
    "problem": "Reading practice can be frustrating for children with dyslexia. We built a companion designed to make that practice calmer and more playful.",
    "built": [
      "We built a reading companion that listens as a child reads aloud, using ElevenLabs to transcribe the reading and flag tricky sections.",
      "OpenFace and MediaPipe Iris track gaze and facial expressions, narrowing from paragraph to sentence to word to find where a reader gets stuck.",
      "When the child looks confused or frustrated, the app offers a hint or encouragement, and Gemini summarizes focus and fluency into Firestore.",
      "A parent area called Fox Mode shows that progress next to articles about dyslexia, and Auth0 handles sign-in."
    ],
    "results": [
      "Won MLH Best Use of Auth0 at HackUTA 7."
    ],
    "images": [
      {
        "file": "cover.jpg",
        "alt": "WhatDoesDaFoxSay introduction slide with its fox mascot and team credits"
      }
    ]
  },
  {
    "slug": "charity-clarity",
    "title": "Charity Clarity",
    "pitch": "A Solana donation-transparency prototype that gives donors a way to follow where their contributions go.",
    "context": "HackTheChains",
    "award": "GoDaddy and Solana prizes, HackTheChains",
    "role": {
      "kind": "Team",
      "mine": "React interface, Node.js and Express API, wallet integration, and donation charts"
    },
    "stack": [
      "React",
      "Solana",
      "Phantom Wallet",
      "Web3.js",
      "AWS"
    ],
    "code": "https://github.com/jeremiahboban/HackTheChains",
    "extra": [
      {
        "label": "Devpost",
        "href": "https://devpost.com/software/jeremiahisfat"
      }
    ],
    "problem": "Donors often have little visibility into how charities allocate their contributions. We explored a public transaction record as a way to make that flow easier to inspect.",
    "built": [
      "We built a donation site where donors send SOL from their Phantom wallet directly to the charity's Phantom wallet.",
      "Instead of writing smart contracts, we read Solana's transaction logs to track each donation.",
      "After each donation, the site records the donor, the amount and the timestamp, and shows the full log publicly."
    ],
    "results": [
      "Won GoDaddy Best Domain Name and a Solana prize at HackTheChains."
    ],
    "images": [
      {
        "file": "cover.jpg",
        "alt": "Charity Clarity project presentation"
      }
    ]
  },
  {
    "slug": "aerovision",
    "title": "Aerovision Pro Max",
    "pitch": "A gesture-controlled robotics prototype inspired by aircraft marshalling, built with computer vision and a Viam rover.",
    "context": "PennApps XXIV",
    "award": "Best Use of Viam Software in Robotics, PennApps",
    "role": {
      "kind": "Team"
    },
    "stack": [
      "Python",
      "OpenCV",
      "MediaPipe",
      "Viam"
    ],
    "code": "https://github.com/RCoder01/pennapps-xxiv",
    "extra": [
      {
        "label": "Devpost",
        "href": "https://devpost.com/software/wordle-wniql2"
      }
    ],
    "problem": "As autonomous and human-operated aircraft share space, familiar marshalling gestures offer an interface between people and machines. We explored the idea on a rover.",
    "built": [
      "We built a system that lets a person steer a Viam rover with hand gestures based on standard aircraft marshalling signals.",
      "A hand-tracking model reads the webcam feed frame by frame and maps each gesture to one of five commands: forward, backward, turn left, turn right or stop.",
      "We used Viam's app, API and Python SDK to send those commands to the rover's wheels."
    ],
    "results": [
      "Won Best Use of Viam Software in Robotics at PennApps XXIV."
    ],
    "images": [
      {
        "file": "cover.jpg",
        "alt": "Aerovision Pro Max robotics project presentation"
      }
    ]
  },
];

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

// One editorial order for Selected work, More projects and the filterable index.
// Lead with technical depth and measurable outcomes. Unranked additions follow in source order.
const projectOrder = [
  'lumvar', 'adaptrees', 'proofsnap', 'firelens', 'cambrian', 'wander',
  'speed-heads', 'organoid-reservoir', 'agent-job-tracker-mcp', 'wetware-emulator', 'riff', 'goldennotch',
  'hack-stash', 'dishbrain-playground', 'destina', 'quantumloans',
  'kaggle-agent', 'habla', 'jev-support-desk', 'jev-calibration-lab',
  'moneyplant', 'chainfund', 'utdlang', 'hack-odds', 'aerovision',
  'ebby', 'midpoint', 'charity-clarity', 'whatdoesdafoxsay',
  'statebench-harness', 'popup-optimizer', 'fog-map', 'dynaflow-orchestrator',
];
const rank = new Map(projectOrder.map((slug, index) => [slug, index]));
export const rankedProjects = [...projects].sort((a, b) =>
  (rank.get(a.slug) ?? rank.size) - (rank.get(b.slug) ?? rank.size)
);
