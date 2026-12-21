import { FEATURE_ICONS } from './icons';
import type { Block, BlockStyle, BlockType, RadiusToken, WidthToken } from './types';
import { deepClone, uid } from './utils';

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'select'
  | 'toggle'
  | 'image'
  | 'list'
  | 'breakpoints';

export interface BaseField {
  kind: FieldKind;
  path: string;
  label: string;
  hint?: string;
  placeholder?: string;
  rows?: number;
}

export interface SimpleField extends BaseField {
  kind: 'text' | 'textarea' | 'select' | 'toggle' | 'image' | 'breakpoints';
  options?: { label: string; value: string }[];
}

export interface ListField extends BaseField {
  kind: 'list';
  itemLabel: string;
  itemTitlePath: string;
  addLabel?: string;
  max?: number;
  fields: SimpleField[];
  defaultItem: Record<string, unknown>;
}

export type FieldDef = SimpleField | ListField;

export type BlockCategory = 'Layout' | 'Content' | 'Convert';

export interface BlockDef {
  type: BlockType;
  label: string;
  description: string;
  category: BlockCategory;
  defaultName: string;
  defaultStyle: BlockStyle;
  fields: FieldDef[];
  defaults: () => Record<string, unknown>;
}

const ICON_OPTIONS = FEATURE_ICONS.map((i) => ({ label: i.label, value: i.key }));

const linkHint = 'Use #anchor, page:slug, https://…, mailto:… or tel:…';

