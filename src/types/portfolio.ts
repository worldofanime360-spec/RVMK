export interface StyleCategory {
  id: string;
  label: string;
}

export interface StageItem {
  id: string;
  src: string;
  alt: string;
  style: string;
  width?: number;
  height?: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface EventChip {
  id: string;
  label: string;
  messageSubject: string;
}

export interface ThemePalette {
  ivory: string;
  sand: string;
  wine: string;
  night: string;
  gold: string;
  brass: string;
  ink: string;
  muted: string;
  line: string;
  whatsapp: string;
}

export interface PortfolioSiteData {
  brand: {
    name: string;
    shortWordmark: string;
    logoSrc: string;
    tagline: string;
    phoneDisplay: string;
    phoneHref: string;
    whatsappNumber: string;
    whatsappDefaultGreeting: string;
  };
  seo: {
    title: string;
    description: string;
  };
  theme: ThemePalette;
  hero: {
    headline: string;
    lead: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    imageSrc: string;
    imageAlt: string;
    quickChatLabel: string;
    eventChips: EventChip[];
  };
  work: {
    heading: string;
    subheading: string;
    categories: StyleCategory[];
    stages: StageItem[];
  };
  services: {
    heading: string;
    intro: string;
    items: ServiceItem[];
  };
  process: {
    heading: string;
    steps: ProcessStep[];
  };
  areas: {
    heading: string;
    places: string[];
    note: string;
  };
  faq: {
    heading: string;
    items: FaqItem[];
  };
  contact: {
    heading: string;
    lead: string;
    whatsappButtonLabel: string;
    callButtonLabel: string;
    businessDetailsLine: string;
    formTitle: string;
    submitButtonLabel: string;
    formHint: string;
  };
  footer: {
    copyrightHolder: string;
  };
}
