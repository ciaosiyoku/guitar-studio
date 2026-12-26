/* "Little star" adventures for ages 4 to 7. Adventures 1 to 12 match the 12-week plan for age 5 in the Teacher Guide. 13 to 15 are extras.
   Every screen has one idea, a big picture or toy, and words that can be read aloud.
   say: what the child hears. up: a note for the grown-up. */
window.FS = window.FS || {};
FS.adventures = [
  { id: 1, t: "Hello, guitar!", icon: "👋", steps: [
    {"h":"Give your guitar a hug","say":"Hello! Put your guitar on your lap. Give it a big hug!","img":"a_hug","up":"Seat your child on a low chair with both feet supported. Rest the guitar’s waist on their leg. You hold the neck for now."},
    {"h":"What’s this part?","say":"Tap the guitar. Can you find the big body? Can you find the long neck?","w":"parts","a":{"kid":true,"only":["Body","Neck","Sound hole"]},"up":"Point to the same parts on the real guitar."},
    {"h":"Name your guitar","say":"Your guitar needs a name! What will you call it?","w":"note","a":{"key":"guitar-name","label":"My guitar is called","placeholder":"Sunny","rows":1},"up":"Type the name together. Use it every time you play."},
    {"h":"Make some music","say":"Now strum all the strings. Swoosh!","w":"strings","a":{"kid":true,"rounds":3,"only":[6,3,1]},"up":"On the real guitar, hold an Em or G chord while your child strums. They’ll hear themselves making real music."} ] },
  { id: 2, t: "Three string friends", icon: "🐘", steps: [
    {"h":"Meet three friends","say":"Big Elephant is the thick string. Grow is in the middle. Little Ears is the thin string.","w":"strings","a":{"kid":true,"rounds":4,"only":[6,3,1]},"up":"Only three strings this week: thick E, G and thin e. Put a sticker by each one on the real guitar."},
    {"h":"Point and pluck","say":"Your grown-up will point. You pluck!","w":"timer","a":{"seconds":60},"up":"Point to one of the three strings on the real guitar. Then swap and let your child point."},
    {"h":"Paint a rainbow","say":"Brush down all the strings, then fly back up like a rainbow!","img":"a_rainbow","up":"Eight rainbows, all the same speed. Count aloud together."},
    {"h":"Rainbows with the band","say":"The band is playing! Make one rainbow each time you hear the big drum.","w":"jam","a":{"sets":["One chord: Am"],"bpm":60},"up":"Hold an Am chord for your child, or let them strum the thin strings only."} ] },
  { id: 3, t: "All six friends", icon: "🎸", steps: [
    {"h":"Elephants and donkeys","say":"Every string has a friend. Elephants, And, Donkeys, Grow, Big, Ears!","img":"a_six","up":"Say it together with big arm movements. Pluck each real string as you say its word."},
    {"h":"Tap the strings","say":"Tap each string and say hello.","w":"strings","a":{"kid":true,"rounds":4},"up":"All six strings now. Say the whole sentence first, slowly."},
    {"h":"Say it backwards","say":"Can you say it backwards? Ears, Big, Grow, Donkeys, And, Elephants!","w":"timer","a":{"seconds":60},"up":"Pluck from thin to thick as you say it. Laughing is allowed."},
    {"h":"Human tune","say":"Point to a string and your grown-up will play it. You are making a tune!","w":"compose","a":{"slots":8},"up":"Your child points in any order and you pluck. Or tap squares here to make a tune."} ] },
  { id: 4, t: "Clap like popcorn", icon: "👏", steps: [
    {"h":"March!","say":"Stand up! March to the beat. Left, right, left, right!","w":"metro","a":{"bpm":92},"up":"March together around the room. Feet learn a beat faster than hands."},
    {"h":"Pizza and cake","say":"Clap with me. Cake, cake, pizza, cake!","img":"a_clap","up":"“Cake” is one clap (ta). “Pizza” is two quick claps (ti-ti). Try the names of people in your family."},
    {"h":"Copy the drum","say":"Listen first. Then tap it back!","w":"rhythm","a":{"kid":true,"bpm":70,"patterns":[[1,1,1,1],[1,1,0.5,0.5,1],[0.5,0.5,1,1,1]]},"up":"Let them watch the coloured boxes. Clap it together before they tap."},
    {"h":"March and strum","say":"March your feet and strum your guitar. Boom, boom, boom, boom!","w":"jam","a":{"sets":["One chord: Am"],"bpm":76},"up":"Stand up for this one. One strum on each step is plenty."} ] },
  { id: 5, t: "Freeze!", icon: "🧊", steps: [
    {"h":"Freeze!","say":"Strum, strum, strum… and FREEZE! Put your hand flat on the strings.","img":"a_freeze","up":"You call “go” and “freeze.” Then swap, and let them be in charge."},
    {"h":"Freeze with the band","say":"Strum with the band. When your grown-up says freeze, stop the strings!","w":"jam","a":{"sets":["One chord: Am"],"bpm":80},"up":"Call “freeze” and stop the band at the same moment. Then let your child call it."},
    {"h":"Copy-me concert","say":"Listen, then tap it back!","w":"rhythm","a":{"kid":true,"bpm":72,"patterns":[[1,1,0.5,0.5,1],[0.5,0.5,1,0.5,0.5,1],[1,1,1,1]]},"up":"Take turns being the leader on the real guitar with one string."} ] },
  { id: 6, t: "Rain and thunder", icon: "⛈", steps: [
    {"h":"High and low","say":"Thin strings are like little raindrops. Thick strings are like big thunder.","img":"a_rain","up":"Play each one. Stretch up tall for high and crouch down for low."},
    {"h":"Listening game","say":"Listen! Did the sound go up, or down?","w":"ear","a":{"kid":true,"type":"hilo","rounds":5},"up":"Act it out: jump up for higher, crouch for lower."},
    {"h":"Lion or mouse?","say":"Is it a loud lion or a quiet mouse?","w":"ear","a":{"kid":true,"type":"loud","rounds":5},"up":"Then play lion and mouse strums on the real guitar."},
    {"h":"Make a storm","say":"Can you make a storm? Start with tiny rain, then big thunder, then make it go away.","w":"story","up":"Dim the lights for this one if your child likes a bit of drama."} ] },
  { id: 7, t: "My sound story", icon: "📖", steps: [
    {"h":"Pick a story","say":"Choose a story you love. What sounds are in it?","img":"a_story","up":"A short picture book works well. Stop at three or four pages and ask what they’d hear."},
    {"h":"Try the sounds","say":"Tap the sounds. Which ones fit your story?","w":"story","up":"Copy each sound on the real guitar: knock, tiptoe, slide, goodnight."},
    {"h":"Practise your show","say":"I’ll read, and you make the sounds!","w":"timer","a":{"seconds":120},"up":"Read slowly and pause for each sound."},
    {"h":"Show time!","say":"It’s show time! Play your story for someone you love. Then take a big bow.","img":"a_lion","up":"Invite the family, soft toys included. You can print a certificate from the Me page."} ] },
  { id: 8, t: "Finger friends", icon: "🖐", steps: [
    {"h":"One, two, three, four","say":"Wiggle your fingers! Pointer is one. Middle is two. Ring is three. Pinky is four.","img":"fnum","up":"Use the left hand for a right-handed player. A dot of washable colour on each nail helps."},
    {"h":"Press a string","say":"Press down with your pointer finger. Can you hear a clear sound?","img":"press","up":"Just one finger this week. Start at frets 5 to 7, where strings are softer. Stop as soon as fingertips feel sore."},
    {"h":"Buzz detective","say":"Is it a clear sound or a buzzy bee? Let’s find out!","w":"timer","a":{"seconds":60},"up":"Take turns pressing. Thumbs up for clear, wiggle for buzzy. Move closer to the fret to fix a buzz."},
    {"h":"Sing with me","say":"Let’s sing while your grown-up plays!","w":"song","song":"row","a":{"speed":0.7,"nocheck":true},"up":"Rest those fingers and sing. Hold tiny C or any C chord."} ] },
  { id: 9, t: "The tiny spider", icon: "🕷", steps: [
    {"h":"A tiny spider","say":"One little spider goes one, two. Then back home, two, one.","w":"scale","a":{"from":5,"to":8,"dots":[[3,5,"1"],[3,6,"2"]],"bpm":80},"up":"Finger 1 at fret 5, finger 2 at fret 6. Two fingers are plenty at this age."},
    {"h":"Spider, spider","say":"Walk your spider on every string. One, two! One, two!","w":"timer","a":{"seconds":90},"up":"Try a silly spider voice. Skip any string that feels hard."},
    {"h":"Can the app hear you?","say":"Play the open strings. I am listening!","w":"listen","a":{"kid":true,"notes":[[1,0],[6,0],[3,0],[1,0]]},"up":"Turn on the microphone and play on the real guitar. Skip this step if it’s frustrating."},
    {"h":"Choose a favourite","say":"What was your favourite game? Let’s play it again!","w":"story","up":"Open the Lessons page and let your child choose any earlier adventure."} ] },
  { id: 10, t: "Climb the stairs", icon: "🪜", steps: [
    {"h":"Up and down","say":"Zero, one, two, three. Climb up the stairs! Three, two, one, zero. Come back down.","img":"a_stairs","up":"Walk up and down real stairs while you sing it."},
    {"h":"Play the stairs","say":"Press play and watch the lights climb.","w":"scale","a":{"from":1,"to":3,"open":true,"dots":[[1,0,"0"],[1,1,"1"],[1,2,"2"],[1,3,"3"]],"bpm":80},"up":"If fret 3 is too far, stop at 2."},
    {"h":"Make your own tune","say":"Tap the squares to make a tune. Then press play!","w":"compose","a":{"slots":8},"up":"Try “Surprise me” first, then change a few squares. Give the tune a title."} ] },
  { id: 11, t: "My first chord", icon: "✨", steps: [
    {"h":"One finger magic","say":"This is a chord! It needs just one finger. Tap it to hear it.","w":"chord","a":{"chords":["tiny C"],"kid":true},"up":"Finger 1 on string 2, fret 1. Strum only the three thin strings. Help press if needed."},
    {"h":"No fingers at all!","say":"And this chord needs no fingers. How easy is that?","w":"chord","a":{"chords":["tiny Em","tiny C"],"kid":true},"up":"Tiny Em is the three thin strings played open."},
    {"h":"Row your boat","say":"Hold your magic chord. Row, row, row your boat!","w":"song","song":"row","a":{"speed":0.75},"up":"One of you sings and the other strums. Then swap."} ] },
  { id: 12, t: "The teddy bear concert", icon: "🧸", steps: [
    {"h":"You’re the teacher","say":"Show your grown-up how to hold the guitar. Are they doing it right?","img":"sit","up":"Make mistakes on purpose and let your child fix them. Teaching makes learning stick."},
    {"h":"Get ready","say":"Put your teddies in a row. They’ve come to hear you play!","img":"band","up":"Set out a chair and a “stage.” Let your child choose three things to play."},
    {"h":"Warm up","say":"Three rainbows, three clear notes, one deep breath.","w":"strings","a":{"kid":true,"rounds":3},"up":"Keep it short. The concert is the fun part."},
    {"h":"Your concert","say":"Ladies and gentlemen and teddy bears… here you are! Play your favourites.","w":"timer","a":{"seconds":300},"up":"Film it. Then clap for a very long time."},
    {"h":"Take a bow","say":"Bravo! You did it! You are a real guitar player.","img":"badges","up":"Print the certificate from the Me page. Next, try the extra adventures, repeat favourites, or start lesson 5 in the main course together."} ] },
  { id: 13, t: "Hot cross buns", icon: "🥐", steps: [
    {"h":"Sing it","say":"Let’s sing! Hot cross buns. Hot cross buns. One a penny, two a penny, hot cross buns!","img":"rhythm","up":"Sing it several times over a few days before playing it."},
    {"h":"Play along","say":"Watch the numbers. Sing while the guitar plays.","w":"song","song":"buns","a":{"speed":0.6},"up":"Your child can play only the first note of each line, and you play the rest."},
    {"h":"Silly buns","say":"Can you make up silly words? Hot… dog… pants!","w":"note","a":{"key":"silly","label":"Our silly words","placeholder":"Hot dog pants, hot dog pants…","rows":3},"up":"Writing new words to an old tune is real songwriting."} ] },
  { id: 14, t: "The hopping chord", icon: "🐇", steps: [
    {"h":"Hop!","say":"Your finger is a bunny. Hop to the thin string. Hop back!","img":"a_swap","up":"Tiny C to tiny G7. The finger moves over by one string."},
    {"h":"Bunny race","say":"How many hops can you do? Ready, steady, hop!","w":"change","a":{"pair":["tiny C","tiny G7"],"seconds":30},"up":"You tap the pad while they hop. Celebrate any number."},
    {"h":"Mary’s lamb","say":"Mary had a little lamb! Sing it with the guitar.","w":"song","song":"mary","a":{"speed":0.65},"up":"You play the tune and your child strums tiny C, or the other way round."} ] },
  { id: 15, t: "Teach your grown-up", icon: "🎓", steps: [
    {"h":"Teach your grown-up","say":"Today, you are the teacher! Show your grown-up how to hold the guitar.","img":"sit","up":"Make mistakes on purpose and let your child fix them. Teaching makes learning stick."},
    {"h":"Test them","say":"Ask your grown-up to find the strings. Are they right?","w":"strings","a":{"kid":true,"rounds":5},"up":"Your turn to tap. Get one wrong."},
    {"h":"Choose a song","say":"You choose the song. What shall we play?","w":"timer","a":{"seconds":180},"up":"Open the Songs page together and let them pick anything."} ] }
];
