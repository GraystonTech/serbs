// Original fictional story. Cultural notes are deliberately qualified; see FACT_SOURCES.
// `image` is an asset key, not a URL. All clocks belong to the fictional story.
const englishSource = 'https://www.americanenglish.org/resourcescollection/everyday-conversations-learning-american-english';
const schoolSource = 'https://www.ed.gov/about/ed-overview/federal-role-in-education';
const foodSource = 'https://www.si.edu/explore/at-the-table';
const holidaySource = 'https://folklife.si.edu/magazine/themes/celebrations';
const footballSource = 'https://operations.nfl.com/rules-officiating/nfl-football-basics/football-terms';
const busSource = 'https://www.nhtsa.gov/school-bus-regulations-faqs';

const voices = {
  Riley: { name: 'Riley', role: 'Your host & unofficial tour guide', color: '#F5B643', initials: 'R' },
  Jordan: { name: 'Jordan', role: 'Team player. Terrible at whispering.', color: '#6B9DF2', initials: 'J' },
  Maya: { name: 'Maya', role: 'Artist. Collector of good questions.', color: '#D6A1DB', initials: 'M' },
  Alex: { name: 'Alex', role: 'Game maker. Puzzle enthusiast.', color: '#5EC8AD', initials: 'A' },
};
const voice = (name, line, translation) => ({ ...voices[name], line, translation });
const effect = (confidence, connection, curiosity) => ({ confidence, connection, curiosity });
const choice = (id, label, serbian, reply, points, tag, flag) => ({ id, label, serbian, reply, effect: effect(...points), tag, ...(flag ? { flag } : {}) });
const quiz = (question, serbian, options, answer, explanation) => ({ type: 'quiz', question, serbian, options, answer, explanation });

export const STORY_INFO = {
  title: 'American Day',
  tagline: 'One day. Your way.',
  setting: 'Brookfield · Ridgeway High',
  disclaimer: 'Brookfield, Ridgeway High and all the characters are fictional. This is one possible American school day. Schools, families and traditions vary across the United States.',
  serbian: 'Brukfild, škola Ridžvej i svi likovi su izmišljeni. Ovo je jedan mogući školski dan u Americi. Škole, porodice i običaji razlikuju se širom SAD.',
  instructions: 'You are a visiting student from Serbia. Choose what you say, discover your own path, and teach your new friends something about home. There is more than one good way to spend a day.',
  learningNote: 'Confidence, connection and curiosity describe this story, not your ability, personality or English level.',
};

