#!/usr/bin/env python3
"""Writes the Primer subject's skills (src/skills/pr-*.json): reading in small steps, as in the old Nigerian
primers, from letters to short stories. Our own words, with Nigerian names, food and places. Ages 4-5 and 6-7 only.
Run from the repository: python3 scripts/make-primer.py"""
import json
import os

OUT = 'src/skills'
GENERIC = 'letters'
skills = []


def skill(id, order, title, teach, qs, emoji, prompt='{q_en}', say=None):
    band = '4-5' if order <= 16 else '6-7'
    stage = (order - 1) // 8
    bank = [[q, a, w1, w2, why] for q, a, w1, w2, why, _ in qs]
    emojis = [e or emoji for *_, e in qs]
    q0 = bank[0]
    text = {'title': title, 'teach': teach, 'prompt': prompt, 'reason': '{why_en}'}
    if say:
        text['say'] = say
    skills.append({'id': id, 'kind': 'bank', 'subject': 'primer', 'stage': stage, 'ages': [band], 'order': order, 'only': 'en',
                   'params': {'emojis': emojis, 'bank': {'en': bank}}, 'emoji': emoji,
                   'example': {'i': 0, 'q_en': q0[0], 'answer_en': q0[1], 'why_en': q0[4]}, 'text': {'en': text}})


def spell(w):
    return '-'.join(w)


LISTEN = 'Listen, then tap the word you hear.'
SPELL = 'Listen. Which is the right spelling?'
PIC = {'bat': 'animal-bat', 'van': 'minibus', 'map': 'map', 'fog': 'fog', 'fox': 'animal-fox', 'bus': 'bus', 'sun': 'sun',
       'clock': 'clock', 'sled': 'sled', 'frog': 'animal-frog', 'crab': 'animal-crab', 'snail': 'animal-snail', 'snow': 'snow',
       'rain': 'rain', 'star': 'star', 'horse': 'animal-horse', 'shark': 'animal-shark', 'girl': 'girl', 'storm': 'storm',
       'gift': 'gift', 'box': 'gift', 'bell': 'bell', 'moon': 'moon', 'house': 'house', 'cake': 'cake', 'king': 'medal'}

# A word for each letter, with a picture where we have one.
LW = {'a': ('apple', 'fruit-apple'), 'b': ('bus', 'bus'), 'c': ('cake', 'cake'), 'd': ('deer', 'deer'), 'e': ('elephant', 'animal-elephant'),
      'f': ('frog', 'animal-frog'), 'g': ('grapes', 'fruit-grapes'), 'h': ('house', 'house'), 'i': ('insect', 'animal-lady-beetle'),
      'j': ('jam', GENERIC), 'k': ('key', 'key'), 'l': ('lion', 'animal-lion'), 'm': ('mango', 'fruit-mango'), 'n': ('nest', GENERIC),
      'o': ('octopus', 'animal-octopus'), 'p': ('parrot', 'animal-parrot'), 'q': ('queen', GENERIC), 'r': ('rabbit', 'animal-rabbit'),
      's': ('sun', 'sun'), 't': ('tiger', 'animal-tiger'), 'u': ('umbrella', 'umbrella'), 'v': ('van', 'minibus'),
      'w': ('watermelon', 'fruit-watermelon'), 'x': ('box', 'gift'), 'y': ('yam', GENERIC), 'z': ('zebra', 'animal-zebra')}
# Letters that look alike, for the wrong answers.
BIG = dict(A='HV', B='DP', C='GO', D='BO', E='FB', F='EP', G='CQ', H='AN', I='LT', J='LU', K='XR', L='IJ', M='NW', N='MH', O='QC',
           P='RB', Q='OG', R='PK', S='ZC', T='IF', U='VJ', V='UY', W='MV', X='KY', Y='VX', Z='SN')
SMALL = dict(a='oe', b='dp', c='eo', d='bq', e='ca', f='tl', g='qy', h='nb', i='jl', j='iy', k='hx', l='it', m='nw', n='mh', o='ac',
             p='qb', q='pg', r='nv', s='zc', t='fl', u='nv', v='uw', w='vm', x='ky', y='gv', z='sx')
L = 'abcdefghijklmnopqrstuvwxyz'
VOW = 'aeiou'


def where(letter):
    return f'at the end of {LW[letter][0]}' if letter == 'x' else f'at the start of {LW[letter][0]}'


# Ages 4 to 5
skill('pr-big-letters', 1, 'Big letters A to Z', 'Every letter has a big shape and a small shape. Big letters are called capital letters: A, B, C.',
      [(f'Find the big letter {u}.', u, BIG[u][0], BIG[u][1], f'This is big {u}, the letter {where(u.lower())}.', LW[u.lower()][1]) for u in L.upper()],
      'letters', 'Listen, then tap the big letter you hear.', '{q_en}')
skill('pr-small-letters', 2, 'Small letters a to z', 'Small letters are the ones we read most. Look closely: b and d face different ways.',
      [(f'Find the small letter {x}.', x, SMALL[x][0], SMALL[x][1], f'This is small {x}, the letter {where(x)}.', LW[x][1]) for x in L],
      'memo', 'Listen, then tap the small letter you hear.', '{q_en}')
