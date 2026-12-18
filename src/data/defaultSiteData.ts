import { PortfolioSiteData } from '../types/portfolio';

export const DEFAULT_SITE_DATA: PortfolioSiteData = {
  brand: {
    name: 'RVMK Event Management',
    shortWordmark: 'RVMK',
    logoSrc: 'assets/rvmk-logo.png',
    tagline: 'Every celebration, beautifully designed.',
    phoneDisplay: '+91 79040 82540',
    phoneHref: '+917904082540',
    whatsappNumber: '917904082540',
    whatsappDefaultGreeting:
      'Hello RVMK Event Management, I would like to enquire about event decoration.',
  },
  seo: {
    title:
      'RVMK Event Management | Wedding Stage Decoration Portfolio in Neyveli, Cuddalore and Chidambaram',
    description:
      'See wedding stages, reception décor and floral backdrops by RVMK Event Management. Serving Neyveli, Virudhachalam, Vadalur, Chidambaram and Cuddalore. Call or WhatsApp +91 79040 82540.',
  },
  theme: {
    ivory: '#faf6ef',
    sand: '#f1e9dc',
    wine: '#3b0f1c',
    night: '#240c15',
    gold: '#c9a05a',
    brass: '#8a6122',
    ink: '#1d171b',
    muted: '#625860',
    line: '#e4d9c9',
    whatsapp: '#1a8f4c',
  },
  hero: {
    headline: 'Stage décor for weddings and receptions',
    lead: 'RVMK Event Management designs and sets up stages, floral backdrops and lighting in Neyveli, Virudhachalam, Vadalur, Chidambaram and Cuddalore.',
    primaryCtaLabel: 'See our work',
    secondaryCtaLabel: 'Call +91 79040 82540',
    imageSrc: 'assets/stage-16.jpg',
    imageAlt: 'Red rose wall wedding stage with ivory fan backdrop and hanging flowers',
    quickChatLabel: 'Start a WhatsApp chat about your:',
    eventChips: [
      { id: 'wedding', label: 'Wedding', messageSubject: 'a wedding' },
      { id: 'reception', label: 'Reception', messageSubject: 'a reception' },
      { id: 'engagement', label: 'Engagement', messageSubject: 'an engagement' },
      { id: 'other', label: 'Other celebration', messageSubject: 'an event' },
    ],
  },
  work: {
    heading: 'Our work',
    subheading:
      'Stages we have designed for weddings and receptions. Tap a photo to see it larger, then ask us about that design on WhatsApp.',
    categories: [
      { id: 'red', label: 'Red' },
      { id: 'yellow', label: 'Yellow' },
      { id: 'white', label: 'White' },
      { id: 'green', label: 'Green' },
    ],
    stages: [
      {
        id: 'stage-01',
        src: 'assets/stage-01.jpg',
        alt: 'Floral wedding stage with teal backdrop',
        style: 'green',
      },
      {
        id: 'stage-02',
        src: 'assets/stage-02.jpg',
        alt: 'Purple floral wedding stage',
        style: 'white',
      },
      {
        id: 'stage-03',
        src: 'assets/stage-03.jpg',
        alt: 'Warm ivory wedding stage',
        style: 'white',
      },
      {
        id: 'stage-04',
        src: 'assets/stage-04.jpg',
        alt: 'Red and gold floral reception stage',
        style: 'red',
      },
      {
        id: 'stage-05',
        src: 'assets/stage-05.jpg',
        alt: 'Traditional reception stage decoration',
        style: 'red',
      },
      {
        id: 'stage-06',
        src: 'assets/stage-06.jpg',
        alt: 'Golden floral stage design',
        style: 'yellow',
      },
      {
        id: 'stage-07',
        src: 'assets/stage-07.jpg',
        alt: 'Ivory and gold floral wedding stage',
        style: 'white',
      },
      {
        id: 'stage-08',
        src: 'assets/stage-08.jpg',
        alt: 'Elegant wedding stage with flower arch',
        style: 'white',
      },
      {
        id: 'stage-09',
        src: 'assets/stage-09.jpg',
        alt: 'Close view of gold wedding stage décor',
        style: 'yellow',
      },
      {
        id: 'stage-10',
        src: 'assets/stage-10.jpg',
        alt: 'Maroon curtain wedding stage with white arches and pastel floral garlands',
        style: 'red',
        width: 1080,
        height: 717,
      },
      {
        id: 'stage-11',
        src: 'assets/stage-11.jpg',
        alt: 'Red, white and gold reception stage with floral drapes and chandelier',
        style: 'red',
        width: 1080,
        height: 810,
      },
      {
        id: 'stage-12',
        src: 'assets/stage-12.jpg',
        alt: 'Reception stage with glowing circular backdrops and red and white flowers',
        style: 'red',
        width: 639,
        height: 360,
      },
      {
        id: 'stage-13',
        src: 'assets/stage-13.jpg',
        alt: 'Teal backdrop stage with glowing fan panels and purple and white flower borders',
        style: 'green',
        width: 1280,
        height: 720,
      },
      {
        id: 'stage-14',
        src: 'assets/stage-14.jpg',
        alt: 'Teal draped stage with glowing fan panels and red sofa',
        style: 'green',
        width: 1308,
        height: 736,
      },
      {
        id: 'stage-15',
        src: 'assets/stage-15.jpg',
        alt: 'Purple and ivory floral stage with glowing fan backdrop',
        style: 'white',
        width: 1080,
        height: 617,
      },
      {
        id: 'stage-16',
        src: 'assets/stage-16.jpg',
        alt: 'Red rose wall stage with ivory fan backdrop and hanging flowers',
        style: 'red',
        width: 1080,
        height: 575,
      },
      {
        id: 'stage-17',
        src: 'assets/stage-17.jpg',
        alt: 'Peach drape stage with greenery panels and floral arch',
        style: 'green',
        width: 1080,
        height: 616,
      },
      {
        id: 'stage-18',
        src: 'assets/stage-18.jpg',
        alt: 'Peach drape wedding stage with glowing fan backdrop and white flowers',
        style: 'white',
        width: 1080,
        height: 720,
      },
      {
        id: 'stage-19',
        src: 'assets/stage-19.jpg',
        alt: 'Cream and gold stage with floral arches and fan backdrop',
        style: 'yellow',
        width: 1080,
        height: 566,
      },
      {
        id: 'stage-20',
        src: 'assets/stage-20.jpg',
        alt: 'Gold arch backdrop with white flowers, monogram and yellow sofa',
        style: 'yellow',
        width: 1080,
        height: 1080,
      },
    ],
  },
  services: {
    heading: 'Décor for every part of your celebration',
    intro:
      'At RVMK Event Management, we bring celebrations to life with elegant stage concepts, beautiful floral arrangements and carefully planned event décor. From the first idea to the final detail, we make your occasion feel special.',
    items: [
      {
        id: 'svc-1',
        title: 'Wedding stage décor',
        description:
          'Elegant wedding backdrops, couple seating, floral styling and statement stage designs.',
      },
      {
        id: 'svc-2',
        title: 'Reception decoration',
        description:
          'Grand reception stages, premium lighting, drapes and coordinated floral arrangements.',
      },
      {
        id: 'svc-3',
        title: 'Floral and theme décor',
        description:
          'Fresh-looking floral installations, arches, entrance décor and custom colour themes.',
      },
      {
        id: 'svc-4',
        title: 'Engagements and other celebrations',
        description:
          'Stage and floral décor for engagements and other celebrations, planned around your colours and venue.',
      },
    ],
  },
  process: {
    heading: 'How it works',
    steps: [
      {
        id: 'step-1',
        title: 'Share your idea',
        description: 'Call or WhatsApp us with your date, venue and the look you like.',
      },
      {
        id: 'step-2',
        title: 'Choose a design',
        description: 'We suggest stage and floral styles in your preferred colours.',
      },
      {
        id: 'step-3',
        title: 'We set up',
        description: 'Our team arrives early and prepares every detail at your venue.',
      },
      {
        id: 'step-4',
        title: 'You celebrate',
        description: 'Walk into a finished stage and enjoy the day.',
      },
    ],
  },
  areas: {
    heading: 'Where we work',
    places: [
      'Neyveli',
      'Neyveli Township (TS)',
      'Virudhachalam',
      'Vadalur',
      'Chidambaram',
      'Cuddalore',
    ],
    note: 'Planning an event somewhere nearby? Message us and ask.',
  },
  faq: {
    heading: 'Common questions',
    items: [
      {
        id: 'faq-1',
        question: 'Which events do you decorate?',
        answer:
          'We decorate weddings, receptions, engagements and other celebrations, including stage backdrops, floral arrangements, entrances and lighting.',
      },
      {
        id: 'faq-2',
        question: 'Which areas do you serve?',
        answer:
          'We serve Neyveli, Neyveli Township (TS), Virudhachalam, Vadalur, Chidambaram and Cuddalore. Planning an event nearby? Message us and ask.',
      },
      {
        id: 'faq-3',
        question: 'How do I get a quote?',
        answer:
          'Send your event date, venue and preferred theme by WhatsApp or call us. You can also fill in the enquiry form below.',
      },
      {
        id: 'faq-4',
        question: 'Can I choose my own colours and theme?',
        answer: 'Yes. Colours, flowers and stage style can be tailored to your celebration.',
      },
    ],
  },
  contact: {
    heading: 'Tell us about your event',
    lead: 'Send your date, venue and the look you like. WhatsApp is the fastest way to reach us.',
    whatsappButtonLabel: 'Chat on WhatsApp',
    callButtonLabel: 'Call +91 79040 82540',
    businessDetailsLine:
      'Wedding stage décor, reception décor and floral styling',
    formTitle: 'Event enquiry',
    submitButtonLabel: 'Send on WhatsApp',
    formHint: 'WhatsApp opens with your details filled in. Press send there to finish.',
  },
  footer: {
    copyrightHolder: 'RVMK Event Management',
  },
};

