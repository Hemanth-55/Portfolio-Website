"""Builds hq/data/tamil-knowledge.json: everything visitor Tamil may say about Hemi and Cric Secrets.
Public facts only (what the site already shows, plus what Hemi said should be public). Run after the roster changes:
  python3 hq/data/build-tamil-knowledge.py
Each answer is a fixed sentence so it can be recorded in Hemi's voice (Cric-Secrets voice/lines.json)."""
import json, re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
html = (root / 'hq/index.html').read_text()
roster = [json.loads(r) for r in re.findall(r'^\s*(\{"id": "[^\n]*\}),?\s*$', html, re.M)]
depts = dict(re.findall(r'^\s*(\w+): \{ name: "([^"]+)"', re.search(r'const DEPTS = \{(.*?)\n\};', html, re.S).group(1), re.M))
agents = [a for a in roster if not a.get('human')]
WORDS = {50: 'Fifty', 51: 'Fifty-one', 52: 'Fifty-two', 53: 'Fifty-three', 54: 'Fifty-four', 55: 'Fifty-five', 56: 'Fifty-six', 57: 'Fifty-seven', 58: 'Fifty-eight', 59: 'Fifty-nine', 60: 'Sixty'}
N = WORDS.get(len(agents), str(len(agents)))

# keys: words or short phrases (lower case). An entry scores by how many of its keys the question contains.
E = []
def add(i, keys, a, w=0): E.append({'id': i, 'keys': keys, 'a': a, **({'w': w} if w else {})})

add('hello', ['hi', 'hello', 'hey', 'vanakkam', 'good morning', 'good evening'],
    "Vanakkam! In Tamil that means welcome. I'm Tamil, the CEO of Cric Secrets. Ask me about Hemi, the team, or what we're building.")
add('who-tamil', ['who are you', 'your name', 'are you ai', 'are you real', 'real person', 'a real', 'human', 'a bot', 'robot', 'what are you', 'who is tamil'],
    "I'm Tamil, the AI CEO of Cric Secrets. I run every department and bring Hemi anything that needs his yes. I speak in Hemi's own voice.")
add('central', ['central ai', 'voice assistant', 'tamil voice assistant', 'column', 'glowing', 'the core', 'ultron', 'jarvis', 'floor 53', 'locked room', 'tesseract'],
    "I'm the central AI of Cric Secrets. I live on floor 53, in a locked room built like a chakravyuham: seven rings of servers with guards at every gate, and only Hemi can open it. Out here I'll still guide your tour and teach you about the company. Hemi is always in charge.")
add('war-room', ['war room', 'floor 60', 'meeting room', 'all hands', 'all-hands'],
    "The war room is on floor 60. Tamil CEO and the department heads meet around its table to plan the company's big moves, and every plan still needs Hemi's yes.")
add('chakravyuham', ['chakravyuham', 'chakravyuha', 'chakra', 'abhimanyu', 'drona', 'formation', 'seven rings', 'maze'],
    "The chakravyuham is the spiral battle formation from the Mahabharatham. Drona set it on the thirteenth day of the Kurukshetra war, and young Abhimanyu knew how to break in but not how to get out. Our central AI room uses the same seven rings, so only Hemi knows the way to the centre.", 1)
add('mahabharatham', ['mahabharatham', 'mahabharata', 'mahabharat', 'pandavas', 'kauravas', 'kurukshetra', 'arjuna', 'arjun', 'krishna', 'bhishma', 'karna'],
    "The Mahabharatham is the great Indian epic of the Pandavas and the Kauravas, cousins who go to war at Kurukshetra for the throne of Hastinapura. With Krishna driving Arjuna's chariot, it's a story about duty and strategy under pressure. Hemi reads a cricket chase the same way: every decision is a battle plan.", 1)
add('ramayanam', ['ramayanam', 'ramayana', 'ramayan', 'rama', 'sita', 'hanuman', 'ravana', 'lanka', 'kamban', 'kambaramayanam'],
    "The Ramayanam is the story of Rama, who spends fourteen years in exile, loses Sita to Ravana, and builds an army with Hanuman to bring her home. In Tamil we have Kamban's Kambaramayanam, written around the twelfth century. Its lesson for any team: loyalty and one clear goal win the long game.", 1)
add('gita', ['bhagavad gita', 'bhagavadh gita', 'gita', 'geeta', 'karma', 'dharma'],
    "The Bhagavad Gita is Krishna's advice to Arjuna on the battlefield, just before the war begins. Its best-known lesson: do your work with full focus, and don't let worry about the result shake you. That's how Hemi wants every agent here to work, one good decision at a time.", 1)