skill('pr-big-small', 3, 'Big and small letters together', 'Each small letter has a big letter that goes with it: a and A, b and B, g and G.',
      [(f'Which big letter goes with small {x}?', x.upper(), BIG[x.upper()][0], BIG[x.upper()][1],
        f'Small {x} and big {x.upper()} are the same letter, as in {LW[x][0]}.', LW[x][1]) for x in L], 'books')
skill('pr-letter-after', 4, 'Which letter comes next?', 'Say the alphabet slowly: a, b, c, d. The letter after c is d.',
      [(f'Which letter comes after {L[i]}?', L[i + 1], L[i - 1] if i else L[i + 2], L[i + 3] if i < 23 else L[i - 2],
        f'{L[i]}, {L[i + 1]}: {L[i + 1]} comes straight after {L[i]}.', GENERIC) for i in range(25)], 'scroll')
skill('pr-letter-before', 5, 'Which letter comes before?', 'Say the alphabet slowly: a, b, c, d. The letter before d is c.',
      [(f'Which letter comes before {L[i]}?', L[i - 1], L[i + 1] if i < 25 else L[i - 3], L[i - 2] if i > 1 else L[i + 2],
        f'{L[i - 1]}, {L[i]}: {L[i - 1]} comes just before {L[i]}.', GENERIC) for i in range(1, 26)], 'calendar')

START = {'a': 'ant apple arm', 'b': 'ball bus bed', 'c': 'cat cake cup', 'd': 'dog deer drum', 'e': 'egg elephant end', 'f': 'fish frog fan',
         'g': 'goat grapes gate', 'h': 'hen house hat', 'i': 'ink insect igloo', 'j': 'jug jam jump', 'k': 'kite key king', 'l': 'leg lion lamp',
         'm': 'mat mango moon', 'n': 'nest net nose', 'o': 'ox octopus on', 'p': 'pot parrot pen', 'q': 'queen quick quiet', 'r': 'rat rabbit red',
         's': 'sun sock sand', 't': 'tap tiger ten', 'u': 'up umbrella under', 'v': 'van vest vet', 'w': 'web watermelon wet',
         'y': 'yam yes yellow', 'z': 'zebra zip zoo'}
# Letters that can make the same first sound are never a wrong answer for each other.
SOUNDALIKE = {'c': 'kqs', 'k': 'cq', 'q': 'ck', 's': 'cz', 'z': 's', 'j': 'g', 'g': 'j', 'y': 'i', 'i': 'y'}


def two_others(letter):
    out = [x for x in 'bdfhlmnprtwaeiou' if x != letter and x not in SOUNDALIKE.get(letter, '')]
    k = L.index(letter)
    return out[k % len(out)], out[(k + 5) % len(out)]


qs = []
for letter, ws in START.items():
    a, b, c = ws.split()
    w1, w2 = two_others(letter)
    qs.append((f'Which letter do {a}, {b} and {c} start with?', letter, w1, w2,
               f'{a.capitalize()}, {b} and {c} all start with the {letter} sound: {letter}-{letter}-{a}.', LW[letter][1]))
skill('pr-start-letters', 6, 'Words that start the same', 'Some words start with the same sound: bus, ball and bed all start with b.', qs, 'speech')

TWO = [('at', 'an it'), ('an', 'at in'), ('am', 'an as'), ('as', 'is at'), ('in', 'on an'), ('is', 'it as'), ('it', 'at is'), ('if', 'it of'),
       ('on', 'in no'), ('of', 'on if'), ('up', 'us at'), ('us', 'up as'), ('we', 'me he'), ('he', 'we be'), ('me', 'my we'), ('be', 'he by'),
       ('go', 'so no'), ('no', 'on so'), ('so', 'go to'), ('to', 'do go'), ('do', 'to no'), ('my', 'me by'), ('by', 'my be'), ('ox', 'on of')]
skill('pr-two-letter-words', 7, 'Two-letter words', 'Small words have just two sounds. Put them together: a-t says at, u-p says up.',
      [(f'Find the word {w}.', w, d.split()[0], d.split()[1], f'{spell(w)} says {w}.', GENERIC) for w, d in TWO], 'letters', LISTEN, '{q_en}')


def find_words(rows):
    return [(f'Find the word {w}.', w, a, b, f'{spell(w)} says {w}.', PIC.get(w)) for w, a, b in (r.split() for r in rows)]