export const SCENES = [
  {
    id: 'morning', title: 'New country. New day.', subtitle: 'Your adventure starts before the first bell.',
    time: '7:00 AM', period: 'Morning', location: "Riley’s house", icon: 'sunrise', image: 'home',
    description: 'Your alarm goes off in a room that is almost yours. A school hoodie hangs on the chair. Downstairs, somebody is making breakfast. Today, you are the new student at Ridgeway High. No script. No perfect answers. Just you.',
    serbian: 'Alarm zvoni u sobi koja ti još nije sasvim poznata. Na stolici je školski duks. Neko dole sprema doručak. Danas počinje tvoj prvi dan u školi Ridžvej. Nema scenarija ni savršenih odgovora. Samo ti.',
    character: voice('Riley', 'Morning! Big day. Are you more “I have a plan” or “let’s see what happens”?', 'Dobro jutro! Važan dan. Da li voliš da imaš plan ili više voliš da vidiš šta će se dogoditi?'),
    choices: [
      choice('morning-plan', 'Show me the plan. I like a good map.', 'Pokaži mi plan. Volim dobru mapu.', 'Riley sketches the day on a napkin. “School, clubs, diner, Friday lights. Excellent napkin. Very official.”', [1, 1, 3], 'The explorer', 'intro_plan'),
      choice('morning-hello', 'First mission: say hello to someone new.', 'Prvi zadatak: upoznati nekoga novog.', '“Strong opening move,” Riley says. “You already know one person. Me. That counts.”', [3, 2, 0], 'The conversation starter', 'intro_hello'),
      choice('morning-home', 'I’ll tell you about my school, too.', 'Pričaću ti i o svojoj školi.', '“Deal. You show me your world, I’ll show you mine.” Riley adds SERBIA DAY? to the napkin.', [1, 3, 1], 'The culture connector', 'intro_home'),
    ],
    fact: { title: 'One school is not every school', text: 'U.S. education is mainly organized by states and local communities. A school’s timetable, classes and activities can look different from those in another town.', sourceUrl: schoolSource },
    word: { term: 'How’s it going?', meaning: 'A friendly, informal way to ask how someone is.', serbian: 'Kako ide? / Kako si?', example: '“How’s it going?” “Pretty good, thanks!”' },
    discussion: { prompt: 'You meet Riley for the first time. Introduce yourself and ask one question.', serbian: 'Prvi put upoznaješ Rajli. Predstavi se i postavi jedno pitanje.' },
    challenge: quiz('Riley says, “How’s it going?” What works as a reply?', 'Rajli pita: „How’s it going?” Koji odgovor odgovara?', ['Pretty good, thanks! And you?', 'It goes on the second shelf.', 'I’m going by yellow bus.'], 0, '“How’s it going?” is a casual greeting. A short answer and “And you?” keep the conversation going.'),
  },
  {
    id: 'breakfast', title: 'Breakfast, with a side of questions.', subtitle: 'Your first very important decision.',
    time: '7:20 AM', period: 'Morning', location: 'The kitchen', icon: 'coffee', image: 'breakfast',
    description: 'The kitchen smells like toast. Riley’s family has put a few things on the table for your first morning. There is no “official American breakfast.” There is, however, one pancake that looks suspiciously like a map of Serbia.',
    serbian: 'Kuhinja miriše na tost. Rajlina porodica pripremila je nekoliko stvari za tvoje prvo jutro. Ne postoji jedan „zvanični američki doručak”. Ali jedna palačinka neobično liči na mapu Srbije.',
    character: voice('Riley', 'What would you like? And what would be on your breakfast table at home?', 'Šta želiš za doručak? I šta bi bilo na tvom stolu kod kuće?'),
    choices: [
      choice('breakfast-pancakes', 'Could I try the pancakes, please?', 'Mogu li da probam američke palačinke?', '“Absolutely.” You try a small stack and compare it with a breakfast you know. Riley takes the comparison very seriously.', [2, 0, 3], 'Try something new', 'breakfast_pancakes'),
      choice('breakfast-toast', 'Toast for me. What’s your usual breakfast?', 'Za mene tost. Šta obično doručkuješ?', '“Usually something faster than this!” Riley laughs. You discover that a special breakfast and an ordinary school morning can be very different.', [1, 3, 1], 'Ask the real question', 'breakfast_toast'),
      choice('breakfast-cereal', 'Cereal, please. Let me tell you about burek.', 'Žitarice, molim. Da ti ispričam nešto o bureku.', '“I’m listening.” You describe a food from home, or choose another food you know well. Riley wants a food exchange day.', [2, 3, 0], 'Bring home with you', 'breakfast_cereal'),
    ],
    fact: { title: 'Food tells more than one story', text: 'American food reflects many communities, family histories and ingredients. A pancake is part of the picture; it is not the whole menu.', sourceUrl: foodSource },
    word: { term: 'Could I have…?', meaning: 'A polite way to ask for something.', serbian: 'Mogu li da dobijem…?', example: '“Could I have some water, please?”' },
    discussion: { prompt: 'Describe a breakfast you enjoy without using its name. Can your team guess it?', serbian: 'Opiši doručak koji voliš, ali nemoj reći naziv. Može li tvoj tim da pogodi?' },
    challenge: quiz('You want some water at breakfast. Which request sounds polite?', 'Želiš vodu uz doručak. Koja molba zvuči ljubazno?', ['Water. Now.', 'Could I have some water, please?', 'Where is the water yesterday?'], 1, '“Could I have …, please?” works at a kitchen table, a café or a restaurant.'),
  },
  {
    id: 'bus', title: 'The yellow-bus moment.', subtitle: 'Find a seat. Start a conversation.',
    time: '7:45 AM', period: 'Morning', location: 'Bus 24', icon: 'bus', image: 'bus',
    description: 'The bus stops, the driver opens the door, and Riley waves you aboard. Jordan shifts a backpack from the seat beside them. Through the window: front gardens, a corner shop, and one dog who clearly thinks this bus is their responsibility.',
    serbian: 'Autobus staje, vozač otvara vrata, a Rajli ti maše da uđeš. Džordan pomera ranac sa sedišta pored sebe. Kroz prozor vidiš dvorišta, malu prodavnicu i psa koji je očigledno odlučio da čuva autobus.',
    character: voice('Jordan', 'Hey! This seat’s free. What are you into?', 'Ćao! Ovo mesto je slobodno. Šta te zanima?'),
    choices: [
      choice('bus-music', 'Music. What’s on your playlist?', 'Muzika. Šta imaš na svojoj plejlisti?', 'Jordan names a favorite kind of music. You describe yours. Nobody has to know the same songs to find something in common.', [2, 3, 0], 'Find common ground', 'bus_music'),
      choice('bus-sport', 'Sports. Tell me about tonight’s game.', 'Sport. Pričaj mi o večerašnjoj utakmici.', '“It’s our community fundraiser,” Jordan says. “You can watch the game, listen to the band, or just hang out.”', [1, 1, 3], 'Follow your curiosity', 'bus_sport'),
      choice('bus-ask', 'What does “into” mean here?', 'Šta ovde znači „into”?', '“Interested in!” Jordan says. “Like, I’m into basketball. Also snacks. Possibly mostly snacks.” Asking makes the next sentence easier.', [3, 1, 1], 'Ask without fear', 'bus_ask'),
    ],
    fact: { title: 'A color you recognize', text: 'Yellow school buses are a familiar U.S. sight. NHTSA recommends a consistent yellow color to help people recognize them. Students also travel to school in other ways.', sourceUrl: busSource },
    word: { term: 'I’m into…', meaning: 'I am interested in something or enjoy it.', serbian: 'Zanima me… / Volim…', example: '“I’m into games and drawing. What about you?”' },
    discussion: { prompt: 'In pairs: find two things you are both into. Keep asking follow-up questions.', serbian: 'U paru pronađite dve stvari koje oboje volite. Postavljajte dodatna pitanja.' },
    challenge: quiz('Jordan asks, “What are you into?” They want to know…', 'Džordan pita: „What are you into?” Šta želi da sazna?', ['What is inside your backpack.', 'Which door you are entering.', 'What you enjoy or find interesting.'], 2, '“Be into” can mean “be interested in.” Context helps you choose the right meaning.'),
  },
  {
    id: 'arrival', title: 'Welcome to Ridgeway.', subtitle: 'A new hallway. A very mysterious locker.',
    time: '8:10 AM', period: 'School', location: 'Ridgeway High', icon: 'school', image: 'campus',
    description: 'The front doors open into a hallway full of club posters. Riley hands you your visitor schedule. Room 204 is somewhere upstairs. Your locker is somewhere right here. Its combination lock, unfortunately, speaks fluent mystery.',
    serbian: 'Ulaziš u hodnik pun plakata školskih klubova. Rajli ti daje raspored za goste. Učionica 204 je negde na spratu. Tvoj ormarić je tu negde. Nažalost, njegova brava govori jezikom zagonetki.',
    character: voice('Maya', 'First day? I got lost on my first day. Twice. Want a hand?', 'Prvi dan? Ja sam se prvog dana izgubila. Dvaput. Hoćeš pomoć?'),
    choices: [
      choice('arrival-help', 'Yes, please. Could you show me how this works?', 'Da, molim te. Možeš li da mi pokažeš kako ovo radi?', 'Maya demonstrates the locker once, then lets you try. Click. Open. Small victory, excellent sound effect.', [3, 2, 0], 'Ask for a hand', 'locker_help'),
      choice('arrival-map', 'I found the map. Is Room 204 upstairs?', 'Našao/la sam mapu. Da li je učionica 204 na spratu?', '“Yep. Up the stairs, then left.” You repeat the directions back. Maya gives a thumbs-up.', [2, 0, 3], 'Find your bearings', 'locker_map'),
      choice('arrival-team', 'Let’s find it together. I’ll read the schedule.', 'Hajde da je zajedno pronađemo. Ja ću čitati raspored.', 'You read, Maya navigates, and Riley supplies unnecessary theme music. Three people. One hallway. Surprisingly good teamwork.', [1, 3, 1], 'Make a tiny team', 'locker_team'),
    ],
    fact: { title: 'Movie detail, real-world variety', text: 'Ridgeway has lockers and students move between rooms. These are details of this fictional school. U.S. schools decide many routines locally, so do not expect every campus to work this way.', sourceUrl: schoolSource },
    word: { term: 'Want a hand?', meaning: 'Would you like some help?', serbian: 'Treba li ti pomoć?', example: '“Want a hand with your project?” “Yes, please.”' },
    discussion: { prompt: 'Give your partner directions from this room to another place in your school.', serbian: 'Objasni partneru kako da od ove prostorije stigne do nekog drugog mesta u vašoj školi.' },
    challenge: quiz('Maya says, “Want a hand?” What is she offering?', 'Maja kaže: „Want a hand?” Šta nudi?', ['A helping hand: some help.', 'A new pair of gloves.', 'A lesson about anatomy.'], 0, 'This is an everyday expression for offering help. You can answer “Yes, please” or “I’m okay, thanks.”'),
  },
  {
    id: 'class', title: 'You have the floor.', subtitle: 'Your classmates are curious about your world.',
    time: '9:00 AM', period: 'School', location: 'Room 204', icon: 'book-open', image: 'classroom',
    description: 'Today’s class is building a “day in our lives” wall. Everyone contributes something ordinary that might surprise someone else. You do not have to represent a whole country. Your own experience is enough.',
    serbian: 'Odeljenje danas pravi pano „Jedan dan u našem životu”. Svako dodaje nešto obično što bi moglo iznenaditi nekog drugog. Ne moraš da predstavljaš celu zemlju. Dovoljno je tvoje iskustvo.',
    character: voice('Alex', 'Our group has a blank card for you. What should people know about your school day?', 'Naša grupa ima praznu karticu za tebe. Šta bi drugi trebalo da znaju o tvom školskom danu?'),
    choices: [
      choice('class-share', 'I’ll tell you one thing that surprised me here.', 'Ispričaću vam jednu stvar koja me je ovde iznenadila.', 'You explain a difference without deciding that one way is better. Alex writes your comparison on the wall.', [3, 0, 2], 'Speak up', 'class_share'),
      choice('class-question', 'First, can I ask about your favorite class?', 'Mogu li prvo da pitam koji vam je omiljeni predmet?', 'Three people answer at once. Apparently “lunch” is not a subject. Jordan would like to appeal that decision.', [1, 2, 2], 'Open a conversation', 'class_question'),
      choice('class-partner', 'Can we make the card together?', 'Možemo li zajedno da napravimo karticu?', 'You tell your partner a few ideas and choose the words together. Sharing the task makes room for both of your voices.', [1, 3, 1], 'Build together', 'class_partner'),
    ],
    fact: { title: 'A conversation is a two-way street', text: 'Practicing introductions, follow-up questions and requests for clarification helps you take part in everyday conversations. Your partner gets to learn something, too.', sourceUrl: englishSource },
    word: { term: 'Could you say that again?', meaning: 'A polite way to ask someone to repeat something.', serbian: 'Možeš li to da ponoviš?', example: '“Could you say that again, a little more slowly?”' },
    discussion: { prompt: 'Finish: “At my school, we… What about at yours?” Give a real example from your life.', serbian: 'Dovrši: „At my school, we… What about at yours?” Navedi stvaran primer iz svog života.' },
    challenge: quiz('You did not catch Alex’s last sentence. What can you say?', 'Nisi razumeo/la Aleksovu poslednju rečenicu. Šta možeš da kažeš?', ['I understand everything always.', 'Could you say that again, please?', 'Please stop talking forever.'], 1, 'Asking someone to repeat or slow down is a normal part of communicating. You do not need to pretend you understood.'),
  },
  {
    id: 'cafeteria', title: 'The lunch-table decision.', subtitle: 'A tray. A free seat. A little courage.',
    time: '12:15 PM', period: 'School', location: 'The cafeteria', icon: 'utensils', image: 'cafeteria',
    description: 'There is a cheerful roar of conversation. Some students have brought lunch; others are choosing from today’s menu. Maya waves from one table. There is a group you have not met at the next. The trickiest item on the menu: deciding where to sit.',
    serbian: 'Menzom se širi vesela graja. Neki učenici su poneli ručak, a drugi biraju sa današnjeg jelovnika. Maja ti maše za jednim stolom. Za drugim je društvo koje još nisi upoznao/la. Najteži izbor je gde da sedneš.',
    character: voice('Maya', 'Over here! Or go meet someone new. We’ll save you a story for later.', 'Ovamo! A možeš i da upoznaš nekog novog. Sačuvaćemo ti jednu priču za kasnije.'),
    choices: [
      choice('lunch-new', 'Is this seat taken? I’m new here.', 'Da li je ovo mesto zauzeto? Ovde sam prvi put.', '“It’s free!” A student moves their bag. You introduce yourself, ask a name, and discover that first conversations can begin with five simple words.', [3, 2, 0], 'A new connection', 'lunch_new'),
      choice('lunch-friends', 'Maya, what happened in your morning class?', 'Majo, šta se desilo na tvom jutarnjem času?', 'Maya tells a story about a sculpture that leaned a little too far. You ask what happened next. Familiar faces, a new story.', [1, 3, 1], 'Go a little deeper', 'lunch_friends'),
      choice('lunch-swap', 'Let’s invent a lunch menu from both our homes.', 'Hajde da osmislimo jelovnik sa jelima iz obe zemlje.', 'Your table builds an imaginary menu together. Everyone explains one dish. The name of the new restaurant takes much longer.', [2, 1, 2], 'Create a culture mix', 'lunch_swap'),
    ],
    fact: { title: 'No single “American lunch”', text: 'People bring different food traditions into daily life. What someone eats can reflect family, region, preference and the food available to them.', sourceUrl: foodSource },
    word: { term: 'Is this seat taken?', meaning: 'A polite way to ask whether you may sit somewhere.', serbian: 'Da li je ovo mesto zauzeto?', example: '“Is this seat taken?” “No, go ahead!”' },
    discussion: { prompt: 'Your team opens a Serbian-American café. Choose three dishes and explain your choices.', serbian: 'Vaš tim otvara srpsko-američki kafić. Izaberite tri jela i objasnite izbor.' },
    challenge: quiz('“Is this seat taken?” is a useful way to…', 'Izraz „Is this seat taken?” koristiš kada želiš da…', ['Ask if a chair has disappeared.', 'Order a meal for a chair.', 'Ask if a place is available to sit.'], 2, '“Taken” here means already being used or saved for someone. It is a useful conversation opener.'),
  },
  {
    id: 'clubs', title: 'Find your people.', subtitle: 'Three doors. Three ways to spend the afternoon.',
    time: '2:45 PM', period: 'After school', location: 'The activities hall', icon: 'sparkles', image: 'clubs',
    description: 'Classes finish and the hallway changes character. A basketball bounces behind one door. A poster needs painting behind another. Alex’s game-design club has written “PLAYER TWO WELCOME” on a whiteboard. This choice changes your next chapter.',
    serbian: 'Časovi se završavaju i hodnik postaje drugačiji. Iza jednih vrata čuje se košarkaška lopta. Iza drugih treba dovršiti plakat. Aleksov klub za dizajn igara napisao je „DOBRO DOŠAO, DRUGI IGRAČ”. Ovaj izbor menja sledeće poglavlje.',
    character: voice('Riley', 'You don’t have to be good at something to try it. Which door are we opening?', 'Ne moraš već da budeš dobar u nečemu da bi probao. Koja vrata otvaramo?'),
    choices: [
      choice('club-sports', 'The sports club. Put me on the team.', 'Sportski klub. Računajte na mene.', 'Jordan catches the ball. “Welcome. Today’s first skill: learning everyone’s name.” You head toward the gym.', [3, 2, 0], 'Team play', 'club_sports'),
      choice('club-art', 'The art room. Let’s make something.', 'Likovna sekcija. Hajde nešto da napravimo.', 'Maya hands you a marker. “Perfect timing. We need a poster that feels like everyone belongs.” You head toward the art room.', [1, 1, 3], 'Creative studio', 'club_art'),
      choice('club-games', 'The game lab. I have some ideas.', 'Klub za dizajn igara. Imam nekoliko ideja.', 'Alex slides over a notebook. “We’re making a cooperative game. The hardest level is agreeing on a name.” You head to the lab.', [2, 0, 3], 'Game makers', 'club_games'),
    ],
    fact: { title: 'What happens after the bell?', text: 'Ridgeway’s clubs are part of this fictional story. Real schools and communities offer different activities, and access, schedules and costs vary.', sourceUrl: schoolSource },
    word: { term: 'Give it a try', meaning: 'Try doing something, even if it is new to you.', serbian: 'Probaj. / Pokušaj.', example: '“I’ve never designed a game.” “Give it a try!”' },
    discussion: { prompt: 'Invent a club your own school could have. What would members do on the first day?', serbian: 'Osmislite klub za svoju školu. Šta bi članovi radili prvog dana?' },
  },
  {
    id: 'afterschool', title: 'Make your move.', subtitle: 'A small challenge. A shared win.',
    time: '3:30 PM', period: 'After school', location: 'Your new club', icon: 'zap', image: 'afterschool',
    description: 'You chose a door. Now you get to be part of what happens behind it. Your club is preparing something for tonight’s community gathering. There is time for one good idea, one useful question and a little experimentation.',
    serbian: 'Izabrao/la si vrata. Sada učestvuješ u onome što se dešava iza njih. Tvoj klub priprema nešto za večerašnje okupljanje. Ima vremena za jednu dobru ideju, jedno korisno pitanje i malo eksperimentisanja.',
    character: voice('Riley', 'We need your idea. Want to try first, team up, or suggest a new approach?', 'Treba nam tvoja ideja. Hoćeš prvo da probaš, da radimo zajedno ili da predložiš novi pristup?'),
    choices: [
      choice('after-try', 'I’ll try first. Then tell me what to improve.', 'Prvo ću probati. Onda mi recite šta da poboljšam.', 'You make a first attempt. It is not perfect. It is useful. Now everyone has something real to build on.', [3, 0, 2], 'First attempt', 'after_try'),
      choice('after-partner', 'Let’s work together. You start, I’ll follow.', 'Hajde da radimo zajedno. Ti počni, ja ću nastaviti.', 'One person starts, another adds, and your contribution makes the idea different. That is the good part.', [1, 3, 1], 'Better together', 'after_partner'),
      choice('after-idea', 'What if we tried it a different way?', 'A šta ako probamo na drugačiji način?', 'The group pauses to listen. Your suggestion changes the plan. “Okay,” someone says, “let’s test that.”', [2, 0, 3], 'Fresh perspective', 'after_idea'),
    ],
    fact: { title: 'The useful little follow-up', text: '“What do you mean?” and “Could you show me?” are practical phrases when learning something with other people. Asking a question can move the whole group forward.', sourceUrl: englishSource },
    word: { term: 'What if…?', meaning: 'A way to suggest or imagine a possibility.', serbian: 'Šta ako…? / A da…?', example: '“What if we made this a team challenge?”' },
    discussion: { prompt: 'Pitch one idea in English. Your partner must add something before you decide together.', serbian: 'Predloži jednu ideju na engleskom. Partner treba nešto da doda pre nego što zajedno odlučite.' },
  },
  {
    id: 'diner', title: 'Your table is ready.', subtitle: 'Real conversation. Imaginary dollars.',
    time: '5:00 PM', period: 'Evening', location: 'The Corner Diner', icon: 'utensils-crossed', image: 'diner',
    description: 'Riley’s family meets you at a small diner before the evening event. Booths, a handwritten specials board and a menu big enough to need its own table. For this game, you have $12. The menu prices include everything; there are no surprise charges.',
    serbian: 'Rajlina porodica se sastaje s tobom u malom restoranu pre večernjeg događaja. Separei, tabla sa dnevnim jelima i ogroman jelovnik. U ovoj igri imaš 12 dolara. Cene uključuju sve; nema dodatnih troškova.',
    character: voice('Riley', 'Ready to order? Pick something you would enjoy, then try saying the whole order out loud.', 'Spreman/spremna za poručivanje? Izaberi nešto što voliš, pa izgovori celu porudžbinu naglas.'),
    choices: [
      choice('order-grilled', 'Could I have the grilled-cheese meal, please?', 'Mogu li da dobijem obrok sa tostom i sirom?', '“Of course.” You order clearly and ask what comes with it. Practicing the small details makes the whole exchange easier.', [3, 0, 2], '$8 meal', 'order_grilled'),
      choice('order-veggie', 'The veggie bowl, please. What’s in it?', 'Činiju sa povrćem, molim. Šta sadrži?', 'The server describes the ingredients. You ask a follow-up before deciding. That is what questions are for.', [1, 1, 3], '$9 meal', 'order_veggie'),
      choice('order-pancakes', 'Pancakes for dinner? I’m curious.', 'Američke palačinke za večeru? Baš me zanima.', 'This diner serves breakfast food all day. “An excellent scientific investigation,” Riley says. You order a $7 stack.', [2, 0, 3], '$7 meal', 'order_pancakes'),
    ],
    fact: { title: 'A menu for practicing', text: 'The Corner Diner and its prices are invented for this game. Real menus and totals vary. Asking what is included and checking the total are useful conversation skills.', sourceUrl: englishSource },
    word: { term: 'What comes with it?', meaning: 'What else is included with the item?', serbian: 'Šta ide uz to? / Šta je uključeno?', example: '“I’d like the sandwich. What comes with it?”' },
    discussion: { prompt: 'Role-play a server and customer. Include an order, one question and a thank-you.', serbian: 'Odglumite razgovor između konobara i gosta. Uključite porudžbinu, jedno pitanje i zahvalnost.' },
    challenge: { type: 'budget', question: 'You have $12. A $9 veggie bowl plus a $2 juice costs…', serbian: 'Imaš 12 dolara. Činija povrća od 9 dolara i sok od 2 dolara koštaju…', options: ['$11 — $1 left.', '$12 — nothing left.', '$13 — $1 too much.'], answer: 0, explanation: '9 + 2 = 11. With a $12 game budget, you have $1 left. All prices in this exercise include the full cost.' },
  },
  {
    id: 'stadium', title: 'Friday under the lights.', subtitle: 'You do not need to know the rules to belong.',
    time: '6:30 PM', period: 'Evening', location: 'Ridgeway field', icon: 'trophy', image: 'stadium',
    description: 'The field glows under the lights. Tonight’s fictional community fundraiser has a friendly flag-football game, student art and a small band. Some people love the game. Others came to see friends. You can be either person.',
    serbian: 'Teren sija pod reflektorima. Na večerašnjoj izmišljenoj humanitarnoj priredbi održava se prijateljska utakmica fleg fudbala, izložba učeničkih radova i nastup školskog benda. Neki vole igru. Drugi su došli zbog društva. Izaberi šta tebi odgovara.',
    character: voice('Jordan', 'Quick version: reach the end zone with the ball for a touchdown. Want to watch a play with me?', 'Ukratko: stigneš loptom do krajnje zone i to je tačdaun. Hoćeš da zajedno pogledamo jednu akciju?'),
    choices: [
      choice('stadium-cheer', 'Yes. Explain one play, then I’ll explain it back.', 'Da. Objasni mi jednu akciju, pa ću je ja prepričati.', 'Jordan points out the end zone. You follow a play, ask a question and explain what you saw. The next cheer makes much more sense.', [1, 1, 3], 'Decode the game', 'stadium_cheer'),
      choice('stadium-music', 'I’m going to listen to the band with Maya.', 'Idem s Majom da slušam bend.', 'The band starts a tune. You and Maya compare music at events back home. The best seat turns out to be wherever your conversation is.', [1, 3, 1], 'Find your rhythm', 'stadium_music'),
      choice('stadium-photo', 'I’ll make a three-word caption for this moment.', 'Smisliću opis ovog trenutka od tri reči.', 'You try three English words that catch the feeling. Riley suggests “EXTREMELY GOOD EVENING.” You suspect you can do better.', [3, 0, 2], 'Tell your own story', 'stadium_photo'),
    ],
    fact: { title: 'Six, then something extra', text: 'In American football, a touchdown is worth six points. An extra-point attempt happens afterward. Do not confuse the touchdown itself with the total after the attempt.', sourceUrl: footballSource },
    word: { term: 'Hang out', meaning: 'Spend relaxed time with someone.', serbian: 'Družiti se. / Provoditi vreme zajedno.', example: '“We can hang out after the game.”' },
    discussion: { prompt: 'Explain a sport or game you know using only three simple rules.', serbian: 'Objasni sport ili igru koju znaš koristeći samo tri jednostavna pravila.' },
    challenge: quiz('A touchdown is worth how many points before the extra-point attempt?', 'Koliko poena vredi tačdaun pre pokušaja za dodatne poene?', ['3', '6', '7'], 1, 'A touchdown is worth 6 points. A successful extra-point kick would make the total 7, but it is a separate play.'),
  },
  {
    id: 'holidays', title: 'A little light. A new tradition.', subtitle: 'Ask. Share. Find something in common.',
    time: '8:00 PM', period: 'Evening', location: 'The winter lights gathering', icon: 'sparkles', image: 'holidays',
    description: 'After the game, everyone gathers beside the community hall. There are paper decorations, warm drinks and a table of family stories. Some people celebrate Christmas, some celebrate other holidays, and some simply enjoy being together tonight.',
    serbian: 'Posle utakmice svi se okupljaju pored društvenog doma. Tu su papirni ukrasi, topli napici i sto sa porodičnim pričama. Neki slave Božić, neki druge praznike, a neki jednostavno uživaju u večerašnjem druženju.',
    character: voice('Maya', 'My family has our own traditions. What’s something you look forward to at home?', 'Moja porodica ima svoje običaje. Čemu se ti raduješ kod kuće?'),
    choices: [
      choice('holiday-ask', 'Tell me the story behind your favorite tradition.', 'Ispričaj mi priču o svom omiljenom običaju.', 'Maya tells you about making decorations with a relative. The object is small. The memory is not.', [0, 2, 3], 'Listen to a story', 'holiday_ask'),
      choice('holiday-share', 'I’ll share a celebration or tradition from my life.', 'Ispričaću vam o proslavi ili običaju iz svog života.', 'You choose something that matters to you: a holiday, a birthday, a family meal or another tradition. Nobody has to share the same customs to listen.', [3, 2, 0], 'Share your world', 'holiday_share'),
      choice('holiday-help', 'Let’s make a new tradition for this group.', 'Hajde da osmislimo novi običaj za ovu grupu.', 'Each person teaches the group one kind word in a language they know. Riley writes “hvala” on a paper star.', [1, 3, 1], 'Make something shared', 'holiday_help'),
    ],
    fact: { title: 'Traditions belong to people', text: 'Holiday traditions vary between American families and communities. Asking what someone celebrates leaves room for their own story, including choosing not to celebrate.', sourceUrl: holidaySource },
    word: { term: 'Look forward to', meaning: 'Feel excited about something that will happen.', serbian: 'Radovati se nečemu unapred.', example: '“I’m looking forward to seeing my friends.”' },
    discussion: { prompt: 'Share a tradition you enjoy, or invent a welcoming new one. Explain who could join in.', serbian: 'Podeli običaj koji voliš ili osmisli novi u kome se svi mogu osećati dobrodošlo. Objasni ko bi učestvovao.' },
    challenge: quiz('What is a good question when you want to learn about someone’s traditions?', 'Koje pitanje je dobro kada želiš da saznaš više o nečijim običajima?', ['Do all people in your country celebrate the same way?', 'Why is your tradition different from the normal one?', 'Is there a tradition your family or friends enjoy?'], 2, 'Ask about the person’s experience. A country contains many different families, communities and traditions.'),
  },
  {
    id: 'reflection', title: 'Same you. Bigger world.', subtitle: 'One last message before the lights go out.',
    time: '9:30 PM', period: 'Night', location: "Back at Riley’s house", icon: 'moon', image: 'night',
    description: 'Your hoodie is back on the chair. Your day has collected new words, a few surprises and people who are no longer strangers. Tomorrow morning completes your first 24 hours here. Tonight, there is one last choice: what do you want to remember?',
    serbian: 'Duks je ponovo na stolici. Dan ti je doneo nove reči, nekoliko iznenađenja i ljude koji više nisu stranci. Sutra ujutru navršava se tvojih prvih 24 sata ovde. Večeras te čeka još jedan izbor: šta želiš da zapamtiš?',
    character: voice('Riley', 'You made today yours. What would you tell someone who’s nervous about their own first day?', 'Ovaj dan si učinio/la svojim. Šta bi rekao/la nekome ko se plaši svog prvog dana?'),
    choices: [
      choice('reflect-bold', 'You can speak before you feel completely ready.', 'Možeš da progovoriš i pre nego što se osetiš potpuno spremno.', 'You remember the moment you tried. A sentence did not have to be perfect to open a door.', [3, 1, 1], 'Keep your courage', 'reflect_bold'),
      choice('reflect-connect', 'Start with one person and one honest question.', 'Počni od jedne osobe i jednog iskrenog pitanja.', 'You remember a seat on the bus, a lunch table and a shared laugh. Connection happened one conversation at a time.', [1, 3, 1], 'Keep your connections', 'reflect_connect'),
      choice('reflect-curious', 'Be curious. You have things to teach, too.', 'Budi radoznao/radoznala. I ti imaš čemu da naučiš druge.', 'You arrived to learn about someone else’s world. You leave knowing the exchange goes both ways.', [1, 1, 3], 'Keep exploring', 'reflect_curious'),
    ],
    fact: { title: 'Your next conversation', text: 'Today’s story is invented. The phrases you practiced are yours to use: introduce yourself, ask for help, make a suggestion and ask someone about their world.', sourceUrl: englishSource },
    word: { term: 'Keep in touch', meaning: 'Continue communicating after you part.', serbian: 'Ostati u kontaktu.', example: '“It was great meeting you. Let’s keep in touch!”' },
    discussion: { prompt: 'Say one new phrase, one thing that surprised you, and one question you still have.', serbian: 'Reci jedan novi izraz, jednu stvar koja te je iznenadila i jedno pitanje koje još imaš.' },
  },
];

