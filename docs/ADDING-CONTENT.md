# Adding lessons, songs and activities

You only need a text editor. After any change, run:

```
node tests/check-content.js
node scripts/update-offline-list.js
```

## A song written as tab

Add an entry to `js/data/songs.js`:

```js
{ id: 'mytune', title: 'My tune', level: 2, bpm: 90, kind: 'tab', about: 'One line about it.',
  tab: '1.0:1 2.3:1 2.1:2 | 1.0:4',
  words: ['Hot', 'cross', 'buns', 'yum'],
  chords: [[0, 0, 'C'], [1, 0, 'G']] }
```

- `1.0:1` means string 1, fret 0, for 1 beat. Bars are separated by `|`.
- Join notes played together with `+`, as in `6.0+1.7:1`. A rest is `r:1`.
- Lengths can be fractions: `1/3` or `.5`.
- `chords` lists `[bar, beat, chord]`, counting from 0.
- `level` is the unit the song belongs to.

## A song written as chords

```js
{ id: 'mysong', title: 'My song', level: 3, bpm: 90, kind: 'chords', about: '…',
  lines: [[['G', 4, 'First words'], ['D', 4, 'next words']]] }
```

Each part is `[chord, beats, words]`. Use an empty chord for words before the first bar, and set `pickup` to the number of beats.

Only add songs that are traditional, in the public domain, or yours.

## A lesson step

Lessons are in `js/data/lessons-1.js` and `lessons-2.js`:

```js
S('Heading', ['Paragraph one with **bold**.'], {
  img: 'a_strum',                        // assets/img/a_strum.webp
  steps: ['Do this.', 'Then this.'],
  w: 'strum', a: { patterns: ['walk'], bpm: 60 },
  tip: 'A short tip.',
  why: 'Why it matters.'
})
```

Titles, goals and teaching plans are in `js/data/teach.js`.

## Activities you can use

| Name | What it does | Main options |
| --- | --- | --- |
| `strings` | Find the string | `rounds`, `only` |
| `parts` | Parts of the guitar | `only` |
| `rhythm` | Tap back a rhythm | `patterns`, `bpm` |
| `ear` | Listening game | `type`: hilo, loud, majmin, home, interval, seventh |
| `chord` | Chord explorer | `chords` |
| `chordquiz` | Name that chord | `chords`, `rounds` |
| `change` | One-minute changes | `pair` or `pairs`, `seconds` |
| `strum` | Strumming patterns | `patterns`, `chord`, `bpm` |
| `metro` | Metronome | `bpm`, `meter`, `ladder` |
| `jam` | Play-along band | `sets`, `scale`, `teams`, `bpm` |
| `scale` | Notes on the neck | `root`, `scale`, `from`, `to`, or `dots` |
| `find` | Find the note | `strings`, `to`, `rounds` |
| `song` | Song player | `song` on the step, `speed` |
| `compose` | Write a tune | `rows`, `slots` |
| `story` | Sound story | none |
| `timer` | Countdown | `seconds` |
| `note` | Text box that saves | `key`, `label` |
| `tuner` | Tuner | none |
| `listen` | Waits for each note on a real guitar | `chord: 'Em'`, or `notes: [[string, fret], …]`, or `song` on the step with optional `bars`. Songs with two notes at once can’t be used |

A new activity is a function in `js/widgets.js`: `FS.widgets.name(element, options, done)`. It returns `{ stop }`, which must silence sound and clear timers.