SHORT = {
    'a': ['cat hat cut', 'bat bad bit', 'hat hot ham', 'mat map man', 'rat ran rot', 'fan fin can', 'man men mat', 'pan pin pat', 'van can vet',
          'can cap cot', 'cap cup tap', 'map mop mad', 'tap top tan', 'bag big bad', 'rag rug ram', 'jam ham jet', 'ram rim rat', 'dad did mad',
          'pad pod sad', 'sad sat bad'],
    'e': ['hen pen him', 'bed bad bud', 'red rod fed', 'pen pin hen', 'ten tin net', 'net nut wet', 'wet web wit', 'jet jot get', 'leg log peg',
          'peg pig beg', 'men man met', 'set sat sit', 'vet vat yet', 'web wet wed', 'yes yet yak', 'pet pot pit', 'let lot lit', 'den din pen',
          'fed fad bed', 'beg bag bug'],
    'i': ['pig peg big', 'big bag dig', 'dig dog wig', 'wig win wag', 'pin pen tin', 'tin ten fin', 'fin fan bin', 'bin ban pin', 'sit sat hit',
          'hit hat hip', 'lip lap hip', 'hip hop him', 'zip zap sip', 'six sit fix', 'kid kit lid', 'lid led kid', 'mix fix max', 'fix six fox',
          'win wit bin', 'rib rob rid'],
    'o': ['dog dig log', 'log leg fog', 'fog fig hog', 'hog hug dog', 'hot hat pot', 'pot pit dot', 'dot dog cot', 'cot cat hot', 'top tip mop',
          'mop map hop', 'hop hip pop', 'pop pup top', 'box fox bog', 'fox fix box', 'rod red nod', 'nod not rod', 'job jab rob', 'rob rub sob',
          'sob sub rob', 'rot rat not'],
    'u': ['sun sin run', 'bus bun bat', 'run ran rug', 'rug rag bug', 'bug bag hug', 'hug hut mug', 'mug mud jug', 'jug jog rug', 'cup cap pup',
          'pup pip cup', 'cut cat hut', 'hut hat nut', 'nut net cut', 'mud mad bud', 'bud bad bun', 'bun ban sun', 'gum gem hum', 'hum him gum',
          'tub tab rub', 'rub rob tub'],
}
for n, (v, rows) in enumerate(SHORT.items()):
    first = rows[0].split()[0]
    skill(f'pr-short-{v}', 8 + n, f'Reading words with {v}, as in {first}',
          f'{v} as in {first}: {spell(first)} says {first}. Say each sound, then put them together.',
          find_words(rows), ['openbook', 'notes', 'books', 'scroll', 'memo'][n], LISTEN, '{q_en}')

MID = 'bag hat jam pen leg web pig lip six dog mop box sun mug cup van bed fin hot bus'.split()


def other_vowels(v, k):
    rest = [x for x in VOW if x != v]
    return rest[k % 4], rest[(k + 1) % 4]


skill('pr-middle-sound', 13, 'The sound in the middle', 'Say a word slowly: c-a-t. The sound in the middle is a.',
      [(f'Which sound is in the middle of {w}?', w[1], *other_vowels(w[1], k), f'{spell(w)}: the middle sound is {w[1]}.', PIC.get(w))
       for k, w in enumerate(MID)], 'speech', 'Listen. Which sound is in the middle?', '{q_en}')


def vowel_swaps(w):
    others = [w[0] + x + w[2:] for x in VOW if x != w[1]]
    return others[0], others[2]


SP = 'cab nap lap wag gap ham met bet kit bit rim pit lot not tug dug sum mum pod fit'.split()
skill('pr-spell-short', 14, 'Spell short words', 'To spell a word, say it slowly and write each sound: m-u-g.',
      [(f'How do you spell {w}?', spell(w), spell(vowel_swaps(w)[0]), spell(vowel_swaps(w)[1]), f'{w} is spelt {spell(w)}.', None) for w in SP],
      'memo', SPELL, '{q_en}')

SIGHT = [('the', 'then she', 'The cat sat on the mat.'), ('and', 'an end', 'Ada and Tunde play.'), ('you', 'your yes', 'Can you see me?'),
         ('see', 'seed she', 'I can see a bird.'), ('for', 'far fur', 'This gift is for you.'), ('was', 'saw has', 'It was hot today.'),
         ('said', 'sad sand', 'Mum said yes.'), ('they', 'then the', 'They go to school.'), ('are', 'art ear', 'We are happy.'),
         ('she', 'he see', 'She has a red bag.'), ('like', 'lake look', 'I like rice.'), ('come', 'came some', 'Come and eat.'),
         ('here', 'her there', 'Here is my book.'), ('look', 'lock book', 'Look at the moon.'), ('have', 'hive gave', 'I have a pen.'),
         ('with', 'will wish', 'Come with me.'), ('this', 'these his', 'This is my cup.'), ('what', 'that want', 'What is your name?'),
         ('all', 'ball ill', 'We all sing.'), ('went', 'want wet', 'We went to the market.')]
skill('pr-key-words', 15, 'Words we read a lot', 'Some words come again and again: the, and, said, was. Learn them by heart, and reading gets quick.',
      [(f'Find the word {w}.', w, d.split()[0], d.split()[1], f'{w} is a word we read a lot: “{s}”', None) for w, d, s in SIGHT],
      'openbook', LISTEN, '{q_en}')