// Merge this object onto SCENES.find(scene => scene.id === 'afterschool').
// Select the key from club_sports / club_art / club_games. Unchanged fields come from the base scene.
export const CLUB_VARIANTS = {
  sports: {
    title: 'Pass. Move. Say their name.', subtitle: 'Your sports-club chapter.', location: 'The gym',
    description: 'Jordan’s club is practicing a no-contact passing game. Before every pass, say your teammate’s name. You do not need a perfect shot; you need to notice the people around you. Your next play is yours to choose.',
    serbian: 'Džordanov klub vežba dodavanje bez fizičkog kontakta. Pre svakog dodavanja izgovori ime saigrača. Nije ti potreban savršen šut; važno je da primetiš ljude oko sebe. Ti biraš sledeći potez.',
    character: voice('Jordan', 'Our team rule: everybody gets a turn. How do you want to join in?', 'Pravilo našeg tima: svi dolaze na red. Kako želiš da se uključiš?'),
    choices: [
      choice('after-try', 'I’ll take the first pass. Ready, Jordan?', 'Ja ću primiti prvo dodavanje. Spreman/spremna, Džordan?', 'You call a name, make the pass and keep moving. Your teammates cheer the attempt. Now somebody else gets a turn.', [3, 0, 2], 'Take your turn', 'after_try'),
      choice('after-partner', 'Let’s practice together before the round.', 'Hajde da zajedno vežbamo pre runde.', 'You and Jordan practice the words and the timing. “Your turn.” “Over here.” “Nice one.” A tiny team language takes shape.', [1, 3, 1], 'Team rhythm', 'after_partner'),
      choice('after-idea', 'What if our goal is a pass to every teammate?', 'Šta ako nam cilj bude da dodamo svakom saigraču?', 'The team tries your rule. Suddenly everyone is looking for the person who has not received a pass yet.', [2, 0, 3], 'Change the challenge', 'after_idea'),
    ],
    word: { term: 'Your turn', meaning: 'It is time for you to take part.', serbian: 'Ti si na redu.', example: '“My turn?” “Yes, your turn!”' },
    challenge: quiz('Which phrase invites someone to participate?', 'Koji izraz poziva nekoga da učestvuje?', ['Your turn!', 'Never mind the team.', 'The game was yesterday.'], 0, '“Your turn!” tells someone they can act next. “Would you like a turn?” makes it an invitation.'),
  },
  art: {
    title: 'Make something that says “welcome.”', subtitle: 'Your creative-studio chapter.', location: 'The art room',
    description: 'Maya rolls a big sheet of paper across the table. Tonight’s gathering needs a welcome poster. The challenge: combine one idea from your world with one from hers. There is no competition for who draws best.',
    serbian: 'Maja razvlači veliki papir preko stola. Za večerašnje okupljanje potreban je plakat dobrodošlice. Zadatak je da spojite jednu ideju iz tvog sveta sa jednom iz njenog. Nije važno ko najbolje crta.',
    character: voice('Maya', 'A poster can say something without using many words. What should ours say?', 'Plakat može da kaže mnogo uz malo reči. Šta bi naš trebalo da poruči?'),
    choices: [
      choice('after-try', 'I’ll sketch a first idea. We can change it.', 'Nacrtaću prvu skicu. Možemo da je promenimo.', 'You put the first lines down. Maya adds a shape beside yours. A blank page becomes a shared idea.', [3, 0, 2], 'Make the first mark', 'after_try'),
      choice('after-partner', 'You draw one half; I’ll draw the other.', 'Ti nacrtaj jednu polovinu, a ja ću drugu.', 'You compare the two halves and find a way to connect them. It looks like a conversation, which is exactly the point.', [1, 3, 1], 'Two worlds, one page', 'after_partner'),
      choice('after-idea', 'What if we write “welcome” in both languages?', 'Šta ako napišemo „dobro došli” na oba jezika?', 'You teach Maya the words “dobro došli.” She checks the letters with you. The poster has two languages and one message.', [2, 0, 3], 'A bilingual welcome', 'after_idea'),
    ],
    word: { term: 'What do you think?', meaning: 'A way to invite someone’s opinion.', serbian: 'Šta misliš?', example: '“We could use blue and orange. What do you think?”' },
    challenge: quiz('You want Maya’s opinion on your poster. What can you ask?', 'Želiš Majino mišljenje o plakatu. Šta možeš da pitaš?', ['You must agree.', 'What do you think?', 'Where was tomorrow?'], 1, '“What do you think?” invites an opinion. Try following it with “Why?” or “What would you change?”'),
  },
  games: {
    title: 'Player two changes everything.', subtitle: 'Your game-lab chapter.', location: 'The game lab',
    description: 'Alex has built a paper prototype of a cooperative maze. One player sees the path; the other moves the token. The controller is your voice. “Left.” “Stop.” “One more square.” The game is only as good as your teamwork.',
    serbian: 'Aleks je napravio papirni prototip lavirinta za timsku igru. Jedan igrač vidi put, a drugi pomera figuru. Kontroler je tvoj glas. „Levo.” „Stani.” „Još jedno polje.” Uspeh zavisi od saradnje.',
    character: voice('Alex', 'We’re testing the first version. Want to navigate, play together, or redesign a rule?', 'Testiramo prvu verziju. Hoćeš da daješ uputstva, da igramo zajedno ili da promeniš jedno pravilo?'),
    choices: [
      choice('after-try', 'I’ll give the directions. First, go left.', 'Ja ću davati uputstva. Prvo idi levo.', 'You speak, Alex moves and you both learn which instructions are clear. One wrong turn becomes useful feedback.', [3, 0, 2], 'Take the controls', 'after_try'),
      choice('after-partner', 'Let’s swap roles after every round.', 'Hajde da menjamo uloge posle svake runde.', 'You hear what your partner needs and then try their role. Both of you discover a better way to explain the maze.', [1, 3, 1], 'Co-op mode', 'after_partner'),
      choice('after-idea', 'What if players could ask one extra question?', 'Šta ako igrači mogu da postave još jedno pitanje?', 'Alex adds your rule. The next round has fewer confused faces and much better teamwork. That is a design improvement.', [2, 0, 3], 'Design a better game', 'after_idea'),
    ],
    word: { term: 'Let’s…', meaning: 'A way to suggest doing something together.', serbian: 'Hajde da…', example: '“Let’s try that again.”' },
    challenge: quiz('Which phrase suggests an activity together?', 'Koji izraz predlaže zajedničku aktivnost?', ['I played yesterday.', 'This is a controller.', 'Let’s try a new level.'], 2, '“Let’s” means “let us” and introduces a suggestion to do something together.'),
  },
};

