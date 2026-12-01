/**
 * Local Preview / Seed Fallback Data (used only in local dev mode before Firebase is configured).
 */

export const demoCategories = [
  {
    id: 'exam-prep',
    name: 'Exam Preparation',
    shortName: 'Exams',
    slug: 'exam-prep',
    iconName: 'BookOpen',
    description: 'Structured revision guides, solved papers, and quick-reference sheets.',
    notesCount: 0,
    coursesCount: 0,
  },
  {
    id: 'skill-mastery',
    name: 'Skill Mastery',
    shortName: 'Skills',
    slug: 'skill-mastery',
    iconName: 'Sparkles',
    description: 'Step-by-step practical playbooks, templates, and guided workshops.',
    notesCount: 0,
    coursesCount: 0,
  },
  {
    id: 'business-finance',
    name: 'Business & Finance',
    shortName: 'Business',
    slug: 'business-finance',
    iconName: 'Briefcase',
    description: 'Practical guides on entrepreneurship, finance, and productivity.',
    notesCount: 0,
    coursesCount: 0,
  },
  {
    id: 'languages',
    name: 'Languages & Communication',
    shortName: 'Languages',
    slug: 'languages',
    iconName: 'Globe',
    description: 'Grammar workbooks, vocabulary builders, and communication courses.',
    notesCount: 0,
    coursesCount: 0,
  },
];

export const demoNotes = [
  {
    id: 'note-productivity-blueprint',
    slug: 'complete-study-productivity-blueprint',
    title: 'Complete Study & Focus Revision Guide',
    subtitle: 'Structured memory frameworks, daily study planners, and revision checklists',
    category: 'Exam Preparation',
    categorySlug: 'exam-prep',
    subject: 'Study Skills',
    semester: 'All Levels',
    language: 'English',
    author: {
      name: 'Platform Educator',
      role: 'Lead Instructor',
      avatar: '',
    },
    price: 199,
    originalPrice: 399,
    pages: 120,
    fileSize: '18.5 MB',
    rating: 4.9,
    reviewCount: 42,
    isFeatured: true,
    isPopular: true,
    coverColor: 'from-indigo-600 to-blue-700',
    driveUrl: '',
    shortDescription: 'Actionable revision techniques, concise summary templates, and exam-day checklists.',
    fullDescription:
      'Designed for learners who want clear, clutter-free notes with step-by-step revision schedules and high-retention summaries.',
    whatYouWillLearn: [
      'Structured active-recall and spaced repetition templates',
      'Concise 1-page summary layouts for fast revision',
      'Time-blocking and weekly progress tracking sheets',
      'Practical test-taking and memory retention checklists',
    ],
    tableOfContents: [
      { title: '1. Core Learning Frameworks', pages: '1 - 28' },
      { title: '2. High-Retention Note Taking', pages: '29 - 64' },
      { title: '3. Rapid Revision Templates', pages: '65 - 98' },
      { title: '4. Exam Readiness Checklists', pages: '99 - 120' },
    ],
  },
];

export const demoCourses = [
  {
    id: 'course-communication-mastery',
    slug: 'complete-communication-mastery',
    title: 'Complete Communication & Presentation Mastery',
    subtitle: 'Build confidence, structure clear ideas, and communicate effectively anywhere',
    category: 'Languages & Communication',
    categorySlug: 'languages',
    level: 'Beginner to Intermediate',
    duration: '8 hours',
    lessonsCount: 12,
    instructor: {
      name: 'Platform Educator',
      role: 'Senior Instructor',
      avatar: '',
    },
    price: 499,
    originalPrice: 999,
    rating: 4.9,
    reviewCount: 28,
    isFeatured: true,
    thumbnail:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    shortDescription:
      'Practical video modules with companion PDF workbooks for clear speaking, writing, and presentations.',
    whatYouWillLearn: [
      'Structure ideas clearly for meetings, interviews, and talks',
      'Write concise emails, summaries, and persuasive documents',
      'Overcome hesitation with step-by-step speaking exercises',
    ],
    requirements: ['No prior experience required', 'Any smartphone or laptop'],
    curriculum: [
      {
        moduleTitle: 'Module 1: Foundations of Clear Communication',
        lessons: [
          { title: '1.1 Structuring Your Core Message', duration: '14:20', isPreview: true },
          { title: '1.2 Active Listening & Clarity', duration: '18:10', isPreview: false },
        ],
      },
      {
        moduleTitle: 'Module 2: Practical Speaking & Writing',
        lessons: [
          { title: '2.1 Persuasive Storytelling Framework', duration: '21:00', isPreview: false },
          { title: '2.2 Confident Delivery Techniques', duration: '19:45', isPreview: false },
        ],
      },
    ],
  },
];

export const demoUserLibrary = {
  purchasedNotes: [],
  enrolledCourses: [],
  orders: [],
};