SENT = [('The cat is on the mat. Where is the cat?', 'on the mat', 'in the box', 'under the bed', None),
        ('Ada has a red hat. What colour is her hat?', 'red', 'blue', 'green', None),
        ('The dog is in the box. Where is the dog?', 'in the box', 'on the bed', 'by the tree', 'gift'),
        ('Tunde has six eggs. How many eggs has he got?', 'six', 'two', 'ten', None),
        ('The sun is hot. What is hot?', 'the sun', 'the moon', 'the rain', 'sun'),
        ('Mum got a big fish. What did Mum get?', 'a fish', 'a hen', 'a cup', None),
        ('The hen sat on the nest. What sat on the nest?', 'the hen', 'the cat', 'the goat', 'chick'),
        ('Musa can run fast. What can Musa do?', 'run fast', 'swim', 'sing', 'footprints'),
        ('The bus is red. What is red?', 'the bus', 'the cup', 'the door', 'bus'),
        ('Bisi has a pet goat. What pet does Bisi have?', 'a goat', 'a dog', 'a cat', None),
        ('The pot is on the fire. Where is the pot?', 'on the fire', 'in the bag', 'on the bed', 'fire'),
        ('Kemi has a cup of milk. What is in the cup?', 'milk', 'tea', 'juice', None),
        ('The bag is under the bed. Where is the bag?', 'under the bed', 'on the bed', 'in the bus', 'backpack'),
        ('Dad sat on a mat. Who sat on the mat?', 'Dad', 'Mum', 'Ada', None),
        ('Emeka put his pen in his bag. Where is the pen?', 'in his bag', 'on the desk', 'in the pot', 'backpack'),
        ('The rat ran to the hut. Where did the rat run?', 'to the hut', 'to the tree', 'to the bus', 'animal-mouse'),
        ('Ngozi has ten yams. How many yams has she got?', 'ten', 'six', 'five', None),
        ('The fan is on. Is the fan on or off?', 'on', 'off', 'gone', None),
        ('Chidi fed the hen. What did Chidi feed?', 'the hen', 'the dog', 'the fish', 'chick'),
        ('It is wet. The rain is falling. What is falling?', 'the rain', 'the sun', 'the leaves', 'rain')]
skill('pr-read-sentences', 16, 'Read a little sentence', 'Read the sentence, then answer. The answer is in the sentence.',
      [(q, a, w1, w2, f'The sentence says: “{q.rsplit(". ", 1)[0]}.”', e) for q, a, w1, w2, e in SENT], 'openbook')

# Ages 6 to 7
BLEND_L = ['black back block', 'clap cap slap', 'clock lock click', 'club cub clip', 'flag flat frog', 'flat fat flap', 'flip lip slip',
           'glad lad glum', 'glass grass class', 'plan pan plum', 'plug pug slug', 'plum plus glum', 'slip sip ship', 'sled led slid',
           'slug snug plug', 'clip lip slip', 'fly fry sly', 'glow grow slow', 'blink link brink', 'slam slim clam']
skill('pr-blends-l', 17, 'Two sounds together: bl, cl, fl', 'Some words start with two sounds that slide together: f-l-a-g says flag, c-l-a-p says clap.',
      find_words(BLEND_L), 'letters', LISTEN, '{q_en}')
BLEND_R = ['frog fog from', 'brick trick kick', 'bring ring string', 'crab cab grab', 'crop cop drop', 'drum rum plum', 'drip dip trip',
           'dress press mess', 'from form prom', 'grass glass gas', 'grin grip bin', 'green queen grin', 'press dress pass', 'pram ram tram',
           'tree free three', 'trip tip drip', 'truck duck trick', 'train rain drain', 'brush rush crush', 'crown clown brown']
skill('pr-blends-r', 18, 'Two sounds together: br, dr, tr', 'Some words start with a sound and an r that slide together: t-r-e-e says tree, f-r-o-g says frog.',
      find_words(BLEND_R), 'notes', LISTEN, '{q_en}')
END = 'lamp camp jump pond hand sand tent milk desk nest fast lost gift soft belt help bank pink must list'.split()
skill('pr-spell-endings', 19, 'Spell words that end in two sounds',
      'Listen to the end of a word: lamp ends with two sounds, m and p, so it has both letters: l-a-m-p.',
      [(f'How do you spell {w}?', spell(w), spell(w[:-2] + w[-1]), spell(w[:-1]),
        f'{w} is spelt {spell(w)}: listen for both sounds at the end, {w[-2]} and {w[-1]}.', PIC.get(w)) for w in END],
      'memo', SPELL, '{q_en}')
SH = ['ship chip sip', 'shop chop hop', 'shed bed sled', 'shell sell bell', 'fish fist dish', 'dish fish wish', 'wish with wash', 'chip ship tip',
      'chin shin thin', 'chop shop top', 'much mush such', 'lunch bunch lump', 'chat that hat', 'thin chin tin', 'three tree free',
      'bath bat path', 'moth mop math', 'teeth teach tooth', 'cheese these chess', 'shut hut shot']
skill('pr-sh-ch-th', 20, 'sh, ch and th', 'Two letters can make one sound: sh as in ship, ch as in chip, th as in thin.',
      find_words(SH), 'speech', LISTEN, '{q_en}')
CK = ['duck dock luck', 'sock sack suck', 'kick lick kit', 'back bag pack', 'neck deck nick', 'rock rack sock', 'lock look luck', 'ring rung sing',
      'sing sang sink', 'king kin wing', 'wing win wink', 'long lung song', 'song sang sung', 'bang band bank', 'think thing thick',
      'sink sing pink', 'drink drank brink', 'pack peck back', 'thank think tank', 'sank sunk sack']
