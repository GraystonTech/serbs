# American Day: story and learning content

## Second edition: an actual Friday-shaped problem

The original school-day tour has been replaced by a connected story about a sixty-second school film. A visiting Serbian teenager joins fictional versions of Max, Matt, Garrett, Jonny and Graham. Each has a different voice, contribution and obligation. The supplied names do not make the invented personalities or events claims about real people.

The plot runs from Friday 7:08 AM to Saturday 7:08 AM. The film is due at 9 PM. The family expects the player home by 9:15. The final scene establishes an 8:58 upload and a 9:09 arrival home. The ending does not depend on breaking the home-time agreement.

The main disagreements concern an unapproved clip, an overcommitted group plan, shared food costs and whose work the final edit recognizes. The routes add a separate concrete problem: Garrett trying to hide imperfect practice, Graham overworking the title, or Jonny revising a joke in a game. Outcomes acknowledge tradeoffs rather than pretending every choice produces the same result.

Brookfield, Ridgeway High, the school project, household, diner, menus, schedules, chats and game are invented. The group chat is scripted content, not a messaging service.

## Content inventory

- 12 scenes and 36 base choices; all scene and choice identifiers remain compatible with the application.
- Three afternoon variants with their own descriptions, dialogue, choices, messages, phrases and checks.
- 33 callbacks tied to earlier choices.
- Three route-specific ending objects, plus a final repair summary based on the night’s resolution.
- Ten knowledge checks per complete route, including a fictional-budget exercise.
- 31 glossary phrases, with English meanings, Serbian Latin translations and examples.
- Eight achievement definitions and classroom discussion prompts.
- Five character definitions, with synthetic voice preset metadata.

Scene descriptions are approximately 70–80 words. Character lines are 21–27 words. This keeps prerecorded readouts manageable while leaving enough detail to establish the situation.

The language is original and age-appropriate for roughly 10–16-year-old learners. The story does not include alcohol, drugs, sexual material, dangerous dares or a demand for personal disclosures. Familiarity with American football is not required. The friends have different interests, and the player is allowed to be confused, set limits or offer another idea.

## Primary references

Sources were checked on December 9, 2026. They support the short factual notes and general learning approach. All story dialogue and exercises are original.

| Reference | Use |
| --- | --- |
| [Everyday Conversations: Learning American English](https://www.americanenglish.org/resourcescollection/everyday-conversations-learning-american-english), U.S. Department of State–sponsored American English | Everyday introductions, requests for clarification, directions, ordering, hobbies and opinions. This resource serves sixth- and seventh-grade EFL/ESL students. The current collection was opened successfully. |
| [Federal Role in Education](https://www.ed.gov/about/ed-overview/federal-role-in-education), U.S. Department of Education | Supports the reminder that U.S. education is primarily a state and local responsibility. This story’s school routines are not universal claims. Retrieved through the primary-source search result; the browsing tool did not open the page body. |
| [At the Table](https://www.si.edu/explore/at-the-table), Smithsonian Institution | Context for varied family and community food traditions. Retrieved through the primary-source search result; the browsing tool did not open the page body. |
| [School Bus Regulations FAQs](https://www.nhtsa.gov/school-bus-regulations-faqs), NHTSA | NHTSA recommends consistent yellow school-bus identification. The story does not say every student rides a bus or that federal law requires every school bus to be yellow. |
| [Football Terms](https://operations.nfl.com/rules-officiating/nfl-football-basics/football-terms), NFL Football Operations | Six-point touchdowns and separate extra-point attempts. The lesson confines its factual sports claim to this basic distinction. |
| [Introductions and Small Talk](https://www.americanenglish.org/resource/introductions-and-small-talk), U.S. Department of State–sponsored American English | Conversation, introductions and requests for repetition. The primary resource was opened successfully. Its dialogue is not reproduced in this story. |

The story’s examples of tone, boundaries and apology are ordinary original dialogue, not claims that one phrase is always the right answer or that all American teenagers speak alike. The diner’s all-in prices are fictional learning values, not current market prices, tax rates or tipping guidance.

## Integration contract

`src/story.js` exports `SCENES`, `STORY_INFO`, `CHARACTERS`, `GLOSSARY`, `ACHIEVEMENTS`, `FACT_SOURCES`, `CLUB_VARIANTS`, `CALLBACKS`, `DINER_MENU`, `ENDINGS`, `getSceneVariant` and `getEnding`.

`CHARACTERS` is an array of five objects with `id`, `name`, `role`, `bio`, `color`, `initials` and `voice`. Some also carry `voiceBlend`, an array of preset names and weights. These describe synthetic model presets; no real person’s voice is cloned.

`getSceneVariant(scene, flags)` accepts a flag object, array or Set. The `afterschool` scene receives the selected `sports`, `art` or `games` override. All routes preserve the base choice IDs and effects: `after-try`, `after-partner`, `after-idea`. The stable selection flags are `club_sports`, `club_art` and `club_games`.

Each scene has `narrationKey`. Base values match scene IDs. Variant values are `club-sport`, `club-art` and `club-games`. The base `holidays` ID is retained only for compatibility; its displayed story is now the disagreement after the game, with no holiday-gathering content.

Optional scene `chat` entries have `{ name, text, time }`. Scene `goal` gives the immediate task. Each choice keeps the existing `reply`, `effect`, `tag` and `flag` fields and adds `consequence` describing what changed.

Callbacks use `{ flag: { sceneId, reply } }`. They should be shown only when the flag is earned and the target matches. On the last scene, prioritize the recent `ending_*` and `resolution_*` callbacks so they are not crowded out by earlier decisions.

`ENDINGS` has `sports`, `art` and `games` keys. Each object has `id`, `label`, `title`, `description` and `contribution`. `getEnding(flags)` returns the selected object plus `repair`, derived from the final disagreement’s resolution. Without a selected club it returns an unfinished summary.

The application’s second-edition state migration prevents old story choices from being treated as completed choices in this rewritten plot. The current automated checks passed after the rewrite: valid content graph, all three full paths, ten checks and 970 story XP per route, stable hydration, duplicate-reward prevention, counter validation and no GitHub Actions workflows.
