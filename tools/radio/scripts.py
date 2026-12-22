# Berlin Life: the satirical station of the car radio (23 Dec 2026). Own texts; every person, company and club in here is made up.
# One line = (voice, text). Voices: see VOICES in build_radio.py. A string on its own = a sound: 'jingle', 'sting', 'ding', 'number', 'music:<seconds>'.
STATIONS = {
    'delay': dict(name='Delay FM', bed='shuffle', lines=[
        'jingle', ('host_f', "This is Delay FM. Traffic news for Berlin, every ten minutes, or roughly every twenty-five."),
        ('host_m', "Good morning! It's eight fourteen."), ('host_f', "It's eight thirty-one, Torsten."), ('host_m', "I started the sentence at eight fourteen."),
        'sting', ('host_f', "Let's look at the trains. The Ring is running in both directions. Not at the same time."),
        ('host_m', "There is a train at Westkreuz that has decided to think about it. Passengers are asked to think about it too."),
        ('host_f', "Between two stations we cannot name, there is a signal fault. The signal is fine. The fault is emotional."),
        ('host_m', "And there is rail replacement service. The buses leave from the stop you were just at."), ('host_f', "Which has moved."), ('host_m', "Which has moved, yes."),
        'music:9', ('host_f', "We have a listener on the line. Annika, where are you?"), ('guest_f', "I'm on the platform. It says four minutes."), ('host_m', "Lovely. And since when does it say four minutes?"), ('guest_f', "Since October."),
        ('host_f', "Annika, what would you like to hear?"), ('guest_f', "A train."), ('host_m', "We have Jazz."), ('guest_f', "Then no. Oh wait. Something's coming. It's yellow!"), ('host_f', "Is it a train, Annika?"), ('guest_f', "It's a man in a rain coat."), 'sting',
        ('host_m', "This hour is brought to you by Sorry Plus."), ('ad', "Are you late? Get Sorry Plus, the app that writes your excuse while you run. Choose from over four hundred reasons. New this winter: leaves, wrong leaves, and suddenly no leaves at all. Sorry Plus. It wasn't you. It was the points."),
        'music:8', ('host_f', "Now the road. There is a construction site on Leipziger Straße."), ('host_m', "Is that new?"), ('host_f', "No, Torsten, it's in the national register of monuments."),
        ('host_m', "The motorway is standing still. It has been standing still for so long that people have started putting up curtains."), ('host_f', "One gentleman near Tempelhof has registered his estate car as his main residence. Congratulations. He got the appointment in only six weeks."),
        'sting', ('host_m', "And finally, the good news of the day."), ('host_f', "A tram arrived on time this morning in Prenzlauer Berg."), ('host_m', "How did people react?"), ('host_f', "They missed it."),
        ('host_f', "You're listening to Delay FM. The next news is at nine."), ('host_m', "Give or take."), 'music:12',
    ]),
}