skill('pr-ck-ng-nk', 21, 'Word endings: ck, ng, nk', 'Listen to the end of a word: duck ends with ck, ring ends with ng, pink ends with nk.',
      find_words(CK), 'bell', LISTEN, '{q_en}')
MAGIC = [('cap', 'cape', 'cope'), ('tap', 'tape', 'tip'), ('hat', 'hate', 'hot'), ('mad', 'made', 'mud'), ('can', 'cane', 'cone'),
         ('man', 'mane', 'mine'), ('pin', 'pine', 'pane'), ('kit', 'kite', 'kid'), ('bit', 'bite', 'bet'), ('fin', 'fine', 'fan'),
         ('rid', 'ride', 'rod'), ('hid', 'hide', 'had'), ('dim', 'dime', 'dome'), ('hop', 'hope', 'hip'), ('not', 'note', 'net'),
         ('rob', 'robe', 'rib'), ('cub', 'cube', 'cab'), ('tub', 'tube', 'tab'), ('cut', 'cute', 'cot'), ('us', 'use', 'up')]


def vowel_of(w):
    return next(x for x in w if x in VOW)


skill('pr-magic-e', 22, 'The magic e', 'An e at the end of a word makes the vowel say its name: cap becomes cape, pin becomes pine.',
      [(f'Add an e to {a}. What new word do you get?', b, a, c, f'The e at the end makes the {vowel_of(a)} say its name: {a} becomes {b}.', None)
       for a, b, c in MAGIC], 'sparkles')
EE = ['sheep sleep shop', 'feet feed fat', 'seed seen sad', 'sleep sweep slip', 'jeep deep jump', 'queen green quick', 'beef beep leaf',
      'keep kept deep', 'deep dip peep', 'eat at ear', 'leaf loaf leap', 'bead bed beak', 'team tram steam', 'seat set sweat', 'peach pinch beach',
      'dream drum cream', 'clean clan cream', 'meal mill seal', 'leap lap heap', 'heat hot beat']
skill('pr-ee-ea', 23, 'ee and ea', 'ee and ea both say the long e sound: ee as in sheep, ea as in leaf.', find_words(EE), 'seedling', LISTEN, '{q_en}')
AI = ['rain ran ruin', 'snail nail sail', 'paint pant print', 'day dry dog', 'say saw sit', 'tray try toy', 'stay say sty', 'boat bat coat',
      'coat cot goat', 'goat got gate', 'soap soup sap', 'toast test coast', 'snow slow now', 'grow glow grew', 'low law slow',
      'chain chin cheap', 'nail nil snail', 'clay claw play', 'float flat flute', 'spray spry stray']
skill('pr-ai-ay-oa-ow', 24, 'ai, ay, oa and ow', 'ai and ay say the long a sound: rain, day. oa and ow can say the long o sound: boat, snow.',
      find_words(AI), 'sun-rain', LISTEN, '{q_en}')
SYL = [('banana', 'ba, na, na', 'fruit-banana'), ('sun', 'sun', 'sun'), ('school', 'school', 'school'), ('bread', 'bread', None),
       ('apple', 'ap, ple', 'fruit-apple'), ('table', 'ta, ble', None), ('pencil', 'pen, cil', None), ('mango', 'man, go', 'fruit-mango'),
       ('window', 'win, dow', None), ('rabbit', 'rab, bit', 'animal-rabbit'), ('market', 'mar, ket', None),
       ('elephant', 'el, e, phant', 'animal-elephant'), ('umbrella', 'um, brel, la', 'umbrella'), ('tomato', 'to, ma, to', None),
       ('computer', 'com, pu, ter', 'computer'), ('butterfly', 'but, ter, fly', 'animal-butterfly'),
       ('watermelon', 'wa, ter, mel, on', 'fruit-watermelon'), ('caterpillar', 'cat, er, pil, lar', None), ('Nigeria', 'Ni, ge, ri, a', 'map'),
       ('alligator', 'al, li, ga, tor', None)]


def claps(n):
    return [str(n + 1), str(n + 2)] if n == 1 else [str(n - 1), str(n + 1)]


def clap_why(word, parts):
    n = parts.count(',') + 1
    return f'{word.capitalize()} is one clap.' if n == 1 else f'{parts}: {n} claps.'


skill('pr-claps', 25, 'Clap the parts of a word', 'Clap as you say a word. Each clap is one part: ba, na, na. Banana has 3 claps.',
      [(f'Clap the word {w}. How many claps?', str(p.count(',') + 1), *claps(p.count(',') + 1), clap_why(w, p), e) for w, p, e in SYL], 'music')
AR = ['car cat core', 'star stir stay', 'park perk pack', 'farm firm form', 'arm am harm', 'shark share short', 'card cord cart', 'fork fort park',
      'horse hose house', 'corn con born', 'storm stem store', 'short shirt shot', 'sport spot short', 'bird bid bard', 'girl grill curl',
      'her hen here', 'fern fan firm', 'turn torn tin', 'nurse nose purse', 'burn barn bun']
