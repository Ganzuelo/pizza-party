---
name: pizza-party-friends
description: Design Pizza Party heroes and villains, recover approved artwork, inspect the pose roster and update the Heroes & Villains gallery. Covers the Follow-Up Turtle, Scrum Master bull and Lunch Bandit gull including both flight cycles. Show a new model for approval before generating its pose set. Supports game integration when requested.
---

# Pizza Party Friends

## Find the project and the current design

Use the active Pizza Party project. Look for `src/characters.json`, `src/clips.json`, `CHARACTERS.md` and `assets/` at the workspace root or under `next/`. The usual checkout is `/home/josh/projects/pizza-party`. Read its roster and check the actual image paths in `scripts/assets.mjs`. Run the helper from the game root. Resolve `SKILL_DIR` to this SKILL.md’s directory.

For existing characters, run `node "$SKILL_DIR/scripts/roster.mjs"` from the project root. Append an ID such as `gull` to see the original crop coordinates, sequences and anchors. The registered originals are `turtle` (Follow-Up Turtle, 7), `bull` (Scrum Master, 7) and `gull` (Lunch Bandit, 15). Their base sprites are three separate crops of `assets/villains.png`. Reuse the registered art. See [villain sources](references/villains.md) and [gallery integration](references/integration.md#gallery). The gallery also includes the separately registered CEO.

For a returning character, check the conversation and `previews/friends/<id>/` for an approved PNG and its brief. Resume unfinished sheets from that version. If the user already identified an approved model, go straight to poses. Never infer approval from a file existing.

## Show one model first

1. Resolve hero or villain from the request. For villains, read [villain samples and animation details](references/villains.md) and choose the matching plan before generating the model. Use supplied traits. Invent missing creative details in the game's dry office-comedy style. Give the character a memorable silhouette, a job or workplace joke, a readable color scheme, and one signature prop or gesture. Keep a concise fixed description of species, markings, eyes, hair, clothing, badge, shoes, prop and which hand holds it. For an object villain, describe its materials and limbs. Choose an unused lowercase ID starting with a letter.
2. Make a fresh version directory under `previews/friends/<id>/v1/`, increasing the version on revisions. Save the description, role, display name, ID and paths there. For an existing approved character, retain the exact approved master. Use the helper to write the repeatable prompts. Replace the example values with this character's details.

   ```sh
   node "$SKILL_DIR/scripts/friends.mjs" plan hero remy 'Remy, a brown otter in a violet hoodie, mint sneakers, orange ID lanyard, holding a stapler in the near paw' > "$VERSION/plan.json"
   ```

3. Use the imagegen skill and built-in image generator. Inspect the indicated project images with `view_image` before using them. Supply the reference PNGs to the tool in the listed order. Use genuine transparent backgrounds. Generate only the single model for each new character at this stage. The model is the hero’s primary run frame or the villain’s main sprite. Keep the result in the version folder using the plan's filename. Review the full body, transparent edges, accessories and facing. Show the image, name and one-line character idea. Ask for approval or changes and explicitly say approval starts the full pose set.
4. **Wait for the user's acceptance of that specific version before generating additional poses.** A request for edits means revise the model and show it again. In a batch, advance accepted designs independently. An explicit request for only a concept or a smaller pose set overrides the default.

## Automatically finish approved characters

Record which file the user approved in the version folder. After acceptance, generate all planned sheets in the same turn without asking again. Reuse the exact approved PNG as reference 1 for **every** sheet, plus the indicated secondary reference when present. Resolve style examples in the game assets and the loaded flight reference in the current version folder. A previous sheet must never become the sole identity reference. Keep prompts and the chosen PNGs together. If the accepted model differs from the original brief, update the description to match the accepted art before planning the sheets.

- **Heroes** get 15 source frames including the model, movement, ducking, pit falls, villain impacts, blinks and dialogue. The game derives the selection blink separately.
- **Villains** get a full motion set plus two distinct stomp reactions by default. Use `villain` for four alternating walking frames, `charge` for a windup, two strides and a skid, or `flight` for a four-phase wingbeat. Use `thief` for the Lunch Bandit’s walk and paired loaded and empty flight cycles. Generate the loaded sheet before the empty variant. Use `armored` for explicitly non-stompable enemies. See the [villain examples](references/villains.md) for the Follow-Up Turtle, Scrum Master and Lunch Bandit.

Use one transparent image generation per sheet. Inspect the results for pose order, hands, props, expression, markings, consistent scale and direction. If an output drifts, correct just that sheet using the approved master. Keep successful sheets on interruption and report what remains.

## Check and deliver

Run the checker using the same role and ID as the plan. It uses the game's installed Sharp dependency and writes a proof sheet and proposed crop data in the version folder. It never edits the roster.

```sh
node "$SKILL_DIR/scripts/friends.mjs" check hero remy "$VERSION"
```

For villains, follow the [animation handoff](references/villains.md#produce-and-inspect-the-handoff), including measured shoulder and pickup coordinates for flying thieves. Inspect the proof and original sheets. Check that feet stay anchored, that the duck visibly lowers the head, and that fall, jump and impact silhouettes differ. Compare against the game's own characters at gameplay size. Review any flagged gutter or edge. Fix the affected asset or adjust the measured crops with visual evidence. The checker cannot judge likeness or pose semantics. Retain the approved model, final sheets, actual prompts including revisions, proof and crop map. Link the proof and files, state whether the game uses them yet, and identify the generation method. Reproducibility comes from reusing the approved PNG, prompts, layout and checks. Fresh generations can vary.

For requests to add, wire up or make a character playable, follow [the game integration guide](references/integration.md) after the art passes. Artwork requests alone should leave the live game and levels unchanged.
