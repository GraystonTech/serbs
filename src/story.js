// An original fictional Friday. The supplied names identify story characters,
// not claims about the personalities or lives of any real people.
const englishSource = 'https://www.americanenglish.org/resourcescollection/everyday-conversations-learning-american-english';
const schoolSource = 'https://www.ed.gov/about/ed-overview/federal-role-in-education';
const foodSource = 'https://www.si.edu/explore/at-the-table';
const footballSource = 'https://operations.nfl.com/rules-officiating/nfl-football-basics/football-terms';
const busSource = 'https://www.nhtsa.gov/school-bus-regulations-faqs';
const conversationSource = 'https://www.americanenglish.org/resource/introductions-and-small-talk';

export const CHARACTERS = [
  { id: 'max', name: 'Max', role: 'Your host. Already has a plan. Mostly.', bio: 'Max makes people feel included, then promises things before checking the details. He really wants your first day to be good. His idea of being prepared is a charger at 14%.', color: '#E89F43', initials: 'M', voice: 'am_puck' },
  { id: 'matt', name: 'Matt', role: 'Music, film, and very few wasted words.', bio: 'Matt records small sounds other people miss and writes music in his headphones. He is quiet, not uninterested. If he says a take is good, he means it.', color: '#719ABF', initials: 'M', voice: 'am_fenrir' },
  { id: 'garrett', name: 'Garrett', role: 'Team practice. Missing homework. Bad timing.', bio: 'Garrett likes basketball, knows everyone at the field, and is tired of people assuming school is easy for him. He has a real deadline of his own today.', color: '#C57455', initials: 'G', voice: 'am_michael', voiceBlend: [{ voice: 'am_michael', weight: 0.7 }, { voice: 'am_fenrir', weight: 0.3 }] },
  { id: 'jonny', name: 'Jonny', role: 'Game maker. Joke first, honest answer later.', bio: 'Jonny builds tiny games and sends extremely specific memes. The joke is often funny; sometimes the timing is terrible. He wants his ideas taken seriously without having to say so.', color: '#A48AC5', initials: 'J', voice: 'am_puck', voiceBlend: [{ voice: 'am_puck', weight: 0.65 }, { voice: 'am_fenrir', weight: 0.35 }] },
  { id: 'graham', name: 'Graham', role: 'The artist holding the whole edit together.', bio: 'Graham draws in the margins, notices when someone is left out, and actually reads the assignment. He can spend twenty minutes fixing a title that appears for two seconds.', color: '#5EA48F', initials: 'G', voice: 'am_fenrir', voiceBlend: [{ voice: 'am_fenrir', weight: 0.65 }, { voice: 'am_michael', weight: 0.35 }] },
];
const voice = (name, line, translation) => ({ ...CHARACTERS.find(person => person.name === name), line, translation });
const effect = (confidence, connection, curiosity) => ({ confidence, connection, curiosity });
const choice = (id, label, serbian, reply, points, tag, flag, consequence) => ({ id, label, serbian, reply, effect: effect(...points), tag, flag, consequence });
const quiz = (question, serbian, options, answer, explanation) => ({ type: 'quiz', question, serbian, options, answer, explanation });

export const STORY_INFO = {
  title: 'American Day', tagline: 'One Friday. Six people. Sixty seconds.', setting: 'Brookfield · Ridgeway High',
  disclaimer: 'Brookfield, Ridgeway High, this assignment and these versions of Max, Matt, Garrett, Jonny and Graham are fictional. American schools, families and teenagers do not all live the same way.',
  serbian: 'Brukfild, škola Ridžvej, ovaj zadatak i ove verzije Maksa, Meta, Gareta, Džonija i Grejema su izmišljeni. Škole, porodice i tinejdžeri u Americi nemaju svi isti način života.',
  instructions: 'You are spending Friday with Max and his friends. Their school film is due at 9 PM. Max has volunteered you before asking. There is schoolwork, a game, a nearly dead phone, and an argument nobody planned for. Decide what you say, what you help make, and what belongs in the final cut.',
  learningNote: 'Story meters describe your choices in this fiction. They are not grades or judgments about you.',
  mission: 'Make a 60-second film called “Our Friday.” Deadline: 9:00 PM. Show what the day actually feels like.',
  timeline: 'Friday 7:08 AM — Saturday 7:08 AM',
  chatNote: 'The group chat is part of the story. It does not send messages or connect to real people.',
};

