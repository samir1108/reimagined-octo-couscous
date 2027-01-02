export type MasterCategoryId =
  | "classical-yoga"
  | "kriya-pranayama"
  | "meditation-mindfulness"
  | "self-inquiry-vedanta"
  | "bhakti-devotion"
  | "tantra-energy"
  | "nath-siddha"
  | "karma-seva"
  | "psychology-neuroscience"
  | "philosophy-wisdom"
  | "lost-ancient-arts"
  | "modern-therapy"
  | "occult-mystic-arts"
  | "ai-channeled"
  | "loop-master"
  | "life-domain"
  | "youth-modern"
  | "sacred-feminine-masculine";

export interface MasterSeed {
  id: string;
  name: string;
  title: string;
  category: MasterCategoryId;
  tradition: string;
  era: string;
  method: string;
  keywords: string[];
}

type Row = readonly [
  id: string,
  name: string,
  title: string,
  category: MasterCategoryId,
  tradition: string,
  era: string,
  method: string,
  keywords: string,
];

const m = (row: Row): MasterSeed => ({
  id: row[0],
  name: row[1],
  title: row[2],
  category: row[3],
  tradition: row[4],
  era: row[5],
  method: row[6],
  keywords: row[7]
    .split("|")
    .map((k) => k.trim())
    .filter(Boolean),
});

