# Guitar Studio

An interactive app for learning guitar, from the first strum to the first gig. It's made for complete beginners: young children (with a grown-up), older children, teens, adults and groups of friends.

**Open it:** https://ciaosiyoku.github.io/guitar-studio/

**Install it on a phone or tablet:** https://ciaosiyoku.github.io/guitar-studio/install.html (full steps in [INSTALL.md](INSTALL.md))

It's free, has no ads or accounts, and works without the internet once it's installed.

## What's inside

- **40 step-by-step lessons** in seven units. Each has explanations, pictures, hands-on activities, tips and a quiz.
- **15 adventures for ages 4 to 7**, with words read aloud, simple games and a note for the grown-up on every screen.
- **Play it for real:** the app listens to your guitar through the microphone and checks each note.
- **12-week plans** for a 5-year-old, an adult or older child, or a group, plus a review and mini concert for each unit.
- **24 songs and exercises** that play in time with highlighted notes. Slow them down, loop a bar, or switch off the guide.
- **Practice tools:** tuner, metronome, strum trainer, one-minute chord changes, chord library, tune writer, and a band to play along with.
- **Listening and memory games:** strings, rhythm, high or low, major or minor, chord shapes and notes on the neck.
- **Teaching plans** for every lesson, with timers and notes for teaching a child, an adult or a group.
- **Several players on one device**, each with their own progress, stage and badges. There's a left-handed option.

## Why people come back

- A new ten-minute mix every day: a warm-up, a quick look back at an earlier lesson, a game and a song.
- Lessons return for review after 1, 3, 7, 16 and 35 days, just as they start to fade.
- A stage that fills up with lights, a drummer and a crowd as you practise.
- Goals are weekly, not daily. Missing a day doesn't wipe out your progress.

## Run it on a computer

Download the project and double-click `index.html`. There's nothing to build or install.

To test installing and offline use, serve the folder instead:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Privacy

Names, notes and progress are stored only in the browser on your device. Nothing is sent anywhere. The microphone is used only by the tuner and “Play it for real,” only while it's switched on, and the sound isn't recorded. See [PRIVACY.md](PRIVACY.md).

## For developers

Plain HTML, CSS and JavaScript, with no framework, build step or dependencies.

| Path | What it does |
| --- | --- |
| `index.html`, `install.html` | The app and the install page |
| `css/app.css` | All styling, light and dark |
| `js/store.js` | Saving, players, practice log, review dates |
| `js/audio.js` | Plucked-string sound, drums and the beat-accurate player |
| `js/music.js` | Notes, chords, fretboards, chord boxes and tab |
| `js/widgets.js` | Every interactive activity |
| `js/listen.js` | Hears notes from a real guitar |
| `js/progress.js` | Points, stage, badges, daily mix, 12-week plans |
| `js/app.js` | Screens and navigation |
| `js/data/` | Lessons, songs, adventures, 12-week plans, teaching plans, artwork |
| `sw.js` | Offline support |

Before you commit:

```
node tests/check-content.js
node scripts/update-offline-list.js
```

The first checks chords, songs and lessons for mistakes. The second refreshes the list of files saved for offline use. To add lessons or songs, read [docs/ADDING-CONTENT.md](docs/ADDING-CONTENT.md).

## Publishing

The site is served by GitHub Pages from the `main` branch. Pushing to `main` updates it within a few minutes.

## Licence

[MIT](LICENSE). You can use, change and share it, as long as you keep the copyright notice.

The Poppins typeface is included under the [SIL Open Font License](assets/fonts/OFL.txt). The songs are traditional or in the public domain.