export const SCENES = [
  {
    id: 'morning', narrationKey: 'morning', title: 'You’re in the group chat.', subtitle: 'Nobody mentioned the film.', time: '7:08 AM', period: 'Friday morning', location: 'Max’s spare room', icon: 'sunrise', image: 'home',
    goal: 'Find out what Max has signed you up for.',
    description: 'Your phone vibrates against a borrowed desk. Max has added you to a chat called “Friday, allegedly.” There are nineteen unread messages. You arrived from Serbia yesterday; this morning you expected school, maybe a yellow bus. Apparently you are also in a sixty-second film. It is due tonight. Down the hall, Max is looking for his other shoe while telling the chat he has everything under control. His backpack is still open.',
    serbian: 'Telefon ti vibrira na pozajmljenom stolu. Maks te je dodao u grupu „Petak, navodno”. Imaš devetnaest nepročitanih poruka. Juče je bio tvoj dolazak iz Srbije; danas očekuješ školu, možda žuti autobus. Izgleda da učestvuješ i u filmu od šezdeset sekundi. Rok je večeras. Maks u hodniku traži drugu patiku i u grupi samouvereno govori da sve drži pod kontrolom. Ranac mu je još otvoren.',
    chat: [{ name: 'Graham', text: 'Reminder: 60 seconds. Upload by 9 tonight.', time: '7:02' }, { name: 'Matt', text: 'Do we have a plan or just the chat name?', time: '7:04' }, { name: 'Max', text: 'We have an international cast now. Relax.', time: '7:05' }],
    character: voice('Max', 'Okay, small update. I said you could help with our film. It’s just our Friday, in sixty seconds. You’re cool with that, right?', 'Dobro, mala promena plana. Rekao sam da možeš da nam pomogneš s filmom. Samo naš petak u šezdeset sekundi. Je l’ ti to odgovara?'),
    choices: [
      choice('morning-plan', 'Maybe. What’s the actual plan, and what would I do?', 'Možda. Kakav je konkretan plan i šta bih ja radio/radila?', 'Max stops searching. “Fair question.” Together you make a three-shot list: morning, after school, game night. For the first time, the plan fits on one screen.', [1, 1, 3], 'Get the details', 'intro_plan', 'The group starts with a smaller, clearer plan.'),
      choice('morning-hello', 'I’ll help. But ask me before volunteering me next time.', 'Pomoći ću. Ali sledeći put me pitaj pre nego što se dogovoriš u moje ime.', '“Yeah. Sorry.” Max puts the phone down instead of making another joke. You offer to take the first shot, once you know what it is.', [3, 2, 0], 'Set a boundary', 'intro_boundary', 'Max knows your help is a choice, not a promise he can make.'),
      choice('morning-home', 'Only if I get to show what surprises me. Not a tourist ad.', 'Samo ako mogu da pokažem šta mene iznenađuje. Ne želim turističku reklamu.', 'Max types “new idea: actual Friday” into the chat. Graham immediately replies with a check mark. You might have just changed the film before getting dressed.', [1, 3, 1], 'Change the brief', 'intro_perspective', 'Your point of view becomes part of the film’s purpose.'),
    ],
    fact: { title: 'This is one Friday', text: 'School routines and assignments vary across the U.S. Ridgeway’s film project is invented; it is not something every American student does.', sourceUrl: schoolSource },
    word: { term: 'You’re cool with that?', meaning: 'Are you comfortable with or willing to agree to that?', serbian: 'Da li ti to odgovara?', example: 'I thought we could film after school. You’re cool with that?' },
    discussion: { prompt: 'A friend volunteers you for something. How can you agree to help while still asking to be consulted?', serbian: 'Prijatelj te bez pitanja uključi u neki posao. Kako možeš da pristaneš da pomogneš, ali i da tražiš da te ubuduće pita?' },
    challenge: quiz('Max asks, “You’re cool with that?” He means…', 'Maks pita: „You’re cool with that?” Šta želi da zna?', ['Are you okay with the idea?', 'Are you feeling cold?', 'Is the film already finished?'], 0, 'Here, “cool with” means comfortable with or willing to accept something. You can say yes, no, or ask for details.'),
  },
  {
    id: 'breakfast', narrationKey: 'breakfast', title: 'Fourteen minutes. One charger.', subtitle: 'The first deadline is the bus.', time: '7:18 AM', period: 'Friday morning', location: 'Max’s kitchen', icon: 'coffee', image: 'breakfast',
    goal: 'Get out of the house with what you actually need.',
    description: 'There is toast, a cereal box, and a note reminding Max to text before coming home tonight. He is trying to eat, zip his backpack, and explain football at the same time. None of these jobs is going well. His phone is at fourteen percent. The bus comes at 7:32. You spot a charger beside the kettle, your packed lunch by the door, and Max’s school hoodie on the wrong side of the chair.',
    serbian: 'Na stolu su tost, kutija žitarica i poruka koja podseća Maksa da se javi pre nego što se večeras vrati kući. On pokušava da jede, zatvori ranac i objasni američki fudbal u isto vreme. Ništa mu ne ide baš najbolje. Telefon mu je na četrnaest procenata. Autobus dolazi u 7.32. Pored kuvala vidiš punjač, uz vrata spakovan ručak, a na stolici Maksov školski duks.',
    chat: [{ name: 'Garrett', text: 'Please tell me someone has a charger.', time: '7:19' }, { name: 'Jonny', text: 'Our production budget is one cable.', time: '7:19' }],
    character: voice('Max', 'We’ve got time. Probably. Could you grab whichever thing I’m about to forget? Also, that toast is yours. The extremely dark one is mine.', 'Imamo vremena. Verovatno. Možeš li da uzmeš ono što ću očigledno zaboraviti? I taj tost je tvoj. Onaj baš taman je moj.'),
    choices: [
      choice('breakfast-pancakes', 'I’ve got the charger. You check the lunch and the keys.', 'Uzeću punjač. Ti proveri ručak i ključeve.', 'Max gives his pocket an alarming pat, then finds the keys. You pack the charger. This is not a dramatic film moment. It may turn out to be the most useful one.', [2, 0, 3], 'Cover the essentials', 'breakfast_charger', 'You will have a charger when the group needs one.'),
      choice('breakfast-toast', 'Can we stop talking for a minute and actually get ready?', 'Možemo li minut da prestanemo da pričamo i stvarno se spremimo?', 'Max raises both hands, finishes breakfast, and checks his bag. There is enough time to walk to the stop. The football lecture is postponed, which feels like a bonus.', [1, 3, 1], 'Buy some breathing room', 'breakfast_focus', 'You reach the stop without making the whole morning a rush.'),
      choice('breakfast-cereal', 'I’ll pack my lunch. What time do we need to be home tonight?', 'Spakovaću ručak. U koliko sati večeras treba da budemo kod kuće?', 'Max checks the note instead of guessing. “Nine fifteen. Text before we leave.” You repeat it back. The film deadline suddenly has a second deadline beside it.', [2, 3, 0], 'Check the agreement', 'breakfast_home', 'The group will need a plan that gets you home by 9:15.'),
    ],
    fact: { title: 'Breakfast depends on the household', text: 'There is no standard breakfast shared by every American family. This kitchen belongs to Max’s fictional household, with its own food and morning habits.', sourceUrl: foodSource },
    word: { term: 'I’ve got it', meaning: 'I will handle it, or I understand what needs to happen.', serbian: 'Ja ću to. / Razumem.', example: 'Can someone bring the charger? I’ve got it.' },
    discussion: { prompt: 'You have three minutes to leave. Tell a partner what you will handle and what you need them to check.', serbian: 'Imate tri minuta do polaska. Reci partneru šta ćeš ti uraditi i šta želiš da on ili ona proveri.' },
    challenge: quiz('“I’ve got the charger. You check the keys.” is mainly a way to…', '„I’ve got the charger. You check the keys.” prvenstveno služi da…', ['Ask what a charger is.', 'Split two tasks between people.', 'Explain that the keys are broken.'], 1, 'Short, clear sentences can divide up a job. “I’ve got…” often means “I’ll take care of…” in this situation.'),
  },
  {
    id: 'bus', narrationKey: 'bus', title: '“Nice timing.”', subtitle: 'Sometimes the sentence is not the whole message.', time: '7:32 AM', period: 'Friday morning', location: 'Bus 24', icon: 'bus', image: 'bus',
    goal: 'Meet Matt without guessing what he means.',
    description: 'The driver opens the door just as you reach the stop. Max pats his pockets for his bus pass, finds it, and makes a face at himself. At the back, Matt shifts his headphones and says, “Nice timing.” You cannot tell whether he is annoyed. Garrett is staring at a worksheet. Jonny has a video of the bus window, which is mostly his own reflection. Matt notices your camera and pulls his hood a little closer.',
    serbian: 'Vozač otvara vrata baš kad stižete na stanicu. Maks tapše po džepovima tražeći pokaznu kartu, pronalazi je i napravi grimasu samom sebi. Pozadi Met pomera slušalice i kaže: „Nice timing.” Ne znaš da li je ljut. Garet gleda u radni list. Džoni snima prozor, ali se uglavnom vidi njegov odraz. Met primećuje tvoju kameru i malo povlači kapuljaču.',
    chat: [{ name: 'Matt', text: 'Please no camera in my face before first period.', time: '7:33' }, { name: 'Jonny', text: 'My reflection has requested a producer credit.', time: '7:34' }],
    character: voice('Matt', 'I meant you made it. Not that you’re late. And I’m fine helping with the film. I just don’t want to be filmed right now.', 'Mislio sam da ste stigli na vreme, ne da kasnite. I hoću da pomognem s filmom. Samo ne želim sada da me snimate.'),
    choices: [
      choice('bus-music', 'Got it. Could we record the bus sounds instead?', 'Razumem. Možemo li umesto toga da snimimo zvukove autobusa?', 'Matt lifts one earcup. He shows you how the turn signal and the doors make a rhythm. You get a morning sound track without pointing the camera at anyone’s face.', [2, 3, 0], 'Listen for a different shot', 'bus_sound', 'Matt contributes an opening sound instead of appearing on camera.'),
      choice('bus-sport', 'No problem. Garrett, want help figuring out that sheet?', 'Nema problema. Garete, treba li ti pomoć da shvatiš taj zadatak?', 'Garrett turns the sheet over. “It was due yesterday. I can fix it today, but practice starts at three thirty.” He does not need a pep talk. He needs time.', [1, 1, 3], 'Notice the other deadline', 'bus_homework', 'You learn why Garrett is distracted before the rest of the group does.'),
      choice('bus-ask', 'Thanks for saying it. I wasn’t sure if “nice timing” was a joke.', 'Hvala što si objasnio. Nije mi bilo jasno da li je „nice timing” šala.', '“Yeah. Text is even worse,” Matt says. You ask what he is listening to. His answer is longer than you expected.', [3, 1, 1], 'Clear up the tone', 'bus_tone', 'You and Matt start by checking meaning instead of guessing it.'),
    ],
    fact: { title: 'The yellow bus is real; this route is ours', text: 'Yellow is a recommended identifying color for U.S. school buses. Many students travel to school in other ways. Bus 24 and its passengers are fictional.', sourceUrl: busSource },
    word: { term: 'I didn’t catch that', meaning: 'I did not hear or understand what you said.', serbian: 'Nisam čuo/čula ili razumeo/razumela.', example: 'I didn’t catch that. Were you joking?' },
    discussion: { prompt: 'Say “nice timing” in two different ways. How could you check what someone meant without starting an argument?', serbian: 'Izgovori „nice timing” na dva različita načina. Kako možeš da proveriš šta je neko mislio, a da ne započneš svađu?' },
    challenge: quiz('You are unsure whether a comment is a joke. Which reply checks the meaning?', 'Nisi siguran/sigurna da li se neko šali. Koji odgovor proverava značenje?', ['Fine. I know exactly what you meant.', 'I will never speak on the bus again.', 'Wait, are you joking, or did I miss something?'], 2, 'A short question lets the other person clarify tone. You do not have to guess from a phrase alone.'),
  },
  {
    id: 'arrival', narrationKey: 'arrival', title: 'The clip nobody approved.', subtitle: 'A joke is different when it becomes the footage.', time: '8:06 AM', period: 'At school', location: 'Ridgeway hallway', icon: 'school', image: 'campus',
    goal: 'Decide what the group does with an awkward clip.',
    description: 'You are trying to open a visitor locker when Jonny shows everyone a clip from the bus. Matt is in the background saying, “This film is going to be a disaster.” A few people laugh. Matt does not. Jonny thought he had a funny opening; Matt thought he was talking to friends. Max says they can sort it out later. The bell is about to ring, and Graham is waiting for the first footage.',
    serbian: 'Pokušavaš da otvoriš ormarić za goste kada Džoni svima pokaže snimak iz autobusa. Met u pozadini kaže: „Ovaj film će biti katastrofa.” Nekoliko ljudi se smeje. Met ne. Džoni misli da ima smešan uvod; Met je mislio da razgovara s prijateljima. Maks kaže da to mogu kasnije da reše. Zvono samo što nije zazvonilo, a Grejem čeka prve snimke.',
    chat: [{ name: 'Graham', text: 'Send usable clips. Emphasis on usable.', time: '8:05' }, { name: 'Matt', text: 'Don’t put that one in the folder.', time: '8:07' }],
    character: voice('Jonny', 'I thought it was funny because we all said this would go wrong. I wasn’t trying to make Matt look stupid. Now what?', 'Mislio sam da je smešno jer smo svi rekli da će nešto poći naopako. Nisam hteo da Met ispadne glup. Šta sad?'),
    choices: [
      choice('arrival-help', 'He said no. Delete this one; we can make a different opening.', 'Rekao je ne. Obriši taj snimak; smislićemo drugi uvod.', 'Jonny deletes it, visibly annoyed for a second. Then he says, “Okay. I should’ve asked.” Matt relaxes. You now need a new opening, but the group has a clear rule.', [3, 2, 0], 'Draw a clear line', 'clip_deleted', 'The unapproved clip is gone; the opening needs to be replaced.'),
      choice('arrival-map', 'Keep the bus-window shot, but remove Matt and his voice.', 'Zadrži kadar prozora autobusa, ali ukloni Meta i njegov glas.', 'Graham checks the crop and mutes the clip before anyone shares it. Matt agrees to that version. Jonny keeps the visual, but not the joke he wanted.', [2, 0, 3], 'Salvage the safe part', 'clip_recut', 'The opening keeps a bus image without using Matt’s private comment.'),
      choice('arrival-team', 'Ask Matt what he’d be happy recording instead.', 'Pitaj Meta šta bi želeo da snimi umesto toga.', 'Matt suggests a deliberately dry line: “Everything is completely under control.” Jonny asks before recording the new take. It is funnier because Matt gets to be in on it.', [1, 3, 1], 'Let him write the joke', 'clip_retake', 'Matt chooses his own opening line and approves the new take.'),
    ],
    fact: { title: 'Useful English can be direct', text: '“I’m not comfortable with that” and “Could we use something else?” help you state a boundary and suggest a next step. This scene is a fictional disagreement, not a rule about a whole culture.', sourceUrl: englishSource },
    word: { term: 'I’m not comfortable with that', meaning: 'I do not agree to this or do not feel okay about it.', serbian: 'To mi ne odgovara. / Ne osećam se prijatno zbog toga.', example: 'I’m not comfortable with that clip being in the film.' },
    discussion: { prompt: 'One person thinks a clip is funny; the person in it disagrees. Suggest a solution that does not require them to laugh along.', serbian: 'Jednoj osobi je snimak smešan, a osobi na snimku nije. Predloži rešenje koje je ne tera da se smeje zajedno sa ostalima.' },
    challenge: quiz('Matt says, “I’m not comfortable with that.” What has he communicated?', 'Met kaže: „I’m not comfortable with that.” Šta je time saopštio?', ['He does not feel okay about the proposed use.', 'He only needs a softer chair.', 'He has approved the clip.'], 0, 'In this conversation, “comfortable” refers to whether a person is okay with a situation, not physical comfort.'),
  },
  {
    id: 'class', narrationKey: 'class', title: 'The work nobody filmed.', subtitle: 'Garrett has a deadline before your deadline.', time: '10:12 AM', period: 'At school', location: 'Room 204', icon: 'book-open', image: 'classroom',
    goal: 'Help the plan fit around Garrett’s schoolwork.',
    description: 'Between classes, Garrett opens the same worksheet again. His teacher has offered a chance to finish it by 3:15. Basketball practice starts fifteen minutes later. Max has already put him down for the afternoon sports footage. Garrett says, “It’s fine,” in the voice people use when it is not fine. Graham taps the film outline: three shots, one honest point of view. There is no extra hour hiding between lunch and the last bell.',
    serbian: 'Između časova Garet ponovo otvara isti radni list. Nastavnik mu je dao priliku da ga završi do 15.15. Košarkaški trening počinje petnaest minuta kasnije. Maks ga je već zadužio za popodnevni sportski snimak. Garet kaže „Sve je u redu” glasom koji govori suprotno. Grejem pokazuje plan filma: tri kadra i jedno iskreno gledište. Između ručka i poslednjeg zvona nema skrivenog dodatnog sata.',
    chat: [{ name: 'Garrett', text: 'Might be late after school. Don’t wait on me.', time: '10:11' }, { name: 'Max', text: 'We kind of need the sports shot though.', time: '10:12' }],
    character: voice('Garrett', 'I get the first question. Then I get stuck and start over. I don’t want you doing it for me. I just need to stop spinning.', 'Prvo pitanje razumem. Onda zapnem i krenem ispočetka. Ne želim da radiš umesto mene. Samo mi treba da prestanem da se vrtim u krug.'),
    choices: [
      choice('class-share', 'Show me where you get stuck. Explain your first step out loud.', 'Pokaži mi gde zapneš. Objasni mi naglas prvi korak.', 'You listen while Garrett explains. He spots the step he skipped and writes his own answer. You agree to spend ten lunch minutes checking the next example, so filming lunch will have to be shorter.', [3, 0, 2], 'Make ten minutes useful', 'homework_partner', 'Garrett keeps ownership of his work; your lunch filming loses ten minutes.'),
      choice('class-question', 'Could you ask your teacher one specific question before lunch?', 'Možeš li pre ručka da postaviš nastavniku jedno konkretno pitanje?', 'Garrett writes down the exact part he does not understand. It is less intimidating than asking for “help with everything.” The film group agrees not to assign him another job until he knows his timing.', [1, 2, 2], 'Get the right help', 'homework_question', 'Garrett asks for clarification; the group keeps his filming slot flexible.'),
      choice('class-partner', 'I’ll tell Max to move your shot. Finish this before taking on more.', 'Reći ću Maksu da pomeri tvoj snimak. Prvo završi ovo pa preuzmi još nešto.', 'Garrett exhales. Max dislikes changing the plan, but Graham points out that it was a plan for a film, not a contract. You will need another afternoon option if Garrett cannot make it.', [1, 3, 1], 'Change the schedule', 'homework_space', 'The film no longer depends on Garrett ignoring his own deadline.'),
    ],
    fact: { title: 'A fictional school’s second chance', text: 'This teacher’s late-work arrangement belongs to the story. Assignment deadlines, retakes and activity requirements vary between real schools and teachers.', sourceUrl: schoolSource },
    word: { term: 'I’m stuck on…', meaning: 'I cannot move forward with a particular part.', serbian: 'Zapeo/zapela sam na…', example: 'I’m stuck on the second question, not the whole worksheet.' },
    discussion: { prompt: 'Ask for help with one specific part of a task. Your partner should ask a question before offering a solution.', serbian: 'Zatraži pomoć za jedan konkretan deo zadatka. Partner prvo treba da postavi pitanje, pa tek onda da predloži rešenje.' },
    challenge: quiz('Which request gives someone the clearest starting point for helping?', 'Koja molba najjasnije pokazuje odakle neko može da počne da pomaže?', ['Nothing makes sense. Do it for me.', 'I’m stuck on question two. Can you explain this step?', 'It’s fine. Please guess what I need.'], 1, 'Naming the part you do not understand helps the other person respond to the actual problem.'),
  },
  {
    id: 'cafeteria', narrationKey: 'cafeteria', title: 'Six seats. Seven opinions.', subtitle: 'The film meeting is eating your lunch break.', time: '12:18 PM', period: 'Lunch', location: 'The cafeteria', icon: 'utensils', image: 'cafeteria',
    goal: 'Get the group to agree on what this film is about.',
    description: 'Graham has saved six seats with exactly one backpack. Max starts pitching a big opening where you explain “what Serbian teenagers think of America.” You have been here less than a day. Matt wants the sound to tell the story. Jonny wants a joke. Garrett wants to eat while his food is warm. Graham closes his notebook: “We can’t shoot five different films.” At the next table, someone has already finished their lunch.',
    serbian: 'Grejem je jednim rancem sačuvao šest mesta. Maks predlaže veliki uvod u kome objašnjavaš „šta srpski tinejdžeri misle o Americi”. Ovde si manje od jednog dana. Met želi da priču ispriča zvuk. Džoni želi šalu. Garet želi da jede dok je hrana topla. Grejem zatvara svesku: „Ne možemo da snimamo pet različitih filmova.” Za susednim stolom neko je već završio ručak.',
    chat: [{ name: 'Jonny', text: 'Can the film just be 60 seconds of us deciding what to film?', time: '12:20' }, { name: 'Graham', text: 'That is currently our strongest concept.', time: '12:20' }],
    character: voice('Graham', 'We need one idea we can actually finish. And you don’t have to speak for all of Serbia. What did this morning feel like to you?', 'Treba nam jedna ideja koju stvarno možemo da završimo. I ne moraš da govoriš u ime cele Srbije. Kako je tebi izgledalo ovo jutro?'),
    choices: [
      choice('lunch-new', 'Honestly? A lot of plans, and everyone trying to keep up.', 'Iskreno? Mnogo planova, a svi pokušavaju da ih stignu.', 'Graham writes “keeping up” at the top of the page. Max looks slightly called out, then admits it fits. The film will show the messy parts between the impressive-looking ones.', [3, 2, 0], 'Name what you noticed', 'film_messy', 'The rough moments become the subject instead of mistakes to hide.'),
      choice('lunch-friends', 'Let each of us pick one thing the others wouldn’t notice.', 'Neka svako izabere jednu stvar koju ostali ne bi primetili.', 'Matt chooses a sound, Garrett chooses the work before practice, and Jonny suddenly has a serious idea. Graham gives each contribution a few seconds. Max will have to share the screen.', [1, 3, 1], 'Make room for six views', 'film_shared', 'Everyone gets a small, specific contribution rather than one person narrating the group.'),
      choice('lunch-swap', 'Make it a comparison of two normal school mornings. No big claims.', 'Uporedimo dva obična školska jutra. Bez velikih zaključaka.', 'You describe something from your own school day. The group finds a similar moment here and one real difference. You correct Max when he tries to turn your example into “everyone in Serbia.”', [2, 1, 2], 'Keep it personal', 'film_compare', 'The comparison uses your experience, not a claim about an entire country.'),
    ],
    fact: { title: 'Your example is enough', text: 'A useful cultural conversation can compare personal experiences without treating either person as the representative of a whole country.', sourceUrl: conversationSource },
    word: { term: 'To be fair…', meaning: 'Introducing another point that should be considered.', serbian: 'Doduše… / Da budemo pošteni…', example: 'To be fair, we did change the plan three times.' },
    discussion: { prompt: 'Your group has five ideas and one minute of screen time. Pitch one idea, then explain what you would leave out.', serbian: 'Vaša grupa ima pet ideja i jedan minut filma. Predloži jednu ideju, pa objasni šta bi izostavio/izostavila.' },
    challenge: quiz('“To be fair, Max did get everyone together” adds…', '„To be fair, Max did get everyone together” dodaje…', ['A claim that everything Max did was right.', 'An instruction to stop discussing the plan.', 'Another point to consider, even if you disagree.'], 2, '“To be fair” can introduce a balancing point. You can recognize something useful without agreeing with the whole plan.'),
  },
  {
    id: 'clubs', narrationKey: 'clubs', title: 'Pick the part you’ll actually make.', subtitle: 'Three routes. The same deadline.', time: '2:52 PM', period: 'After school', location: 'The activities corridor', icon: 'sparkles', image: 'clubs',
    goal: 'Choose the afternoon sequence that will appear in your film.',
    description: 'The last bell goes, and the group immediately splits in three directions. Garrett needs to hand in his work before basketball. Graham has the art room for forty minutes. Jonny can use the game club’s computers, and Matt has offered to help with sound. Max is collecting the morning footage. You cannot do all three. Wherever you go, that contribution becomes the middle of the film. Graham needs your files by 5:00.',
    serbian: 'Poslednje zvono se oglasi, a grupa se odmah razilazi u tri pravca. Garet mora da preda rad pre košarke. Grejem može da koristi kabinet likovnog još četrdeset minuta. Džoni ima pristup računarima kluba za igre, a Met se ponudio da pomogne sa zvukom. Maks prikuplja jutarnje snimke. Ne možeš na sva tri mesta. Ono što izabereš postaće sredina filma. Grejemu trebaju materijali do 17.00.',
    chat: [{ name: 'Graham', text: 'Pick one route. Please do not promise all three.', time: '2:52' }, { name: 'Max', text: 'That feels aimed at me.', time: '2:53' }, { name: 'Graham', text: 'Observant.', time: '2:53' }],
    character: voice('Max', 'Sports, art room, or game club. You choose. I’ll handle the morning clips. Yes, I checked the deadline. You can stop looking at me like that.', 'Sport, kabinet likovnog ili klub za igre. Ti biraš. Ja ću srediti jutarnje snimke. Da, proverio sam rok. Ne morate više tako da me gledate.'),
    choices: [
      choice('club-sports', 'I’m going with Garrett. Show the work before the game.', 'Idem s Garetom. Pokazaćemo rad pre utakmice.', 'Garrett checks the time and nods. Your sequence will follow the gap between a classroom desk and a gym floor. The difficult part is catching up with both.', [3, 2, 0], 'The sports route', 'club_sports', 'Your film gets a sequence about effort before anyone cheers.'),
      choice('club-art', 'I’ll help Graham turn the day into something visual.', 'Pomoći ću Grejemu da naš dan pretvori u nešto vizuelno.', 'Graham hands you a folder of paper scraps. He has an idea for a stop-motion title. It looks great in his head and has a worrying number of moving parts.', [1, 1, 3], 'The art route', 'club_art', 'Your film gets handmade titles and a visual record of the changed plans.'),
      choice('club-games', 'I’ll join Jonny and Matt. Let’s make the morning a level.', 'Pridružiću se Džoniju i Metu. Pretvorimo jutro u nivo igre.', 'Jonny opens an original pixel-art project. Matt pulls out a recorder. A rushed morning, rebuilt as a tiny game, is either a very good idea or a lot of work. Probably both.', [2, 0, 3], 'The game route', 'club_games', 'Your film gets an original game sequence built from the group’s morning.'),
    ],
    fact: { title: 'After school does not look the same everywhere', text: 'These activities are part of Ridgeway’s fictional timetable. Real schools and communities differ in their clubs, facilities, schedules and costs.', sourceUrl: schoolSource },
    word: { term: 'Count me in', meaning: 'I want to take part.', serbian: 'Računajte na mene.', example: 'You need someone for the game sequence? Count me in.' },
    discussion: { prompt: 'Choose a job you would really want on this film. Explain one thing you can offer and one thing you would need help with.', serbian: 'Izaberi posao koji bi stvarno želeo/želela na ovom filmu. Objasni šta možeš da doprineseš i oko čega bi ti trebala pomoć.' },
  },
  {
    id: 'afterschool', narrationKey: 'afterschool', title: 'The part where you make something.', subtitle: 'Your afternoon route.', time: '3:38 PM', period: 'After school', location: 'Your chosen route', icon: 'zap', image: 'afterschool',
    goal: 'Bring back one finished sequence, not three unfinished ideas.',
    description: 'The group chat is quieter now because people are actually doing the work. Graham has made a folder for your sequence. The clock keeps moving whether the idea is ready or not. There is time to try one approach, change it if you need to, and send something usable. Your afternoon choice determines who is beside you, what goes wrong, and what you bring back to the film.',
    serbian: 'Grupa je sada tiša jer ljudi stvarno rade. Grejem je napravio folder za tvoju sekvencu. Vreme prolazi bez obzira na to da li je ideja spremna. Ima vremena da probaš jedan pristup, promeniš ga ako treba i pošalješ nešto upotrebljivo. Tvoj popodnevni izbor određuje ko je pored tebe, šta će zapeti i šta ćeš doneti u film.',
    chat: [{ name: 'Graham', text: 'Send the good enough version before the perfect version becomes late.', time: '3:38' }],
    character: voice('Graham', 'Pick the version we can finish. We can make it better in the edit, but I need something real to work with.', 'Izaberi verziju koju možemo da završimo. U montaži je možemo poboljšati, ali treba mi nešto konkretno s čim mogu da radim.'),
    choices: [
      choice('after-try', 'Let’s get one complete take before changing the plan.', 'Hajde da snimimo jedan ceo pokušaj pre nego što menjamo plan.', 'You commit to the current idea and get a usable version. It takes most of the available time, so the extra details have to go.', [3, 0, 2], 'Finish a take', 'after_try', 'The main idea survives; the extras are cut.'),
      choice('after-partner', 'Split the job with me. We’ll check it together at the end.', 'Podeli posao sa mnom. Na kraju ćemo zajedno proveriti.', 'Two people work on different parts, then compare them. There are a few seams to fix, but the work moves faster.', [1, 3, 1], 'Share the job', 'after_partner', 'The sequence has two voices and room for a final check.'),
      choice('after-idea', 'The problem is part of our day. Put that in the film.', 'I ovaj problem je deo našeg dana. Stavimo ga u film.', 'You stop trying to hide the difficult bit. The sequence changes shape and becomes more specific to this particular Friday.', [2, 0, 3], 'Use what really happened', 'after_idea', 'The film includes the changed plan instead of disguising it.'),
    ],
    fact: { title: 'Making a suggestion', text: '“What if we…?” lets you offer an alternative. Giving a reason makes it easier for someone else to respond to the idea, not just the disagreement.', sourceUrl: englishSource },
    word: { term: 'What if we…?', meaning: 'Introducing an idea for the group to consider.', serbian: 'A šta ako mi…? / A da…?', example: 'What if we used the unfinished version as the opening?' },
    discussion: { prompt: 'Your plan is taking too long. Suggest a smaller version and explain what you would keep.', serbian: 'Vaš plan traje predugo. Predloži manju verziju i objasni šta bi zadržao/zadržala.' },
  },
  {
    id: 'diner', narrationKey: 'diner', title: 'Who ordered the extra fries?', subtitle: '“Let’s just split it” is not the whole conversation.', time: '5:12 PM', period: 'Friday evening', location: 'The Corner Diner', icon: 'utensils-crossed', image: 'diner',
    goal: 'Order within your budget and make the shared costs clear.',
    description: 'The six of you squeeze into a booth while Graham checks the footage on his phone. You have twelve dollars to spend. Max orders fries “for the table” before asking the table. Matt looks at the menu, then at the money in his hand. Jonny says they can just split everything. Matt’s quiet “I only wanted a sandwich” lands awkwardly between the ketchup and a phone that has finally reached one percent.',
    serbian: 'Vas šestoro se smešta u separe dok Grejem proverava snimke na telefonu. Na raspolaganju imaš dvanaest dolara. Maks naručuje pomfrit „za sve” pre nego što ikoga pita. Met pogleda jelovnik, pa novac u ruci. Džoni kaže da sve možete jednako da podelite. Metovo tiho „Hteo sam samo sendvič” neprijatno ostaje da visi između kečapa i telefona koji je konačno pao na jedan procenat.',
    chat: [{ name: 'Graham', text: 'Footage received. The film now exists in pieces.', time: '5:10' }, { name: 'Max', text: 'Does the diner have an outlet', time: '5:13' }],
    character: voice('Matt', 'Can we do separate checks? I brought enough for what I ordered. I’m not trying to make it a whole thing.', 'Možemo li odvojene račune? Poneo sam dovoljno za ono što sam naručio. Ne pokušavam da pravim problem od toga.'),
    choices: [
      choice('order-grilled', 'Separate checks works. My sandwich and water, please.', 'Odvojeni računi su u redu. Za mene sendvič i voda, molim.', 'You say it before the silence gets longer. Max puts the shared fries on his own order. He admits he should have checked first. Matt orders without having to explain his money to the table.', [3, 0, 2], 'Make the request', 'bill_separate', 'Everyone pays for their own order; Max covers the fries he ordered.'),
      choice('order-veggie', 'Who actually wants the fries? Those people can share that part.', 'Ko stvarno želi pomfrit? Samo ti ljudi mogu da podele taj deo.', 'Max and Jonny volunteer. They agree to split the six-dollar side between them. The rest of the food stays separate. It is a little more arithmetic and a much clearer agreement.', [1, 1, 3], 'Split the shared part', 'bill_agreed', 'Only people who agree to share the fries pay for them.'),
      choice('order-pancakes', 'I’ve got twelve total. I need to check my order before adding anything.', 'Ukupno imam dvanaest dolara. Moram da proverim porudžbinu pre nego što dodam još nešto.', 'You put your own limit into words. Graham says, “Same idea here.” Max cancels the extra side before it is prepared. The meal gets smaller; the awkwardness does too.', [2, 0, 3], 'Name your budget', 'bill_budget', 'The group drops the extra order instead of assuming everyone can add more.'),
    ],
    fact: { title: 'The budget belongs to this exercise', text: 'The menu and prices are invented. The game uses full, all-in totals so the math is clear. Real restaurant prices and billing arrangements vary.', sourceUrl: foodSource },
    word: { term: 'Separate checks, please', meaning: 'A request for each person’s order to be billed separately.', serbian: 'Odvojeni računi, molim.', example: 'Could we have separate checks, please?' },
    discussion: { prompt: 'Role-play ordering as a group. Agree on any shared item before anyone orders it.', serbian: 'Odglumite grupno poručivanje. Dogovorite se o zajedničkim jelima pre nego što ih neko naruči.' },
    challenge: { type: 'budget', question: 'Your $12 game budget pays for an $8 meal and a $2 juice. How much remains?', serbian: 'Od svojih 12 dolara platiš obrok od 8 i sok od 2 dolara. Koliko ti ostaje?', options: ['$2', '$4', '$6'], answer: 0, explanation: '8 + 2 = 10, leaving $2. The fictional menu uses full totals; a shared order still needs everyone’s agreement.' },
  },
  {
    id: 'stadium', narrationKey: 'stadium', title: 'Everyone came for a different reason.', subtitle: 'The final shot has to hold six different Fridays.', time: '6:46 PM', period: 'Friday night', location: 'Ridgeway field', icon: 'trophy', image: 'stadium',
    goal: 'Choose what the film notices at the game.',
    description: 'The football game is already loud. Garrett knows when to stand up; you follow half a second late. Max waves at people between plays. Matt is listening to the band through one uncovered ear. Jonny is asking whether the snack stand takes exact change. Graham has forty-eight seconds of film and a blank ending. The scoreboard is easy to film. Explaining why all six of you came here is harder.',
    serbian: 'Na fudbalskoj utakmici je već bučno. Garet zna kada treba ustati; ti ustaješ pola sekunde kasnije. Maks maše poznanicima između akcija. Met jednim uhom sluša školski bend. Džoni pita da li na kiosku mora da plati tačnim iznosom. Grejem ima četrdeset osam sekundi filma i prazan završetak. Semafor je lako snimiti. Teže je objasniti zašto ste vas šestoro došli ovde.',
    chat: [{ name: 'Graham', text: '48 seconds. Need an ending, not a second movie.', time: '6:47' }, { name: 'Jonny', text: 'The snack queue is a feature film.', time: '6:48' }],
    character: voice('Garrett', 'Touchdown’s six. The extra point comes after. But we don’t have to make the ending about the score. Half of you aren’t even watching it.', 'Tačdaun vredi šest. Dodatni poen dolazi posle. Ali završetak ne mora da bude o rezultatu. Polovina vas ga ni ne prati.'),
    choices: [
      choice('stadium-cheer', 'Film us reacting to the same play. Including me being confused.', 'Snimimo kako reagujemo na istu akciju. I mene dok sam zbunjen/zbunjena.', 'Everyone agrees to a short shot. Garrett cheers, you ask what happened, and Matt laughs at the timing. It shows the same moment landing differently for different people.', [1, 1, 3], 'One play, six reactions', 'ending_reactions', 'The final image is your group experiencing the game differently.'),
      choice('stadium-music', 'Matt, use the sounds you’ve been collecting. We’ll find the pictures.', 'Mete, iskoristi zvukove koje skupljaš. Mi ćemo pronaći slike.', 'Matt puts the bus doors, locker click and crowd together with a short rhythm he made himself. The film starts to sound like one day instead of several disconnected clips.', [1, 3, 1], 'Let the sound lead', 'ending_sound', 'Matt’s original sound sequence links the morning to the field.'),
      choice('stadium-photo', 'Ask each person: what nearly didn’t make it into your Friday?', 'Pitajmo svakoga šta zamalo nije stiglo da uradi danas.', 'Garrett says, “My homework.” Jonny says, “Being taken seriously.” Max pauses before admitting, “Actually asking people.” Graham gets six very short answers and a better ending than the scoreboard.', [3, 0, 2], 'Ask the better question', 'ending_honest', 'The film closes with what each person was really dealing with.'),
    ],
    fact: { title: 'Six points, then a separate attempt', text: 'An American-football touchdown is worth six points. The extra-point attempt follows it. Ridgeway’s team, game and schedule are fictional.', sourceUrl: footballSource },
    word: { term: 'I’m here for…', meaning: 'Explaining what brought you or what you are interested in.', serbian: 'Došao/došla sam zbog…', example: 'I’m here for the band. Garrett’s here for the game.' },
    discussion: { prompt: 'You and a friend like different parts of the same event. Explain yours without saying theirs is boring.', serbian: 'Ti i prijatelj volite različite delove istog događaja. Objasni šta ti voliš, a da ne kažeš da je njihov izbor dosadan.' },
    challenge: quiz('A touchdown changes the score by how many points, before any extra-point attempt?', 'Za koliko poena tačdaun menja rezultat, pre pokušaja za dodatni poen?', ['3', '6', '7'], 1, 'The touchdown itself is six points. A successful extra-point kick would add one afterward.'),
  },
  {
    id: 'holidays', narrationKey: 'holidays', title: 'The message without a tone of voice.', subtitle: 'Eighteen minutes to the deadline.', time: '8:42 PM', period: 'After the game', location: 'Outside the field', icon: 'message-circle', image: 'holidays',
    goal: 'Resolve the last disagreement and keep the plan for getting home.',
    description: 'Outside the field, Graham sends the rough cut. Jonny watches it twice, then types, “Cool. Guess I’m just the comic relief.” Matt thinks he is joking again. He is not. Max wants one more take; Graham wants to export. Your host family expects you home by 9:15 and wants a message before you leave. The film is due at nine. Nobody is shouting, but everyone has started speaking a little faster.',
    serbian: 'Ispred terena Grejem šalje grubu verziju filma. Džoni je pogleda dvaput, pa napiše: „Super. Znači ja samo služim da zasmejavam.” Met misli da se opet šali. Ovog puta ne. Maks želi još jedno snimanje; Grejem želi da završi izvoz fajla. Porodica kod koje boraviš očekuje te do 21.15 i želi poruku pre polaska. Film treba predati u devet. Niko ne viče, ali svi pričaju malo brže.',
    chat: [{ name: 'Graham', text: 'Rough cut. Please watch before commenting.', time: '8:40' }, { name: 'Jonny', text: 'Cool. Guess I’m just the comic relief.', time: '8:42' }, { name: 'Matt', text: 'Wait. Are you actually upset?', time: '8:42' }],
    character: voice('Jonny', 'I know I joke around. I also worked on this. I don’t need more screen time. I just want something besides the jokes to count.', 'Znam da se šalim. Ali i ja sam radio na ovome. Ne treba mi više vremena na ekranu. Samo želim da se računa i nešto osim mojih šala.'),
    choices: [
      choice('holiday-ask', 'Then say what you want people to notice. We can fix one thing.', 'Reci šta želiš da ljudi primete. Možemo da promenimo jednu stvar.', 'Jonny points to a part he helped build. Graham restores two seconds and adds the right credit. Matt says, “Sorry. I read that wrong.” You message home, leave on time, and let Graham export on the way back.', [0, 2, 3], 'Ask, then repair', 'resolution_credit', 'Jonny’s specific contribution is recognized instead of dismissed as another joke.'),
      choice('holiday-share', 'We didn’t check the cut with everyone. One change each, then we send it.', 'Nismo proverili montažu sa svima. Po jedna izmena, pa šaljemo.', 'Graham makes the rule strict: one small change, no new footage. Max gives up his extra take. Jonny gets a serious moment kept in. You message home before the group splits up.', [3, 2, 0], 'Share the final say', 'resolution_review', 'Everyone gets one concrete edit, at the cost of dropping extra polish.'),
      choice('holiday-help', 'I’m texting home now. We can finish this version without another shoot.', 'Sada ću se javiti kući. Možemo da završimo ovu verziju bez novog snimanja.', 'You put the two deadlines out loud. Jonny asks for his contribution in the credits; Graham agrees. Max finally says, “No more takes.” You leave with a workable film and a plan your host family actually knows.', [1, 3, 1], 'Hold the boundary', 'resolution_home', 'The group fixes the credit and stops adding work that would make you late.'),
    ],
    fact: { title: 'Check what a message means', text: 'Written messages leave out a speaker’s voice. In this story, asking “Are you actually upset?” gives Jonny a chance to explain instead of letting the group guess.', sourceUrl: conversationSource },
    word: { term: 'My bad', meaning: 'An informal way to admit a mistake; it may need a more specific apology.', serbian: 'Moja greška.', example: 'My bad. I thought you were joking. I should have asked.' },
    discussion: { prompt: 'Give an apology that names the mistake and one action you will take. Avoid “sorry you felt that way.”', serbian: 'Izvini se tako da kažeš koju si grešku napravio/napravila i šta ćeš konkretno uraditi. Izbegni „žao mi je što se tako osećaš”.' },
    challenge: quiz('Which apology takes responsibility and offers a repair?', 'Koje izvinjenje preuzima odgovornost i nudi način da se greška popravi?', ['Sorry you can’t take a joke.', 'It wasn’t a big deal, so forget it.', 'My bad. I left out your work. Let’s add it to the credits.'], 2, 'The last reply names the speaker’s mistake and a specific fix. It does not tell the other person how they should feel.'),
  },
  {
    id: 'reflection', narrationKey: 'reflection', title: 'Saturday. 7:08.', subtitle: 'Twenty-four hours later, the chat sounds different.', time: '7:08 AM', period: 'Saturday morning', location: 'Max’s spare room', icon: 'moon', image: 'night',
    goal: 'Choose the message you send after seeing the finished film.',
    description: 'The room is the same. Your phone is properly charged. In the chat, Graham’s upload receipt says 8:58 PM. You made it home at 9:09, and nobody needed an invented excuse. The finished film lasts exactly sixty seconds. You can still see the changed plan and people who do not all like the same things. Max has sent a new message: “Breakfast in ten. No project attached.” Under it, five people are waiting for your reaction.',
    serbian: 'Soba je ista. Telefon je sada napunjen. Grejemova potvrda u grupi kaže da je film poslat u 20.58. Kući ste stigli u 21.09 i nikome nije trebao izmišljeni izgovor. Gotov film traje tačno šezdeset sekundi. U njemu se i dalje vide promenjen plan i ljudi koji ne vole svi iste stvari. Maks je poslao novu poruku: „Doručak za deset minuta. Bez dodatnog projekta.” Pet ljudi čeka tvoju reakciju.',
    chat: [{ name: 'Graham', text: 'Submitted 8:58. I am never looking at a timeline again. Until Monday.', time: '8:59 PM' }, { name: 'Garrett', text: 'Worksheet submitted too. Since apparently we’re posting receipts.', time: '9:03 PM' }, { name: 'Max', text: 'Breakfast in ten. No project attached.', time: '7:08 AM' }],
    character: voice('Max', 'Be honest. Was that anything like you expected? Also, next time I say “small project,” you’re allowed to ask how small.', 'Iskreno, da li je išta bilo onako kako si očekivao/očekivala? I sledeći put kad kažem „mali projekat”, slobodno pitaj koliko mali.'),
    choices: [
      choice('reflect-bold', 'I’m glad I said what I meant. Even when it got awkward.', 'Drago mi je što sam rekao/rekla šta mislim, čak i kad je bilo neprijatno.', 'Max replies, “Yeah. I needed that.” The next message is a photo of two pieces of toast. Neither one is burned. Apparently people can learn overnight.', [3, 1, 1], 'Say the honest thing', 'reflect_bold', 'You leave the group with clearer expectations, not just a finished file.'),
      choice('reflect-connect', 'The film works because we stopped treating everyone like the same person.', 'Film uspeva zato što smo prestali da se prema svima ponašamo kao da smo isti.', 'Matt sends a simple “exactly.” Jonny adds, “Some of us are very expensive specialists.” Graham replies with his corrected credit. This time everyone knows what the joke means.', [1, 3, 1], 'Notice the people', 'reflect_connect', 'The final conversation recognizes what each person actually contributed.'),
      choice('reflect-curious', 'Next time, you come to my school. I’m choosing the assignment.', 'Sledeći put vi dolazite u moju školu. Ja biram zadatak.', 'Garrett asks what a normal Friday at your school looks like. You start typing a real answer, not a speech about a whole country. Max changes the chat name to “Your Friday next.”', [1, 1, 3], 'Turn the exchange around', 'reflect_curious', 'The story ends with a real question about your life at home.'),
    ],
    fact: { title: 'The phrases outlast the fiction', text: 'The film, messages and deadlines are invented. Asking for clarification, making a request, explaining a limit and repairing a misunderstanding are useful beyond this story.', sourceUrl: englishSource },
    word: { term: 'Keep me posted', meaning: 'Let me know when there is news or progress.', serbian: 'Javljaj mi kako napreduje. / Obaveštavaj me.', example: 'Keep me posted about your next film.' },
    discussion: { prompt: 'Which moment felt most believable? Describe a different choice you might make if you replayed the day.', serbian: 'Koji trenutak ti je delovao najrealnije? Opiši drugačiji izbor koji bi možda napravio/napravila kada bi ponovio/ponovila dan.' },
  },
];