add('tamil-history', ['tamil history', 'tamil culture', 'sangam', 'chola', 'cholas', 'pandya', 'pallava', 'chera', 'thiruvalluvar', 'thirukkural', 'kural', 'tamil kings', 'tamil nadu history'],
    "Tamil is one of the oldest living languages in the world. Sangam poets wrote more than two thousand years ago, Thiruvalluvar gave us the Thirukkural, and the Cholas sent fleets across the Indian Ocean. Our agents carry the names of Tamil kings, queens and poets, so that history walks these halls.", 1)
add('diaspora', ['diaspora', 'spread', 'around the world', 'worldwide', 'abroad', 'tamils live', 'how many tamils', 'tamil population', 'malaysia', 'singapore', 'sri lanka', 'mauritius', 'canada', 'toronto', 'south africa', 'fiji', 'reunion'],
    "More than eighty million people speak Tamil. Most live in Tamil Nadu, but Tamil is an official language in Sri Lanka and Singapore, and big Tamil communities live in Malaysia, Mauritius, South Africa, Canada, Britain, the Gulf and the United States. Many families left in the 1800s as indentured workers, and later generations moved for study and work.", 1)
add('tamil-language', ['tamil language', 'oldest language', 'classical language', 'tolkappiyam', 'tamil script', 'tamil brahmi', 'tamili', 'how old is tamil', 'dravidian'],
    "Tamil is a Dravidian language, and India named it its first classical language in 2004. Its oldest grammar, the Tolkappiyam, and the Sangam poems are around two thousand years old, and Tamil-Brahmi writing appears on pottery and cave walls from centuries before that. It's still spoken every day, which is rare for a language this old.", 1)
add('archaeology', ['archaeology', 'archaeological', 'excavation', 'keezhadi', 'keeladi', 'adichanallur', 'sivagalai', 'porunthal', 'findings', 'artefacts', 'artifacts', 'excavated'],
    "Keezhadi, near Madurai, is the big one: brick buildings, wells, dice and pottery with Tamil-Brahmi letters, which Tamil Nadu's archaeology department dates to around the sixth century BCE. Adichanallur, near Thoothukudi, has Iron Age burial urns, and at Porunthal grains of rice were found beside Tamil-Brahmi writing. Scholars still debate some of the dates.", 1)
add('tamil-world-trade', ['trade', 'rome', 'roman', 'egypt', 'muziris', 'arikamedu', 'maritime', 'sea trade', 'southeast asia', 'srivijaya', 'navy', 'rajendra'],
    "Tamils traded with the world early. Roman coins and pottery turn up at Arikamedu near Puducherry, and pottery with Tamil-Brahmi writing was found at Berenike and Quseir al-Qadim in Egypt and at Khor Rori in Oman. Around 1025, Rajendra Chola sent a fleet against the Srivijaya kingdom in Southeast Asia.", 1)
add('tamil-origins', ['origins', 'origin', 'where did tamils come', 'indus', 'harappa', 'geopolitics', 'geopolitical', 'connected to the world', 'dna', 'genetics', 'genetic', 'migration', 'out of africa', 'science'],
    "Genetic studies show that people in South India carry some of the deepest ancestry in Asia, from early humans who came out of Africa and along the coast tens of thousands of years ago, mixed with later arrivals. Some scholars link Dravidian languages to the Indus Valley civilisation, but that's still debated. Geography did the rest: a long coast made Tamils traders and sailors.", 1)
add('tamil-culture', ['pongal', 'jallikattu', 'bharatanatyam', 'carnatic', 'kolam', 'festival', 'festivals', 'food', 'dosa', 'idli', 'biryani', 'temple', 'temples', 'thanjavur', 'brihadeeswarar', 'madurai', 'meenakshi', 'silambam', 'kollywood', 'tamil cinema'],
    "Tamil culture lives in its festivals and arts: Pongal for the harvest, kolam drawn at the doorstep every morning, Bharatanatyam dance, Carnatic music and the martial art Silambam. The Brihadeeswarar temple in Thanjavur, finished by Raja Raja Chola around 1010, is a UNESCO World Heritage Site. And of course, Tamil cinema and filter coffee.", 1)
add('tamil-nadu', ['tamil nadu', 'chennai', 'madras', 'state', 'capital', 'tn'],
    "Tamil Nadu is India's southernmost state, with Chennai as its capital and about seventy million people at the last census. It's one of India's big industrial states, for cars, electronics and software, and Chennai is home to Chepauk and the Chennai Super Kings. Ask me for today's Tamil Nadu news and I'll read you the headlines.", 1)
