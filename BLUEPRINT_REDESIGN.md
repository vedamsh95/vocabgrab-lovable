# 🧠 Blueprints Module Redesign — Final Brainstorm

## ✅ Confirmed Design Decisions

| Decision | Status |
|----------|--------|
| Two-stage archetype generation (lightweight previews → full content on selection) | ✅ Confirmed |
| 2 archetypes + replace option (instead of 3 fixed) | ✅ Confirmed |
| Phase 1: Eavesdrop + Tone Decoder | ✅ Confirmed |
| Phase 2: Survival Kit (2 pre-gen) + Ask Director (3) + Micro-Situations (2) | ✅ Confirmed |
| Phase 3: Dynamic gauntlet (Hook pre-gen, rest generated per-turn) | ✅ Confirmed |
| Phase 4: Replay (3 recall) + Wildcard (1 improv), replacing Curveballs | ✅ Confirmed |
| Remove `phonetic` from all tactics | ✅ Confirmed |
| Separate usage limits for blueprint interactions | ✅ Confirmed |
| Phase 3 online-only; saved for offline re-viewing | ✅ Confirmed |
| Save all generated phases for future reference | ✅ Confirmed |

---

## Architecture: Two-Stage Generation

### Stage 1: Initial Blueprint Call (on study set creation)

Generates **lightweight content** — the scenario wrapper + **2 archetype preview cards** + Phase 1 eavesdrop dialogue.

```
Output:
├── courseTitle, overview, situation_description
├── eavesdrop_dialogue (3-4 exchanges for context absorption)
└── archetype_previews[2]       ← 2 (not 3), with replace option
    ├── id, name, trait
    ├── opening_statement
    └── failure_stakes
```

**Estimated tokens: ~2,000–2,500**

### Archetype Replace / Custom Swap Mechanic

If the user doesn't like either archetype, they can **swap one** (or both) via two options:

1. **🔄 Re-roll** — AI generates a new random archetype preview (~300 tokens)
2. **✏️ Custom** — User writes their own archetype description (e.g., "A sarcastic bartender who speaks fast slang") → AI generates a matching archetype preview card (~300 tokens)

**Constraints:**
- Max 2 swaps per study set (first visit only, before selecting)
- Each swap costs ~300 output tokens
- Custom descriptions capped at 100 characters

**Custom Swap UI:** A small modal/drawer appears with:
- Text input: "Describe the person you want to practice with..."
- Help text: "e.g., 'A friendly old lady who speaks slowly' or 'A rude taxi driver'"
- "Generate" button → calls the lightweight archetype generation endpoint

### Stage 2: Archetype Phase Generation (on archetype selection)

A **separate lightweight API call** generates full Phase 2, 3 (Hook only), and Phase 4 content for the **selected archetype only**.

```
Output:
├── Phase 2: Survival Kit
│   ├── 2 situations × 3 tactics each
│   └── 2 micro-situation prompts
├── Phase 3: Gauntlet Hook
│   ├── ai_dialogue + ai_dialogue_translation
│   └── 3 tactical_options
└── Phase 4: Recall Scenarios
    └── 3 rapid recall prompts (from Phase 2 content)
```

**Estimated tokens: ~3,500–4,500**

### Stage 3: Dynamic Calls (during interaction)

| Interaction | When | Tokens per call |
|-------------|------|----------------|
| Phase 2: Ask the Director (× 3) | User types a question | ~200–300 |
| Phase 2: Micro-Situation feedback (× 2) | User submits attempt | ~250–350 |
| Phase 3: Gauntlet Phase 2 | After Hook choice | ~400–500 |
| Phase 3: Gauntlet Phase 3 | After Phase 2 choice | ~400–500 |
| Phase 4: Wildcard scenario + evaluation | User submits improv | ~400–500 |

---

## 💰 Final Token Calculations

### Dynamic Tokens Per Session

| Interaction | Count | Tokens Each | Subtotal |
|-------------|-------|-------------|----------|
| Phase 2: Ask the Director | 3 | ~250 | ~750 |
| Phase 2: Micro-Situation eval | 2 | ~300 | ~600 |
| Phase 3: Gauntlet continuations | 2 | ~450 | ~900 |
| Phase 4: Wildcard eval | 1 | ~450 | ~450 |
| **Total dynamic per session** | | | **~2,700** |

### Full Study Set Token Budget (Max 2 Sessions)

