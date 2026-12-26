/* The three 12-week starter plans from the printed Teacher Guide.
   lessons: main course lessons. adv: the child's adventure. play: something to enjoy, with a link. */
window.FS = window.FS || {};
FS.plans = {
  kid: { title: 'Starter plan: age 5', about: 'One adventure a week. Two or three sessions of about 15 minutes, plus five playful minutes on other days. Repeating a week is normal and good.', weeks: [
    { t: 'Hold it, name three parts', adv: 1, teach: 1, play: ['Strum while a grown-up changes chords', 'play/band'] },
    { t: 'Three strings: thick E, G and thin e', adv: 2, teach: 2, play: ['Rainbow strum to a favourite song', 'play/strum'] },
    { t: 'All six strings', adv: 3, teach: 2, play: ['Human tune: you point, they pluck', 'play/strings'] },
    { t: 'Clap the beat', adv: 4, teach: 3, play: ['March and strum', 'play/band'] },
    { t: 'Stop and start', adv: 5, teach: 3, play: ['Copy-me concert', 'play/rhythm'] },
    { t: 'High, low, loud, soft', adv: 6, teach: 4, play: ['A bedtime sound story', 'play/story'] },
    { t: 'The first show', adv: 7, teach: 4, play: ['Show for the family, then print a certificate', 'certificate/1'] },
    { t: 'One finger, frets 5 to 7', adv: 8, teach: 5, play: ['Sing over a grown-up’s chords', 'songs'] },
    { t: 'Fingers 1 and 2', adv: 9, teach: 5, play: ['A favourite from weeks 1 to 7', 'lessons'] },
    { t: 'Climb the stairs', adv: 10, teach: 6, play: ['Make up a two-note tune', 'play/compose'] },
    { t: 'Tiny C with one finger', adv: 11, teach: 8, play: ['Row, Row, Row Your Boat', 'song/row'] },
    { t: 'The teddy bear concert', adv: 12, teach: 9, play: ['Play every favourite again', 'lessons'] }] },
  solo: { title: '12-week beginner plan', about: 'From zero to a three-song concert, with 15 to 20 minutes of practice, five days a week. Move on when the week feels comfortable, not when the calendar says so.', weeks: [
    { t: 'Position, string names, steady strum', lessons: [1, 2], play: ['Strum along with the band', 'play/band'] },
    { t: 'Rhythm, loud and soft', lessons: [3, 4], play: ['Tap back five rhythms', 'play/rhythm'] },
    { t: 'Clear notes, reading tab', lessons: [5, 6], play: ['Write your own tune', 'play/compose'] },
    { t: 'Melody with a beat', lessons: [7], play: ['Hot Cross Buns with the microphone', 'listen/buns'] },
    { t: 'Easy chords while singing', lessons: [8], play: ['Row, Row, Row Your Boat', 'song/row'] },
    { t: 'First full chords: Em and Am', lessons: [10], play: ['Two-chord jam', 'play/band'] },
    { t: 'E and A, down-up strum', lessons: [11], play: ['He’s Got the Whole World', 'song/world'] },
    { t: 'D, holding a pick', lessons: [12], play: ['Jingle Bells', 'song/jingle'] },
    { t: 'G and C, faster changes', lessons: [13], play: ['One-minute changes', 'play/changes'] },
    { t: 'A whole song, sung and played', lessons: [14], play: ['When the Saints', 'song/saints'] },
    { t: 'Strum pattern 3', lessons: [15], play: ['Four-chord song in G', 'song/pop'] },
    { t: 'Review and concert', review: 3, play: ['Play three songs for someone', 'songs'] }] },
  group: { title: '12-week group plan', about: 'One 60-minute session a week for four to six people. Ten minutes to arrive and tune, forty to learn and play, ten to chat. Give every song an easy, a standard and an extra part.', weeks: [
    { t: 'Hold it, name the strings, strum', lessons: [1, 2], play: ['Human guitar: one string each', 'play/strings'] },
    { t: 'Beat and rhythm', lessons: [3], play: ['Freeze! with a volunteer leader', 'play/groupjam'] },
    { t: 'Clear notes', lessons: [5], play: ['Buzz detectives: thumbs up or wiggle', 'play/listen'] },
    { t: 'Tiny chords C and G7', lessons: [8], play: ['Two teams, two chords', 'play/groupjam'] },
    { t: 'Em and Am', lessons: [10], play: ['Conduct the two-chord jam', 'play/groupjam'] },
    { t: 'E and A', lessons: [11], play: ['He’s Got the Whole World, with names', 'song/world'] },
    { t: 'D and three-chord songs', lessons: [12], play: ['Rotate the chords', 'song/jingle'] },
    { t: 'G and C', lessons: [13], play: ['Chord relay', 'play/groupjam'] },
    { t: 'A full song', lessons: [14], play: ['Strummers, singers, stompers', 'song/saints'] },
    { t: 'Strum patterns', lessons: [15], play: ['Layer three rhythms', 'play/strum'] },
    { t: 'Songs in three', lessons: [16], play: ['Happy Birthday for the next birthday', 'song/birthday'] },
    { t: 'Playing as a band', lessons: [37], play: ['Party: play three songs for guests', 'songs'] }] }
};
/* Which lesson helps with each skill on the unit review sheets, in the same order as the sheets */
FS.reviewLessons = [[1, 2, 3, 4], [5, 6, 7, 8], [10, 13, 15, 14], [19, 20, 21, 22], [24, 25, 26, 27], [30, 31, 33, 34], [35, 36, 37, 38]];