skill('pr-ar-or-er', 26, 'ar, or, er, ir and ur', 'An r changes the sound before it: car, fork. er, ir and ur all sound the same: her, bird, turn.',
      find_words(AR), 'star', LISTEN, '{q_en}')
NUM = [(1, 'one', 'won', 'own'), (2, 'two', 'too', 'tow'), (3, 'three', 'tree', 'there'), (4, 'four', 'for', 'fore'), (5, 'five', 'fife', 'fiv'),
       (6, 'six', 'siks', 'sixx'), (7, 'seven', 'sevan', 'saven'), (8, 'eight', 'ate', 'eigth'), (9, 'nine', 'nien', 'nin'), (10, 'ten', 'tin', 'tenn'),
       (11, 'eleven', 'elevan', 'eleben'), (12, 'twelve', 'twelf', 'twelv'), (13, 'thirteen', 'thirty', 'therteen'),
       (14, 'fourteen', 'forty', 'forteen'), (15, 'fifteen', 'fifty', 'fiveteen'), (16, 'sixteen', 'sixty', 'sixten'),
       (17, 'seventeen', 'seventy', 'seventen'), (18, 'eighteen', 'eighty', 'eightteen'), (19, 'nineteen', 'ninety', 'nineten'),
       (20, 'twenty', 'twelve', 'twenti')]
skill('pr-number-words', 27, 'Spell the numbers one to twenty', 'Numbers have words too: 3 is three, 13 is thirteen, 20 is twenty.',
      [(f'How do you write {n} in words?', w, a, b, f'{n} is written {w}.', 'abacus') for n, w, a, b in NUM], 'abacus')
SENTS = ['Ada can read a book.', 'Tunde is my friend.', 'We go to school on Monday.', 'I like jollof rice.', 'The bus is full.', 'Musa has a new ball.',
         'My mum sells fruit at the market.', 'It is very hot today.', 'Kemi and I play ludo.', 'The goat ate the grass.', 'Lagos is a big city.',
         'Chidi lives in Enugu.', 'We eat yam on Sunday.', 'I can see the moon.', 'Bisi drew a red fish.', 'The rain fell all night.',
         'Emeka wants a drink.', 'Grandma tells us stories.', 'Our teacher is kind.', 'Funmi has two brothers.']
RULE = 'A sentence starts with a capital letter and ends with a full stop.'


def wrong_sentences(s):
    """Two wrong ways to write sentence s, and the reason."""
    w1 = s[0].lower() + s[1:]
    words = s.split(' ')
    caps = [i for i, x in enumerate(words) if i > 0 and x[0].isupper()]
    if not caps:
        return w1, s[:-1], RULE
    i = caps[0]
    name = words[i].rstrip('.')
    words[i] = 'i' if words[i] == 'I' else words[i][0].lower() + words[i][1:]
    why = f'{RULE} The word I is always a capital letter.' if name == 'I' else f'{RULE} {name} starts with a capital letter too.'
    return w1, ' '.join(words), why


skill('pr-capital-full-stop', 28, 'Capital letters and full stops',
      'A sentence starts with a capital letter and ends with a full stop. Names and the word I have capital letters too.',
      [('Which sentence is written correctly?', s, *wrong_sentences(s), 'memo') for s in SENTS], 'memo')
SILENT = [('knee', 'k', 'n', 'e'), ('knot', 'k', 'n', 't'), ('knife', 'k', 'n', 'f'), ('knock', 'k', 'n', 'o'), ('lamb', 'b', 'l', 'm'),
          ('thumb', 'b', 'm', 'u'), ('comb', 'b', 'c', 'm'), ('climb', 'b', 'c', 'm'), ('write', 'w', 'r', 't'), ('wrist', 'w', 'r', 's'),
          ('wrong', 'w', 'r', 'o'), ('wrap', 'w', 'r', 'p'), ('sign', 'g', 's', 'n'), ('ghost', 'h', 'g', 's'), ('castle', 't', 'c', 's'),
          ('listen', 't', 'l', 's'), ('whistle', 't', 's', 'l'), ('half', 'l', 'h', 'f'), ('talk', 'l', 't', 'k'), ('island', 's', 'l', 'd')]
skill('pr-silent-letters', 29, 'Letters we do not hear', 'Some letters are written but not said: the k in knee, the b in lamb, the w in write.',
      [(f'Which letter do we not hear in {w}?', s, a, b, f'In {w}, we write the {s} but do not say it.', None) for w, s, a, b in SILENT], 'speech')

