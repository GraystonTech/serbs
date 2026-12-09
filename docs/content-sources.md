# American Day: story and learning content

The adventure is original fiction for Serbian learners aged roughly 10–16. Brookfield, Ridgeway High, its characters, schedule, diner, prices, clubs and community fundraiser are invented. The story is one possible school-day experience, not a claim about all American teenagers. Students play a visiting teenager; they are not asked to supply identifying information.

## Content included

- 12 scenes, from 7:00 AM through the evening reflection. The reflection looks ahead to the next morning to complete the first 24 hours.
- 36 base story choices, all legitimate ways of participating. Choices earn different combinations of confidence, connection and curiosity; these are game counters, not assessments of a child’s personality or English ability.
- Three afternoon routes: sports club, art studio and game lab. Each has its own description, dialogue, choices, vocabulary and knowledge check.
- 13 later callbacks to earlier choices.
- 10 knowledge checks per playthrough, including the selected club’s question and one transparent fictional-budget exercise.
- 30 phrases with English meanings, Serbian Latin translations and original examples.
- Eight achievement definitions and 12 classroom discussion prompts.

The sports event is a fictional community flag-football fundraiser. It is not presented as the actual December schedule of a real school. The winter gathering welcomes people with different traditions, including people who do not observe a holiday. Cultural comparisons invite students to describe their own experience instead of making them representatives of an entire country.

## Primary references

Sources were checked on December 9, 2026. They support the short factual notes and general learning approach. The narrative and exercise text are original; source wording is not reproduced as lesson content.

| Reference | Use |
| --- | --- |
| [Everyday Conversations: Learning American English](https://www.americanenglish.org/resourcescollection/everyday-conversations-learning-american-english), U.S. Department of State–sponsored American English | Everyday introductions, requests for repetition, directions, ordering, hobbies and opinions. This resource specifically serves sixth- and seventh-grade EFL/ESL students. The current collection and its linked introductions resource were opened successfully. |
| [Federal Role in Education](https://www.ed.gov/about/ed-overview/federal-role-in-education), U.S. Department of Education | States and local communities are central to U.S. schooling. This supports the explicit reminder that schools differ. Retrieved through the primary-source search result; the browsing tool did not open the page body. |
| [At the Table](https://www.si.edu/explore/at-the-table), Smithsonian Institution | Food traditions reflect many histories, communities and ingredients. Retrieved through the primary-source search result; the browsing tool did not open the page body. |
| [School Bus Regulations FAQs](https://www.nhtsa.gov/school-bus-regulations-faqs), NHTSA | NHTSA recommends a consistent yellow school-bus color. The lesson does not say that every American rides a school bus or that federal law mandates yellow. |
| [Football Terms](https://operations.nfl.com/rules-officiating/nfl-football-basics/football-terms), NFL Football Operations | Touchdowns score six points, with extra-point attempts afterward. The lesson confines its claim to this basic scoring distinction. |
| [Celebrations](https://folklife.si.edu/magazine/themes/celebrations), Smithsonian Center for Folklife and Cultural Heritage | Diverse community and family celebrations. Primary search results include Christmas, Hanukkah and Caribbean American traditions; the browsing tool did not open the theme page body. |

## Integration contract

`src/story.js` exports `SCENES`, `STORY_INFO`, `GLOSSARY`, `ACHIEVEMENTS`, `FACT_SOURCES`, `CLUB_VARIANTS`, `CALLBACKS`, `DINER_MENU` and `getSceneVariant`.

`getSceneVariant(scene, flags)` accepts a flag object, an array or a Set. Only the `afterschool` scene receives club overrides. All three routes preserve the base scene’s choice IDs (`after-try`, `after-partner`, `after-idea`) and numerical effects, so saved-answer validation and totals remain stable when using the base scene list.

Callbacks have the form `{ flag: { sceneId, reply } }`. Show a callback only when its flag is present and `sceneId` matches the current scene. Scene `image` fields are asset keys for the application to map, not remote image URLs.

The diner’s $12 budget is simulated. All displayed learning prices include the full amount. The lesson makes no claim about current market prices, actual tax rates or tipping obligations.

Basic content validation confirmed unique scene IDs, three choices per scene and branch, valid quiz-answer indices, valid callback destinations, and identical saved-choice IDs and effects across club variants.