export function getSceneVariant(scene, flags = []) {
  const has = flag => flags instanceof Set ? flags.has(flag) : Array.isArray(flags) ? flags.includes(flag) : Boolean(flags?.[flag]);
  if (scene.id !== 'afterschool') return scene;
  const club = ['sports', 'art', 'games'].find(key => has('club_' + key));
  return club ? { ...scene, ...CLUB_VARIANTS[club] } : scene;
}

export const CALLBACKS = {
  intro_plan: { sceneId: 'reflection', reply: 'Remember the napkin map this morning? You followed the route, but the conversations made it your own.' },
  intro_hello: { sceneId: 'reflection', reply: 'Your first mission was to say hello. Look how many conversations grew from that one idea.' },
  intro_home: { sceneId: 'holidays', reply: 'You promised to share your world this morning. Here is another chance to bring a little of home into the conversation.' },
  breakfast_pancakes: { sceneId: 'diner', reply: 'Riley spots pancakes on the menu. “A return appearance for your breakfast choice?”' },
  breakfast_toast: { sceneId: 'diner', reply: 'Riley remembers your question about an ordinary breakfast. “This place lets breakfast stay for dinner.”' },
  breakfast_cereal: { sceneId: 'diner', reply: 'Riley remembers the breakfast food you described from home. “Our food exchange needs a menu.”' },
  bus_music: { sceneId: 'stadium', reply: 'Jordan remembers your music conversation on the bus and points out the student band.' },
  bus_sport: { sceneId: 'stadium', reply: '“The game we talked about on the bus!” Jordan says. The field looks very different under the lights.' },
  lunch_new: { sceneId: 'stadium', reply: 'Someone from the new lunch table waves you over. One question at lunchtime became a familiar face tonight.' },
  lunch_swap: { sceneId: 'diner', reply: 'Your invented Serbian-American café menu comes up again. Riley thinks this diner needs your ideas.' },
  club_sports: { sceneId: 'stadium', reply: 'Jordan reminds you of the club’s rule: everybody gets a turn. You spot your teammates in the crowd.' },
  club_art: { sceneId: 'holidays', reply: 'Your club’s welcome poster is on display. Maya points to the part you helped create.' },
  club_games: { sceneId: 'holidays', reply: 'Alex has brought the paper game for people to try. Your afternoon idea made it into the new version.' },
};