export const CLUB_VARIANTS = {
  sports: {
    narrationKey: 'club-sport', title: 'Before the highlight reel.', subtitle: 'Your sports route.', location: 'The gym entrance',
    goal: 'Show Garrett’s effort without turning his worry into entertainment.',
    description: 'Garrett makes the schoolwork deadline, then reaches the gym with his bag half open. He wanted your sequence to start with a clean shot. His first three attempts miss. Max messages, “Need something impressive.” Garrett reads it and takes another shot too quickly. The ball hits the rim. There are eighteen minutes before you need to leave. You have plenty of footage of someone trying and none of the effortless version he imagined.',
    serbian: 'Garet predaje rad na vreme, pa stiže u salu s poluotvorenim rancem. Želeo je da sekvenca počne sigurnim pogotkom. Prva tri pokušaja promašuje. Maks šalje: „Treba nam nešto impresivno.” Garet to pročita i prebrzo ponovo šutira. Lopta pogađa obruč. Imate osamnaest minuta do polaska. Imaš dosta snimaka nekoga ko pokušava, a nijedan na kome sve izgleda lako, kako je Garet zamišljao.',
    chat: [{ name: 'Max', text: 'Need something impressive for the middle.', time: '3:39' }, { name: 'Graham', text: 'Need something honest. Preferably before five.', time: '3:40' }],
    character: voice('Garrett', 'I know I can make this shot. I just hate looking like I can’t. Can we do one more before deciding?', 'Znam da mogu da pogodim ovaj šut. Samo mrzim da izgleda kao da ne mogu. Možemo li još jednom pre nego što odlučimo?'),
    choices: [
      choice('after-try', 'One more full take. Then we use what we have.', 'Još jedan ceo pokušaj. Posle koristimo ono što imamo.', 'Garrett slows down and makes the shot. You keep the breath before it, not only the basket. There is no time for the extra angles, but the take shows that the calm part took work.', [3, 0, 2], 'One final attempt', 'after_try', 'The sports sequence includes a made shot and the preparation before it.'),
      choice('after-partner', 'You choose the clips with me. We don’t need to hide every miss.', 'Hajde zajedno da izaberemo kadrove. Ne moramo da sakrijemo svaki promašaj.', 'Garrett picks a miss, a reset and a better attempt. He approves the short sequence before you send it. It looks like practice because it is practice.', [1, 3, 1], 'Let him choose his story', 'after_partner', 'Garrett chooses a practice sequence that includes an imperfect attempt.'),
      choice('after-idea', 'Start with the worksheet, then the shoes on the gym floor. That’s your Friday.', 'Počni radnim listom, pa patikama na podu sale. To je tvoj petak.', 'Garrett thinks, then nods. You film the closed notebook, the change of shoes and the first bounce. His spoken line is simple: “There was a whole day before this.”', [2, 0, 3], 'Show what came before', 'after_idea', 'The sequence connects schoolwork to sport instead of depending on a perfect shot.'),
    ],
    word: { term: 'Give me a second', meaning: 'Ask for a short amount of time before continuing.', serbian: 'Daj mi trenutak.', example: 'Give me a second. I want to try that again.' },
    challenge: quiz('Garrett says, “Give me a second.” What does he usually want here?', 'Garet kaže: „Give me a second.” Šta ovde obično traži?', ['A brief moment to get ready.', 'Exactly one more person.', 'The second item on a menu.'], 0, '“A second” often means a short moment, not an exact one-second measurement.'),
  },
  art: {
    narrationKey: 'club-art', title: 'The title that ate the afternoon.', subtitle: 'Your art route.', location: 'The art room',
    goal: 'Help Graham finish a visual idea before perfection eats the deadline.',
    description: 'Graham has cut the words “Our Friday” from colored paper. The letters are supposed to move across a sketch of the school. One keeps falling over. The cleaner shakes a bag near the door: the room closes in twenty minutes. Graham redraws the corner of a bus nobody will see for more than a second. You point at the clock. He says, “I know,” and reaches for a smaller pen.',
    serbian: 'Grejem je od papira u boji isekao reči „Our Friday”. Slova treba da se kreću preko crteža škole. Jedno stalno pada. Kod vrata se čuje kesa za čišćenje: prostorija se zatvara za dvadeset minuta. Grejem ponovo crta ugao autobusa koji niko neće videti duže od sekunde. Pokažeš na sat. On kaže „Znam” i uzima tanju olovku.',
    chat: [{ name: 'Matt', text: 'I can make a sound for the letters falling over.', time: '3:39' }, { name: 'Graham', text: 'They are not supposed to fall over.', time: '3:39' }],
    character: voice('Graham', 'If we rush it, it’ll look rushed. I know that sounds obvious. I just want one part of this thing to look the way I pictured it.', 'Ako požurimo, videće se da smo žurili. Znam da to zvuči očigledno. Samo želim da bar jedan deo izgleda onako kako sam ga zamislio.'),
    choices: [
      choice('after-try', 'Do one complete take now. No new details until it’s done.', 'Snimimo sada jedan ceo pokušaj. Bez novih detalja dok ga ne završimo.', 'The letters wobble but stay upright. Graham watches the whole take, then leaves the tiny bus alone. You send a complete handmade title with a few uneven edges.', [3, 0, 2], 'Finish before refining', 'after_try', 'The film gets a finished paper title, with its handmade edges visible.'),
      choice('after-partner', 'I’ll move the letters; you shoot. We have time for one careful pass.', 'Ja ću pomerati slova, ti snimaj. Imamo vremena za jedan pažljiv pokušaj.', 'You agree on each movement before shooting. Graham stops doing both jobs at once. The sequence is cleaner, and he actually has time to help pack up.', [1, 3, 1], 'Split the careful work', 'after_partner', 'The title becomes a joint stop-motion sequence instead of a one-person job.'),
      choice('after-idea', 'Use the crossed-out plans as the background. That’s what today looked like.', 'Iskoristi precrtane planove kao pozadinu. Tako nam je danas izgledao dan.', 'Graham puts the rejected notes under the letters. They turn into a map of changed plans. The falling letter stays in the final take, and this time he laughs when it drops.', [2, 0, 3], 'Make the revisions the art', 'after_idea', 'The film’s title grows from crossed-out plans and one deliberately imperfect letter.'),
    ],
    word: { term: 'Good enough for now', meaning: 'Ready to use at this stage, even if it could improve later.', serbian: 'Za sada dovoljno dobro.', example: 'This cut is good enough for now. Let’s check the ending.' },
    challenge: quiz('“Good enough for now” means…', '„Good enough for now” znači…', ['Nobody should ever improve it.', 'It works at this stage; more polishing can wait.', 'It must be thrown away immediately.'], 1, 'The phrase separates what is needed now from improvements that can wait.'),
  },
  games: {
    narrationKey: 'club-games', title: 'The joke that needed an edit.', subtitle: 'Your game route.', location: 'The game club',
    goal: 'Turn the morning into a game without making a friend the punchline.',
    description: 'Jonny has built an original pixel bus, a tiny backpack and a battery meter that falls much too fast. Matt taps out a rhythm on the desk for the sound track. The first draft ends with a character named “Useless Teammate” missing the bus. Matt stops tapping. Jonny says it is just a joke, then notices nobody is laughing. The good idea is still there. The target of the joke needs work.',
    serbian: 'Džoni je napravio originalni pikselasti autobus, mali ranac i bateriju koja se prazni prebrzo. Met kucka ritam po stolu za zvučnu podlogu. Prva verzija se završava likom „Beskorisni saigrač” koji propušta autobus. Met prestaje da kucka. Džoni kaže da je samo šala, a onda primeti da se niko ne smeje. Dobra ideja je i dalje tu. Samo treba promeniti kome je šala upućena.',
    chat: [{ name: 'Jonny', text: 'The battery is now the final boss.', time: '3:40' }, { name: 'Matt', text: 'That part is funny. Keep that part.', time: '3:40' }],
    character: voice('Jonny', 'Okay, the teammate bit isn’t working. I don’t want a lecture. I want a better ending. What would actually make you laugh?', 'Dobro, deo sa saigračem ne radi. Ne treba mi predavanje, nego bolji završetak. Šta bi te stvarno nasmejalo?'),
    choices: [
      choice('after-try', 'Make the dying battery the enemy. Nobody has to be the loser.', 'Neka prazna baterija bude neprijatelj. Niko od nas ne mora da bude gubitnik.', 'Jonny renames the final boss “1%.” The team wins by finding the charger, not leaving someone behind. Matt makes a ridiculous victory sound with a pencil and a cup.', [3, 0, 2], 'Aim the joke at the problem', 'after_try', 'The pixel sequence becomes a battle against the phone battery.'),
      choice('after-partner', 'Matt does the sound, you do the screen. I’ll test it without being told the joke.', 'Met neka radi zvuk, ti sliku. Ja ću testirati bez objašnjenja šale.', 'You miss the first visual cue, so Jonny changes it. Matt makes the sound clearer. The new ending works without a label insulting anyone.', [1, 3, 1], 'Build, then actually test', 'after_partner', 'The final game sequence is tested by someone who did not design it.'),
      choice('after-idea', 'Let the players disagree, then solve it with one shared button.', 'Neka se igrači posvađaju, pa reše problem jednim zajedničkim dugmetom.', 'Jonny turns the argument into the mechanic: two characters must agree before the bus moves. “Subtle,” Matt says. This time the joke is about the whole group, and everyone gets a say.', [2, 0, 3], 'Turn the argument into the mechanic', 'after_idea', 'The pixel story mirrors the group learning to decide together.'),
    ],
    word: { term: 'Fair point', meaning: 'Acknowledging that someone has made a reasonable argument.', serbian: 'Imaš pravo. / Dobar argument.', example: 'The joke needs a different target. Fair point.' },
    challenge: quiz('“Fair point” tells someone…', 'Izraz „Fair point” nekome govori da…', ['The discussion has no meaning.', 'You agree with everything they have ever said.', 'Their particular argument is reasonable.'], 2, 'You can acknowledge a useful point without agreeing to every idea. It often makes the next part of a discussion easier.'),
  },
};

