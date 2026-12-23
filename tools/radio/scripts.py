# Berlin Life: Delay FM, the breakfast show (23 Dec 2026). Own texts; everybody and every company in here is made up.
# A block = talk, then a song. A line = (who, text) or (who, text, seconds of silence before it; below zero = talks over the end of the one before).
# 'bed:<name>' starts music under the talk, 'bed:' stops it, 'at:<name>' puts a place around the caller, 'pause:<seconds>' waits.
# House rules: people talk to each other, nobody explains a joke, a detail beats an adjective, and nobody is ever on time.

VOICES = {   # how the voice was described to the model, and the sentence it was made with; after that every line is spoken by that same voice
    'nadja': ("A woman in her thirties from Berlin speaking fluent English with a very light German accent. Radio presenter with a dry, deadpan sense of humour, low relaxed voice close to the microphone, amused, unhurried.", "It's eight thirty-one, Torsten. Hello, Berlin. This is Delay FM, and we'll be with you... shortly."),
    'torsten': ("A German man in his fifties, a veteran breakfast radio host speaking English with a clear German accent. Warm, hoarse, a little breathless because he is late, cheerful and self-mocking. Natural, spontaneous, like live radio.", "Good morning! It's, uh... eight fourteen. Ish. I'm so sorry, I ran. I ran from the bus, which was also running. Just not with me."),
    'annika': ("A young woman, twenty-six, cheerful and slightly sleepy, speaking casual English with a light German accent into a mobile phone. Friendly, chatty, completely natural, a smile in her voice.", "Hi! Yeah, no, I'm still here. I'm on the platform. I mean, it's fine, I've got a coffee. Well, I had a coffee."),
    'krause': ("A grumpy German man in his seventies, a retired caretaker, speaking English slowly with a strong German accent. Rough gravelly voice, stern, offended, completely serious, never joking.", "Krause here. I have a complaint. No, I will not hold. I have been holding since Tuesday."),
    'wiebke': ("A woman in her fifties with a crisp, grave, very formal newsreader voice, precise English with a slight German accent. Solemn, measured, utterly serious, like the evening news.", "Here is the news. The federal government has met. It will meet again."),
    'ad': ("A smooth male voice-over artist in his forties for a premium radio commercial. Neutral English, warm, intimate, silky and persuasive, slightly too sincere, with well-timed pauses.", "You deserve better mornings. You deserve them tomorrow. And maybe, just maybe, you deserve a chair."),
    'station': ("A confident woman with a deep, glossy station-announcement voice for radio jingles. Neutral English, bright, punchy, polished.", "You're listening to the biggest hits in the city. All day. Every day."),
    'guenther': ("An old Berlin man, around eighty, cheerful and a little deaf, calling out loudly in English with a thick German accent, good-natured.", "Does anybody have a pen? This one is empty! Hello? A pen!"),
}
PHONE = {'annika', 'krause', 'guenther'}

LFM, JW, JS = 'Loyalty Freak Music', 'Josh Woodward', 'Jason Shaw'
IA = 'https://archive.org/download/'
BEDS = {   # music under the talk, all CC0 by Loyalty Freak Music
    'chat': (IA + 'LoyaltyFreakMusicMELODIESWITHABEAT2018030251947223/Loyalty_Freak_Music_-_09_-_Shoepop.mp3', 0.10), 'weather': (IA + 'LoyaltyFreakMusicPOSITIVEATTITUDE20170920175908839/Loyalty_Freak_Music_-_05_-_Ice_Cream_with_you.mp3', 0.11),
    'ad': (IA + 'LoyaltyFreakMusicMELODIESWITHABEAT2018030251947223/Loyalty_Freak_Music_-_08_-_Beach.mp3', 0.16), 'ad2': (IA + 'LoyaltyFreakMusicMELODIESWITHABEAT2018030251947223/Loyalty_Freak_Music_-_04_-_Love_Her.mp3', 0.16),
    'news': (IA + 'ROBOTDANCE/Loyalty%20Freak%20Music%20-%20ROBOT%20DANCE%20%21%20-%2003%20After%20Party.mp3', 0.07), 'jingle': (IA + 'LoyaltyFreakMusic-ROLLERDISCODANCEDANCE/Loyalty%20Freak%20Music%20-%20ROLLER%20DISCO%20DANCE%20DANCE%20-%2001%20Roller%20Fever.mp3', 0.5),
}