export const DINER_MENU = [
  { id: 'grilled', name: 'Grilled-cheese meal', serbian: 'Obrok sa tostom i sirom', price: 8, category: 'meal' },
  { id: 'veggie', name: 'Veggie bowl', serbian: 'Činija sa povrćem', price: 9, category: 'meal' },
  { id: 'pancakes', name: 'Pancake stack', serbian: 'Američke palačinke', price: 7, category: 'meal' },
  { id: 'juice', name: 'Juice', serbian: 'Sok', price: 2, category: 'drink' },
  { id: 'water', name: 'Water', serbian: 'Voda', price: 0, category: 'drink' },
];

export const GLOSSARY = [
  { term: 'How’s it going?', meaning: 'A casual way to ask how someone is.', serbian: 'Kako ide? / Kako si?', example: 'How’s it going? Pretty good, thanks!', sceneId: 'morning' },
  { term: 'What about you?', meaning: 'Asking someone the same question in return.', serbian: 'A ti?', example: 'I like drawing. What about you?', sceneId: 'morning' },
  { term: 'Nice to meet you', meaning: 'A friendly phrase when meeting someone.', serbian: 'Drago mi je što smo se upoznali.', example: 'Hi, I’m Riley. Nice to meet you.', sceneId: 'morning' },
  { term: 'Could I have…?', meaning: 'A polite way to request something.', serbian: 'Mogu li da dobijem…?', example: 'Could I have some water, please?', sceneId: 'breakfast' },
  { term: 'Help yourself', meaning: 'You are welcome to take some.', serbian: 'Posluži se.', example: 'There’s toast on the table. Help yourself.', sceneId: 'breakfast' },
  { term: 'Usually', meaning: 'On most occasions.', serbian: 'Obično.', example: 'I usually eat breakfast before school.', sceneId: 'breakfast' },
  { term: 'I’m into…', meaning: 'I am interested in or enjoy something.', serbian: 'Zanima me… / Volim…', example: 'I’m into music and basketball.', sceneId: 'bus' },
  { term: 'What does … mean?', meaning: 'Asking for the meaning of a word or phrase.', serbian: 'Šta znači…?', example: 'What does “into” mean here?', sceneId: 'bus' },
  { term: 'Sounds good', meaning: 'That seems like a good idea.', serbian: 'Zvuči dobro.', example: 'Meet at the bus? Sounds good.', sceneId: 'bus' },
  { term: 'Want a hand?', meaning: 'Would you like some help?', serbian: 'Treba li ti pomoć?', example: 'Want a hand with that locker?', sceneId: 'arrival' },
  { term: 'Locker', meaning: 'A small storage space that can be locked.', serbian: 'Ormarić koji se zaključava.', example: 'My notebook is in my locker.', sceneId: 'arrival' },
  { term: 'Schedule', meaning: 'A plan showing when things happen.', serbian: 'Raspored.', example: 'Let me check my class schedule.', sceneId: 'arrival' },
  { term: 'Could you say that again?', meaning: 'A polite request to repeat something.', serbian: 'Možeš li to da ponoviš?', example: 'Could you say that again, more slowly?', sceneId: 'class' },
  { term: 'What do you mean?', meaning: 'Asking someone to explain their meaning.', serbian: 'Šta time misliš?', example: 'What do you mean by “group project”?', sceneId: 'class' },
  { term: 'In my experience…', meaning: 'Introducing something you personally know.', serbian: 'Iz mog iskustva…', example: 'In my experience, group work can be fun.', sceneId: 'class' },
  { term: 'Is this seat taken?', meaning: 'Asking whether a place is free to sit.', serbian: 'Da li je ovo mesto zauzeto?', example: 'Is this seat taken? No, go ahead!', sceneId: 'cafeteria' },
  { term: 'Go ahead', meaning: 'You may continue or do that.', serbian: 'Slobodno. / Izvoli.', example: 'Can I sit here? Sure, go ahead.', sceneId: 'cafeteria' },
  { term: 'Cafeteria', meaning: 'A dining space, often with a food counter.', serbian: 'Školska menza.', example: 'We’re meeting in the cafeteria.', sceneId: 'cafeteria' },
  { term: 'Give it a try', meaning: 'Try doing something.', serbian: 'Probaj. / Pokušaj.', example: 'Never played before? Give it a try.', sceneId: 'clubs' },
  { term: 'Sign up', meaning: 'Put your name down to join something.', serbian: 'Prijaviti se.', example: 'You can sign up for the art club.', sceneId: 'clubs' },
  { term: 'Your turn', meaning: 'It is time for you to participate.', serbian: 'Ti si na redu.', example: 'I went first. Now it’s your turn.', sceneId: 'afterschool' },
  { term: 'What if…?', meaning: 'Introducing an imagined possibility or suggestion.', serbian: 'Šta ako…? / A da…?', example: 'What if we worked in pairs?', sceneId: 'afterschool' },
  { term: 'Let’s…', meaning: 'Suggesting that we do something together.', serbian: 'Hajde da…', example: 'Let’s try a new level.', sceneId: 'afterschool' },
  { term: 'What comes with it?', meaning: 'Asking what is included.', serbian: 'Šta ide uz to?', example: 'I’d like the sandwich. What comes with it?', sceneId: 'diner' },
  { term: 'I’d like…', meaning: 'A polite way to say what you want.', serbian: 'Želeo/želela bih…', example: 'I’d like the veggie bowl, please.', sceneId: 'diner' },
  { term: 'Hang out', meaning: 'Spend relaxed time with someone.', serbian: 'Družiti se.', example: 'We can hang out after the game.', sceneId: 'stadium' },
  { term: 'Touchdown', meaning: 'A six-point score in American football.', serbian: 'Tačdaun; pogodak od šest poena.', example: 'They scored a touchdown!', sceneId: 'stadium' },
  { term: 'Look forward to', meaning: 'Feel excited about a future event.', serbian: 'Radovati se nečemu unapred.', example: 'I look forward to seeing my friends.', sceneId: 'holidays' },
  { term: 'Tradition', meaning: 'A custom shared or passed on over time.', serbian: 'Običaj. / Tradicija.', example: 'Making decorations is a family tradition.', sceneId: 'holidays' },
  { term: 'Keep in touch', meaning: 'Continue communicating after parting.', serbian: 'Ostati u kontaktu.', example: 'It was great meeting you. Keep in touch!', sceneId: 'reflection' },
];