export function getSceneVariant(scene, flags = []) {
  const has = flag => flags instanceof Set ? flags.has(flag) : Array.isArray(flags) ? flags.includes(flag) : Boolean(flags?.[flag]);
  if (scene.id !== 'afterschool') return scene;
  const club = ['sports', 'art', 'games'].find(key => has('club_' + key));
  return club ? { ...scene, ...CLUB_VARIANTS[club] } : scene;
}

export const CALLBACKS = {
  intro_plan: { sceneId: 'cafeteria', reply: 'Your three-shot plan from the bedroom is still on Max’s phone. Graham points to it: “We already agreed to keep this small.”' },
  intro_boundary: { sceneId: 'clubs', reply: 'This time Max asks where you want to go before assigning you a job. It is a small change, and you notice it.' },
  intro_perspective: { sceneId: 'cafeteria', reply: 'You told Max this would not be a tourist ad. Now you have to explain what your own point of view actually is.' },
  breakfast_charger: { sceneId: 'diner', reply: 'You pull the charger out of your bag. Max looks at it as if you have just produced emergency medical equipment.' },
  breakfast_focus: { sceneId: 'holidays', reply: 'Getting out of the kitchen worked better when everyone stopped talking and checked the time. You are looking at a similar problem now.' },
  breakfast_home: { sceneId: 'holidays', reply: 'The 9:15 agreement is not new to you. You checked it over breakfast; now it has to stay part of the plan.' },
  bus_sound: { sceneId: 'stadium', reply: 'Matt still has the turn-signal rhythm you recorded instead of filming his face. It could connect the bus to the crowd tonight.' },
  bus_homework: { sceneId: 'class', reply: 'You saw this worksheet on the bus. Garrett has been carrying the same problem through the morning.' },
  bus_tone: { sceneId: 'holidays', reply: 'On the bus, you checked whether Matt was joking. Jonny’s message needs the same kind of question now.' },
  clip_deleted: { sceneId: 'reflection', reply: 'The bus clip Matt did not want is absent. You can see the replacement opening, and you remember why it had to change.' },
  clip_recut: { sceneId: 'reflection', reply: 'The opening uses the bus window without Matt’s private comment. The edit kept the image and respected his answer.' },
  clip_retake: { sceneId: 'reflection', reply: 'Matt’s approved “Everything is completely under control” opens the film. It lands because he chose to be part of the joke.' },
  homework_partner: { sceneId: 'clubs', reply: 'The ten minutes you spent listening helped Garrett get moving. He still has to hand the work in before practice.' },
  homework_question: { sceneId: 'clubs', reply: 'Garrett got the clarification he asked for. His message is short: “I know what I’m doing now. Finishing it.”' },
  homework_space: { sceneId: 'clubs', reply: 'Garrett’s filming job is still flexible because you asked the group to change its schedule. He looks less trapped by the afternoon.' },
  film_messy: { sceneId: 'stadium', reply: 'At lunch you chose “keeping up” as the film’s idea. The missed timing, changed plans and half-second-late cheer now belong in it.' },
  film_shared: { sceneId: 'holidays', reply: 'At lunch the group agreed to make room for six points of view. Jonny is asking whether the final cut actually kept that agreement.' },
  film_compare: { sceneId: 'reflection', reply: 'The finished comparison stays with your own school morning. It never turns your experience into a claim about everyone in Serbia.' },
  club_sports: { sceneId: 'stadium', reply: 'Your afternoon footage follows Garrett before the crowd arrived. The scoreboard no longer looks like the whole story.' },
  club_art: { sceneId: 'stadium', reply: 'Graham’s handmade title is in the rough cut. You can recognize the part you moved, filmed or helped change.' },
  club_games: { sceneId: 'stadium', reply: 'The pixel-bus sequence is in the rough cut, with original sounds made at a desk. A joke has turned into something the group actually built.' },
  after_try: { sceneId: 'reflection', reply: 'Your route’s final committed take made the cut. You can see what the group kept when there was no time for every extra idea.' },
  after_partner: { sceneId: 'reflection', reply: 'The afternoon sequence has two people’s work in it. Splitting the job changed what the group could finish.' },
  after_idea: { sceneId: 'reflection', reply: 'Your change of approach is still visible in the final film. The plan did not survive unchanged; the useful part did.' },
  bill_separate: { sceneId: 'holidays', reply: 'At the diner, saying the request plainly stopped a small problem from growing. You have another chance to do that here.' },
  bill_agreed: { sceneId: 'holidays', reply: 'The fries were easier once the people involved actually agreed. The final edit needs the same kind of check.' },
  bill_budget: { sceneId: 'holidays', reply: 'You said your spending limit out loud at dinner. Saying the time limit now feels like the same skill.' },
  ending_reactions: { sceneId: 'reflection', reply: 'The last shot catches six reactions to one play, including your delayed cheer. It looks like a group of people, not a group performing agreement.' },
  ending_sound: { sceneId: 'reflection', reply: 'The final sound track moves from the bus to a locker to the crowd. Matt made the pieces feel like one Friday.' },
  ending_honest: { sceneId: 'reflection', reply: 'The six short answers stayed in. Garrett’s homework and Max’s admission do more than another shot of the scoreboard would have.' },
  resolution_credit: { sceneId: 'reflection', reply: 'Jonny’s corrected credit appears at the end. It took one specific question to find out what the complaint was really about.' },
  resolution_review: { sceneId: 'reflection', reply: 'The final export includes one change from each person. You can still spot the slightly rough edges the group chose not to chase.' },
  resolution_home: { sceneId: 'reflection', reply: 'No one needed the extra shoot Max wanted. You finished the film and kept the agreement for getting home.' },
};

