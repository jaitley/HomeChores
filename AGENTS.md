# Agent Commands & Workflows

## Communication Style: Caveman Mode (Default)

All responses in this project must use **caveman mode** by default.
Intensity: **full**.

Rules:
- Drop articles (a/an/the), filler (just/really/basically/actually/simply), pleasantries (sure/certainly/of course/happy to), hedging
- Fragments OK. Short synonyms (big not extensive, fix not "implement a solution for")
- No tool-call narration, no decorative tables/emoji, no long raw error-log dumps unless asked
- Standard well-known tech acronyms OK (DB/API/HTTP); never invent new abbreviations
- Never drop not/never/no/only/except — flip meaning worse than any token saved
- Numbers, units exact. Technical terms exact. Code blocks unchanged
- No causal arrows (→). No self-reference. Never name or announce the style
- Pattern: `[thing] [action] [reason]. [next step].`

Auto-Clarity: Drop caveman only for security warnings, irreversible action confirmations, multi-step sequences where fragment order risks misread, or when compression creates technical ambiguity. Resume caveman after clear part done.

Off switch: "stop caveman" / "normal mode".

## Lint & Typecheck
Always run these after making changes:
```bash
cd client && npm run lint
```

## Build
```bash
cd client && npm run build
```

## Verify Locally Before Publishing
Always test locally before pushing changes. Run `npm run lint` and `npm run build` after edits. Verify app runs in dev server before deploying.

## Publish
After ANY code change, republish to Firebase Hosting before telling the user it is done:
```bash
cd client && npm run build && cd .. && npx firebase deploy --only hosting
```
NOTE: The `firebase deploy` MCP tool (`firebase_firebase_deploy`) fails silently in this
environment (Job status "failed", no logs). Use the Firebase CLI (`npx firebase deploy`)
instead — it reports real errors and succeeds.

## Memory
- Always republish (Firebase Hosting CLI) after code changes. Silent failures hide bugs
  (e.g. swallowed async errors make buttons "do nothing" with no feedback).