PASSAGES = [
    ('Ada went to the market with Mum. They bought tomatoes and pepper. Ada carried the basket. Who carried the basket?', 'Ada', 'Mum', 'Dad', 'Ada carried the basket.'),
    ('Tunde has a green kite. He flew it on a windy day. The kite went very high. What colour is the kite?', 'green', 'red', 'yellow', 'Tunde has a green kite.'),
    ('It rained all morning. Musa wore his boots. He jumped in a big puddle. What did Musa wear?', 'his boots', 'his hat', 'his slippers', 'Musa wore his boots.'),
    ('Kemi’s school starts at eight o’clock. She leaves home at seven. She walks with her brother. Who does Kemi walk with?', 'her brother', 'her sister', 'her teacher', 'She walks with her brother.'),
    ('Chidi planted a seed in a pot. He watered it every day. Soon a little plant grew. What did Chidi plant?', 'a seed', 'a tree', 'a flower', 'Chidi planted a seed in a pot.'),
    ('Grandma made pounded yam for lunch. Everyone ate it with egusi soup. Bisi asked for more. What soup did they eat?', 'egusi soup', 'pepper soup', 'okra soup', 'Everyone ate it with egusi soup.'),
    ('The bus was full of children. They sang songs all the way. They were going to the zoo. Where were they going?', 'to the zoo', 'to school', 'to the beach', 'They were going to the zoo.'),
    ('Funmi lost her pencil. She looked under her desk. It was in her bag all the time. Where was the pencil?', 'in her bag', 'under her desk', 'on the floor', 'It was in her bag all the time.'),
    ('Emeka has three goats and two hens. He feeds them every morning. How many goats does Emeka have?', 'three', 'two', 'five', 'Emeka has three goats.'),
    ('The sun was very hot. Ngozi sat under a mango tree. She ate a sweet mango. Where did Ngozi sit?', 'under a mango tree', 'in the house', 'by the river', 'Ngozi sat under a mango tree.'),
    ('Dad fixed the old radio. Now it plays music again. Everyone danced. What did Dad fix?', 'the radio', 'the fan', 'the car', 'Dad fixed the old radio.'),
    ('Aisha wrote a letter to her aunt in Kano. She posted it on Friday. Where does her aunt live?', 'in Kano', 'in Lagos', 'in Abuja', 'Aisha wrote to her aunt in Kano.'),
    ('Our class planted flowers by the gate. The flowers are red and yellow. Bees come to visit them. Where are the flowers?', 'by the gate', 'behind the school', 'in the classroom', 'Our class planted flowers by the gate.'),
    ('Tobi woke up late. He ran all the way to school. He was still on time! Was Tobi late for school?', 'no, he was on time', 'yes, he was late', 'he did not go', 'He was still on time.'),
    ('Mum bought a new mat. It is blue with white stars. We put it in the sitting room. What is on the mat?', 'white stars', 'red flowers', 'green fish', 'It is blue with white stars.'),
    ('The cat chased a rat. The rat ran into a hole. The cat sat and waited. Where did the rat go?', 'into a hole', 'up a tree', 'into the kitchen', 'The rat ran into a hole.'),
    ('Uche likes football. He plays every Saturday. His team is called the Lions. When does Uche play football?', 'on Saturday', 'on Monday', 'every day', 'He plays every Saturday.'),
    ('Bola broke a cup. She said sorry to Mum. Mum gave her a hug. What did Bola break?', 'a cup', 'a plate', 'a window', 'Bola broke a cup.'),
    ('The farmer grows cassava and maize. He sells them at the market. What does the farmer grow?', 'cassava and maize', 'rice and beans', 'yams and pepper', 'The farmer grows cassava and maize.'),
    ('Seun has a little sister. Her name is Dami. Dami is two years old. How old is Dami?', 'two', 'four', 'ten', 'Dami is two years old.')]
skill('pr-read-answer', 30, 'Read and answer', 'Read all of it, then read the question. Find the sentence that answers it.',
      [(q, a, w1, w2, f'It says: “{s}”', 'openbook') for q, a, w1, w2, s in PASSAGES], 'openbook')
RHYME = [('cake', 'lake', 'cook', 'cape'), ('night', 'light', 'nine', 'nest'), ('book', 'look', 'boat', 'bank'), ('star', 'car', 'stop', 'stir'),
         ('ring', 'king', 'rang', 'rug'), ('bell', 'shell', 'ball', 'belt'), ('coat', 'goat', 'cat', 'cot'), ('rain', 'train', 'ran', 'rail'),
         ('fish', 'dish', 'fist', 'fig'), ('moon', 'spoon', 'mean', 'mood'), ('hat', 'mat', 'hot', 'hit'), ('pen', 'hen', 'pin', 'pan'),
         ('sock', 'rock', 'sick', 'sack'), ('jug', 'rug', 'jog', 'jig'), ('house', 'mouse', 'horse', 'hose'), ('chair', 'hair', 'chain', 'cheer'),
         ('nose', 'rose', 'nest', 'nice'), ('fox', 'box', 'fix', 'fog'), ('bed', 'red', 'bad', 'bud'), ('sand', 'hand', 'send', 'sound')]
skill('pr-rhyming-words', 31, 'Words that rhyme', 'Words rhyme when they sound the same at the end: cake, lake and snake.',
      [(f'Which word rhymes with {a}?', b, c, d, f'{a.capitalize()} and {b} rhyme: they sound the same at the end.', PIC.get(a)) for a, b, c, d in RHYME],
      'music')
