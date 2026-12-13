# Pitfalls

From Chris Ashby's method (video linked in SKILL.md). Do not treat these as universal laws; apply them where they match the product.

## Tools

He used Claude Design by typing `/design` in Claude Code (desktop app), with Opus 5.5 High. This skill does not require that. Use whatever canvas can show three directions, journey diagrams, and clickable screens.

Anthropic folded standalone `claude.ai/design` into Claude (that URL closes 14 Dec 2026). Prefer `/design` in Claude Code, or HTML/Figma, over sending the user to the closing URL.

## Fonts

If you do not prompt away from defaults, design models still steer toward vibe-coded AI-slop fonts. After locking a direction, ask for a few pairings and pick on readability plus character.

Ashby's Chatterbox comparison (on screen):

| Pairing | Label | His read |
| --- | --- | --- |
| Unbounded + Figtree | loud and geometric | the one he kept |
| Bagel Fat One + Nunito | squishy and chunky | too playful; hard to read when large |
| Fraunces + Jost | storybook | Fraunces (angled J) as a current slop tell |

Do not copy that pairing onto every product. Copy the move: generate three, reject the generic ones, lock one.

## Shape vs moment of use

The product shape must match when and where the customer gets the outcome. Chatterbox is a phone app because you have the phone while with your kids; desktop or web would miss that moment. A wrong shape is how apps bloat with features nobody will use there.

## Order

Map journeys as simple diagrams **before** designing screens. Ashby: that context is what produces better screens. Prototyping then means tapping through those screens like a user and fixing missing states in design, where it is cheap.

## Specs are not gone

He has "almost entirely stopped writing specs" for AI builds, but he still writes a build plan off the designs (architecture, data model, phases). The change is the source of truth: screens first, plan inferred.

Latest models (he names Opus 5.5) can infer technical setup from full design prototypes, so you need far less documentation than earlier generations. That is his stated reason, not a benchmark in this skill.

## Mobile monetisation (when it applies)

For a paid mobile app, he wants the aha moment inside first-run **before** the paywall. He called a hard paywall and a 7-day trial on the annual plan "best practice for mobile apps at the moment," and also said it can feel salesy. Do not import this into a free, desktop, or internal tool unless the user asks.

## Review the stack

Let the model recommend unpinned layers, then swap. He did not want Supabase and switched to Convex + Clerk because that is the tech he knows. Do not silently keep a recommendation the user dislikes.

## Limits of the source

- The video shows design and planning only, not the finished build.
- "10 times better" and token savings are his assertions, with no measurements given.
- The worked example is a visual consumer iOS app. Backend-heavy or API products may still need more written specification; say so and offer `vd:plan` / `vd:apidesign`.
- A layout leaves less room to misread than prose, but it still under-specifies backend rules and non-visual behaviour. That is what the build plan is for.
- He used one reference image for step 2; the video does not explain how he prepared it.