BLOCKS = [
    dict(song=("Can't Stop My Feet !", LFM, 'CC0', IA + 'LoyaltyFreakMusic-ROLLERDISCODANCEDANCE/Loyalty%20Freak%20Music%20-%20ROLLER%20DISCO%20DANCE%20DANCE%20-%2004%20Can%27t%20Stop%20My%20Feet%20%21.mp3'), talk=[
        ('station', "Delay FM. Sorry. We're here."),
        'bed:chat', ('nadja', "It's eight thirty-one, this is Delay FM, I'm Nadja. And Torsten is..."), ('torsten', "Here! I'm here. I'm here. Morning.", 1.1), ('nadja', "Torsten is here."),
        ('torsten', "The U2 just stood there. At Senefelderplatz, doors open, ten minutes. Like it wanted to talk about something."), ('nadja', "You live on the U5."), ('torsten', "I know! That's how bad it got."),
        ('nadja', "Right. Traffic. The Ring is only running clockwise today. If you need to go the other way, stay on, you'll get there.", 0.5), ('torsten', "That's how I came."),
        ('nadja', "And at Westkreuz, a man is carrying a wardrobe up the escalator. The escalator's going down. He's been level with the same poster since twenty to eight, and people have started cheering him on."),
        ('torsten', "What's on the poster?"), ('nadja', "A gym."), ('torsten', "Oh, the poor man."),
        'bed:', ('nadja', "This is Loyalty Freak Music, with Can't Stop My Feet. Wardrobe man, this one's yours.", 0.4),
    ]),
    dict(song=('Already There', JW, 'CC BY 4.0', IA + 'JoshWoodward-Ashes/JoshWoodward-Ashes-07-AlreadyThere.mp3'), talk=[
        ('station', "Delay FM. Number one in Berlin. As soon as number two gets here."),
        ('nadja', "We've got somebody on the line. Annika, good morning, where are you?"), 'at:platform', ('annika', "Hi! Hermannplatz, down on the platform. The sign says four minutes."), ('torsten', "Oh, four is nothing."),
        ('annika', "Yeah, it said four when I got here. I had a coffee. I finished the coffee. I've read the whole back of the cup."), ('nadja', "And what does the sign say now?"), ('annika', "Three! Oh. No. Four.", 0.9), ('torsten', "It was testing you."),
        ('annika', "There's a man next to me who says he's been here since the eleventh."), ('nadja', "The eleventh of what?"), ('annika', "I didn't like to ask.", 0.6),
        ('torsten', "Do you want us to stay on the line?"), ('annika', "Sure. I mean, I'm not going anywhere."), 'at:',
        ('nadja', "We'll come back to you. For Annika, and for the man, here's Josh Woodward. It's called Already There.", 0.3),
    ]),
    dict(song=('Sweet Sun', LFM, 'CC0', IA + 'LoyaltyFreakMusicPOSITIVEATTITUDE20170920175908839/Loyalty_Freak_Music_-_04_-_Sweet_Sun.mp3'), talk=[
        'bed:ad', ('ad', "You're late. You're on the stairs, you're sweating, and you've got nothing.", 1.2), ('ad', "Sorry Plus. The app that writes your excuse while you run. Tell us how late you are, and who's angry.", 0.7),
        ('ad', "Ten minutes, your boss: signal fault at Ostkreuz. Forty minutes, your mother: signal fault at Ostkreuz, and yes, I'm eating properly. Three hours, your own wedding?", 0.5), ('ad', "Get Sorry Plus Premium, and an actor calls.", 0.5),
        ('small', "Each grandmother can only be used once. Sorry Plus is not liable for grandmothers who pick up the phone.", 0.4), 'bed:', 'pause:0.7',
        'bed:weather', ('torsten', "The weather! Today: grey."), ('nadja', "Like yesterday."), ('torsten', "No no no, yesterday was a light grey. This is more of a filing cabinet."), ('nadja', "And tomorrow?"),
        ('torsten', "Tomorrow, the sun comes out. Between ten past two and quarter past two. So if you have a balcony, please, be ready."), ('nadja', "You said that last week. I took my jacket off."), ('torsten', "And?"), ('nadja', "I was ill till Thursday."),
        ('torsten', "But for five minutes you were happy."), 'bed:', ('nadja', "Loyalty Freak Music again. Sweet Sun.", 0.5),
    ]),
    dict(song=('Better Days', JW, 'CC BY 4.0', IA + 'josh-woodward-sandcastles/JoshWoodward-BetterDays.mp3'), talk=[
        'bed:news', ('wiebke', "Delay FM news. It is nine o'clock.", 1.6), ('nadja', "Nine fourteen, Wiebke."), ('wiebke', "Delay FM news. It was nine o'clock.", 0.8),
        ('wiebke', "The roadworks on Leipziger Straße are ten years old this week. The foreman cut the cake himself. The cake has since been fenced off.", 0.6),
        ('wiebke', "In Wedding, a parcel has been delivered to the person whose name was on it. The neighbours are said to be hurt. One of them told us: we have always taken his parcels. We know his shoe size.", 0.7),
        ('wiebke', "A flat has been found in Prenzlauer Berg. Two rooms, with balcony. The flat is doing well. It is expecting three hundred visitors on Saturday.", 0.7),
        ('wiebke', "Football. The trains to the stadium were so full last night that a group of fans got off two stops early and played there instead. They lost.", 0.7),
        ('wiebke', "That was the news, at nine o'clock.", 0.6), ('nadja', "Nine seventeen."), 'bed:', ('torsten', "She's never going to say it, Nadja.", 0.3), ('nadja', "I know. Josh Woodward. Better Days.", 0.4),
    ]),
    dict(song=('Get A Move On', JS, 'CC BY 3.0', IA + 'Audionautix_Tech_Urban_Dance-9869/Jason_Shaw_-_Get_A_Move_On.mp3'), talk=[
        ('nadja', "Line three. Delay FM, who's this?"), 'at:yard', ('krause', "Krause. I am calling about the noise."), ('torsten', "Good morning, Herr Krause! Which noise?"), ('krause', "You. I can hear you in the whole courtyard."),
        ('nadja', "Somebody's playing us in your courtyard?"), ('krause', "Every morning. Eight o'clock, full volume. Everybody is awake. The dog on the third floor is awake."), ('torsten', "And do you know who it is?"),
        ('krause', "Of course I know. It is me.", 0.8), ('nadja', "It's you.", 0.7), ('krause', "I am in the cellar until ten. The radio is on the fourth floor. How else should I hear it?"),
        ('torsten', "So you're calling to complain about... yourself."), ('krause', "I have already put up a note in the stairwell."), ('nadja', "And, did it help?"), ('krause', "Somebody wrote on it.", 0.5), ('nadja', "What did they write?"), ('krause', "No.", 0.6),
        ('torsten', "And that was also you."), ('krause', "We are not speaking at the moment.", 0.7), 'at:', 'pause:0.4',
        ('nadja', "Herr Krause, this is Jason Shaw, Get A Move On. Could you turn it down a bit?"), ('krause', "I will tell him.", 0.4),
    ]),
    dict(request=True, song=('Untitled', LFM, 'CC0', IA + 'LoyaltyFreakMusicMELODIESWITHABEAT2018030251947223/Loyalty_Freak_Music_-_12_-_Untitled.mp3'), talk=[
        'bed:ad2', ('ad', "Two rooms. Balcony. Quiet.", 1.2), ('ad', "There are four hundred people on these stairs, and one of them is you. You're not getting this flat.", 0.6), ('ad', "But look at the person behind you.", 0.7),
        ('ad', "Viewing Club. Dating, in the queue. On the first floor, you say hello. By the third, you've seen each other's pay slips.", 0.6), ('ad', "Last year, eleven couples fell in love with Viewing Club. All of them still live with their exes.", 0.5),
        ('small', "Bring three pay slips and a pen. Viewing Club does not have a flat. Please stop writing to us about the flat.", 0.4), 'bed:', 'pause:0.6',
        'bed:chat', ('nadja', "Next up, a listener's request. Somebody sent us a song."), ('torsten', "Who?"), ('nadja', "Doesn't say. It's just a file."), ('torsten', "What's it called?"), ('nadja', "Final. Final two. Final two, really final."),
        ('torsten', "I like it already. Have you heard it?"), ('nadja', "I was going to do that now."), 'bed:', ('torsten', "Live on the radio? Okay. Okay! Let's go.", 0.3),
    ]),
    dict(song=('Love Train', LFM, 'CC0', IA + 'LoyaltyFreakMusicPOSITIVEATTITUDE20170920175908839/Loyalty_Freak_Music_-_03_-_Love_Train.mp3'), talk=[
        ('station', "Delay FM. The hits of the eighties, the nineties, and any minute now."),
        ('nadja', "Annika, are you still there?"), 'at:platform', ('annika', "Yes! It says three minutes now. We're not getting our hopes up."), ('torsten', "Who's we?"), ('annika', "There's nine of us. Somebody went up for rolls. We've got a rota for the bench."),
        ('guenther', "Four letters! Never comes on time!", 0.3), ('annika', "That's Günther, he does the crossword. Everyone's saying the same word, Günther! It's got to be something else!", 0.2), ('nadja', "Sounds nice down there."), ('annika', "It's nicer than my flat share, to be honest."),
        ('annika', "Oh. Oh my God. Wait. It's coming!", 1.0), ('torsten', "The train?"), ('annika', "It's yellow! It's slowing down!", 0.1), ('torsten', "Go! Annika, go go go!", 0.0), ('nadja', "Annika?", 2.4),
        ('annika', "Yeah, no, I'm here. It was a bit full.", 0.8), ('nadja', "You let it go."), ('annika', "We'd just put the coffee on!", 0.4), 'at:',
        ('torsten', "You know what? I would have stayed as well.", 0.5), ('nadja', "Love Train. Loyalty Freak Music.", 0.4),
    ]),
    dict(song=('Same Boat', JW, 'CC BY 4.0', IA + 'JoshWoodward-TheShadeFromOurTrees/JoshWoodward-TheShadeFromOurTrees-04-SameBoat.mp3'), talk=[
        'bed:chat', ('torsten', "The roads! The A one hundred is standing still, from Tempelhof to the radio tower."), ('nadja', "Since when?"), ('torsten', "Hard to say. There's a gentleman in the middle lane who has registered his car as his home address."),
        ('nadja', "He got an appointment?"), ('torsten', "In six weeks."), ('nadja', "I've been trying since spring!"), ('torsten', "You need a parking space, Nadja, that's the trick. He says it's all right. Bit loud. The neighbour in front brakes a lot."),
        ('nadja', "And that's nearly it from us.", 0.6), ('torsten', "I have to run. I've got the dentist at ten."), ('nadja', "It's ten forty."), ('torsten', "Then I'm early for the next one."),
        ('nadja', "Oh, and the wardrobe man just called. He's at the top.", 0.7), ('torsten', "No! He made it?"), ('nadja', "Wrong station.", 0.5), ('torsten', "Oh no.", 0.4),
        'bed:', ('nadja', "Josh Woodward, Same Boat. We're back at eleven.", 0.6), ('torsten', "Ish.", 0.5),
    ]),
]