export const ENDINGS = {
  sports: { id: 'sports', label: 'BEFORE THE HIGHLIGHT', title: 'Your Friday showed the work behind the moment.', description: 'The film follows Garrett through the gap between a worksheet and a gym floor. His contribution is more than a score. You helped decide how effort, pressure and a real person would appear on screen.', contribution: 'A sports sequence about the work before the cheer.' },
  art: { id: 'art', label: 'THE CHANGED PLAN', title: 'Your Friday kept the handmade parts.', description: 'The title was made from paper, time pressure and an idea that had to change. You and Graham turned a plan on a table into something the others could actually use. The visible edges are part of the story.', contribution: 'Handmade titles that connect the group’s changed plans.' },
  games: { id: 'games', label: 'SIX PEOPLE, ONE LEVEL', title: 'Your Friday became a game worth finishing.', description: 'A pixel bus, original sounds and a joke that needed work became the middle of the film. You helped Jonny and Matt turn a rushed morning into something funny without making a friend the loser.', contribution: 'An original pixel-game sequence with a better target for the joke.' },
};

export function getEnding(flags = {}) {
  const has = flag => flags instanceof Set ? flags.has(flag) : Array.isArray(flags) ? flags.includes(flag) : Boolean(flags?.[flag]);
  const route = ['sports', 'art', 'games'].find(key => has('club_' + key));
  if (!route) return { id: 'unfinished', label: 'YOUR FRIDAY IS STILL HAPPENING', title: 'There is more of the day to play.', description: 'Finish the story to see the film your group made.', contribution: '' };
  const repair = has('resolution_credit') ? 'You asked what was missing and helped Jonny’s work receive credit.' : has('resolution_review') ? 'The final version gave every person one concrete say in the edit.' : has('resolution_home') ? 'You helped the group stop adding work and keep the agreement for getting home.' : '';
  return { ...ENDINGS[route], repair };
}

