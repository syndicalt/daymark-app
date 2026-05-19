# Daymark Browser

Date: 2026-05-18

## One-Line Pitch

Daymark is a calm browser that helps you find your way back.

## Core Idea

Daymark is a general-purpose web browser with a better memory model. It should feel like a normal, fast, professional browser first. The agent features should stay quiet and lightweight, showing up only when they reduce friction.

The signature feature is not "AI browsing." It is semantic recall: finding pages, sessions, comparisons, and context by describing what you remember instead of typing exact keywords into history.

Example:

> "That article I read three days ago about browser memory."

Daymark should answer with the likely page, nearby pages from the same browsing trail, and enough context to recognize the right result.

## Positioning

Daymark should avoid sounding like an AI wrapper, productivity dashboard, or power-user research tool. It should compete as a better everyday browser.

Possible positioning lines:

- The browser with a memory.
- Find your way back.
- Browse lightly. Remember clearly.
- Close the tab. Keep the trail.

The product promise:

- Fewer lost pages.
- Fewer hoarded tabs.
- Less noisy automation.
- More trust and control over what the browser remembers.

## Target User

Daymark is for general web users who regularly lose useful pages and keep too many tabs open because browser history is not good enough.

Primary use cases:

- Finding something seen days ago without remembering exact words.
- Returning to a shopping, travel, work, or research session.
- Comparing pages without manually organizing tabs.
- Closing tabs confidently because the session can be recovered.
- Keeping browsing memory local, legible, and easy to delete.

This should not be designed primarily for power users, researchers, or automation enthusiasts, though they may still like it.

## Product Pillars

### 1. Semantic History

History should work like human recall, not a log file.

Daymark should remember:

- Page title and URL
- Visit time
- Readable page text or summary
- Topics and entities
- Nearby pages in the same session
- Whether the user lingered, copied, downloaded, bookmarked, or revisited
- Optional page thumbnail or snapshot

Queries should support natural memory fragments:

- "The pricing page with the $19 plan."
- "The recipe I opened after the Serious Eats article."
- "The GitHub issue about sqlite WAL mode."
- "The page I saw last Tuesday about Mentra glasses."

### 2. Trails Instead Of Flat History

Daymark should group browsing into soft, automatic trails.

Examples:

- Planning a weekend trip
- Comparing standing desks
- Researching agent-native browsers
- Debugging a local npm install
- Reading about smart glasses

Trail actions:

- Resume this trail
- Show pages I compared
- Reopen important pages
- Summarize what I looked at
- Forget this trail
- Save this trail

The user should not need to create trails manually. Manual naming and pinning can exist, but the default should be automatic.

### 3. Privacy-First Memory Controls

Memory must be visible, understandable, and reversible.

Every page should have a subtle memory state:

- Remembered
- Session only
- Private
- Forgotten

Core controls:

- Forget this page
- Forget last 15 minutes
- Forget this trail
- Never remember this site
- Remember this site only during this session
- Show what Daymark saved

Default exclusions should include sensitive categories like banking, healthcare portals, authentication flows, password managers, and private windows.

Local-first storage should be the default. Cloud sync, if added, should be optional and explicit.

### 4. Lightweight Agent Features

The agent should feel like a small set of useful browser abilities, not a personality.

Good first features:

- Find a page from memory.
- Summarize current page in a few bullets.
- Compare open tabs.
- Extract dates, prices, addresses, names, and links.
- Turn a page into a reminder.
- Reopen a previous trail.
- Show where a claim appears on the page.
- Tell the user when they have seen this page before.

Avoid:

- Constant chat sidebars.
- Unsolicited summaries.
- Large assistant avatars.
- Autonomous browsing by default.
- Productivity shaming.
- Noisy "AI" branding.

### 5. Light Browsing And Tab Memory

Daymark should use memory to reduce RAM pressure.

The key insight:

> Users keep tabs open because they do not trust history.

If Daymark makes sessions recoverable, it can safely encourage users to close or sleep tabs.

Features:

- Sleep old background tabs.
- Archive tab state into a trail.
- Save scroll position and page snapshot where possible.
- Show a snapshot immediately while waking a tab.
- Let users mark sites as always-active.
- Explain memory behavior in plain language.

Possible user-facing language:

- This tab is asleep.
- This trail is saved.
- Your old tabs are remembered, not running.
- Find it later, close it now.

## Chromium Strategy

Initial implementation should probably be Chromium-based for compatibility.

Starting from scratch with a browser engine would make the project much heavier and delay the actual product differentiator. Users will not tolerate broken checkout flows, SSO, banking sites, media, extensions, or passkeys just because the memory model is better.

Recommended path:

1. Prove the memory model as an extension or sidecar.
2. Build a lightweight Chromium shell with first-class Daymark UX.
3. Add stronger memory management and tab hibernation.
4. Consider deeper engine differentiation only after traction.

Daymark should be architected so the memory layer is not tightly coupled to Chromium forever.

## Differentiation

Daymark is different from existing browsers because it treats memory as a core browser primitive.

Not:

- Chrome with a chatbot
- A power-user tab manager
- A research notebook
- A privacy browser with AI bolted on

Instead:

- A normal browser where history works.
- A browser that helps users close tabs without losing context.
- A browser where memory is useful, local-first, and easy to delete.
- A browser with quiet assistance instead of an intrusive agent.

## Name Rationale

A daymark is a navigational marker used to help people find their way. That maps well to the browser's purpose: helping users navigate the web and return to useful places later.

The name is:

- General, not AI-coded
- Professional but approachable
- Memorable
- Connected to navigation and recall
- Flexible enough for a full browser brand

## Open Questions

- Should Daymark begin as a browser extension, a Chromium shell, or both?
- What is the minimum useful semantic history model?
- How much page content should be stored locally by default?
- Should screenshots/thumbnails be opt-in or default?
- How should Daymark handle sensitive pages and authenticated content?
- What is the right balance between automatic trails and manual organization?
- What memory controls should be visible in the toolbar versus settings?
- How should the product explain local-first memory to non-technical users?

## Initial MVP Shape

The smallest compelling version:

- Chromium extension or shell
- Local semantic history index
- Natural-language recall search
- Automatic session trails
- One-click forget controls
- Page summaries only on demand
- Basic tab sleeping/archive flow

The MVP succeeds if a user can say:

> "I finally found the thing I saw a few days ago."

And:

> "I can close tabs because Daymark will help me get back."