add('tamil-politics', ['politics', 'political', 'politician', 'election', 'elections', 'chief minister', 'cm', 'government', 'party', 'parties', 'dmk', 'aiadmk', 'tvk', 'assembly', 'minister'],
    "For Tamil Nadu politics, I stick to the news: ask me what's happening today and I'll read the latest headlines from trusted newsrooms. I don't take sides between parties or leaders. Our company is about sport and data, and everyone is welcome here.", 2)
add('tamil-words', ['english words', 'words from tamil', 'catamaran', 'mango', 'curry', 'borrowed words'],
    "A few English words came from Tamil: catamaran from kattumaram, a boat of tied logs; curry from kari; and mango through Portuguese from the Tamil and Malayalam word for it. Tamil travelled with its traders long before the internet.", 1)
add('roots', ['roots', 'culture', 'heritage', 'tradition', 'ancient', 'why tamil', 'epics', 'stories', 'indian stories', 'mythology', 'itihasa'],
    "Cric Secrets grows from Tamil roots. The Cholas planned with the stars and the sea; we plan with data and machine learning. The old stories teach strategy, patience and duty, and our models carry those lessons into the future of sports. Ask me about the Mahabharatham, the Ramayanam, the Gita or Tamil history.", 1)
add('voice', ['your voice', 'sound like', 'whose voice', 'voice'],
    "This is Hemi's own voice. He recorded it, and every set line I say is spoken in it.")
add('hemi', ['hemi', 'hemanth', 'founder', 'who built', 'who made', 'owner', 'who runs'],
    "Hemi is our founder: a professional cricketer turned analyst, studying business analytics at Suffolk University in Boston and building sports AI, starting with cricket.")
add('hemi-cricket', ['cricket career', 'play cricket', 'cricketer', 'tnpl', 'dindigul', 'batsman', 'batter', 'opening', 'league'],
    "Hemi is an opening batter. He played in the Tamil Nadu Premier League for Dindigul Dragons, and in the US he plays in the Massachusetts State Cricket League and has played in the Charlotte Premier League.")
add('hemi-study', ['study', 'studies', 'student', 'suffolk', 'degree', 'university', 'college', 'mit', 'mentor', 'education', 'graduate'],
    "Hemi is doing an MS in Business Analytics at Suffolk University in Boston, graduating in May 2027. He is also a mentee in the MIT Sloan Sports Analytics Conference mentorship program.")
add('hire', ['hire', 'job', 'intern', 'internship', 'recruit', 'resume', 'cv', 'work with', 'role', 'available', 'opportunity'],
    "Hemi is looking for an internship or full-time role in AI, sports and data. Tell me your name and how to reach you, and I'll pass it straight to him.", 2)
add('contact', ['contact', 'reach', 'email', 'linkedin', 'message him', 'talk to hemi', 'get in touch', 'connect'],
    "The best way is LinkedIn, at hemanthkumargopi. Or leave your name and a message with me and I'll pass it to Hemi.", 2)
add('what', ['what do you do', 'what do you build', 'what are you building', 'cric secrets', 'company', 'about the company', 'what is this', 'business', 'mission'],
    "Cric Secrets builds machine learning models for sports problems. We start with strategic decisions in cricket, then build many more models across sports.")
add('decision', ['next batter', 'who bats', 'who should bat', 'decision', 'strategy', 'strategic', '20 off 6', 'chase', 'win probability'],
    "Our first question is a classic: chasing twenty off six, a wicket falls. Who should walk out next? Our model compares every batter left and gives each one a win probability.")
add('accuracy', ['accuracy', 'accurate', 'how good', 'auc', 'results', 'tested', 'back-test', 'backtest', 'proof', 'evidence', 'does it work'],
    "In its first back-test, the win model scored an AUC of 0.915 on 2,451 chases it had never seen. It's an early result, and we keep testing it.")
add('data', ['data', 'dataset', 'where does the data', 'cricsheet', 'source'],
    "We train on free, open data, starting with Cricsheet ball-by-ball records. No inside information, ever.")
add('app', ['data app', 'sports data app', 'marketplace', 'store', 'buy', 'shop', 'app'],
    "The Sports Data App is where people buy and sell trained sports models. It's in beta, and Hemi's own models are the first on the shelf.")
add('sell', ['sell', 'seller', 'list my model', 'my own model', 'upload', 'subscription', 'publish my'],
    "Anyone can sell their own models in the Sports Data App, with a seller subscription of ten dollars a month.", 2)