| Scenario | Stage 1 | Replace | Stage 2 | Dyn. S1 | Dyn. S2 | **TOTAL** | vs 30K |
|----------|---------|---------|---------|---------|---------|-----------|--------|
| **1 archetype, 1 session** | 2,500 | — | 4,000 | 2,700 | — | **~9,200** | **69% ↓** |
| **1 archetype, 2 sessions** | 2,500 | — | 4,000 | 2,700 | 2,700 | **~11,900** | **60% ↓** |
| **2 archetypes, 2 sessions** | 2,500 | — | 4,000 × 2 | 2,700 | 2,700 | **~15,900** | **47% ↓** |
| **Replace both + pick 1, 2 sessions** | 2,500 | 600 | 4,000 | 2,700 | 2,700 | **~12,500** | **58% ↓** |
| **Revisit only (already generated)** | 2,500 | — | 4,000 | 0 | 0 | **~6,500** | **78% ↓** |

> [!TIP]
> Once a session is played, all content (including dynamic Phase 3 turns and Wildcard results) is **saved to the study set**. Revisits cost **0 tokens**.

> [!IMPORTANT]
> The absolute worst case is **~15,900 tokens** (2 archetypes, 2 full sessions each) — **47% cheaper** than the current 30K, with **12 interactive learning moments** (6/session × 2).

---

## 📐 Phase-by-Phase Final Design

### Phase 1: "Read the Room" — Eavesdrop + Tone Decoder

**Pre-generated in Stage 1.**

**Step 1 — Eavesdrop Mode:**
- Show a **3-4 line dialogue snippet** between locals in the scenario (uses TTS for audio)
- After reading, user clicks to reveal **cultural insight hotspots** in the dialogue
  - e.g., *"Notice how she used 'tu' — this signals familiarity"*

**Step 2 — Tone Decoder:**
- Present the 2 archetype **opening statements** as audio clips (TTS from `opening_statement`)
- User guesses the tone (Friendly? Rushed? Annoyed?) before the archetype reveal card flips
- After guessing, see the full archetype card (name, trait, failure_stakes)
- 🔄 **Replace option**: Don't like an archetype? Tap "Replace" to generate a new one (~300 tokens). Max 2 replacements, first visit only.

**Step 3 — Archetype Selection:**
- User picks their archetype → triggers Stage 2 API call → generates Phases 2-4

---

### Phase 2: "The Arsenal" — Survival Kit + Ask Director + Micro-Situations

**Pre-generated in Stage 2 + Dynamic.**

| Section | Items | Mode | Tokens |
|---------|-------|------|--------|
| **Survival Kit** | 2 situations × 3 tactics | Pre-gen (Stage 2) | ~1,800 |
| **Ask the Director** | 3 user-typed questions | Dynamic API | ~750 |
| **Micro-Situations** | 2 scenario prompts | Dynamic API | ~600 |

**Survival Kit** (pre-gen): Classic tactic cards — `approach_name`, `target_phrase`, `native_perception`, `pragmatic_translation`, `intensity`. No `phonetic` field.

**Ask the Director** (dynamic): User types free-text like *"How do I ask for oat milk?"* → AI returns a phrase with native perception + intensity. Capped at **3 questions**.

**Micro-Situations** (dynamic): Pre-gen provides 2 situation prompts (e.g., *"The waiter brought the wrong dish. What do you say?"*). User types their attempt in target language → AI evaluates with corrections, improvements, and a "native hack" alternative. Capped at **2 attempts**.

---

### Phase 3: "The Simulator" — Dynamic Tactical Gauntlet

**Hook pre-generated in Stage 2. Phases 2-3 generated dynamically.**

- **Phase 1 (The Hook):** Pre-generated. AI dialogue + 3 tactical options.
- **Phase 2 (The Ask):** User picks an option → **dynamic API call** generates next phase that **reacts to their choice**
- **Phase 3 (The Close):** Same — generated based on user's Phase 2 choice

Each dynamic call returns:
```json
{
  "phase_index": 2,
  "name": "The Ask",
  "ai_dialogue": "...",
  "ai_dialogue_translation": "...",
  "tactical_options": [
    { "label": "...", "text": "...", "translation": "...", 
      "consequence": "...", "x_ray": "...", "score_impact": 2 }
  ]
}
```

**After completion**: All 3 phases (including dynamically generated ones) are **saved to the study set** for offline review.

**Online-only**: Users can only play the gauntlet online. Once played, they can revisit it offline (saved data).

---

### Phase 4: "The Final Test" — Recall Round + Wildcard Improv

**Replaces the old Curveball system entirely.**

