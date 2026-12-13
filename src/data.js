// ALL content shown on the Self Info site lives in this file.
// The site is read-only: to add, change or remove anything, edit this file,
// commit and push. GitHub Pages redeploys automatically.
//
// Entry types: note, money, plan, checklist, timetable (see README.md for fields).

const ROUTINE = 'sec-routine'
const SELFCARE = 'sec-selfcare'
const TRACKING = 'sec-tracking'
const MONEY = 'sec-money'
const TODO = 'sec-todo'
const FOOD = 'sec-food'
const CALORIES = 'sec-calories'


// A meal item: name with quantity, nutrients (comma-separated), grams of protein, kcal, optional recipe card id.
const F = (item, nutrients, protein, kcal, ref) => ({ item, nutrients: nutrients.split(', '), protein, kcal, ...(ref && { ref }) })

const weekdays = (text) => ({ Mon: text, Tue: text, Wed: text, Thu: text, Fri: text })

export default {
  sections: [
    { id: ROUTINE, name: 'Routine', emoji: '🗓️', color: 'violet' },
    {
      id: FOOD,
      name: 'Food',
      emoji: '🥗',
      color: 'emerald',
      // Sub-sections on the Food page. Entries pick one with group: 'breakfast' etc.
      groups: [
        { id: 'breakfast', name: 'Breakfast', emoji: '🍳' },
        { id: 'lunch', name: 'Lunch', emoji: '🍱' },
        { id: 'evening-snack', name: 'Evening snack', emoji: '🥛' },
        { id: 'dinner', name: 'Dinner', emoji: '🍲' },
      ],
    },
    { id: CALORIES, name: 'Calorie Tracker', emoji: '🔥', color: 'amber' },
    { id: TODO, name: 'To-Do', emoji: '📝', color: 'amber' },
    { id: SELFCARE, name: 'Self-care', emoji: '💅', color: 'violet' },
    { id: TRACKING, name: 'Tracking', emoji: '📅', color: 'sky' },
    { id: MONEY, name: 'Money', emoji: '💰', color: 'emerald' },
  ],

  entries: [
    {
      id: 'add-weekly-timetable',
      sectionId: ROUTINE,
      type: 'timetable',
      title: 'Weekly Timetable',
      tags: ['timetable', 'daily'],
      body: '',
      // Shown in a box below the timetable, not inside it.
      selfCare: [
        { day: 'Mon', text: 'Hair wash + Hair mask' },
        { day: 'Fri', text: 'Hair wash + Face mask (at night)' },
        { day: 'Sun', text: 'Body scrub (mCaffeine)' },
        { day: 'Sun', text: 'Apply glycolic acid on underarms' },
      ],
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
          days: { ...weekdays('DBMS / OS / System design – 1 video'), Sat: 'Create 7 Instagram reels', Sun: 'Business' },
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

    {
      id: 'selfcare-tracker',
      sectionId: SELFCARE,
      type: 'care',
      title: 'Self-care Tracker',
      tags: [],
      body: '',
      // history: every date it was done ('YYYY-MM-DD'). Add new dates to the list.
      items: [
        { name: 'Full body wax', every: { months: 1 }, history: ['2026-11-21'] },
        { name: 'Threading', every: { months: 1 }, history: ['2026-11-21'] },
      ],
    },

    {
      id: 'selfcare-glycolic',
      sectionId: SELFCARE,
      type: 'note',
      title: '🧴 Glycolic acid',
      tags: [],
      alert: 'Do not use it more than once a week',
      body: [
        'Use once a week',
        'Use only at night (daytime heat makes the skin’s pH worse)',
        'Apply with your fingers on clean skin',
        'Where: neck, underarms, face and knees',
        'Apply moisturiser afterwards',
      ].join('\n'),
    },

    {
      id: 'selfcare-moisturiser',
      sectionId: SELFCARE,
      type: 'note',
      title: '🧴 Moisturiser',
      alert: 'Stop applying the emollient',
      tags: [],
      body: [
        'Buy a different moisturiser now',
        'Reason: I have been using the emollient for 2 years, so it is time to change',
        'The emollient is a medicine and should only be used on prescription',
      ].join('\n'),
    },

    {
      id: 'selfcare-vitamin-c',
      sectionId: SELFCARE,
      type: 'note',
      title: '🍊 Vitamin C',
      tags: [],
      body: 'Apply it in the morning',
    },

    {
      id: 'night-routine',
      sectionId: TRACKING,
      type: 'note',
      title: '🌙 Every night, before sleep',
      steps: true,
      tags: [],
      body: 'Brush\nFace wash\nThen sleep',
    },

    {
      id: 'tobuy-health-insurance',
      sectionId: TODO,
      type: 'note',
      title: '🏥 Health insurance',
      alert: 'Very high priority: buy before the end of December',
      tags: [],
      body: '',
      groups: [
        {
          heading: 'Why now',
          points: [
            'From January, some policies are changing: I would have to pay 10% of the hospital bill myself',
            'Until December that rule does not apply, so the full amount gets reimbursed',
            'Get the policy before any illness is diagnosed',
          ],
        },
        {
          heading: 'What to look for',
          points: [
            'Short waiting period (with many policies you can claim only after about 2 years)',
            'No co-pay clause',
            'Cashless treatment',
            'Medicines are covered',
            'Fixed premium',
          ],
        },
        {
          heading: 'Questions to ask',
          points: [
            'Individual or family insurance: which is better?',
            'How much OPD is covered?',
            'Which Ayurveda hospitals are covered?',
          ],
        },
        {
          heading: 'Options to compare',
          points: ['Care Health', 'HDFC ERGO', 'Star Health'],
        },
      ],
    },

    {
      id: 'add-priority-todos',
      sectionId: TODO,
      type: 'checklist',
      title: '🔥 Priority to-dos',
      tags: [],
      body: '',
      items: [
        { id: 'todo-airtel', text: 'Convert Airtel SIM from postpaid to prepaid', done: false },
        { id: 'todo-laptop', text: 'Return the extra office laptop (Amazon)', done: false },
        { id: 'todo-dermatologist', text: 'Visit a dermatologist for skin and hair at AIIMS Bhopal or at Skincity Bhopal (est. 2011, Dr. Meenakshi Tandon)', done: false },
        { id: 'todo-health-checkup', text: 'Get a full health checkup done', done: false },
        { id: 'todo-dad-phone', text: 'Buy a handy phone for Papa that is comfortable to hold', done: false },
        { id: 'todo-videos', text: 'Create 7 short videos (1–2 min) for YouTube and Instagram, and 2 long YouTube videos', done: false },
      ],
    },

    {
      id: 'todo-groceries',
      sectionId: TODO,
      type: 'checklist',
      title: '🛒 Groceries to buy',
      tags: [],
      body: '',
      items: [
      ],
    },

    {
      id: 'hdfc-rm',
      sectionId: TODO,
      type: 'checklist',
      title: '🏦 Ask HDFC Relationship Manager',
      tags: [],
      body: '',
      items: [
        { id: 'hdfc-limit', text: 'Increase the credit card limit', done: false },
        { id: 'hdfc-upgrade', text: 'Upgrade the credit card', done: false },
      ],
    },

    {
      id: 'todo-aastha-garden',
      sectionId: TODO,
      type: 'checklist',
      title: '🏗️ Aastha Garden (A20) project',
      tags: [],
      body: '',
      items: [{ id: 'aastha-garden-complete', text: 'Complete the Aastha Garden (A20) project', done: false }],
    },

    {
      id: 'home-loan-emi',
      sectionId: TODO,
      type: 'plan',
      title: '🏠 Home loan EMI',
      when: 'Once the home is fully constructed',
      status: 'planned',
      amountText: '₹2 lakh per month',
      tags: [],
      body: 'Start paying ₹2 lakh per month as EMI towards the home loan',
    },

    {
      id: 'memory-books',
      sectionId: TODO,
      type: 'checklist',
      title: '📸 Create memory books',
      tags: [],
      body: '',
      items: [
        { id: 'mb-coorg', text: 'Coorg trip', done: false },
        { id: 'mb-ooty', text: 'Ooty trip', done: false },
        { id: 'mb-vietnam', text: 'Vietnam trip', done: false },
      ],
    },

    {
      id: 'todo-dashcam',
      sectionId: TODO,
      type: 'checklist',
      title: '🚗 Dash camera',
      tags: [],
      body: '',
      items: [{ id: 'buy-dashcam', text: 'Buy a dash camera for the car', done: false }],
    },

    {
      id: 'todo-ac-cleaning',
      sectionId: TODO,
      type: 'checklist',
      title: '❄️ AC cleaning',
      tags: [],
      body: '',
      items: [{ id: 'ac-clean-hyd', text: 'Get the AC in my Hyderabad flat room cleaned, to keep the indoor air healthier', done: false }],
    },

    {
      id: 'todo-shopping',
      sectionId: TODO,
      type: 'checklist',
      title: '🛍️ To buy',
      tags: [],
      body: '',
      items: [
        { id: 'buy-helmet', text: 'Helmet', done: false },
        { id: 'buy-riding-gear', text: 'Riding gear', done: false },
        { id: 'buy-nike', text: 'Nike shoes', done: false },
      ],
    },

    {
      id: 'style-waves',
      sectionId: TRACKING,
      type: 'note',
      title: '💇 Style Waves membership (Bangalore)',
      alert: 'Balance is going to waste: use it or sell it',
      tags: [],
      body: [
        'Bought a lifetime membership for ₹10,000 while living in Bangalore',
        'Balance is still left, but I now live in Hyderabad',
        'Plan: use it on Bangalore visits, or sell the membership',
        'Stylists: Lolo (the best), then Esha',
      ].join('\n'),
    },

    {
      id: 'p-dates',
      sectionId: TRACKING,
      type: 'dates',
      title: 'P Date',
      tags: [],
      body: '',
      dates: [
        { from: '2026-01-14' },
        { from: '2026-02-22' },
        { from: '2026-04-15' },
        { from: '2026-05-22' },
        { from: '2026-07-05' },
        { from: '2026-09-01' },
        {
          from: '2026-10-26',
          to: '2026-11-20',
          pinned: true, // shown first because the doctor visit is still pending
          reminder: { date: '2026-12-15', text: 'Doctor visit', pending: true, tag: 'VVIMP' },
        },
        { from: '2026-12-04' },
      ],
    },

    {
      id: 'money-astha-iphone',
      sectionId: MONEY,
      type: 'money',
      title: 'Astha – iPhone loan',
      person: 'Astha',
      direction: 'owedToMe',
      tags: [],
      body: 'Taken in 2025 to buy an iPhone on my credit card EMI (16% interest)\nI closed the EMI early, so the closure fee is added',
      breakdown: [
        { label: 'Loan amount', amount: 52401 },
        { label: 'Early closure fee (1,572 + 292)', amount: 1864 },
      ],
      payments: [
        { date: '2025-11-09', amount: 4522 },
        { date: '2025-11-28', amount: 4500 },
        { date: '2026-01-01', amount: 3000 },
        { date: '2026-01-02', amount: 1500 },
        { date: '2026-01-30', amount: 4500 },
        { date: '2026-09-25', amount: 10000 },
        { date: '2026-10-02', amount: 2000 },
      ],
    },

    {
      id: 'food-chapati',
      sectionId: FOOD,
      group: 'lunch',
      type: 'note',
      title: '🫓 2 chapati',
      nutrition: { calories: 204, protein: 7 },
      tags: [],
      body: '2 chapati with lunch',
    },

    {
      id: 'food-tomato-beetroot-paneer-soup',
      sectionId: FOOD,
      group: 'dinner',
      type: 'note',
      title: '🍅 High-protein tomato, beetroot & paneer soup',
      nutrition: { calories: 258, protein: 15 },
      tables: [
        {
          title: 'Ingredients',
          rows: [
            ['Garlic', '3 cloves'],
            ['Ginger', '1 small chunk'],
            ['Onion', '½ small onion'],
            ['Tomatoes', '2 medium-sized'],
            ['Beetroot', '2 chunks'],
            ['Carrot', '1 small'],
            ['Paneer', '50 g'],
            ['Salt', 'To taste'],
            ['Black pepper', 'To taste'],
            ['Water', '2 cups'],
          ],
        },
        {
          title: 'Nutritional benefits (main source)',
          rows: [
            ['Protein', 'Paneer'],
            ['Calcium', 'Paneer'],
            ['Vitamin A precursor', 'Carrot'],
            ['Vitamin C', 'Tomatoes'],
            ['Lycopene', 'Tomatoes'],
            ['Folate', 'Beetroot'],
            ['Fibre', 'Vegetables'],
            ['Dietary fats', 'Paneer'],
            ['Added sugar', '0 g'],
            ['Added oil', '0 g'],
          ],
        },
      ],
      steps: true,
      tags: [],
      body: [
        'Wash and chop the tomatoes, beetroot, carrot and onion',
        'Add 3 garlic cloves and 1 small chunk of ginger to a pressure cooker',
        'Add half a chopped onion',
        'Add 2 medium-sized chopped tomatoes',
        'Add 2 chunks of beetroot',
        'Add 1 small chopped carrot',
        'Add salt and black pepper to taste',
        'Add 2 cups of water',
        'Pressure-cook for 3 whistles',
        'Let the pressure release naturally',
        'Let it cool slightly, then blend until smooth',
        'Pour into a pan and bring to a boil',
        'Pour the hot soup into a serving bowl',
        'Add 50 g of chopped paneer',
        'Serve hot and enjoy! 🎉',
      ].join('\n'),
    },

    {
      id: 'food-paneer-veg-salad',
      sectionId: FOOD,
      group: 'dinner',
      type: 'note',
      title: '🥗 High-protein creamy paneer & vegetable salad',
      nutrition: { calories: 296, protein: 25 },
      video: 'https://www.instagram.com/reel/DgHJy1IAAO1/',
      steps: true,
      tags: [],
      body: '',
      groups: [
        {
          heading: 'Prepare the salad',
          points: [
            'Take 1 cup of chopped green beans',
            'Add 1 cup each of chopped green, red and yellow capsicum',
            'Add 1 cup of chopped carrots',
            'Add 1 cup of chopped broccoli',
            'Add 1 cup of sweet corn',
            'Add 1 cup of chopped paneer',
            'Steam everything until the vegetables are tender but still slightly crunchy',
          ],
        },
        {
          heading: 'Prepare the creamy dressing',
          points: [
            'Put 1 cup of hung curd in a blender jar',
            'Add 2 garlic cloves',
            'Add 1 green chilli',
            'Add ½ cup of cashews',
            'Add a handful of coriander leaves',
            'Add 1 teaspoon of salt',
            'Add ½ teaspoon of black pepper powder',
            'Squeeze in half a lemon',
            'Blend into a smooth, creamy dressing',
          ],
        },
        {
          heading: 'Finish the salad',
          points: [
            'Season the steamed vegetables and paneer with salt and black pepper',
            'Pour the creamy dressing over the salad',
            'Mix well and serve. Enjoy! 🎉',
          ],
        },
      ],
    },

    {
      id: 'food-milk',
      sectionId: FOOD,
      group: 'evening-snack',
      type: 'note',
      title: '🥛 Akshayakalpa high-protein milk',
      nutrition: { calories: 160, protein: 25 },
      factsTitle: 'Nutrition facts (250 ml)',
      facts: [
        { label: 'Calories', value: '160 kcal' },
        { label: 'Protein', value: '25 g' },
        { label: 'Carbohydrate', value: '14 g' },
        { label: 'Total sugar', value: '14 g', sub: true },
        { label: 'Added sugar', value: '0 g', sub: true },
        { label: 'Total fat', value: '0.75 g' },
        { label: 'Cholesterol', value: '6.3 mg' },
        { label: 'Sodium', value: '111.3 mg' },
        { label: 'Calcium', value: '851.5 mg' },
      ],
      tags: [],
      body: '',
    },

    {
      id: 'food-weekly',
      sectionId: FOOD,
      type: 'timetable',
      theme: 'sage',
      title: '🍽️ Weekly Meal Plan · 14–20 Dec 2026 (Target: 1,900–2,100 kcal/day)',
      targets: { kcal: [1900, 2100], protein: [90, 110] },
      dates: { Mon: '14 Dec', Tue: '15 Dec', Wed: '16 Dec', Thu: '17 Dec', Fri: '18 Dec', Sat: '19 Dec', Sun: '20 Dec' },
      rowHeader: 'Meal',
      emptyText: 'Not planned yet',
      tags: [],
      body: [
        'This week: Monday 14 to Sunday 20 December 2026',
        'Goals: hair growth, scalp health, overall health, muscle building and fat loss without losing body weight',
        'Daily targets: 90–110 g protein · 1,900–2,100 kcal · 25–30 g fibre · 2–2.5 litres of water',
        'Portions include extra rice, chapati, sweet potato, avocado, nuts, olive oil and ghee to reach the calorie target without losing weight',
        'Chicken, fish, prawns, rice, quinoa and boiled legumes are cooked weights. High-protein paneer = 25 g protein per 100 g, Greek yogurt = 8 g per 100 g, high-protein milk = 25 g per 250 ml',
        'Calories and protein are estimates and vary with brands, cooking and oil, so check product labels',
      ].join('\n'),
      // Each item: F(name with quantity, nutrients, grams of protein, kcal, optional recipe card id).
      slots: [
        {
          id: 'meal-focus',
          label: '🎯 Focus',
          accent: true,
          days: {
            Mon: 'Omega-3, vitamin D & scalp health',
            Tue: 'Iron, vitamin C & folate',
            Wed: 'Zinc, selenium & vitamin B12',
            Thu: 'Gut health, iron & plant-based nutrition',
            Fri: 'Omega-3, vitamin D & vitamin B12',
            Sat: 'Muscle recovery, vitamin E & antioxidants',
            Sun: 'Balanced nutrition & muscle recovery',
          },
        },
        {
          id: 'meal-breakfast',
          label: '🍳 Breakfast (8 AM)',
          days: {
            Mon: {
              details: [
                F('2 eggs', 'Biotin, B12, Selenium', 12, 144, 'food-boiled-eggs'),
                F('Protein smoothie', 'Omega-3 ALA, Zinc, Calcium, Magnesium', 39, 590, 'food-protein-smoothie'),
                F('100 g guava', 'Vitamin C, Fibre', 2, 68, 'food-guava'),
              ],
            },
            Tue: {
              details: [
                F('2 eggs', 'Biotin, B12, Selenium', 12, 144, 'food-boiled-eggs'),
                F('Protein smoothie', 'Omega-3 ALA, Zinc, Magnesium', 39, 590, 'food-protein-smoothie'),
                F('1 orange', 'Vitamin C, Antioxidants', 1, 60),
              ],
            },
            Wed: {
              details: [
                F('100 g high-protein paneer bhurji', 'Calcium, B12', 25, 300),
                F('2 slices multigrain bread', 'Fibre, B vitamins', 8, 140),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
                F('1 kiwi', 'Vitamin C, Antioxidants', 1, 42),
                F('10 almonds', 'Vitamin E, Magnesium', 2, 70),
              ],
            },
            Thu: {
              details: [
                F('2 eggs', 'Biotin, B12, Selenium', 12, 144, 'food-boiled-eggs'),
                F('Protein smoothie', 'Omega-3 ALA, Zinc, Magnesium', 39, 590, 'food-protein-smoothie'),
                F('150 g papaya', 'Vitamins A and C, Fibre', 1, 65),
              ],
            },
            Fri: {
              details: [
                F('2 eggs', 'Biotin, B12, Selenium', 12, 144, 'food-boiled-eggs'),
                F('Protein smoothie', 'Omega-3 ALA, Zinc, Calcium', 39, 590, 'food-protein-smoothie'),
                F('100 g blueberries and strawberries', 'Anthocyanins, Vitamin C', 1, 45),
              ],
            },
            Sat: {
              details: [
                F('2 eggs', 'Biotin, B12, Selenium', 12, 144, 'food-boiled-eggs'),
                F('1 tsp ghee (to cook the eggs)', 'Vitamin A, Healthy fats', 0, 45),
                F('50 g mushrooms', 'Selenium, B vitamins', 2, 11),
                F('20 g cheese', 'Calcium, B12', 5, 70),
                F('1 slice multigrain toast', 'Fibre', 4, 70),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
                F('200 ml high-protein milk', 'Calcium, B12', 20, 128, 'food-milk'),
                F('2 whole walnuts', 'Omega-3 ALA, Copper', 1, 55),
              ],
            },
            Sun: {
              details: [
                F('2 eggs', 'Biotin, B12, Selenium', 12, 144, 'food-boiled-eggs'),
                F('Protein smoothie', 'Omega-3 ALA, Zinc, Magnesium', 39, 590, 'food-protein-smoothie'),
                F('200 g mixed fruit bowl', 'Vitamins A and C, Antioxidants', 2, 110),
              ],
            },
          },
        },
        {
          id: 'meal-lunch',
          label: '🍱 Lunch (1 PM)',
          days: {
            Mon: {
              details: [
                F('100 g salmon', 'Omega-3, Vitamin D, B12', 22, 206),
                F('1 tsp olive oil (to cook the salmon)', 'Vitamin E, Healthy fats', 0, 40),
                F('200 g cooked rice', 'Carbohydrates', 5, 260),
                F('1 tsp ghee (on the rice)', 'Vitamin A, Healthy fats', 0, 45),
                F('100 g broccoli', 'Vitamin C, Folate', 3, 35),
              ],
            },
            Tue: {
              details: [
                F('80 g chicken breast', 'Zinc, Vitamin B6, Selenium', 25, 132),
                F('1 tsp olive oil (to cook the chicken)', 'Vitamin E, Healthy fats', 0, 40),
                F('2 chapatis', 'Fibre, B vitamins', 8, 240),
                F('1 tsp ghee (on the chapatis)', 'Vitamin A, Healthy fats', 0, 45),
                F('100 g cooked spinach', 'Iron, Folate, Vitamin K', 3, 25),
                F('80 g pomegranate', 'Antioxidants', 1, 66),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
              ],
            },
            Wed: {
              details: [
                F('100 g prawns', 'Selenium, Zinc, Iodine, B12', 24, 99),
                F('1 tsp olive oil (to cook the prawns)', 'Vitamin E, Healthy fats', 0, 40),
                F('250 g cooked rice', 'Carbohydrates', 7, 325),
                F('1 tsp ghee (on the rice)', 'Vitamin A, Healthy fats', 0, 45),
                F('150 g mixed vegetables', 'Vitamins A and C, Fibre', 3, 60),
              ],
            },
            Thu: {
              details: [
                F('150 g boiled rajma', 'Iron, Folate, Potassium', 13, 190),
                F('150 g cooked rice', 'Carbohydrates', 4, 195),
                F('1 tsp ghee (on the rajma rice)', 'Vitamin A, Healthy fats', 0, 45),
                F('150 g curd', 'Calcium, B12', 5, 90),
                F('100 g cucumber salad', 'Vitamin K, Hydration', 1, 16),
              ],
            },
            Fri: {
              details: [
                F('100 g Indian mackerel (bangda fish)', 'Omega-3, Vitamin D, B12', 22, 170),
                F('1 tsp olive oil (to cook the fish)', 'Vitamin E, Healthy fats', 0, 40),
                F('200 g cooked rice', 'Carbohydrates', 5, 260),
                F('1 tsp ghee (on the rice)', 'Vitamin A, Healthy fats', 0, 45),
                F('150 g mixed vegetables', 'Vitamins A and C, Fibre', 3, 60),
              ],
            },
            Sat: {
              details: [
                F('70 g chicken breast', 'Zinc, B6, Selenium', 22, 116),
                F('1 tsp olive oil (to cook the chicken)', 'Vitamin E, Healthy fats', 0, 40),
                F('200 g cooked quinoa', 'Magnesium, Manganese', 8, 240),
                F('150 g mixed vegetables', 'Vitamins A and C', 3, 60),
                F('1 tsp olive oil (on the vegetables)', 'Vitamin E, Healthy fats', 0, 40),
                F('100 g sweet potato', 'Beta-carotene, Potassium', 2, 90),
                F('100 g guava', 'Vitamin C, Fibre', 2, 68, 'food-guava'),
                F('80 g pomegranate', 'Antioxidants', 1, 66),
              ],
            },
            Sun: {
              details: [
                F('100 g boiled chole', 'Iron, Folate', 9, 164),
                F('2 chapatis', 'Fibre, B vitamins', 8, 240),
                F('2 tsp ghee (for the chole and chapatis)', 'Vitamin A, Healthy fats', 0, 90),
                F('150 g curd', 'Calcium, B12', 5, 90),
                F('100 g cucumber and tomato salad', 'Lycopene, Vitamin C', 1, 18),
              ],
            },
          },
        },
        {
          id: 'meal-dinner',
          label: '🍲 Dinner (7:30 PM)',
          days: {
            Mon: {
              details: [
                F('40 g high-protein paneer', 'Calcium, B12', 10, 104),
                F('100 g mixed vegetable salad', 'Vitamins A and C', 2, 25),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
                F('1 tsp olive oil (salad dressing)', 'Vitamin E, Healthy fats', 0, 40),
                F('200 ml tomato soup', 'Lycopene, Potassium', 1.5, 70),
                F('100 g Greek yogurt', 'Calcium, B12', 8, 90),
                F('1 chapati', 'Fibre, B vitamins', 4, 120),
                F('1 tsp ghee (on the chapati)', 'Vitamin A, Healthy fats', 0, 45),
              ],
            },
            Tue: {
              details: [
                F('250 g moong dal khichdi', 'Iron, Folate, Magnesium', 9, 300),
                F('1 tsp ghee (on the khichdi)', 'Vitamin A, Healthy fats', 0, 45),
                F('150 g curd', 'Calcium, B12', 5, 90),
                F('20 g roasted chana', 'Iron, Fibre', 4, 74),
              ],
            },
            Wed: {
              details: [
                F('100 g boiled chickpeas', 'Iron, Folate', 9, 164),
                F('1 tsp olive oil (on the chickpeas)', 'Vitamin E, Healthy fats', 0, 40),
                F('200 ml pumpkin soup', 'Beta-carotene, Potassium', 1, 80),
                F('1 chapati', 'Fibre, B vitamins', 4, 120),
                F('1 tsp ghee (on the chapati)', 'Vitamin A, Healthy fats', 0, 45),
                F('100 g sweet potato', 'Beta-carotene, Potassium', 2, 90),
                F('200 ml high-protein milk', 'Calcium, B12', 20, 128, 'food-milk'),
                F('2 whole walnuts', 'Omega-3 ALA, Copper', 1, 55),
              ],
            },
            Thu: {
              details: [
                F('100 g firm tofu', 'Iron, Calcium if calcium-set', 15, 145),
                F('1 tsp olive oil (to cook the tofu)', 'Vitamin E, Healthy fats', 0, 40),
                F('150 g cooked quinoa', 'Magnesium, Manganese', 6, 180),
                F('100 g Greek yogurt', 'Calcium, B12', 8, 90),
                F('10 g pumpkin seeds', 'Zinc, Iron, Magnesium', 3, 56),
                F('50 g stir-fried vegetables', 'Vitamins A and C', 1, 35),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
              ],
            },
            Fri: {
              details: [
                F('40 g chicken breast in vegetable soup', 'Zinc, B6', 12, 66),
                F('100 g soup vegetables', 'Vitamin A, Potassium', 2, 30),
                F('1 slice whole-wheat toast', 'Fibre, B vitamins', 4, 75),
                F('200 g roasted sweet potato', 'Beta-carotene, Potassium', 4, 180),
                F('2 tsp olive oil (for the toast and sweet potato)', 'Vitamin E, Healthy fats', 0, 80),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
                F('50 g Greek yogurt', 'Calcium, B12', 4, 45),
              ],
            },
            Sat: {
              details: [
                F('50 g high-protein paneer', 'Calcium, B12', 12.5, 130),
                F('150 g mixed vegetable salad', 'Vitamins A and C', 3, 38),
                F('1 tsp olive oil (salad dressing)', 'Vitamin E, Healthy fats', 0, 40),
                F('200 ml beetroot-carrot soup', 'Folate, Beta-carotene', 1.5, 70),
                F('2 chapatis', 'Fibre, B vitamins', 8, 240),
                F('1 tsp ghee (on the chapatis)', 'Vitamin A, Healthy fats', 0, 45),
              ],
            },
            Sun: {
              details: [
                F('50 g grilled chicken breast', 'Zinc, Selenium, B6', 16, 83),
                F('150 g roasted vegetables', 'Vitamins A and C', 3, 80),
                F('100 g sweet potato', 'Beta-carotene, Potassium', 2, 90),
                F('1 tsp olive oil (to roast the vegetables)', 'Vitamin E, Healthy fats', 0, 40),
                F('½ avocado', 'Vitamin E, Folate, Potassium, Healthy fats', 1.5, 112),
                F('100 g Greek yogurt', 'Calcium, B12', 8, 90),
                F('10 g mixed seeds', 'Omega-3 ALA, Zinc, Magnesium', 3, 57),
              ],
            },
          },
        },
      ],
    },

    {
      id: 'food-morning',
      sectionId: FOOD,
      type: 'note',
      title: '🌅 Every morning',
      tags: [],
      body: ['2 soaked anjeer (figs)', '5 soaked badam (almonds)', '5 khajur (dates)'].join('\n'),
    },

    {
      id: 'food-seeds',
      sectionId: FOOD,
      type: 'note',
      title: '🌱 How to eat seeds',
      tags: [],
      body: [
        'Chia seeds: soak in water for at least 2–4 hours',
        'Pumpkin seeds: roast lightly',
        'Flax seeds: grind well before eating',
        'Sunflower seeds: can be eaten raw',
      ].join('\n'),
    },

    {
      id: 'food-oats-recipe',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🥣 Oats breakfast recipe',
      steps: true,
      tags: [],
      body: [
        'Take 1 scoop of oats in a bowl',
        'Add 1 teaspoon of soaked chia seeds',
        'Add cinnamon powder',
        'Add a pinch of salt',
        'Add ½ cup of water',
        'Mix well',
        'Leave it for 10–12 minutes (instant serving)',
        'Add chopped banana and 5 dates. Oats breakfast is ready! 🎉',
      ].join('\n'),
    },

    {
      id: 'food-upma-recipe',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🍲 Vegetable upma recipe',
      steps: true,
      tags: [],
      body: [
        'Take 1 cup of rava (sooji), roast it and keep it aside',
        'Heat oil in a pan',
        'Add 1 teaspoon of cumin seeds and 1 teaspoon of mustard seeds',
        'Add 15 peanuts and roast them lightly',
        'Add chopped onions',
        'Add chopped carrot, capsicum, beans and green chillies',
        'Add salt, then water',
        'Add the roasted rava and cook. Upma is ready! 🎉',
      ].join('\n'),
    },

    {
      id: 'food-poha',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🥕 Vegetable poha',
      tags: [],
      body: '',
      groups: [
        {
          heading: 'Ingredients',
          points: [
            '½ cup of poha',
            '½ onion, chopped',
            '½ carrot, chopped',
            '½ capsicum, chopped',
            '2 teaspoons of green peas',
            '15 peanuts (about 1 teaspoon)',
            '1 teaspoon of oil',
            '½ teaspoon of mustard seeds',
            'Turmeric powder, green chilli and salt',
          ],
        },
      ],
    },

    {
      id: 'food-broccoli-chicken-soup',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🥦 Broccoli chicken soup',
      nutrition: { calories: 300, protein: 30 },
      video: 'https://www.instagram.com/reel/DgAQgzLhs0U/',
      steps: true,
      tags: [],
      body: [
        'Boil 100 g of broccoli and 100 g of boneless, skinless chicken breast together in a pan of water for about 15 minutes, until the chicken is fully cooked (74°C inside)',
        'Take the chicken and broccoli out of the pan and keep the chicken stock aside',
        'Blend the boiled broccoli with a little water into a smooth mixture',
        'Shred the boiled chicken into small pieces',
        'Heat 1 teaspoon of mustard oil in a pan',
        'Add finely chopped green chillies and garlic and sauté for a few seconds',
        'Add the blended broccoli with salt and black pepper',
        'Mix well and cook for 2 minutes',
        'Pour in the chicken stock and stir until combined',
        'When the soup starts boiling, add the shredded chicken and mix',
        'Cook for 2–3 more minutes until the soup is nice and thick',
        'Serve hot. Protein-packed broccoli chicken soup is ready! 🎉',
      ].join('\n'),
    },

    {
      id: 'food-protein-smoothie',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🥤 Protein smoothie',
      nutrition: { calories: 590, protein: 39.3 },
      factsTitle: 'Ingredients (about 39.3 g protein · 590 kcal)',
      facts: [
        { label: '1 scoop whey protein', value: 'Essential amino acids · 24 g protein · 120 kcal' },
        { label: '200 ml regular milk', value: 'Calcium, B12 · 6.4 g protein · 120 kcal' },
        { label: '20 g oats', value: 'Fibre, Manganese · 2.6 g protein · 76 kcal' },
        { label: '1 small banana', value: 'Potassium, B6 · 1.1 g protein · 90 kcal' },
        { label: '5 almonds', value: 'Vitamin E, Magnesium · 1.3 g protein · 35 kcal' },
        { label: '2 whole walnuts', value: 'Omega-3 ALA, Copper · 1.2 g protein · 52 kcal' },
        { label: '1 teaspoon chia seeds', value: 'Omega-3 ALA, Fibre · 0.7 g protein · 20 kcal' },
        { label: '1 teaspoon ground flaxseeds', value: 'Omega-3 ALA, Lignans · 0.6 g protein · 16 kcal' },
        { label: '1 teaspoon pumpkin seeds', value: 'Zinc, Iron · 0.9 g protein · 17 kcal' },
        { label: '1 date', value: 'Copper, Potassium · 0.2 g protein · 20 kcal' },
        { label: '1 anjeer', value: 'Calcium, Fibre · 0.3 g protein · 24 kcal' },
      ],
      tags: [],
      body: '',
    },

    {
      id: 'food-oats-smoothie',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🥤 High-protein oats, banana & dry fruit smoothie',
      nutrition: { calories: 640, protein: 35 },
      factsTitle: 'Key ingredients',
      facts: [
        { label: 'Yoga Bar rolled oats (30 g)', value: '116 kcal' },
        { label: 'The Whole Truth protein powder (35 g)', value: '139 kcal' },
        { label: 'Whole smoothie', value: '640 kcal · 35 g protein' },
      ],
      steps: true,
      tags: [],
      body: [
        'Soak 1 scoop of oats in water for 20–30 minutes, or overnight in the fridge',
        'Add the soaked oats to a blender jar',
        'Add 1 scoop of The Whole Truth protein powder',
        'Add 5 almonds',
        'Add 5 seedless dates',
        'Add 1 tablespoon of pumpkin seeds',
        'Add 1 tablespoon of sunflower seeds',
        'Add 1 peeled banana',
        'Add 2 dried anjeer (figs)',
        'Add water for the consistency you like',
        'Blend until smooth and creamy',
        'Pour into a glass and enjoy your high-protein smoothie! 🎉',
      ].join('\n'),
    },

    {
      id: 'food-guava',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🍐 Guava',
      nutrition: { calories: 70, protein: 2.6 },
      tags: [],
      body: '1 guava every day with breakfast\nRich in vitamin C',
    },

    {
      id: 'food-omelette',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🍳 2-egg vegetable omelette',
      tags: [],
      body: [
        '2 whole eggs',
        'Onion, tomato, capsicum and spinach',
        '½ teaspoon of oil',
        'A pinch of salt and black pepper',
      ].join('\n'),
    },

    {
      id: 'food-boiled-eggs',
      sectionId: FOOD,
      group: 'breakfast',
      type: 'note',
      title: '🥚 Boiled eggs',
      nutrition: { calories: 140, protein: 12 },
      tags: [],
      body: '2 boiled eggs',
    },

    {
      id: 'body-profile',
      sectionId: CALORIES,
      type: 'body',
      title: '🧍‍♀️ My body profile',
      tags: [],
      body: '',
      // Update weight here when it changes; BMI and calories recalculate.
      profile: {
        weightKg: 57,
        heightFt: 5,
        heightIn: 6,
        age: 25,
        sex: 'female',
        targetKcal: 1800,
      },
    },
  ],
}