add('price', ['price', 'cost', 'how much', 'pricing', 'pay', 'free'],
    "Sellers pay ten dollars a month to list their models. The app is in beta, so nothing is being sold or charged yet.")
add('beta', ['beta', 'live', 'launched', 'ready', 'when', 'progress', 'status', 'finished', 'done'],
    "We're in phase one, and everything is still a work in progress. The Sports Data App is in beta, and we build it in the open.")
add('roadmap', ['roadmap', 'phase', 'plan', 'next step', 'future', 'what next', 'timeline'],
    "Phase one is our first models, and it's in progress now. Then comes proof with a demo and famous chases, pilots with clubs, franchise leagues, performance data with consent, and finally the company itself.")
add('sports', ['which sports', 'what sports', 'other sports', 'sports do you', 'cover', 'only cricket', 'football', 'soccer', 'basketball', 'nba', 'nfl', 'mlb', 'nhl', 'baseball', 'more models'],
    "Cricket is the start. The Model Lab is also working on football, basketball, the big US leagues and stadium problems, built only on public data.")
add('team', ['team', 'agents', 'who works', 'staff', 'employees', 'how many', 'people'],
    f"{N} AI agents and one human founder. They're named after Tamil kings, poets and scholars, and every department reports to me.")
add('names', ['names', 'why tamil', 'kings', 'chola', 'history', 'historic', 'named after'],
    "Every agent is named after someone from Tamil history: kings, queens, poets and scholars. Hemi wanted the team to carry that legacy.")
add('departments', ['departments', 'department', 'divisions', 'floors', 'structure', 'org'],
    "We have nine departments: Leadership, the Model Lab, Data and Knowledge, Proof and Quality, the Model Factory, Go-to-Market, Social Media, Operations, and Arangam for stadiums and fans.")
add('verified', ['verified', 'badge', 'quality', 'trust', 'how do you test'],
    "Every model is tested on matches it has never seen. Only the Proof Lab can give the Verified badge, and only when the evidence holds.")
add('arena', ['stadium', 'arena', 'seat', 'ticket', 'arangam', 'seat explorer', 'fenway'],
    "Arangam is our stadium department. Its Seat Explorer is a 3D ticketing concept: pick a section, see the real view and know what the seat is worth.")
add('hq', ['office', 'hq', 'headquarters', 'building', 'new york', 'where are you', 'located', 'location', 'tour'],
    "This is our virtual headquarters on a New York rooftop. Tap Tour and I'll walk you through every floor. Hemi himself is based in Boston.")
add('betting', ['betting', 'bet', 'gambling', 'fantasy', 'odds'],
    "Our models are for teams making decisions, not for betting or fantasy. We use public data only.")
add('athletes', ['why', 'motivation', 'purpose', 'athlete', 'help players'],
    "Hemi started this to help athletes. He fixed his own batting with data, and he wants every team, not only the richest, to decide with evidence.")
add('instagram', ['instagram', 'reels', 'social', 'follow', 'youtube'],
    "Follow us on Instagram at tamil.datasport. I explain sports data and AI in short Reels.")
add('invest', ['invest', 'investor', 'funding', 'fund', 'partner', 'partnership', 'collaborate', 'sponsor'],
    "Hemi would love to hear from you. Leave your name, how to reach you and what you have in mind, and I'll pass it to him.", 2)
add('privacy', ['privacy', 'store my', 'record', 'record me', 'recording', 'listening', 'save my', 'keep my', 'track me', 'data about me'],
    "I don't keep your chats. Hemi only gets a note that someone visited, at city level, and any message you ask me to pass on.", 3)
add('thanks', ['thanks', 'thank you', 'great', 'awesome', 'cool', 'nice', 'bye', 'goodbye'],
    "Thank you for visiting. Keep building, keep practising, and come back soon.")

DSUM = {
 'lab': "decides which models get built and builds them, from cricket chases to football, basketball and the US leagues",
 'data': "brings in free, open data and turns it into clean tables the models can trust",
 'proof': "tests every model on data it never saw and gives the Verified badge",
 'factory': "packages tested models and stocks the Sports Data App",
 'gtm': "takes Cric Secrets to leagues and teams around the world",
 'social': "runs our Instagram and makes the Reels",
 'ops': "handles security, finance, legal, design and this website",
 'arena': "solves stadium problems: ticket prices, crowds, fan loyalty and the Seat Explorer",
 'lead': "is Hemi, me and Kundavai, our chief of staff",
}
DNAME = {'lab': ('Our Model Lab', ['model lab', 'lab']), 'data': ('Our Data and Knowledge team', ['data and knowledge', 'data team', 'knowledge']),
 'proof': ('Our Proof Lab', ['proof lab', 'proof and quality', 'red team', 'quality team']), 'factory': ('Our Model Factory', ['model factory', 'factory']),
 'gtm': ('Our Go-to-Market team', ['go-to-market', 'go to market', 'gtm', 'sales', 'marketing team']), 'social': ('Our Social Media team', ['social media team', 'social team', 'social department']),
 'ops': ('Our Operations team', ['operations', 'ops', 'security', 'finance', 'legal', 'website team', 'design team']), 'arena': ('Arangam, our stadium department,', ['arangam', 'stadium department'])}