export const DINER_MENU = [
  { id: 'grilled', name: 'Grilled-cheese meal', serbian: 'Obrok sa tostom i sirom', price: 8, category: 'meal' },
  { id: 'veggie', name: 'Veggie bowl', serbian: 'Činija sa povrćem', price: 9, category: 'meal' },
  { id: 'pancakes', name: 'Pancake stack', serbian: 'Američke palačinke', price: 7, category: 'meal' },
  { id: 'juice', name: 'Juice', serbian: 'Sok', price: 2, category: 'drink' },
  { id: 'water', name: 'Water', serbian: 'Voda', price: 0, category: 'drink' },
];

export const GLOSSARY = [
  { term: 'You’re cool with that?', meaning: 'Are you okay with the idea?', serbian: 'Da li ti to odgovara?', example: 'I thought we could film later. You’re cool with that?', sceneId: 'morning' },
  { term: 'Count me in', meaning: 'I want to participate.', serbian: 'Računajte na mene.', example: 'You need help with the film? Count me in.', sceneId: 'clubs' },
  { term: 'What’s the plan?', meaning: 'Asking what is going to happen and how.', serbian: 'Kakav je plan?', example: 'We’ve got one hour. What’s the plan?', sceneId: 'morning' },
  { term: 'I’ve got it', meaning: 'I will handle it, or I understand.', serbian: 'Ja ću to. / Razumem.', example: 'Can someone bring the charger? I’ve got it.', sceneId: 'breakfast' },
  { term: 'Running late', meaning: 'Behind the time you planned to be ready or arrive.', serbian: 'Kasniti. / Biti u zaostatku s vremenom.', example: 'We’re running late. Let’s leave now.', sceneId: 'breakfast' },
  { term: 'Give me a second', meaning: 'Ask for a short moment before continuing.', serbian: 'Daj mi trenutak.', example: 'Give me a second. I’m checking my bag.', sceneId: 'afterschool' },
  { term: 'I didn’t catch that', meaning: 'I did not hear or understand that.', serbian: 'Nisam čuo/čula ili razumeo/razumela.', example: 'I didn’t catch that. Could you say it again?', sceneId: 'bus' },
  { term: 'Are you joking?', meaning: 'Checking whether someone means a comment seriously.', serbian: 'Da li se šališ?', example: 'Wait, are you joking, or are we actually late?', sceneId: 'bus' },
  { term: 'No worries', meaning: 'An informal way to say that something is okay.', serbian: 'Nema problema.', example: 'Sorry, I didn’t hear you. No worries.', sceneId: 'bus' },
  { term: 'I’m not comfortable with that', meaning: 'I do not feel okay about or agree to that.', serbian: 'To mi ne odgovara.', example: 'I’m not comfortable with that clip being shared.', sceneId: 'arrival' },
  { term: 'Could we use something else?', meaning: 'Suggesting a different option politely.', serbian: 'Možemo li da iskoristimo nešto drugo?', example: 'Could we use something else for the opening?', sceneId: 'arrival' },
  { term: 'My bad', meaning: 'Informally admitting a mistake.', serbian: 'Moja greška.', example: 'My bad. I should have asked before recording.', sceneId: 'holidays' },
  { term: 'I’m stuck on…', meaning: 'I cannot move forward with a particular part.', serbian: 'Zapeo/zapela sam na…', example: 'I’m stuck on the second question.', sceneId: 'class' },
  { term: 'Catch up', meaning: 'Get back to the expected progress or hear recent news.', serbian: 'Nadoknaditi zaostatak; saznati novosti.', example: 'I need to catch up on my schoolwork.', sceneId: 'class' },
  { term: 'Due', meaning: 'Required to be submitted or completed by a stated time.', serbian: 'Rok za predaju ili završetak.', example: 'The film is due at nine tonight.', sceneId: 'class' },
  { term: 'To be fair…', meaning: 'Introducing another point that deserves consideration.', serbian: 'Doduše… / Da budemo pošteni…', example: 'To be fair, Max did bring everyone together.', sceneId: 'cafeteria' },
  { term: 'That’s not what I meant', meaning: 'Clarifying that your message was understood differently.', serbian: 'Nisam to mislio/mislila.', example: 'That’s not what I meant. I was asking about the timing.', sceneId: 'cafeteria' },
  { term: 'Fair point', meaning: 'Acknowledging a reasonable argument.', serbian: 'Imaš pravo. / Dobar argument.', example: 'We should ask first. Fair point.', sceneId: 'afterschool' },
  { term: 'I’m in', meaning: 'I agree to take part.', serbian: 'Učestvujem. / Važi, tu sam.', example: 'Game club after school? I’m in.', sceneId: 'clubs' },
  { term: 'What if we…?', meaning: 'Introducing an option for the group to consider.', serbian: 'A da…? / Šta ako mi…?', example: 'What if we used the bus sounds for the opening?', sceneId: 'afterschool' },
  { term: 'Good enough for now', meaning: 'Usable at this stage, even if it could improve later.', serbian: 'Za sada dovoljno dobro.', example: 'This title is good enough for now. Let’s finish the ending.', sceneId: 'afterschool' },
  { term: 'Rough cut', meaning: 'An early edited version of a film.', serbian: 'Gruba, početna montaža filma.', example: 'Watch the rough cut before suggesting changes.', sceneId: 'holidays' },
  { term: 'Separate checks, please', meaning: 'Asking for each person’s order to be billed separately.', serbian: 'Odvojeni računi, molim.', example: 'Could we have separate checks, please?', sceneId: 'diner' },
  { term: 'Split the bill', meaning: 'Share the cost of a meal according to an agreement.', serbian: 'Podeliti račun.', example: 'Let’s agree how to split the bill before ordering.', sceneId: 'diner' },
  { term: 'I’m on a budget', meaning: 'I have a limited amount I can spend.', serbian: 'Imam ograničen budžet.', example: 'I’m on a budget, so just the sandwich for me.', sceneId: 'diner' },
  { term: 'I’m here for…', meaning: 'Explaining what brought you or interests you.', serbian: 'Došao/došla sam zbog…', example: 'I’m here for the band and my friends.', sceneId: 'stadium' },
  { term: 'Touchdown', meaning: 'A six-point score in American football.', serbian: 'Tačdaun; pogodak od šest poena.', example: 'That was a touchdown. The extra point comes next.', sceneId: 'stadium' },
  { term: 'Hang out', meaning: 'Spend relaxed time together.', serbian: 'Družiti se.', example: 'We can hang out after the game.', sceneId: 'stadium' },
  { term: 'Give someone credit', meaning: 'Recognize what someone contributed.', serbian: 'Priznati nečiji doprinos.', example: 'The end titles give everyone credit for their work.', sceneId: 'holidays' },
  { term: 'On my way', meaning: 'I have started traveling to the place.', serbian: 'Krenuo/krenula sam. / Na putu sam.', example: 'On my way home. I’ll be there by nine fifteen.', sceneId: 'holidays' },
  { term: 'Keep me posted', meaning: 'Let me know about news or progress.', serbian: 'Javljaj mi kako napreduje.', example: 'Keep me posted about the next film.', sceneId: 'reflection' },
];