// `rule` is structured data for the UI; badges describe in-game actions, not personal assessments.
export const ACHIEVEMENTS = [
  { id: 'first-hello', title: 'First hello', description: 'Make your first story choice.', icon: 'hand', rule: { type: 'choices', count: 1 } },
  { id: 'out-the-door', title: 'Out the door', description: 'Complete your first morning in Brookfield.', icon: 'sunrise', rule: { type: 'scene', sceneId: 'bus' } },
  { id: 'hallway-hero', title: 'Hallway hero', description: 'Find your way through Ridgeway’s school day.', icon: 'school', rule: { type: 'scene', sceneId: 'cafeteria' } },
  { id: 'found-my-people', title: 'Found my people', description: 'Choose a club and take part in its story.', icon: 'users', rule: { type: 'scene', sceneId: 'afterschool' } },
  { id: 'word-collector', title: 'Word collector', description: 'Discover at least six phrases during your day.', icon: 'book-open', rule: { type: 'words', count: 6 } },
  { id: 'challenge-accepted', title: 'Challenge accepted', description: 'Complete five knowledge checks.', icon: 'zap', rule: { type: 'challenges', count: 5 } },
  { id: 'culture-connector', title: 'Culture connector', description: 'Reach the winter gathering and exchange traditions.', icon: 'globe', rule: { type: 'scene', sceneId: 'holidays' } },
  { id: 'my-american-day', title: 'My American day', description: 'Finish the story and collect your day’s memories.', icon: 'star', rule: { type: 'scene', sceneId: 'reflection' } },
];