export const BLOCK_DEFS: Record<BlockType, BlockDef> = {
  hero: {
    type: 'hero',
    label: 'Hero',
    description: 'Above-the-fold headline, actions and visual',
    category: 'Layout',
    defaultName: 'Hero',
    defaultStyle: { background: 'surface', padding: 'xl', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      {
        kind: 'select',
        path: 'layout',
        label: 'Layout',
        options: [
          { label: 'Split — text + visual', value: 'split' },
          { label: 'Centered — text only', value: 'centered' },
        ],
      },
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow', placeholder: 'New · Launch' },
      { kind: 'textarea', path: 'title', label: 'Headline', rows: 3 },
      { kind: 'textarea', path: 'subtitle', label: 'Subtitle', rows: 3 },
      { kind: 'text', path: 'primaryLabel', label: 'Primary button label' },
      { kind: 'text', path: 'primaryHref', label: 'Primary button link', hint: linkHint },
      { kind: 'text', path: 'secondaryLabel', label: 'Secondary button label' },
      { kind: 'text', path: 'secondaryHref', label: 'Secondary button link', hint: linkHint },
      { kind: 'text', path: 'note', label: 'Small note under buttons', placeholder: 'No credit card required' },
      { kind: 'image', path: 'image', label: 'Hero image' },
      { kind: 'text', path: 'imageAlt', label: 'Image alt text', hint: 'Describe the image for screen readers.' },
    ],
    defaults: () => ({
      layout: 'split',
      eyebrow: 'New · v1.0',
      title: 'A clear headline that earns attention.',
      subtitle: 'Explain what you offer and why it matters in one or two crisp sentences.',
      primaryLabel: 'Get started',
      primaryHref: '#',
      secondaryLabel: 'Learn more',
      secondaryHref: '#',
      note: '',
      image: 'asset:aurora',
      imageAlt: 'Abstract aurora artwork',
    }),
  },

  features: {
    type: 'features',
    label: 'Features',
    description: 'Grid of services, benefits or feature cards',
    category: 'Layout',
    defaultName: 'Features',
    defaultStyle: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'subtitle', label: 'Subtitle', rows: 2 },
      {
        kind: 'select',
        path: 'columns',
        label: 'Columns',
        options: [
          { label: '2 columns', value: '2' },
          { label: '3 columns', value: '3' },
          { label: '4 columns', value: '4' },
        ],
      },
      {
        kind: 'list',
        path: 'items',
        label: 'Feature cards',
        itemLabel: 'Feature',
        itemTitlePath: 'title',
        addLabel: 'Add feature',
        max: 8,
        defaultItem: { icon: 'sparkles', title: 'New feature', text: 'Describe the value of this feature in a sentence or two.' },
        fields: [
          { kind: 'select', path: 'icon', label: 'Icon', options: ICON_OPTIONS },
          { kind: 'text', path: 'title', label: 'Title' },
          { kind: 'textarea', path: 'text', label: 'Description', rows: 3 },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'Why NEXUS',
      title: 'Everything you need to launch with confidence.',
      subtitle: 'A flexible set of building blocks, designed to work together beautifully.',
      columns: '3',
      items: [
        { icon: 'sparkles', title: 'Designed to convert', text: 'Clear hierarchy, generous spacing and copy that guides visitors to action.' },
        { icon: 'bolt', title: 'Fast by default', text: 'Lightweight pages with no bloated plugins, pop-ups or hidden trackers.' },
        { icon: 'shield', title: 'Own your work', text: 'Export clean HTML, CSS and JS — your site is yours to host anywhere.' },
      ],
    }),
  },

  split: {
    type: 'split',
    label: 'Split feature',
    description: 'Image beside a story, checklist or call to action',
    category: 'Layout',
    defaultName: 'Split feature',
    defaultStyle: { background: 'surface', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'body', label: 'Body copy', rows: 4 },
      { kind: 'textarea', path: 'bullets', label: 'Checklist', rows: 4, hint: 'One point per line.' },
      { kind: 'text', path: 'ctaLabel', label: 'Button label' },
      { kind: 'text', path: 'ctaHref', label: 'Button link', hint: linkHint },
      { kind: 'image', path: 'image', label: 'Image' },
      { kind: 'text', path: 'imageAlt', label: 'Image alt text' },
      {
        kind: 'select',
        path: 'imagePosition',
        label: 'Image position',
        options: [
          { label: 'Left', value: 'left' },
          { label: 'Right', value: 'right' },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'Our approach',
      title: 'Built with care, from first sketch to final ship.',
      body: 'We combine strategy, thoughtful design and clean engineering so every detail feels considered. No templates that look like everyone else — just work that fits you.',
      bullets: 'Clear discovery before design\nResponsive from the first pixel\nHandoff-ready, documented code',
      ctaLabel: 'Start a project',
      ctaHref: '#',
      image: 'asset:workspace',
      imageAlt: 'A bright design workspace with a monitor and plants',
      imagePosition: 'right',
    }),
  },

  stats: {
    type: 'stats',
    label: 'Stats band',
    description: 'Bold numbers that build credibility',
    category: 'Layout',
    defaultName: 'Stats',
    defaultStyle: { background: 'soft', padding: 'md', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      {
        kind: 'list',
        path: 'items',
        label: 'Statistics',
        itemLabel: 'Stat',
        itemTitlePath: 'value',
        addLabel: 'Add stat',
        max: 4,
        defaultItem: { value: '100+', label: 'Happy customers' },
        fields: [
          { kind: 'text', path: 'value', label: 'Value' },
          { kind: 'text', path: 'label', label: 'Label' },
        ],
      },
    ],
    defaults: () => ({
      items: [
        { value: '120+', label: 'Projects shipped' },
        { value: '14', label: 'Countries served' },
        { value: '4.9/5', label: 'Average client rating' },
        { value: '98%', label: 'Would work again' },
      ],
    }),
  },

  gallery: {
    type: 'gallery',
    label: 'Gallery',
    description: 'Showcase projects, products or spaces',
    category: 'Content',
    defaultName: 'Gallery',
    defaultStyle: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'subtitle', label: 'Subtitle', rows: 2 },
      {
        kind: 'select',
        path: 'columns',
        label: 'Columns',
        options: [
          { label: '2 columns', value: '2' },
          { label: '3 columns', value: '3' },
        ],
      },
      {
        kind: 'list',
        path: 'items',
        label: 'Gallery items',
        itemLabel: 'Item',
        itemTitlePath: 'title',
        addLabel: 'Add item',
        max: 12,
        defaultItem: { image: 'asset:bloom', title: 'Project title', tag: 'Category' },
        fields: [
          { kind: 'image', path: 'image', label: 'Image' },
          { kind: 'text', path: 'title', label: 'Title' },
          { kind: 'text', path: 'tag', label: 'Tag / category' },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'Selected work',
      title: 'Recent projects',
      subtitle: 'A few examples of how thoughtful design can move a brand forward.',
      columns: '3',
      items: [
        { image: 'asset:bloom', title: 'Bloom — Brand refresh', tag: 'Identity' },
        { image: 'asset:interior', title: 'Aurelia — Interior story', tag: 'Editorial' },
        { image: 'asset:dashboard', title: 'Northstar — Product tour', tag: 'Digital' },
      ],
    }),
  },

  pricing: {
    type: 'pricing',
    label: 'Pricing',
    description: 'Plans or packages with a highlighted option',
    category: 'Convert',
    defaultName: 'Pricing',
    defaultStyle: { background: 'soft', padding: 'lg', width: 'contained', align: 'center', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'subtitle', label: 'Subtitle', rows: 2 },
      {
        kind: 'list',
        path: 'tiers',
        label: 'Plans',
        itemLabel: 'Plan',
        itemTitlePath: 'name',
        addLabel: 'Add plan',
        max: 4,
        defaultItem: {
          name: 'New plan',
          price: '$19',
          period: '/month',
          description: 'A short summary of who this plan is for.',
          features: 'Feature one\nFeature two\nFeature three',
          ctaLabel: 'Choose plan',
          ctaHref: '#',
          featured: false,
        },
        fields: [
          { kind: 'text', path: 'name', label: 'Plan name' },
          { kind: 'text', path: 'price', label: 'Price' },
          { kind: 'text', path: 'period', label: 'Period', placeholder: '/month' },
          { kind: 'textarea', path: 'description', label: 'Description', rows: 2 },
          { kind: 'textarea', path: 'features', label: 'Features', rows: 4, hint: 'One feature per line.' },
          { kind: 'text', path: 'ctaLabel', label: 'Button label' },
          { kind: 'text', path: 'ctaHref', label: 'Button link', hint: linkHint },
          { kind: 'toggle', path: 'featured', label: 'Highlight this plan' },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'Pricing',
      title: 'Simple plans that grow with you.',
      subtitle: 'Start small, upgrade when you are ready. No hidden fees, cancel any time.',
      tiers: [
        {
          name: 'Starter',
          price: '$0',
          period: '/month',
          description: 'For personal projects and quick ideas.',
          features: '1 website\n3 pages\nCommunity support',
          ctaLabel: 'Start free',
          ctaHref: '#',
          featured: false,
        },
        {
          name: 'Studio',
          price: '$24',
          period: '/month',
          description: 'For freelancers and growing brands.',
          features: '10 websites\nUnlimited pages\nCustom domains\nPriority support',
          ctaLabel: 'Choose Studio',
          ctaHref: '#',
          featured: true,
        },
        {
          name: 'Agency',
          price: '$79',
          period: '/month',
          description: 'For teams shipping client work.',
          features: 'Unlimited websites\nTeam workspaces\nWhite-label export\nDedicated support',
          ctaLabel: 'Talk to sales',
          ctaHref: '#',
          featured: false,
        },
      ],
    }),
  },

  testimonials: {
    type: 'testimonials',
    label: 'Testimonials',
    description: 'Quotes and social proof from happy customers',
    category: 'Convert',
    defaultName: 'Testimonials',
    defaultStyle: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      {
        kind: 'list',
        path: 'items',
        label: 'Testimonials',
        itemLabel: 'Quote',
        itemTitlePath: 'name',
        addLabel: 'Add testimonial',
        max: 6,
        defaultItem: {
          quote: 'Add a short, specific quote about the experience of working together.',
          name: 'Customer name',
          role: 'Role, Company',
          avatar: 'asset:portrait-1',
        },
        fields: [
          { kind: 'textarea', path: 'quote', label: 'Quote', rows: 4 },
          { kind: 'text', path: 'name', label: 'Name' },
          { kind: 'text', path: 'role', label: 'Role / company' },
          { kind: 'image', path: 'avatar', label: 'Avatar (optional)' },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'Kind words',
      title: 'Loved by the people we build with.',
      items: [
        {
          quote: 'NEXUS helped us turn a rough idea into a site we are genuinely proud to share. The whole process felt effortless.',
          name: 'Maya Chen',
          role: 'Founder, Fieldnote',
          avatar: 'asset:portrait-1',
        },
        {
          quote: 'We launched in a weekend and the site feels hand-crafted. Every detail, from spacing to type, just works.',
          name: 'Jonas Weber',
          role: 'Creative Director, Kanso',
          avatar: 'asset:portrait-2',
        },
      ],
    }),
  },

  faq: {
    type: 'faq',
    label: 'FAQ',
    description: 'Expandable answers to common questions',
    category: 'Content',
    defaultName: 'FAQ',
    defaultStyle: { background: 'surface', padding: 'lg', width: 'narrow', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'subtitle', label: 'Subtitle', rows: 2 },
      {
        kind: 'list',
        path: 'items',
        label: 'Questions',
        itemLabel: 'Question',
        itemTitlePath: 'question',
        addLabel: 'Add question',
        max: 10,
        defaultItem: {
          question: 'A common question?',
          answer: 'A clear, helpful answer that removes doubt and moves people forward.',
        },
        fields: [
          { kind: 'text', path: 'question', label: 'Question' },
          { kind: 'textarea', path: 'answer', label: 'Answer', rows: 4 },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'FAQ',
      title: 'Questions, answered.',
      subtitle: 'Everything you need to know before getting started.',
      items: [
        {
          question: 'How do I get started?',
          answer: 'Pick a template or start from a blank page, then shape it with the visual editor. Your work saves automatically in this browser.',
        },
        {
          question: 'Can I use my own domain?',
          answer: 'Yes. Export the static site as a ZIP and host it anywhere — GitHub Pages, Netlify, Cloudflare Pages or your own server.',
        },
        {
          question: 'Do I need an account?',
          answer: 'No. NEXUS runs entirely in your browser and stores projects locally. Export a backup any time.',
        },
        {
          question: 'Is the exported code clean?',
          answer: 'Every export includes semantic HTML, responsive CSS and lightweight JavaScript with no build step required.',
        },
      ],
    }),
  },

  cta: {
    type: 'cta',
    label: 'Call to action',
    description: 'A focused banner that turns interest into action',
    category: 'Convert',
    defaultName: 'Call to action',
    defaultStyle: { background: 'gradient', padding: 'lg', width: 'contained', align: 'center', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'text', label: 'Supporting text', rows: 2 },
      { kind: 'text', path: 'primaryLabel', label: 'Primary button label' },
      { kind: 'text', path: 'primaryHref', label: 'Primary button link', hint: linkHint },
      { kind: 'text', path: 'secondaryLabel', label: 'Secondary button label' },
      { kind: 'text', path: 'secondaryHref', label: 'Secondary button link', hint: linkHint },
    ],
    defaults: () => ({
      eyebrow: 'Ready when you are',
      title: 'Let’s build something worth sharing.',
      text: 'Start with a template or a blank canvas. You can export and publish in minutes.',
      primaryLabel: 'Start your project',
      primaryHref: '#',
      secondaryLabel: 'Talk to us',
      secondaryHref: '#',
    }),
  },

  contact: {
    type: 'contact',
    label: 'Contact',
    description: 'Contact details with a working message form',
    category: 'Convert',
    defaultName: 'Contact',
    defaultStyle: { background: 'surface', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'text', label: 'Intro text', rows: 2 },
      { kind: 'text', path: 'email', label: 'Email address' },
      { kind: 'text', path: 'phone', label: 'Phone' },
      { kind: 'text', path: 'address', label: 'Address' },
      { kind: 'text', path: 'hours', label: 'Hours' },
      { kind: 'text', path: 'formTitle', label: 'Form title' },
      { kind: 'text', path: 'formButtonLabel', label: 'Form button label' },
      { kind: 'text', path: 'formNote', label: 'Note below the form' },
      {
        kind: 'text',
        path: 'formEndpoint',
        label: 'Form endpoint (optional)',
        hint: 'Leave empty to open the visitor’s email app. Or paste a Formspree-compatible POST URL.',
        placeholder: 'https://formspree.io/f/…',
      },
    ],
    defaults: () => ({
      eyebrow: 'Contact',
      title: 'Tell us about your project.',
      text: 'Share a few details and we will get back to you within two working days.',
      email: 'hello@example.com',
      phone: '+1 (555) 014-2026',
      address: '128 Market Street, Studio 4, Portland, OR',
      hours: 'Mon–Fri · 9:00–18:00',
      formTitle: 'Send a message',
      formButtonLabel: 'Send message',
      formNote: 'We usually reply within two business days.',
      formEndpoint: '',
    }),
  },

  team: {
    type: 'team',
    label: 'Team',
    description: 'Introduce the people behind the work',
    category: 'Content',
    defaultName: 'Team',
    defaultStyle: { background: 'none', padding: 'lg', width: 'contained', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'subtitle', label: 'Subtitle', rows: 2 },
      {
        kind: 'list',
        path: 'items',
        label: 'Members',
        itemLabel: 'Member',
        itemTitlePath: 'name',
        addLabel: 'Add member',
        max: 8,
        defaultItem: { name: 'New member', role: 'Role', bio: 'A sentence about what they do and what makes them great at it.', image: 'asset:portrait-1' },
        fields: [
          { kind: 'text', path: 'name', label: 'Name' },
          { kind: 'text', path: 'role', label: 'Role' },
          { kind: 'textarea', path: 'bio', label: 'Short bio', rows: 3 },
          { kind: 'image', path: 'image', label: 'Portrait' },
        ],
      },
    ],
    defaults: () => ({
      eyebrow: 'The team',
      title: 'Small team, big care.',
      subtitle: 'Strategists, designers and engineers who sweat the details.',
      items: [
        { name: 'Maya Chen', role: 'Founder & Creative Director', bio: 'Maya shapes the big picture and keeps every project pointed at what matters.', image: 'asset:portrait-1' },
        { name: 'Jonas Weber', role: 'Design Lead', bio: 'Jonas turns complex ideas into clear, tactile interfaces and identities.', image: 'asset:portrait-2' },
        { name: 'Amara Okafor', role: 'Strategy Director', bio: 'Amara connects brands with the people they want to reach.', image: 'asset:portrait-3' },
      ],
    }),
  },

  logos: {
    type: 'logos',
    label: 'Logo cloud',
    description: 'A tidy row of client or partner names',
    category: 'Layout',
    defaultName: 'Logo cloud',
    defaultStyle: { background: 'none', padding: 'sm', width: 'contained', align: 'center', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'title', label: 'Title' },
      {
        kind: 'list',
        path: 'items',
        label: 'Names',
        itemLabel: 'Name',
        itemTitlePath: 'name',
        addLabel: 'Add name',
        max: 8,
        defaultItem: { name: 'Studio' },
        fields: [{ kind: 'text', path: 'name', label: 'Name' }],
      },
    ],
    defaults: () => ({
      title: 'Trusted by teams who care about the details',
      items: [{ name: 'Northstar' }, { name: 'Bloom' }, { name: 'Kanso' }, { name: 'Fieldnote' }, { name: 'Vertex' }],
    }),
  },

  richText: {
    type: 'richText',
    label: 'Rich text',
    description: 'A focused heading with paragraphs of copy',
    category: 'Content',
    defaultName: 'Rich text',
    defaultStyle: { background: 'none', padding: 'lg', width: 'narrow', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'text', path: 'eyebrow', label: 'Eyebrow' },
      { kind: 'textarea', path: 'title', label: 'Title', rows: 2 },
      { kind: 'textarea', path: 'body', label: 'Body', rows: 8, hint: 'Separate paragraphs with a blank line.' },
    ],
    defaults: () => ({
      eyebrow: 'Our story',
      title: 'Good work starts with good questions.',
      body: 'We believe the best websites feel effortless — clear, fast and unmistakably yours. Behind that ease is a lot of careful thinking about who you are speaking to and what they need to find.\n\nThat is why we start by listening, then shape every word, image and interaction around one simple goal: helping the right people say yes.',
    }),
  },

  image: {
    type: 'image',
    label: 'Image',
    description: 'A standalone image with optional caption',
    category: 'Content',
    defaultName: 'Image',
    defaultStyle: { background: 'none', padding: 'md', width: 'contained', align: 'center', radius: 'default', hideOn: [] },
    fields: [
      { kind: 'image', path: 'image', label: 'Image' },
      { kind: 'text', path: 'alt', label: 'Alt text', hint: 'Describe the image for screen readers and search engines.' },
      { kind: 'text', path: 'caption', label: 'Caption' },
      {
        kind: 'select',
        path: 'aspect',
        label: 'Aspect ratio',
        options: [
          { label: 'Natural', value: 'auto' },
          { label: 'Wide · 16:9', value: 'wide' },
          { label: 'Square · 1:1', value: 'square' },
          { label: 'Portrait · 4:5', value: 'portrait' },
        ],
      },
    ],
    defaults: () => ({
      image: 'asset:aurora',
      alt: 'Abstract aurora artwork with glowing colour fields',
      caption: '',
      aspect: 'wide',
    }),
  },

  spacer: {
    type: 'spacer',
    label: 'Spacer',
    description: 'Add breathing room between sections',
    category: 'Layout',
    defaultName: 'Spacer',
    defaultStyle: { background: 'none', padding: 'sm', width: 'full', align: 'left', radius: 'default', hideOn: [] },
    fields: [
      {
        kind: 'select',
        path: 'size',
        label: 'Height',
        options: [
          { label: 'Small', value: 'sm' },
          { label: 'Medium', value: 'md' },
          { label: 'Large', value: 'lg' },
          { label: 'Extra large', value: 'xl' },
        ],
      },
    ],
    defaults: () => ({ size: 'md' }),
  },
};