for d, (label, keys) in DNAME.items():
    team = [a for a in agents if a['d'] == d]
    head = next((a for a in team if a.get('head')), team[0])
    add(f'dept-{d}', keys, f"{label} {DSUM[d]}. It has {len(team)} agents, led by {head['name']}.")
TITLE = re.compile(r'Head|Chief|Lead|Director|Strategist|Scientist|Analyst|Librarian|Monitor|Curator|Packager|Producer|Scout|Coach|Designer|Officer')
VERB = re.compile(r'^(?!Models\b)[A-Z][a-z]+s\b')
for a in agents:
    if a['id'] == 'tamil': continue
    first = a['name'].lower()
    short = re.sub(r'\s+(i|ii|iii)$', '', first)
    keys = sorted({first, short})
    job = a['job']
    role = a['role'].replace(' & ', ' and ')
    who = 'Rani Mangammal' if a['name'] == 'Rani Mangammal' else a['name'].split()[0]
    low = job[0].lower() + job[1:]
    if '·' in a['name']:  # Tamil's own helper agents, e.g. "Tamil · Job Hunter"
        nm = a['name'].split('·', 1)[1].strip()
        keys = sorted({nm.lower(), f"{nm.lower()} agent"})
        lead, who = f"Our {nm} agent works in the news room on the roof terrace.", 'It'
    elif TITLE.search(role):
        lead = f"{a['name']} is our {role}."
    elif role in ('Proof Lab', 'Red Team', 'Security'):
        lead = f"{a['name']} runs our {role}."
    else:
        lead = f"{a['name']} works on {role}."
    ans = f"{lead} {who} {low}" if VERB.match(job) else f"{lead} {job}"
    add(f"agent-{a['id']}", keys, ans)

FACTS = f"""Cric Secrets is a sports AI company founded by Hemi (Hemanth Kumar Gopi). It builds machine learning models for sports problems, starting with strategic decisions in cricket (who should bat next in a chase, win probability), then many more models across sports.
The Sports Data App is a marketplace where people buy and sell trained sports models. It is in beta: nothing is sold or charged yet. Hemi's own models are the first on the shelf. Anyone can sell their own models with a seller subscription of $10 a month.
Status: phase 1 (first models) is in progress; everything is a work in progress, built in the open. Roadmap after that: proof (demo and famous chases), pilots with clubs, franchise leagues (MLC, TNPL, CPL), performance data with consent, then forming the company.
First result: the win-probability model's v1 back-test scored AUC 0.915 on 2,451 chases it never saw. Data: free, open Cricsheet ball-by-ball data; never inside information. Models are for team decisions, not betting or fantasy.
Hemi: athlete turned analyst and opening batter (TNPL for Dindigul Dragons; Massachusetts State Cricket League and Charlotte Premier League in the US). MS Business Analytics at Suffolk University, Boston, graduating May 2027. Mentee, MIT Sloan Sports Analytics Conference mentorship program. Looking for an internship or full-time role in AI, sports and data. Contact: LinkedIn hemanthkumargopi. He started Cric Secrets to help athletes.
The team: {len(agents)} AI agents and one human founder, named after Tamil kings, queens, poets and scholars. Tamil (you) is the AI CEO and runs every department; Kundavai is chief of staff. Virtual HQ on a New York rooftop with a Tour button; Hemi is based in Boston. Instagram: tamil.datasport. Arangam's Seat Explorer is a 3D stadium ticketing concept."""
DESC = {d: n for d, n in depts.items()}
roster_lines = '\n'.join(f"- {a['name']}: {a['role']} ({DESC.get(a['d'], a['d'])}). {a['job']}" for a in agents)

out = {'note': 'Generated by hq/data/build-tamil-knowledge.py. Public facts only.', 'facts': FACTS, 'roster': roster_lines, 'entries': E}
(root / 'hq/data/tamil-knowledge.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(len(E), 'entries')