export const THEME_PRESETS: Array<{ name: string; theme: PortfolioSiteData['theme'] }> = [
  {
    name: 'Royal Wine & Gold (Original)',
    theme: { ...DEFAULT_SITE_DATA.theme },
  },
  {
    name: 'Emerald & Champagne',
    theme: {
      ivory: '#f8faf7',
      sand: '#eaf0e7',
      wine: '#133126',
      night: '#0a1d16',
      gold: '#d4af64',
      brass: '#7a5d24',
      ink: '#141d19',
      muted: '#526059',
      line: '#d6e0d4',
      whatsapp: '#1a8f4c',
    },
  },
  {
    name: 'Midnight Indigo & Brass',
    theme: {
      ivory: '#f8f7fb',
      sand: '#eceaf4',
      wine: '#1e1b3a',
      night: '#121024',
      gold: '#d6ad60',
      brass: '#7f5e1f',
      ink: '#171622',
      muted: '#5c5a6d',
      line: '#dbd8e8',
      whatsapp: '#1a8f4c',
    },
  },
  {
    name: 'Terracotta & Cream',
    theme: {
      ivory: '#fbf7f3',
      sand: '#f3e7dc',
      wine: '#5c2319',
      night: '#2b120e',
      gold: '#d5a45c',
      brass: '#8a5822',
      ink: '#211815',
      muted: '#6b5a53',
      line: '#e8d7c8',
      whatsapp: '#1a8f4c',
    },
  },
];
