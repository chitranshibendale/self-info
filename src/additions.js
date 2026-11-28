// Things Claude adds for you. Each item is added to the site ONCE (tracked by its id).
// After that it is yours: editing or deleting it on the site is permanent and
// it will not come back from here. Never change an existing id; add new items with new ids.

const ROUTINE = 'sec-routine'

const weekdays = (text) => ({ Mon: text, Tue: text, Wed: text, Thu: text, Fri: text })

export default {
  sections: [{ id: ROUTINE, name: 'Routine', emoji: '🗓️', color: 'violet' }],

  entries: [
    {
      id: 'add-weekly-timetable',
      sectionId: ROUTINE,
      type: 'timetable',
      title: 'Weekly Timetable',
      pinned: true,
      tags: ['timetable', 'daily'],
      body: '',
      slots: [
        {
          id: 'slot-0600',
          start: '06:00',
          end: '07:00',
          days: { Mon: 'Gym', Tue: 'Running', Wed: 'Gym', Thu: 'Running', Fri: 'Gym', Sat: 'Gym', Sun: 'Get ready' },
        },
        {
          id: 'slot-0700',
          start: '07:00',
          end: '08:00',
          days: { ...weekdays('Get ready'), Sat: 'Get ready', Sun: 'DBMS' },
        },
        {
          id: 'slot-0800',
          start: '08:00',
          end: '19:00',
          days: { ...weekdays('Office work + Guitar'), Sat: 'DSA', Sun: 'DSA' },
        },
        {
          id: 'slot-1900',
          start: '19:00',
          end: '20:00',
          days: { ...weekdays('DSA – 1 question'), Sat: 'Create 7 Instagram reels', Sun: 'Business' },
        },
        {
          id: 'slot-2000',
          start: '20:00',
          end: '21:00',
          days: { ...weekdays('DBMS – 1 video'), Sat: 'Create 7 Instagram reels', Sun: 'Business' },
        },
        {
          id: 'slot-2100',
          start: '21:00',
          end: '22:00',
          days: { ...weekdays('Business work'), Sat: 'Create 7 Instagram reels', Sun: 'Business' },
        },
        {
          id: 'slot-2200',
          start: '22:00',
          end: '06:00',
          days: { ...weekdays('Sleep'), Sat: 'Sleep', Sun: 'Sleep' },
        },
      ],
    },
  ],
}