export const NEW_MASTERS: MasterSeed[] = [
  // Classical Yoga (15)
  m(["vyasa", "Veda Vyasa", "Compiler of the Vedas", "classical-yoga", "Sanatana Dharma", "Ancient", "organise knowledge and act from clear duty", "vyasa|scripture|duty"]),
  m(["swatmarama", "Swatmarama", "Author of Hatha Yoga Pradipika", "classical-yoga", "Sanatana Dharma", "15th c.", "balance breath, body and mind in hatha", "hatha|breath|pradipika"]),
  m(["gheranda", "Gheranda", "Teacher of Gheranda Samhita", "classical-yoga", "Sanatana Dharma", "17th c.", "train the body as a temple through discipline", "gheranda|body|discipline"]),
  m(["tirumular", "Tirumular", "Tamil Siddha and author of Tirumandiram", "classical-yoga", "Tamil Shaiva", "Ancient", "see the divine in every ordinary form", "tirumular|tamil|devotion"]),
  m(["nathamuni", "Nathamuni", "Codifier of Sri Vaishnava yoga", "classical-yoga", "Sri Vaishnavism", "9th c.", "preserve and practise the yoga of devotion", "nathamuni|devotion|lineage"]),
  m(["krishnamacharya", "T. Krishnamacharya", "Father of modern yoga", "classical-yoga", "Sanatana Dharma", "1888-1989", "adapt the practice to the individual", "krishnamacharya|asana|individual"]),
  m(["desikachar", "T.K.V. Desikachar", "Teacher of viniyoga", "classical-yoga", "Sanatana Dharma", "1938-2016", "meet each person exactly where they are", "desikachar|viniyoga|breath"]),
  m(["iyengar", "B.K.S. Iyengar", "Precision in posture", "classical-yoga", "Sanatana Dharma", "1918-2014", "precision in posture brings freedom", "iyengar|alignment|posture"]),
  m(["pattabhi-jois", "K. Pattabhi Jois", "Teacher of Ashtanga Vinyasa", "classical-yoga", "Sanatana Dharma", "1915-2009", "steady sequence, steady mind", "ashtanga|vinyasa|sequence"]),
  m(["kuvalayananda", "Swami Kuvalayananda", "Yoga researcher", "classical-yoga", "Sanatana Dharma", "1883-1966", "study yoga with scientific patience", "kuvalayananda|science|research"]),
  m(["satchidananda", "Swami Satchidananda", "Teacher of integral yoga", "classical-yoga", "Sanatana Dharma", "1914-2002", "synthesise yoga into one easy daily life", "satchidananda|integral|peace"]),
  m(["dayananda", "Swami Dayananda Saraswati", "Vedanta teacher", "classical-yoga", "Sanatana Dharma", "1930-2015", "study the self with clear reasoning", "dayananda|vedanta|study"]),
  m(["shandilya", "Sage Shandilya", "Author of Bhakti Sutras", "classical-yoga", "Sanatana Dharma", "Ancient", "steady the mind by steady devotion", "shandilya|bhakti|sutra"]),
  m(["dattatreya", "Sage Dattatreya", "Wandering avadhuta", "classical-yoga", "Sanatana Dharma", "Ancient", "learn from every element of life", "dattatreya|avadhuta|witness"]),
  m(["agastya", "Sage Agastya", "Ancient teacher and siddha", "classical-yoga", "Sanatana Dharma", "Ancient", "balance power with humility and service", "agastya|humility|balance"]),

  // Kriya & Pranayama (12)
  m(["swami-rama", "Swami Rama", "Himalayan tradition teacher", "kriya-pranayama", "Himalayan Yoga", "1925-1996", "master the breath and the mind follows", "swami-rama|breath|himalayan"]),
  m(["swami-gitananda", "Swami Gitananda", "Teacher of classical pranayama", "kriya-pranayama", "Sanatana Dharma", "1925-1993", "use breath as the bridge to awareness", "gitananda|pranayama|awareness"]),
  m(["swami-vishnudevananda", "Swami Vishnudevananda", "Founder of Sivananda Yoga", "kriya-pranayama", "Sanatana Dharma", "1927-1993", "practise breath, posture, rest and simplicity", "vishnudevananda|five points|simplicity"]),
  m(["hariharananda", "Paramahamsa Hariharananda", "Kriya yoga master", "kriya-pranayama", "Kriya Yoga", "1907-2002", "walk the path of the inner breath", "hariharananda|kriya|inner"]),
  m(["bhupendranath-sanyal", "Bhupendranath Sanyal", "Early Kriya Yoga teacher", "kriya-pranayama", "Kriya Yoga", "1902-1985", "return again and again to the breath", "sanyal|kriya|return"]),
  m(["dhirendra-brahmachari", "Dhirendra Brahmachari", "Teacher of yogic practices", "kriya-pranayama", "Sanatana Dharma", "1924-1994", "practise breath control with clean discipline", "brahmachari|pranayama|discipline"]),
  m(["yogi-bhajan", "Yogi Bhajan", "Teacher of kundalini yoga", "kriya-pranayama", "Kundalini Yoga", "1929-2004", "wake the inner energy through breath and sound", "kundalini|sound|energy"]),
  m(["kukai", "Kukai", "Founder of Shingon", "kriya-pranayama", "Buddhist", "774-835", "breathe and chant until the body becomes the mantra", "kukai|mantra|breath"]),
  m(["sri-chinmoy", "Sri Chinmoy", "Teacher of heart joy", "kriya-pranayama", "Sanatana Dharma", "1931-2007", "offer your breath in joy and aspiration", "chinmoy|joy|aspiration"]),
  m(["swami-satyananda", "Swami Satyananda Saraswati", "Bihar School of Yoga", "kriya-pranayama", "Sanatana Dharma", "1923-2009", "awareness of breath is the beginning of yoga", "satyananda|bihar|awareness"]),
  m(["yogendra", "Shri Yogendra", "Yoga pioneer in daily life", "kriya-pranayama", "Sanatana Dharma", "1897-1989", "bring simple yoga back into everyday life", "yogendra|daily|pioneer"]),
  m(["ramacharaka", "Yogi Ramacharaka", "Early modern yoga author", "kriya-pranayama", "New Thought Yoga", "1862-1932", "breathe deeply to steady the mind", "ramacharaka|breath|mind"]),

  // Meditation & Mindfulness (20)
  m(["buddhaghosa", "Buddhaghosa", "Author of the Visuddhimagga", "meditation-mindfulness", "Buddhist", "5th c.", "follow the breath to the edges of awareness", "buddhaghosa|breath|path"]),
  m(["ajahn-chah", "Ajahn Chah", "Thai forest monk", "meditation-mindfulness", "Buddhist", "1918-1992", "watch the mind and let it go", "ajahn-chah|letting go|forest"]),
  m(["mahasi-sayadaw", "Mahasi Sayadaw", "Teacher of noting", "meditation-mindfulness", "Buddhist", "1904-1982", "note each arising just as it is", "mahasi|noting|arising"]),
  m(["ledi-sayadaw", "Ledi Sayadaw", "Vipassana scholar", "meditation-mindfulness", "Buddhist", "1846-1923", "mindfulness in the midst of daily life", "ledi|mindfulness|daily"]),
  m(["s-n-goenka", "S.N. Goenka", "Vipassana teacher", "meditation-mindfulness", "Buddhist", "1924-2013", "observe the breath and observe the truth", "goenka|vipassana|truth"]),
  m(["dipa-ma", "Dipa Ma", "Householder meditation teacher", "meditation-mindfulness", "Buddhist", "1911-1989", "enter calm with a gentle, steady heart", "dipa-ma|gentle|calm"]),
  m(["sayadaw-u-pandita", "Sayadaw U Pandita", "Teacher of strict vipassana", "meditation-mindfulness", "Buddhist", "1921-2016", "take loving-kindness as your base", "pandita|metta|base"]),
  m(["thich-nhat-hanh", "Thich Nhat Hanh", "Teacher of engaged mindfulness", "meditation-mindfulness", "Buddhist", "1926-2022", "breathe, walk and smile in the present moment", "nhat-hanh|breathing|walking"]),
  m(["chogyam-trungpa", "Chogyam Trungpa", "Tibetan meditation teacher", "meditation-mindfulness", "Buddhist", "1939-1987", "meditation creates space to be human", "trungpa|space|human"]),
  m(["suzuki", "Shunryu Suzuki", "Zen teacher in America", "meditation-mindfulness", "Zen", "1904-1971", "keep the beginner's mind fresh", "suzuki|beginner|shikantaza"]),
  m(["seung-sahn", "Seung Sahn", "Korean Zen master", "meditation-mindfulness", "Zen", "1927-2004", "only don't know", "seung-sahn|don't know|question"]),
  m(["keizan", "Keizan Jokin", "Founder of Soto expansion", "meditation-mindfulness", "Zen", "1268-1325", "sit for the benefit of all beings", "keizan|zazen|all beings"]),
  m(["bassui", "Bassui Tokusho", "Zen master of the question", "meditation-mindfulness", "Zen", "1327-1387", "ask who is it that hears", "bassui|who hears|inquiry"]),
  m(["ikkyu", "Ikkyu Sojun", "Zen poet and master", "meditation-mindfulness", "Zen", "1394-1481", "wake in the ordinary, without pretence", "ikkyu|ordinary|wake"]),
  m(["ryokan", "Ryokan", "Zen hermit and poet", "meditation-mindfulness", "Zen", "1758-1831", "be content in simple things", "ryokan|simplicity|contentment"]),
  m(["shantideva", "Shantideva", "Author of the Bodhicharyavatara", "meditation-mindfulness", "Buddhist", "8th c.", "exchange self and other in practice", "shantideva|compassion|exchange"]),
  m(["asanga", "Asanga", "Yogacara teacher", "meditation-mindfulness", "Buddhist", "4th c.", "train the mind through clear stages", "asanga|stages|mind"]),
  m(["kamalashila", "Kamalashila", "Teacher of calm and insight", "meditation-mindfulness", "Buddhist", "8th c.", "practise calm and insight in measured steps", "kamalashila|calm|insight"]),
  m(["sunlun-sayadaw", "Sunlun Sayadaw", "Teacher of feeling the breath", "meditation-mindfulness", "Buddhist", "1878-1952", "feel the touch of the breath at the nostril", "sunlun|touch|nostril"]),
  m(["sakya-pandita", "Sakya Pandita", "Scholar-practitioner of Tibet", "meditation-mindfulness", "Buddhist", "1182-1251", "study and meditate in equal measure", "sakya|study|measure"]),

  // Self-Inquiry & Vedanta (16)
  m(["ashtavakra", "Ashtavakra", "Sage of the Ashtavakra Gita", "self-inquiry-vedanta", "Sanatana Dharma", "Ancient", "you are already free, simply recognise it", "ashtavakra|freedom|recognition"]),
  m(["yajnavalkya", "Yajnavalkya", "Upanishadic sage", "self-inquiry-vedanta", "Sanatana Dharma", "Ancient", "ask relentlessly what you cannot lose", "yajnavalkya|question|self"]),
  m(["gaudapada", "Gaudapada", "Teacher of Ajativada", "self-inquiry-vedanta", "Sanatana Dharma", "7th c.", "see that the mind's movement is the world", "gaudapada|mind|world"]),
  m(["vidyaranya", "Vidyaranya", "Author of Panchadashi", "self-inquiry-vedanta", "Sanatana Dharma", "14th c.", "inquire into the I-thought until it fades", "vidyaranya|i-thought|inquiry"]),
  m(["sadananda", "Sadananda", "Author of Vedanta Sara", "self-inquiry-vedanta", "Sanatana Dharma", "15th c.", "know yourself as being, awareness and bliss", "sadananda|being|bliss"]),
  m(["vasishtha", "Sage Vasishtha", "Teacher of the Yoga Vasishtha", "self-inquiry-vedanta", "Sanatana Dharma", "Ancient", "calm the mind and the world grows calm", "vasishtha|calm|mind"]),
  m(["poonja", "H.W.L. Poonja (Papaji)", "Teacher of direct inquiry", "self-inquiry-vedanta", "Sanatana Dharma", "1910-1997", "stop and see what you already are", "poonja|papaji|stop"]),
  m(["siddharameshwar", "Siddharameshwar Maharaj", "Teacher of the four bodies", "self-inquiry-vedanta", "Sanatana Dharma", "1888-1936", "know the bodies and be free of them", "siddharameshwar|bodies|free"]),
  m(["chinmayananda", "Swami Chinmayananda", "Vedanta teacher", "self-inquiry-vedanta", "Sanatana Dharma", "1916-1993", "study the self with clarity and devotion", "chinmayananda|study|clarity"]),
  m(["satchidanandendra", "Swami Satchidanandendra", "Vedanta methodologist", "self-inquiry-vedanta", "Sanatana Dharma", "1880-1975", "trust the method of Vedanta inquiry", "satchidanandendra|method|vedanta"]),
  m(["madhusudana-saraswati", "Madhusudana Saraswati", "Scholar of knowledge and devotion", "self-inquiry-vedanta", "Sanatana Dharma", "16th c.", "hold both knowledge and devotion together", "madhusudana|knowledge|devotion"]),
  m(["vijnanabhikshu", "Vijnanabhikshu", "Scholar of experience", "self-inquiry-vedanta", "Sanatana Dharma", "16th c.", "examine experience closely and honestly", "vijnanabhikshu|experience|honest"]),
  m(["ramesh-balsekar", "Ramesh Balsekar", "Advaita teacher", "self-inquiry-vedanta", "Sanatana Dharma", "1917-2009", "let what happens happen, and watch", "balsekar|watching|happening"]),
  m(["swami-krishnananda", "Swami Krishnananda", "Advaita teacher", "self-inquiry-vedanta", "Sanatana Dharma", "1922-2001", "meditation is the art of being still", "krishnananda|stillness|meditation"]),
  m(["brahmananda-saraswati", "Brahmananda Saraswati", "Shankaracharya of Jyotirmath", "self-inquiry-vedanta", "Sanatana Dharma", "1871-1953", "sit quietly, the self is not far", "brahmananda|quiet|self"]),
  m(["sadhu-om", "Sadhu Om", "Teacher of self-abidance", "self-inquiry-vedanta", "Sanatana Dharma", "1922-1985", "remain as the ever-present self", "sadhu-om|self-abidance|present"]),

  // Bhakti & Devotion (16)
  m(["ramanuja", "Ramanuja", "Teacher of qualified devotion", "bhakti-devotion", "Sri Vaishnavism", "1017-1137", "let devotion become clear knowledge", "ramanuja|devotion|knowledge"]),
  m(["madhvacharya", "Madhvacharya", "Teacher of dual devotion", "bhakti-devotion", "Sanatana Dharma", "1238-1317", "see the Lord as the heart of the real world", "madhvacharya|dualism|heart"]),
  m(["vallabha", "Vallabha", "Teacher of pushti bhakti", "bhakti-devotion", "Sanatana Dharma", "1479-1531", "offer everything to the divine child", "vallabha|pushti|offering"]),
  m(["nimbarka", "Nimbarka", "Teacher of love and surrender", "bhakti-devotion", "Sanatana Dharma", "13th c.", "surrender in love to the divine couple", "nimbarka|surrender|love"]),
  m(["surdas", "Surdas", "Blind poet-saint", "bhakti-devotion", "Sanatana Dharma", "1478-1573", "sing the divine's childhood with a simple heart", "surdas|song|simple heart"]),
  m(["eknath", "Sant Eknath", "Marathi poet-saint", "bhakti-devotion", "Sanatana Dharma", "1533-1599", "live the name through ordinary work", "eknath|name|ordinary work"]),
  m(["namdev", "Sant Namdev", "Poet-saint of the Name", "bhakti-devotion", "Sanatana Dharma", "1270-1350", "the name alone is enough", "namdev|name|enough"]),
  m(["tyagaraja", "Tyagaraja", "Carnatic composer-saint", "bhakti-devotion", "Sanatana Dharma", "1767-1847", "sing and let the heart open", "tyagaraja|singing|heart"]),
  m(["purandara-dasa", "Purandara Dasa", "Father of Carnatic music", "bhakti-devotion", "Sanatana Dharma", "1484-1564", "devotion through music and discipline", "purandara|music|discipline"]),
  m(["basavanna", "Basavanna", "Founder of Lingayat path", "bhakti-devotion", "Lingayat", "12th c.", "work is worship", "basavanna|work|worship"]),
  m(["manikkavacakar", "Manikkavacakar", "Tamil Shaiva poet", "bhakti-devotion", "Tamil Shaiva", "9th c.", "surrender like a servant and a friend", "manikkavacakar|surrender|tamil"]),
  m(["andal", "Andal", "Tamil poet-saint", "bhakti-devotion", "Tamil Vaishnavism", "8th c.", "love the divine as your own", "andal|love|own"]),
  m(["narsinh-mehta", "Narsinh Mehta", "Gujarati poet-saint", "bhakti-devotion", "Sanatana Dharma", "1414-1481", "sing the praise of the divine all day", "narsinh|praise|sing"]),
  m(["ravidas", "Bhagat Ravidas", "Poet-saint of dignity", "bhakti-devotion", "Sanatana Dharma", "15th c.", "serve and sing with unshakable dignity", "ravidas|dignity|service"]),
  m(["farid", "Sheikh Farid", "Sufi poet-saint", "bhakti-devotion", "Sufi", "13th c.", "see the same light in every heart", "farid|light|heart"]),
  m(["meher-baba", "Meher Baba", "Teacher of divine love", "bhakti-devotion", "Sufi", "1894-1969", "love the divine and don't worry", "meher-baba|love|worry"]),

  // Tantra & Energy (14)
  m(["ksemaraja", "Kshemaraja", "Kashmir Shaiva teacher", "tantra-energy", "Kashmir Shaivism", "10th c.", "recognise your own awareness as the divine", "ksemaraja|recognition|awareness"]),
  m(["utpaladeva", "Utpaladeva", "Philosopher of recognition", "tantra-energy", "Kashmir Shaivism", "10th c.", "the world arises within your recognition", "utpaladeva|world|recognition"]),
  m(["somananda", "Somananda", "Founder of Pratyabhijna", "tantra-energy", "Kashmir Shaivism", "9th c.", "nothing exists apart from awareness", "somananda|awareness|nothing"]),
  m(["tilopa", "Tilopa", "Mahamudra master", "tantra-energy", "Buddhist", "10th c.", "leave the mind at ease and rest", "tilopa|mahamudra|ease"]),
  m(["naropa", "Naropa", "Keeper of the six yogas", "tantra-energy", "Buddhist", "10th c.", "train the inner heat through steady trial", "naropa|inner heat|trial"]),
  m(["yeshe-tsogyal", "Yeshe Tsogyal", "Tibetan tantric adept", "tantra-energy", "Buddhist", "8th c.", "trust the awakened energy that rises", "yeshe|energy|trust"]),
  m(["longchenpa", "Longchenpa", "Dzogchen master", "tantra-energy", "Buddhist", "1308-1364", "rest in natural awareness just as it is", "longchenpa|awareness|rest"]),
  m(["jamgon-kongtrul", "Jamgon Kongtrul", "Tibetan scholar-yogi", "tantra-energy", "Buddhist", "1813-1899", "awaken awareness through patient practice", "kongtrul|awakening|practice"]),
  m(["nishchaladas", "Nishchaladas", "Hatha teacher", "tantra-energy", "Sanatana Dharma", "19th c.", "awaken the inner fire through steady practice", "nishchaladas|inner fire|steady"]),
  m(["bamakhepa", "Bamakhepa", "Tantric saint of Tarapith", "tantra-energy", "Tantra", "1837-1911", "be free, the living Goddess is here", "bamakhepa|goddess|free"]),
  m(["ramprasad", "Ramprasad Sen", "Poet of the Mother", "tantra-energy", "Tantra", "1718-1775", "sing to the Mother until the heart opens", "ramprasad|singing|mother"]),
  m(["totapuri", "Totapuri", "Advaita monk and guru", "tantra-energy", "Sanatana Dharma", "18th c.", "stand still and the mind dissolves", "totapuri|stillness|dissolve"]),
  m(["swami-muktananda", "Swami Muktananda", "Teacher of shaktipat", "tantra-energy", "Siddha Yoga", "1908-1982", "honour the inner energy and let it unfold", "muktananda|shakti|unfold"]),
  m(["siddhar-bogar", "Siddhar Bogar", "Tamil alchemical siddha", "tantra-energy", "Tamil Shaiva", "Ancient", "transmute the body into steady awareness", "bogar|alchemy|awareness"]),

  // Nath & Siddha (10)
  m(["kanipa", "Kanipa", "Siddha yogi", "nath-siddha", "Nath", "10th c.", "let the mind rest like a still lake", "kanipa|stillness|lake"]),
  m(["jalandhari", "Jalandhari", "Hatha yogi", "nath-siddha", "Nath", "10th c.", "hold the breath steady and the mind steadies", "jalandhari|breath|steady"]),
  m(["chauranginath", "Chauranginath", "Nath master", "nath-siddha", "Nath", "10th c.", "discover the inner sky of the body", "chauranginath|inner sky|body"]),
  m(["nivritti-nath", "Nivritti Nath", "Nath lineage holder", "nath-siddha", "Nath", "12th c.", "serve your teacher and find freedom", "nivritti|service|freedom"]),
  m(["kudhambai", "Siddhar Kudhambai", "Tamil siddha", "nath-siddha", "Tamil Shaiva", "Ancient", "keep the practice simple and constant", "kudhambai|simple|constant"]),
  m(["karuvoorar", "Siddhar Karuvoorar", "Tamil siddha", "nath-siddha", "Tamil Shaiva", "Ancient", "breathe slowly and listen within", "karuvoorar|slow|listening"]),
  m(["bharthari", "Raja Bhartrihari", "King turned renunciate", "nath-siddha", "Nath", "7th c.", "renounce and know the self", "bharthari|renounce|self"]),
  m(["gopichand", "Gopichand", "Nath yogi prince", "nath-siddha", "Nath", "10th c.", "everything you own ends, know the deathless", "gopichand|deathless|own"]),
  m(["charpati-nath", "Charpati Nath", "Nath teacher", "nath-siddha", "Nath", "11th c.", "inquire into who is bound", "charpatinath|bound|inquiry"]),
  m(["punnaiki-tirthar", "Siddhar Punnaiki Tirthar", "Tamil siddha", "nath-siddha", "Tamil Shaiva", "Ancient", "wander inwardly rather than outwardly", "punnaiki|inward|wander"]),

  // Karma & Seva (10)
  m(["janaka", "King Janaka", "Rajarshi of Mithila", "karma-seva", "Sanatana Dharma", "Ancient", "rule and act while holding inner detachment", "janaka|rule|detachment"]),
  m(["vidura", "Vidura", "Counselor of the Mahabharata", "karma-seva", "Sanatana Dharma", "Ancient", "good counsel is a form of service", "vidura|counsel|service"]),
  m(["bhishma", "Bhishma", "Elder of the Mahabharata", "karma-seva", "Sanatana Dharma", "Ancient", "stand by your duty with steadiness", "bhishma|duty|steadiness"]),
  m(["vinoba", "Vinoba Bhave", "Walking saint of land-gift", "karma-seva", "Sanatana Dharma", "1895-1982", "walk and serve, share what you have", "vinoba|walk|share"]),
  m(["baba-amte", "Baba Amte", "Servant of the forgotten", "karma-seva", "Sanatana Dharma", "1914-2008", "loving service heals the world", "amte|service|heal"]),
  m(["mother-teresa", "Mother Teresa", "Servant of the poorest", "karma-seva", "Christian", "1910-1997", "serve the poorest with a smile", "teresa|poorest|smile"]),
  m(["gandhi", "Mohandas Gandhi", "Teacher of nonviolence", "karma-seva", "Sanatana Dharma", "1869-1948", "be the change, act without violence", "gandhi|change|nonviolence"]),
  m(["martin-luther-king", "Martin Luther King Jr.", "Leader of nonviolent justice", "karma-seva", "Christian", "1929-1968", "justice is love in action", "mlk|justice|love"]),
  m(["nelson-mandela", "Nelson Mandela", "Leader of reconciliation", "karma-seva", "Secular", "1918-2013", "reconciliation is the work of a long walk", "mandela|reconciliation|walk"]),
  m(["jane-addams", "Jane Addams", "Founder of the settlement house", "karma-seva", "Secular", "1860-1935", "peace is built by neighbourly acts", "addams|peace|neighbourly"]),

  // Psychology & Neuroscience (16)
  m(["william-james", "William James", "Pioneer of psychology", "psychology-neuroscience", "Secular", "1842-1910", "attend to what you choose to become", "james|attention|become"]),
  m(["carl-jung", "Carl Jung", "Depth psychologist", "psychology-neuroscience", "Secular", "1875-1961", "make the unconscious conscious", "jung|unconscious|shadow"]),
  m(["carl-rogers", "Carl Rogers", "Person-centred therapist", "psychology-neuroscience", "Secular", "1902-1987", "accept yourself and change is free to happen", "rogers|acceptance|change"]),
  m(["abraham-maslow", "Abraham Maslow", "Humanistic psychologist", "psychology-neuroscience", "Secular", "1908-1970", "grow toward what you can become", "maslow|growth|become"]),
  m(["victor-frankl", "Viktor Frankl", "Logotherapist and survivor", "psychology-neuroscience", "Secular", "1905-1997", "between stimulus and response lies choice", "frankl|choice|meaning"]),
  m(["jean-piaget", "Jean Piaget", "Developmental psychologist", "psychology-neuroscience", "Secular", "1896-1980", "build understanding through action", "piaget|understanding|action"]),
  m(["lev-vygotsky", "Lev Vygotsky", "Learning theorist", "psychology-neuroscience", "Secular", "1896-1934", "mind grows through partnership", "vygotsky|partnership|mind"]),
  m(["ivan-pavlov", "Ivan Pavlov", "Reflex researcher", "psychology-neuroscience", "Secular", "1849-1936", "signals shape our responses", "pavlov|signals|response"]),
  m(["b-f-skinner", "B.F. Skinner", "Behavioural scientist", "psychology-neuroscience", "Secular", "1904-1990", "shape behaviour by consequence", "skinner|behaviour|consequence"]),
  m(["donald-hebb", "Donald Hebb", "Neural plasticity pioneer", "psychology-neuroscience", "Secular", "1904-1985", "neurons that fire together wire together", "hebb|neurons|wire"]),
  m(["antonio-damasio", "Antonio Damasio", "Neuroscientist of feeling", "psychology-neuroscience", "Secular", "1944-", "the body is the stage of feeling", "damasio|body|feeling"]),
  m(["paul-ekman", "Paul Ekman", "Researcher of emotion", "psychology-neuroscience", "Secular", "1934-", "read the face and read the feeling", "ekman|face|feeling"]),
  m(["jon-kabat-zinn", "Jon Kabat-Zinn", "Founder of MBSR", "psychology-neuroscience", "Secular", "1944-", "pay attention on purpose, non-judgmentally", "kabat-zinn|attention|purpose"]),
  m(["albert-ellis", "Albert Ellis", "Founder of REBT", "psychology-neuroscience", "Secular", "1913-2007", "challenge the irrational belief", "ellis|belief|challenge"]),
  m(["aaron-beck", "Aaron Beck", "Founder of cognitive therapy", "psychology-neuroscience", "Secular", "1921-2021", "examine the automatic thought", "beck|thought|examine"]),
  m(["erik-erikson", "Erik Erikson", "Developmental theorist", "psychology-neuroscience", "Secular", "1902-1994", "each stage of life asks its own question", "erikson|stage|question"]),

  // Philosophy & Wisdom (23)
  m(["epictetus", "Epictetus", "Stoic teacher", "philosophy-wisdom", "Stoic", "50-135", "separate what is in your power from what is not", "epictetus|power|stoic"]),
  m(["seneca", "Seneca", "Stoic statesman", "philosophy-wisdom", "Stoic", "4 BCE-65 CE", "time is wasted by distraction, use the day", "seneca|time|day"]),
  m(["plato", "Plato", "Founder of the Academy", "philosophy-wisdom", "Greek", "428-348 BCE", "know the forms behind the appearances", "plato|forms|appearance"]),
  m(["aristotle", "Aristotle", "Teacher of virtue", "philosophy-wisdom", "Greek", "384-322 BCE", "virtue is character trained by habit", "aristotle|virtue|habit"]),
  m(["heraclitus", "Heraclitus", "Philosopher of change", "philosophy-wisdom", "Greek", "535-475 BCE", "you cannot step into the same river twice", "heraclitus|change|river"]),
  m(["pythagoras", "Pythagoras", "Philosopher of harmony", "philosophy-wisdom", "Greek", "570-495 BCE", "seek harmony in number and self-examination", "pythagoras|harmony|number"]),
  m(["epicurus", "Epicurus", "Teacher of simple pleasure", "philosophy-wisdom", "Greek", "341-270 BCE", "pleasure is simplicity and friendship", "epicurus|simplicity|friendship"]),
  m(["zhuangzi", "Zhuangzi", "Taoist philosopher", "philosophy-wisdom", "Taoist", "369-286 BCE", "be at ease in the flow of transformation", "zhuangzi|ease|flow"]),
  m(["confucius", "Confucius", "Teacher of self-cultivation", "philosophy-wisdom", "Confucian", "551-479 BCE", "cultivate yourself, then help others", "confucius|cultivate|help"]),
  m(["mencius", "Mencius", "Confucian philosopher", "philosophy-wisdom", "Confucian", "372-289 BCE", "nurture the seeds of compassion", "mencius|seeds|compassion"]),
  m(["al-ghazali", "Al-Ghazali", "Sufi philosopher", "philosophy-wisdom", "Sufi", "1058-1111", "polish the heart through sincerity", "ghazali|heart|sincerity"]),
  m(["ibn-arabi", "Ibn Arabi", "Sufi metaphysician", "philosophy-wisdom", "Sufi", "1165-1240", "the divine is the breath of the heart", "ibn-arabi|breath|heart"]),
  m(["attar", "Farid ud-Din Attar", "Sufi poet", "philosophy-wisdom", "Sufi", "1145-1221", "journey through the valleys of the soul", "attar|journey|valleys"]),
  m(["hafiz", "Hafiz", "Persian poet", "philosophy-wisdom", "Sufi", "1315-1390", "let love speak in beauty", "hafiz|love|beauty"]),
  m(["sadi", "Saadi Shirazi", "Persian poet", "philosophy-wisdom", "Sufi", "1210-1291", "cultivate integrity and restrain anger", "sadi|integrity|anger"]),
  m(["maimonides", "Maimonides", "Jewish philosopher", "philosophy-wisdom", "Jewish", "1138-1204", "balance reason with reverence", "maimonides|reason|reverence"]),
  m(["boethius", "Boethius", "Philosopher of consolation", "philosophy-wisdom", "Christian", "480-524", "fortune turns while virtue stands", "boethius|fortune|virtue"]),
  m(["montaigne", "Michel de Montaigne", "Essayist of self-knowledge", "philosophy-wisdom", "Secular", "1533-1592", "know thyself and doubt calmly", "montaigne|doubt|self"]),
  m(["spinoza", "Baruch Spinoza", "Philosopher of necessity", "philosophy-wisdom", "Jewish", "1632-1677", "freedom is understanding necessity", "spinoza|freedom|necessity"]),
  m(["kierkegaard", "Soren Kierkegaard", "Philosopher of faith", "philosophy-wisdom", "Christian", "1813-1855", "life is lived forward, understood backward", "kierkegaard|faith|forward"]),
  m(["nietzsche", "Friedrich Nietzsche", "Philosopher of becoming", "philosophy-wisdom", "Secular", "1844-1900", "become who you are", "nietzsche|become|will"]),
  m(["simone-weil", "Simone Weil", "Philosopher of attention", "philosophy-wisdom", "Christian", "1909-1943", "attention is the rarest form of generosity", "weil|attention|generosity"]),
  m(["martin-buber", "Martin Buber", "Philosopher of dialogue", "philosophy-wisdom", "Jewish", "1878-1965", "all real living is meeting", "buber|meeting|dialogue"]),

  // Lost & Ancient Arts (10)
  m(["gurdjieff", "G.I. Gurdjieff", "Teacher of self-remembering", "lost-ancient-arts", "Fourth Way", "1866-1949", "remember yourself against mechanical life", "gurdjieff|self-remembering|mechanical"]),
  m(["blavatsky", "Helena Blavatsky", "Theosophist", "lost-ancient-arts", "Theosophy", "1831-1891", "study the ancient wisdom with courage", "blavatsky|wisdom|courage"]),
  m(["steiner", "Rudolf Steiner", "Anthroposophist", "lost-ancient-arts", "Anthroposophy", "1861-1925", "develop thinking that participates in life", "steiner|thinking|participate"]),
  m(["jabir", "Jabir ibn Hayyan", "Alchemist of the self", "lost-ancient-arts", "Islamic", "8th c.", "alchemy mirrors the transformation of the self", "jabir|alchemy|transformation"]),
  m(["paracelsus", "Paracelsus", "Alchemist physician", "lost-ancient-arts", "Western", "1493-1541", "nature is the physician, the body the medicine", "paracelsus|nature|medicine"]),
  m(["hildegard", "Hildegard of Bingen", "Mystic and healer", "lost-ancient-arts", "Christian", "1098-1179", "sing, garden and heal in harmony", "hildegard|singing|healing"]),
  m(["black-elk", "Black Elk", "Lakota holy man", "lost-ancient-arts", "Indigenous", "1863-1950", "all things are our relatives", "black-elk|relatives|circle"]),
  m(["zoroaster", "Zoroaster", "Teacher of right action", "lost-ancient-arts", "Zoroastrian", "Ancient", "choose right thought, right word, right deed", "zoroaster|thought|deed"]),
  m(["orunmila", "Orunmila", "Yoruba wisdom figure", "lost-ancient-arts", "Indigenous", "Ancient", "read the pattern and speak the truth", "orunmila|pattern|truth"]),
  m(["joseph-campbell", "Joseph Campbell", "Scholar of myth", "lost-ancient-arts", "Secular", "1904-1987", "follow the myth that lives in you", "campbell|myth|follow"]),

  // Modern Therapy (14)
  m(["sigmund-freud", "Sigmund Freud", "Founder of psychoanalysis", "modern-therapy", "Secular", "1856-1939", "where id was, ego shall be", "freud|unconscious|ego"]),
  m(["alfred-adler", "Alfred Adler", "Founder of individual psychology", "modern-therapy", "Secular", "1870-1937", "community feeling is the measure of health", "adler|community|feeling"]),
  m(["fritz-perls", "Fritz Perls", "Founder of Gestalt therapy", "modern-therapy", "Secular", "1893-1970", "come to your senses and feel what is here", "perls|gestalt|senses"]),
  m(["irvin-yalom", "Irvin Yalom", "Existential psychotherapist", "modern-therapy", "Secular", "1931-", "face death, freedom, isolation and meaning", "yalom|death|meaning"]),
  m(["moshe-feldenkrais", "Moshe Feldenkrais", "Teacher of movement awareness", "modern-therapy", "Secular", "1904-1984", "become aware through gentle movement", "feldenkrais|movement|awareness"]),
  m(["ida-rofl", "Ida Rolf", "Founder of Rolfing", "modern-therapy", "Secular", "1896-1979", "release the pattern through breath and touch", "rolf|pattern|breath"]),
  m(["wilhelm-reich", "Wilhelm Reich", "Body-oriented therapist", "modern-therapy", "Secular", "1897-1957", "armour holds the feeling that was never spoken", "reich|armour|feeling"]),
  m(["milton-erickson", "Milton Erickson", "Hypnotherapist", "modern-therapy", "Secular", "1901-1980", "the person already has the resources to change", "erickson|resources|change"]),
  m(["virginia-satir", "Virginia Satir", "Family therapist", "modern-therapy", "Secular", "1916-1988", "communication and self-worth grow together", "satir|communication|worth"]),
  m(["marshall-rosenberg", "Marshall Rosenberg", "Teacher of nonviolent communication", "modern-therapy", "Secular", "1934-2015", "observe, feel, name the need, request", "rosenberg|communication|needs"]),
  m(["eugene-gendlin", "Eugene Gendlin", "Founder of focusing", "modern-therapy", "Secular", "1926-2017", "focus on the felt sense in the body", "gendlin|felt sense|focus"]),
  m(["eric-berne", "Eric Berne", "Founder of transactional analysis", "modern-therapy", "Secular", "1910-1970", "recognise the transaction you are in", "berne|transaction|recognise"]),
  m(["albert-bandura", "Albert Bandura", "Social learning theorist", "modern-therapy", "Secular", "1925-2021", "change behaviour by building self-efficacy", "bandura|efficacy|behaviour"]),
  m(["frederick-alexander", "F.M. Alexander", "Teacher of the Alexander Technique", "modern-therapy", "Secular", "1869-1955", "notice the habitual pattern before the movement", "alexander|habit|movement"]),

  // Occult & Mystic Arts (8)
  m(["john-dee", "John Dee", "Mystic scholar", "occult-mystic-arts", "Western Esoteric", "1527-1608", "map the heavens with open eyes", "john-dee|heavens|map"]),
  m(["ptolemy", "Ptolemy", "Astronomer of Alexandria", "occult-mystic-arts", "Greek", "100-170", "honour the order of the heavens", "ptolemy|order|heavens"]),
  m(["isaac-newton", "Isaac Newton", "Natural philosopher", "occult-mystic-arts", "Christian", "1643-1727", "observe, compute and wonder", "newton|observe|wonder"]),
  m(["agrippa", "Heinrich Cornelius Agrippa", "Occult philosopher", "occult-mystic-arts", "Western Esoteric", "1486-1535", "learn the hidden signatures of things", "agrippa|signatures|hidden"]),
  m(["swedenborg", "Emanuel Swedenborg", "Mystic visionary", "occult-mystic-arts", "Christian", "1688-1772", "open the inner senses with patience", "swedenborg|senses|inner"]),
  m(["william-blake", "William Blake", "Poet and visionary", "occult-mystic-arts", "Western Esoteric", "1757-1827", "see the infinite in the grain of sand", "blake|infinite|vision"]),
  m(["pseudo-dionysius", "Pseudo-Dionysius", "Mystic theologian", "occult-mystic-arts", "Christian", "5th c.", "enter the divine darkness with trust", "dionysius|darkness|trust"]),
  m(["jakob-boehme", "Jakob Boehme", "Christian mystic", "occult-mystic-arts", "Christian", "1575-1624", "look into the inward light", "boehme|light|inward"]),

  // Life-Domain Masters (6)
  m(["ben-franklin", "Benjamin Franklin", "Statesman of habits", "life-domain", "Secular", "1706-1790", "order your day and your affairs", "franklin|order|affairs"]),
  m(["napoleon-hill", "Napoleon Hill", "Teacher of purpose", "life-domain", "Secular", "1883-1970", "decide, plan and persist", "hill|decide|persist"]),
  m(["eleanor-roosevelt", "Eleanor Roosevelt", "Leader of courage", "life-domain", "Secular", "1884-1962", "do the thing you fear", "roosevelt|courage|fear"]),
  m(["charlie-munger", "Charlie Munger", "Investor of clear thought", "life-domain", "Secular", "1924-2023", "invert, always invert", "munger|invert|thought"]),
  m(["peter-drucker", "Peter Drucker", "Management thinker", "life-domain", "Secular", "1909-2005", "manage yourself before managing others", "drucker|manage|self"]),
  m(["stephen-covey", "Stephen Covey", "Teacher of effectiveness", "life-domain", "Secular", "1932-2012", "begin with the end in mind", "covey|end|mind"]),

  // Youth & Modern Life (4)
  m(["john-wooden", "John Wooden", "Coach of character", "youth-modern", "Secular", "1910-2010", "be quick but do not hurry", "wooden|quick|practice"]),
  m(["robert-fulghum", "Robert Fulghum", "Teacher of simple wisdom", "youth-modern", "Secular", "1937-", "everything you need begins with simple kindness", "fulghum|kindness|simple"]),
  m(["shel-silverstein", "Shel Silverstein", "Poet of childhood", "youth-modern", "Secular", "1930-1999", "keep dreaming and keep playing", "silverstein|play|dream"]),
  m(["anne-frank", "Anne Frank", "Young witness of hope", "youth-modern", "Jewish", "1929-1945", "write what you feel and keep hope", "anne-frank|write|hope"]),

  // Sacred Feminine & Masculine (8)
  m(["mary-magdalene", "Mary Magdalene", "Witness of the heart", "sacred-feminine-masculine", "Christian", "1st c.", "let the heart be your teacher", "magdalene|heart|teacher"]),
  m(["rabia-basri", "Rabia al-Adawiyya", "Sufi mystic of love", "sacred-feminine-masculine", "Sufi", "717-801", "love the Beloved beyond fear or reward", "rabia|love|beloved"]),
  m(["teresa-of-avila", "Teresa of Avila", "Carmelite mystic", "sacred-feminine-masculine", "Christian", "1515-1582", "let nothing disturb you, remain in stillness", "teresa|stillness|disturb"]),
  m(["catherine-of-siena", "Catherine of Siena", "Mystic and reformer", "sacred-feminine-masculine", "Christian", "1347-1380", "be who you were made to be", "catherine|be|made"]),
  m(["sojourner-truth", "Sojourner Truth", "Preacher of freedom", "sacred-feminine-masculine", "Christian", "1797-1883", "speak your truth plainly", "sojourner|truth|speak"]),
  m(["red-cloud", "Red Cloud", "Lakota leader", "sacred-feminine-masculine", "Indigenous", "1822-1909", "walk and live in a sacred way", "red-cloud|walk|sacred"]),
  m(["sappho", "Sappho", "Poet of Lesbos", "sacred-feminine-masculine", "Greek", "630-570 BCE", "sing what the heart already feels", "sappho|sing|heart"]),
  m(["julian-of-norwich", "Julian of Norwich", "English mystic", "sacred-feminine-masculine", "Christian", "1342-1416", "rest in the assurance that all shall be well", "julian|well|rest"]),
];