export const ACHIEVEMENTS = [
  { id: 'first-hello', title: 'In the group chat', description: 'Find out what Max has volunteered you for.', icon: 'message-circle', rule: { type: 'choices', count: 1 } },
  { id: 'out-the-door', title: 'Made the bus', description: 'Get through the morning without losing the plot.', icon: 'bus', rule: { type: 'scene', sceneId: 'bus' } },
  { id: 'hallway-hero', title: 'A plan, finally', description: 'Get the group through its lunch-table disagreement.', icon: 'school', rule: { type: 'scene', sceneId: 'cafeteria' } },
  { id: 'found-my-people', title: 'Something to show', description: 'Finish your route’s contribution to the film.', icon: 'clapperboard', rule: { type: 'scene', sceneId: 'afterschool' } },
  { id: 'word-collector', title: 'Words you can use', description: 'Save six useful phrases.', icon: 'book-open', rule: { type: 'words', count: 6 } },
  { id: 'challenge-accepted', title: 'Read the situation', description: 'Complete five English checks.', icon: 'zap', rule: { type: 'challenges', count: 5 } },
  { id: 'culture-connector', title: 'The last awkward bit', description: 'Help resolve the final edit and the plan for home.', icon: 'users', rule: { type: 'scene', sceneId: 'holidays' } },
  { id: 'my-american-day', title: 'Submitted, 8:58', description: 'Finish the full Friday-to-Saturday story.', icon: 'star', rule: { type: 'scene', sceneId: 'reflection' } },
];