export const BLOCK_TYPES: BlockType[] = [
  'hero',
  'split',
  'features',
  'stats',
  'logos',
  'gallery',
  'team',
  'testimonials',
  'pricing',
  'faq',
  'cta',
  'contact',
  'richText',
  'image',
  'spacer',
];

export const BLOCK_CATEGORIES: BlockCategory[] = ['Layout', 'Content', 'Convert'];

export function createBlock(
  type: BlockType,
  overrides: {
    id?: string;
    name?: string;
    props?: Record<string, unknown>;
    style?: Partial<BlockStyle>;
  } = {},
): Block {
  const def = BLOCK_DEFS[type];
  return {
    id: overrides.id ?? uid('blk'),
    type,
    name: overrides.name ?? def.defaultName,
    props: { ...deepClone(def.defaults()), ...(overrides.props ?? {}) },
    style: { ...deepClone(def.defaultStyle), ...(overrides.style ?? {}) },
  };
}

/** Common style fields shown for every block in the inspector. */
export const STYLE_FIELDS: SimpleField[] = [
  {
    kind: 'select',
    path: 'style.background',
    label: 'Background',
    options: [
      { label: 'None (transparent)', value: 'none' },
      { label: 'Surface card', value: 'surface' },
      { label: 'Soft tint', value: 'soft' },
      { label: 'Primary colour', value: 'primary' },
      { label: 'Accent colour', value: 'accent' },
      { label: 'Midnight', value: 'dark' },
      { label: 'Gradient', value: 'gradient' },
    ],
  },
  {
    kind: 'select',
    path: 'style.padding',
    label: 'Vertical padding',
    options: [
      { label: 'Compact', value: 'sm' },
      { label: 'Normal', value: 'md' },
      { label: 'Roomy', value: 'lg' },
      { label: 'Extra roomy', value: 'xl' },
    ],
  },
  {
    kind: 'select',
    path: 'style.width',
    label: 'Content width',
    options: [
      { label: 'Narrow', value: 'narrow' },
      { label: 'Contained', value: 'contained' },
      { label: 'Wide', value: 'wide' },
      { label: 'Full width', value: 'full' },
    ],
  },
  {
    kind: 'select',
    path: 'style.align',
    label: 'Text alignment',
    options: [
      { label: 'Left', value: 'left' },
      { label: 'Center', value: 'center' },
    ],
  },
  {
    kind: 'select',
    path: 'style.radius',
    label: 'Corner style',
    options: [
      { label: 'Theme default', value: 'default' },
      { label: 'Sharp', value: 'sharp' },
      { label: 'Soft', value: 'soft' },
      { label: 'Round', value: 'round' },
      { label: 'Pill', value: 'pill' },
    ],
  },
  {
    kind: 'breakpoints',
    path: 'style.hideOn',
    label: 'Hide on',
    hint: 'Hide this block on selected screen sizes.',
  },
];

export const WIDTH_OPTIONS: WidthToken[] = ['narrow', 'contained', 'wide', 'full'];
export const RADIUS_OPTIONS: RadiusToken[] = ['default', 'sharp', 'soft', 'round', 'pill'];