STORY = [
    ('Ada’s mum gave her money for bread. On the way, Ada saw her friend crying, because she had dropped her lunch. Ada shared her bread with her. How did Ada help her friend?', 'She shared her bread.', 'She bought a toy.', 'She went home.', 'Ada shared her bread with her friend.'),
    ('Musa practised reading every night. At first it was hard. After many weeks, he could read a whole book. How did Musa get better at reading?', 'He practised every night.', 'He stopped reading.', 'He watched TV.', 'Musa practised every night, so he got better.'),
    ('The sky grew dark and the wind blew hard. Mum quickly took the clothes off the line. A few minutes later, it began to rain. Why did Mum take the clothes in?', 'Rain was coming.', 'The clothes were dirty.', 'It was bedtime.', 'The dark sky and strong wind showed that rain was coming.'),
    ('Tunde forgot his water bottle. At break time he was very thirsty. Chidi gave him some water. How did Tunde feel at break time?', 'thirsty', 'sleepy', 'angry', 'It says he was very thirsty.'),
    ('Kemi planted beans in two pots. She watered one pot every day. She forgot the other pot. Only the watered beans grew. Why did only one pot of beans grow?', 'It got water.', 'It was bigger.', 'It was red.', 'Plants need water, and only one pot got water.'),
    ('First, Bisi washed her hands. Next, she ate her rice. Last, she washed her plate. What did Bisi do first?', 'She washed her hands.', 'She ate her rice.', 'She washed her plate.', 'First, Bisi washed her hands.'),
    ('Emeka saw an old man drop his bag. Oranges rolled everywhere. Emeka picked them all up. The man smiled and said thank you. How did the man feel?', 'thankful', 'angry', 'scared', 'He smiled and said thank you.'),
    ('The class had a race. Funmi ran fast but fell down. She got up and kept running. She came third. What did Funmi do after she fell?', 'She kept running.', 'She stopped.', 'She went home.', 'She got up and kept running.'),
    ('The light went off at night. Dad lit a lantern. We sat together and told stories. Why did Dad light a lantern?', 'The light went off.', 'It was morning.', 'He was cold.', 'The light went off, so they needed a lantern to see.'),
    ('Ngozi’s goat was missing. She looked in the farm and by the river. At last she found it eating grass behind the house. Where was the goat?', 'behind the house', 'by the river', 'in the farm', 'She found it behind the house.'),
    ('Uche wanted a bicycle. He saved his money for many months. At last he had enough to buy one. How did Uche get his bicycle?', 'He saved his money.', 'He found it.', 'He borrowed one.', 'He saved for many months, then bought it.'),
    ('It was Aisha’s birthday. Her friends came with gifts. They ate cake and danced. Why did her friends come?', 'for her birthday', 'to do homework', 'to play football', 'It was Aisha’s birthday.'),
    ('The baby was crying. Tobi sang a soft song. The baby smiled and fell asleep. What made the baby stop crying?', 'Tobi’s song', 'a bottle of milk', 'a new toy', 'Tobi sang, and the baby smiled and slept.'),
    ('Bola left her shoes outside. In the night it rained. In the morning, her shoes were wet. Why were her shoes wet?', 'They were out in the rain.', 'She washed them.', 'She walked in a river.', 'She left them outside, and it rained.'),
    ('Grandpa told us a story about a clever tortoise. The tortoise tricked all the birds. We laughed at the end. Who was the story about?', 'a clever tortoise', 'a big lion', 'a brave dog', 'The story was about a clever tortoise.'),
    ('Seun’s team lost the match. He was sad. His coach said, “You played well. Try again next week.” How did Seun feel after the match?', 'sad', 'happy', 'sleepy', 'It says he was sad.'),
    ('Before crossing the road, Dami stops. She looks left and right. When the road is clear, she crosses. What does Dami do before crossing?', 'She looks both ways.', 'She runs fast.', 'She closes her eyes.', 'She looks left and right first.'),
    ('Mum made puff-puff. The kitchen smelt sweet. We waited for them to cool, then we ate them all. What did Mum make?', 'puff-puff', 'moi moi', 'jollof rice', 'Mum made puff-puff.'),
    ('The teacher said, “Bring a leaf to school tomorrow.” Chidi picked a big green leaf from the mango tree. Where did Chidi get his leaf?', 'from the mango tree', 'from the market', 'from his teacher', 'He picked it from the mango tree.'),
    ('Kemi’s pencil broke in the test. Her friend lent her one. After the test, Kemi gave it back and said thank you. What did Kemi do after the test?', 'She gave the pencil back.', 'She kept the pencil.', 'She broke the pencil.', 'Kemi gave it back and said thank you.')]
skill('pr-read-think', 32, 'Read and think', 'Read the whole story. Some answers are written in it; for others, think about why things happened.',
      [(q, a, w1, w2, w, 'books') for q, a, w1, w2, w in STORY], 'books')

assert len(skills) == 32
for s in skills:
    bank = s['params']['bank']['en']
    assert len(bank) >= 19, (s['id'], len(bank))
    for q in bank:
        assert len(set(q[1:4])) == 3 and all(x.strip() for x in q), (s['id'], q)
    with open(os.path.join(OUT, s['id'] + '.json'), 'w') as f:
        json.dump(s, f, ensure_ascii=False, indent=2)
        f.write('\n')
print('wrote', len(skills), 'skills,', sum(len(s['params']['bank']['en']) for s in skills), 'questions')