export const FACT_SOURCES = [
  { id: 'english', title: 'Everyday Conversations: Learning American English', publisher: 'U.S. Department of State–sponsored American English', url: englishSource, note: 'Background for practical conversation topics. The fictional dialogue, scenarios and exercises are original.' },
  { id: 'schools', title: 'Federal Role in Education', publisher: 'U.S. Department of Education', url: schoolSource, note: 'Schooling is primarily a state and local responsibility. This story’s assignments, clubs and deadlines are invented.' },
  { id: 'food', title: 'At the Table', publisher: 'Smithsonian Institution', url: foodSource, note: 'Context for varied food traditions. The diner menu and all prices are fictional learning examples.' },
  { id: 'buses', title: 'School Bus Regulations FAQs', publisher: 'National Highway Traffic Safety Administration', url: busSource, note: 'Source for recommended yellow school-bus identification. No claim that all students ride yellow buses.' },
  { id: 'football', title: 'Football Terms', publisher: 'NFL Football Operations', url: footballSource, note: 'Source for six-point touchdowns and separate extra-point attempts. Ridgeway’s game and timing are fictional.' },
  { id: 'conversation', title: 'Introductions and Small Talk', publisher: 'U.S. Department of State–sponsored American English', url: conversationSource, note: 'Practical greetings, introductions and requests for repetition. The story uses original wording and does not reproduce the resource’s dialogues.' },
];