**Part A — Rapid Recall (3 questions):**
- Flash 3 situations from the scenario (sourced from Phase 2 Survival Kit data)
- User must **type the correct phrase from memory** (no options shown)
- Instant grading: ✅ Perfect / 🟡 Close / ❌ Wrong + correct answer shown
- *Pre-generated prompts (from Stage 2 data), dynamic evaluation*

**Part B — The Wildcard (1 improv scenario):**
- AI generates one **unpredictable twist** the user wasn't prepared for:
  > *🎲 "The café owner says you left without paying yesterday. You definitely paid. What do you say?"*
- User writes 1-2 sentences in target language
- AI evaluates: language quality, social strategy, and a "Director's Cut" of what a native would do
- *Fully dynamic (scenario generation + evaluation in one call)*

**Token cost:** Recall eval ~150 tokens × 3 = ~450 + Wildcard ~450 = **~900 dynamic tokens**

---

## 🔒 Usage Limits

| Feature | Per Session | Per Study Set | Billing Feature Name |
|---------|-------------|---------------|---------------------|
| Stage 1: Initial Blueprint | 1 | 1 (one-time) | `ai_generations` |
| Archetype Replace | — | Max 2 (first visit only) | `blueprint_replace` |
| Stage 2: Archetype Phase Gen | 1 per archetype | Max 2 (one per archetype) | `blueprint_archetype` |
| Phase 2: Ask the Director | 3 questions | 6 (3/session × 2 sessions) | `blueprint_questions` |
| Phase 2: Micro-Situation eval | 2 attempts | 4 (2/session × 2 sessions) | `blueprint_questions` |
| Phase 3: Gauntlet continuation | 2 turns (Phases 2-3) | 4 (2/session × 2 sessions) | `blueprint_gauntlet` |
| Phase 4: Wildcard eval | 1 | 2 (1/session × 2 sessions) | `blueprint_questions` |

---

## 🔮 New API Endpoints Required

### 1. Blueprint Archetype Generator (lightweight)
- **Type:** `blueprint_archetype`
- **Input:** Selected archetype ID, scenario context, target/native language
- **Output:** Phase 2 Survival Kit + Micro-Sit prompts + Phase 3 Hook + Phase 4 Recall prompts
- **Target tokens:** ~4,000 output

### 2. Blueprint Question Handler (lightweight)
- **Type:** `blueprint_question`
- **Covers:** Ask the Director, Micro-Situation evaluation, Recall evaluation, Wildcard generation + evaluation
- **Input:** question/attempt text, scenario context, archetype context
- **Output:** Phrase + feedback (varies by sub-type)
- **Target tokens:** ~200-500 output per call

### 3. Blueprint Gauntlet Turn (lightweight)
- **Type:** `blueprint_gauntlet_turn`
- **Input:** Scenario, archetype, previous choices, phase number
- **Output:** Next gauntlet phase (ai_dialogue + 3 options)
- **Target tokens:** ~400-500 output per call

---

## 📊 Final Summary

| Metric | Current | Redesigned |
|--------|---------|------------|
| **Initial generation tokens** | 30,000 | 2,500 |
| **Archetypes shown** | 3 (all pre-gen) | 2 + replace option |
| **Per-archetype tokens** | Built-in (wasted if unused) | 4,000 (on-demand) |
| **Dynamic tokens per session** | 0 | ~2,700 |
| **Total: 1 archetype, 1 session** | **30,000** | **~9,200 (69% ↓)** |
| **Total: 1 archetype, 2 sessions** | **30,000** | **~11,900 (60% ↓)** |
| **Worst case: 2 archetypes, 2 sessions** | **30,000** | **~15,900 (47% ↓)** |
| **Interactive learner actions per session** | 0 | 6 |
| **Total interactions per study set** | 0 | 12 |
| **User-produced language per session** | 0 attempts | 3+ attempts |
| **Wasted tokens** | ~14,000 (unused archetypes) | 0 |
| **Offline revisit tokens** | 0 | 0 (saved) |

---

## 🧪 Verification Plan

### Manual Verification
- **Archetype Swap**: Generate a new blueprint. Swap one archetype. Swap it again. Attempt a third swap and verify it is blocked.
- **Ask Director**: Select an archetype. Use Ask Director twice. Verify the button is disabled.
- **Micro-Situations**: Play Micro-situations. Input incorrect answers twice for a single prompt. Verify it locks and moves on.
- **Phase 3 Gauntlet**: Fail twice. Verify the 'Start' button is blocked and a Review history is shown.
- **Persistence**: Test that exiting and reloading the app maintains these try limits in `localStorage`.
- **E2E Flow**: Verify that Stage 1 → Stage 2 → Stage 3 (Dynamic) → Stage 4 flow works without data drift.