export const FACT_SOURCES = [
  { id: 'english', title: 'Everyday Conversations: Learning American English', publisher: 'U.S. Department of State · American English', url: englishSource, note: 'Reference for everyday conversation topics and practical English. All story dialogue and exercises are original.' },
  { id: 'schools', title: 'Federal Role in Education', publisher: 'U.S. Department of Education', url: schoolSource, note: 'Supports the reminder that education is primarily a state and local responsibility. Ridgeway’s schedule and clubs are fictional.' },
  { id: 'food', title: 'At the Table', publisher: 'Smithsonian Institution', url: foodSource, note: 'Context for the diversity of food traditions. All menus, meals and prices in the game are invented learning examples.' },
  { id: 'buses', title: 'School Bus Regulations FAQs', publisher: 'National Highway Traffic Safety Administration', url: busSource, note: 'Source for the recommended yellow school-bus color. The story does not claim all students use yellow buses.' },
  { id: 'football', title: 'Football Terms', publisher: 'NFL Football Operations', url: footballSource, note: 'Source for six-point touchdowns and separate extra-point attempts. The community game and its schedule are fictional.' },
  { id: 'traditions', title: 'Celebrations', publisher: 'Smithsonian Center for Folklife and Cultural Heritage', url: holidaySource, note: 'Context for varied celebrations and family traditions. The story invites students to describe their own experiences.' },
];
