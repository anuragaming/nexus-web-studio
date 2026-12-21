import { createBlock } from './blocks';
import { makeTheme } from './theme';
import type { Block, BlockStyle, BlockType, Page, Project, SiteSettings, Theme, ThemeColors } from './types';
import { deepClone, uid } from './utils';

function b(
  type: BlockType,
  props: Record<string, unknown> = {},
  style: Partial<BlockStyle> = {},
  extra: { id?: string; name?: string } = {},
): Block {
  return createBlock(type, { ...extra, props, style });
}

function page(name: string, slug: string, seoTitle: string, seoDescription: string, blocks: Block[]): Page {
  return {
    id: uid('pg'),
    name,
    slug,
    seo: { title: seoTitle, description: seoDescription },
    blocks,
  };
}

function customTheme(base: string, colors: Partial<ThemeColors>, extra: Partial<Theme> = {}): Theme {
  const theme = makeTheme(base);
  return {
    ...theme,
    ...extra,
    presetId: 'custom',
    colors: { ...theme.colors, ...colors },
  };
}

function makeProject(
  id: string,
  name: string,
  description: string,
  theme: Theme,
  settings: SiteSettings,
  pages: Page[],
): Project {
  const now = Date.now();
  return {
    schemaVersion: 1,
    id: `tpl_${id}`,
    name,
    description,
    sourceTemplate: id,
    createdAt: now,
    updatedAt: now,
    theme,
    settings,
    pages,
  };
}

/* ------------------------------------------------------------------ */
/* 1 · Northstar — SaaS analytics                                      */
/* ------------------------------------------------------------------ */

const northstar = makeProject(
  'northstar',
  'Northstar',
  'SaaS analytics landing site with pricing and contact pages.',
  makeTheme('midnight'),
  {
    brandName: 'Northstar',
    navCtaLabel: 'Start free',
    navCtaHref: 'page:pricing',
    footerText: 'Clarity for every decision. Northstar brings product, growth and finance data into one calm workspace.',
    footerEmail: 'hello@northstar.example',
    footerNote: '© 2026 Northstar Labs, Inc. All rights reserved.',
  },
  [
    page(
      'Home',
      'home',
      'Northstar — Clarity for every decision',
      'Northstar brings product, growth and finance data into one calm workspace so every team can make confident decisions faster.',
      [
        b(
          'hero',
          {
            layout: 'split',
            eyebrow: 'New · Northstar 3.0',
            title: 'Turn scattered data into confident decisions.',
            subtitle:
              'One calm workspace for product, growth and finance teams. Connect your tools, spot what matters and move faster — together.',
            primaryLabel: 'Start free trial',
            primaryHref: 'page:pricing',
            secondaryLabel: 'See how it works',
            secondaryHref: '#how',
            note: '14-day trial · No credit card required',
            image: 'asset:dashboard',
            imageAlt: 'Northstar analytics dashboard showing revenue trends and channel performance',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'logos',
          {
            title: 'Trusted by product teams at',
            items: [{ name: 'Vertex' }, { name: 'Loopwise' }, { name: 'Kanso' }, { name: 'Fieldnote' }, { name: 'Orbital' }, { name: 'Arclight' }],
          },
          { background: 'soft', padding: 'sm' },
        ),
        b(
          'features',
          {
            eyebrow: 'The platform',
            title: 'Everything you need to see the whole picture.',
            subtitle: 'Stop stitching together spreadsheets and dashboards. Northstar gives every team the same source of truth.',
            columns: '3',
            items: [
              { icon: 'bolt', title: 'Live dashboards', text: 'Watch revenue, activation and retention update in real time — no refresh, no waiting.' },
              { icon: 'chart', title: 'Smart alerts', text: 'Get a nudge the moment a metric moves outside the range you care about.' },
              { icon: 'layers', title: 'Team workspaces', text: 'Give every squad its own view while keeping definitions consistent across the company.' },
              { icon: 'globe', title: '120+ integrations', text: 'Connect Stripe, HubSpot, Postgres, Segment and the rest of your stack in a few clicks.' },
              { icon: 'shield', title: 'Enterprise-grade security', text: 'SOC 2 Type II, SSO and granular permissions come standard on every plan.' },
              { icon: 'sparkles', title: 'AI summaries', text: 'Turn a week of numbers into a plain-English brief your whole team can act on.' },
            ],
          },
          { background: 'none', padding: 'lg' },
          { id: 'how', name: 'Platform features' },
        ),
        b(
          'split',
          {
            eyebrow: 'Built for momentum',
            title: 'From raw events to board-ready stories in minutes.',
            body: 'Skip the weekly scramble for numbers. Northstar shapes your live data into clear, shareable narratives so you can spend more time deciding and less time assembling.',
            bullets: 'Automated weekly digests in Slack and email\nCohort, funnel and retention views out of the box\nShare live snapshots with one secure link',
            ctaLabel: 'Explore pricing',
            ctaHref: 'page:pricing',
            image: 'asset:mobile-app',
            imageAlt: 'Northstar mobile app showing weekly rhythm and goal tracking',
            imagePosition: 'left',
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '99.99%', label: 'Uptime SLA' },
              { value: '42%', label: 'Faster reporting cycles' },
              { value: '120+', label: 'Native integrations' },
              { value: '12k', label: 'Teams onboarded' },
            ],
          },
          { background: 'primary', padding: 'md' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Customer stories',
            title: 'Teams grow faster when everyone sees the same numbers.',
            items: [
              {
                quote: 'Northstar replaced four dashboards and a very tired spreadsheet. Our Monday metrics meeting went from an hour to fifteen minutes.',
                name: 'Maya Chen',
                role: 'VP Product, Fieldnote',
                avatar: 'asset:portrait-1',
              },
              {
                quote: 'We finally have one definition of active user. That alone paid for the tool in the first month.',
                name: 'Jonas Weber',
                role: 'Head of Growth, Vertex',
                avatar: 'asset:portrait-2',
              },
              {
                quote: 'The weekly AI brief is the first thing I read on Monday. It tells me where to look before I even open the dashboard.',
                name: 'Amara Okafor',
                role: 'COO, Loopwise',
                avatar: 'asset:portrait-3',
              },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Ready when you are',
            title: 'Ready to see your numbers clearly?',
            text: 'Start your 14-day trial today. No credit card, no complex setup — connect a data source and see your first dashboard in minutes.',
            primaryLabel: 'Start free trial',
            primaryHref: 'page:pricing',
            secondaryLabel: 'Talk to our team',
            secondaryHref: 'page:contact',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Pricing',
      'pricing',
      'Northstar Pricing — Plans for every stage',
      'Compare Northstar plans for teams of every size. Start free, upgrade when you are ready and try every Growth feature for 14 days.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Pricing',
            title: 'Simple pricing that scales with you.',
            subtitle: 'Start free, upgrade when your team is ready. Every plan includes unlimited viewers and a 14-day trial of Growth.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl', align: 'left' },
        ),
        b(
          'pricing',
          {
            eyebrow: 'Plans',
            title: 'Pick the plan that fits today.',
            subtitle: 'No setup fees. No long contracts. Switch or cancel any time.',
            tiers: [
              {
                name: 'Starter',
                price: '$0',
                period: '/month',
                description: 'For side projects and small teams getting started.',
                features: '1 workspace\n3 data sources\nCore dashboards\n7-day data history',
                ctaLabel: 'Start free',
                ctaHref: 'page:contact',
                featured: false,
              },
              {
                name: 'Growth',
                price: '$49',
                period: '/month',
                description: 'For growing teams that run on live metrics.',
                features: 'Unlimited dashboards\n25 data sources\nSmart alerts & AI summaries\n12-month history\nPriority support',
                ctaLabel: 'Start 14-day trial',
                ctaHref: 'page:contact',
                featured: true,
              },
              {
                name: 'Scale',
                price: '$149',
                period: '/month',
                description: 'For companies that need control and depth.',
                features: 'Unlimited workspaces\nUnlimited data sources\nSSO & granular permissions\nCustom retention\nDedicated success manager',
                ctaLabel: 'Talk to sales',
                ctaHref: 'page:contact',
                featured: false,
              },
            ],
          },
          { background: 'soft', padding: 'lg', align: 'center' },
          { id: 'plans' },
        ),
        b(
          'faq',
          {
            eyebrow: 'FAQ',
            title: 'Questions, answered.',
            subtitle: 'Everything you need to know about plans, trials and billing.',
            items: [
              {
                question: 'Can I try Northstar before paying?',
                answer: 'Yes — every plan starts with a 14-day free trial of Growth features. No credit card required, and you can downgrade to Starter at any time.',
              },
              {
                question: 'What counts as a data source?',
                answer: 'A data source is any connected app, warehouse or database we sync from, such as Stripe, Postgres, HubSpot or a CSV upload.',
              },
              {
                question: 'Can I change plans later?',
                answer: 'Absolutely. Upgrades take effect immediately and downgrades apply at the start of your next billing cycle.',
              },
              {
                question: 'Do you offer discounts for startups or nonprofits?',
                answer: 'We do. Reach out through the contact page and tell us a little about your organisation.',
              },
              {
                question: 'Is my data secure?',
                answer: 'All data is encrypted in transit and at rest. Northstar is SOC 2 Type II certified and supports SSO on Scale.',
              },
            ],
          },
          { background: 'surface', padding: 'lg', width: 'narrow' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Still deciding?',
            title: 'See Northstar on your own data.',
            text: 'Book a 20-minute walkthrough with our team. We will connect one source and build a live dashboard with you.',
            primaryLabel: 'Book a demo',
            primaryHref: 'page:contact',
            secondaryLabel: 'Back to overview',
            secondaryHref: 'page:home',
          },
          { background: 'dark', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Contact',
      'contact',
      'Contact Northstar — Let’s talk data',
      'Questions about plans, security or onboarding? Get in touch with the Northstar team. We usually reply within one business day.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Contact',
            title: 'Let’s find your north star.',
            subtitle: 'Questions about plans, security or onboarding? Our team usually replies within one business day.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'contact',
          {
            eyebrow: 'Say hello',
            title: 'Tell us what you’re working on.',
            text: 'Share a little about your team and the tools you use today. We will show you the fastest path to your first dashboard.',
            email: 'hello@northstar.example',
            phone: '+1 (555) 018-2040',
            address: '44 Mission Street, Floor 6, San Francisco, CA',
            hours: 'Mon–Fri · 9:00–18:00 PT',
            formTitle: 'Send us a message',
            formButtonLabel: 'Send message',
            formNote: 'By sending a message you agree to be contacted about Northstar. We never share your details.',
            formEndpoint: '',
          },
          { background: 'none', padding: 'lg' },
        ),
      ],
    ),
  ],
);

/* ------------------------------------------------------------------ */
/* 2 · Aurelia Studio — Architecture & interiors                       */
/* ------------------------------------------------------------------ */

const aurelia = makeProject(
  'aurelia',
  'Aurelia Studio',
  'Editorial architecture and interiors studio with portfolio, studio and enquiry pages.',
  makeTheme('ivory'),
  {
    brandName: 'Aurelia Studio',
    navCtaLabel: 'Enquire',
    navCtaHref: 'page:studio',
    footerText: 'An architecture and interiors practice shaping calm, enduring spaces across Portugal and beyond.',
    footerEmail: 'studio@aurelia.example',
    footerNote: '© 2026 Aurelia Studio. All rights reserved.',
  },
  [
    page(
      'Home',
      'home',
      'Aurelia Studio — Architecture & interiors in Lisbon',
      'Aurelia Studio is a Lisbon architecture and interiors practice designing calm, light-filled homes and small hospitality spaces.',
      [
        b(
          'hero',
          {
            layout: 'split',
            eyebrow: 'Architecture & interiors · Lisbon',
            title: 'Spaces with quiet intention.',
            subtitle:
              'We design homes, studios and small hotels that feel effortless to live in — grounded in light, material and the rhythm of the day.',
            primaryLabel: 'View selected work',
            primaryHref: 'page:projects',
            secondaryLabel: 'Start a project',
            secondaryHref: 'page:studio',
            note: 'Studio founded in 2008 · Lisbon & Porto',
            image: 'asset:arch',
            imageAlt: 'Terracotta arched pavilion with warm evening light',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '24', label: 'Built projects' },
              { value: '18', label: 'Years of practice' },
              { value: '9', label: 'Design awards' },
              { value: '4', label: 'Countries' },
            ],
          },
          { background: 'soft', padding: 'md' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'Portfolio',
            title: 'Selected spaces',
            subtitle: 'A small selection of recent homes, studios and hospitality projects.',
            columns: '3',
            items: [
              { image: 'asset:interior', title: 'Casa do Sol', tag: 'Residential · Lisbon' },
              { image: 'asset:arch', title: 'Pavilion 12', tag: 'Cultural · Sintra' },
              { image: 'asset:city', title: 'Miradouro House', tag: 'Residential · Porto' },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'split',
          {
            eyebrow: 'Our approach',
            title: 'We design from the inside out.',
            body: 'Every project begins with how a space will be lived in: where the morning light lands, how people move through a room and what materials feel good underfoot. From there, the architecture follows naturally.',
            bullets: 'One dedicated architect from first sketch to handover\nLocal craftspeople and natural materials\nCareful attention to light, air and acoustics',
            ctaLabel: 'Meet the studio',
            ctaHref: 'page:studio',
            image: 'asset:interior',
            imageAlt: 'Sunlit living room with a green sofa and arched window',
            imagePosition: 'left',
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Client notes',
            title: 'The best compliment is a home that feels like home.',
            items: [
              {
                quote: 'Aurelia listened more than they talked. The result is a house that feels completely ours — calm, warm and full of light.',
                name: 'Maya Chen',
                role: 'Casa do Sol, Lisbon',
                avatar: 'asset:portrait-1',
              },
              {
                quote: 'They turned a narrow, dark townhouse into a place our whole family gravitates toward. Every material feels considered.',
                name: 'Jonas Weber',
                role: 'Miradouro House, Porto',
                avatar: 'asset:portrait-2',
              },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Let’s talk',
            title: 'Have a space in mind?',
            text: 'We take on a small number of projects each year so every home gets our full attention. Tell us about yours.',
            primaryLabel: 'Enquire about a project',
            primaryHref: 'page:studio',
            secondaryLabel: 'See our work',
            secondaryHref: 'page:projects',
          },
          { background: 'dark', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Projects',
      'projects',
      'Selected Projects — Aurelia Studio',
      'Explore selected homes, cultural spaces and hospitality projects by Aurelia Studio across Lisbon, Sintra and Porto.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Portfolio',
            title: 'Selected work',
            subtitle:
              'Homes, studios and small hospitality spaces across Portugal. Each one begins with the site, the light and the people who will live there.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'Projects',
            title: 'A closer look',
            subtitle: 'Residential, cultural and hospitality work from the last five years.',
            columns: '2',
            items: [
              { image: 'asset:interior', title: 'Casa do Sol', tag: 'Residential · Lisbon' },
              { image: 'asset:arch', title: 'Pavilion 12', tag: 'Cultural · Sintra' },
              { image: 'asset:city', title: 'Miradouro House', tag: 'Residential · Porto' },
              { image: 'asset:workspace', title: 'Atelier 9', tag: 'Workplace · Porto' },
              { image: 'asset:botanical', title: 'Garden Pavilion', tag: 'Landscape · Sintra' },
              { image: 'asset:mesh-coral', title: 'Terracotta Loft', tag: 'Residential · Lisbon' },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '24', label: 'Built projects' },
              { value: '18', label: 'Years of practice' },
              { value: '9', label: 'Design awards' },
              { value: '100%', label: 'Client referrals' },
            ],
          },
          { background: 'primary', padding: 'md' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Next project',
            title: 'Your space could be next.',
            text: 'We are currently accepting projects for 2027. We would love to hear what you have in mind.',
            primaryLabel: 'Start a conversation',
            primaryHref: 'page:studio',
            secondaryLabel: 'Back to home',
            secondaryHref: 'page:home',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Studio',
      'studio',
      'The Studio — Aurelia Architecture & Interiors',
      'Meet Aurelia Studio: a small Lisbon architecture and interiors team designing quiet, enduring spaces with local craftspeople.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'The studio',
            title: 'A studio built around listening.',
            subtitle:
              'Founded in Lisbon in 2008, Aurelia is a team of architects and interior designers who believe good spaces begin with careful attention.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'richText',
          {
            eyebrow: 'Our story',
            title: 'Quiet architecture, made to last.',
            body: 'Aurelia began with a simple idea: that the most meaningful spaces are not the loudest ones. They are the ones that make daily life feel a little easier — a kitchen that catches the afternoon sun, a hallway that welcomes you home, a window framed just right.\n\nWe work closely with local craftspeople, favour natural materials and design each detail to age gracefully. Our studio stays intentionally small so that the people who design your space are the people you meet.',
          },
          { background: 'none', padding: 'lg', width: 'narrow' },
        ),
        b(
          'team',
          {
            eyebrow: 'People',
            title: 'The people behind the practice.',
            subtitle: 'Architects, interior designers and makers based between Lisbon and Porto.',
            items: [
              {
                name: 'Maya Chen',
                role: 'Founding Architect',
                bio: 'Maya leads the studio’s design vision and has spent two decades shaping homes that feel calm, generous and deeply connected to place.',
                image: 'asset:portrait-1',
              },
              {
                name: 'Jonas Weber',
                role: 'Interior Design Lead',
                bio: 'Jonas brings a maker’s eye to every interior, pairing natural textures with simple, useful details that age beautifully.',
                image: 'asset:portrait-2',
              },
              {
                name: 'Amara Okafor',
                role: 'Project Architect',
                bio: 'Amara guides projects from planning through to handover, keeping craft, budget and the client’s daily life in balance.',
                image: 'asset:portrait-3',
              },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'faq',
          {
            eyebrow: 'Working together',
            title: 'Common questions',
            subtitle: 'A little more about how we take on projects and what to expect.',
            items: [
              {
                question: 'What kinds of projects do you take on?',
                answer: 'We focus on private homes, small hospitality spaces and studios. Most projects range from 80 to 450 m², with budgets that allow for thoughtful materials and craftsmanship.',
              },
              {
                question: 'How long does a typical project take?',
                answer: 'From first conversation to move-in, most homes take 12 to 18 months, depending on permits and the scale of the work.',
              },
              {
                question: 'Do you work outside Lisbon?',
                answer: 'Yes. We work across Portugal and have completed projects in Spain and France. Travel is included for projects outside the Lisbon area.',
              },
              {
                question: 'Can you work with our existing architect or builder?',
                answer: 'We are happy to collaborate. Tell us about your team and we will find the best way to work together.',
              },
            ],
          },
          { background: 'soft', padding: 'lg', width: 'narrow' },
        ),
        b(
          'contact',
          {
            eyebrow: 'Enquiries',
            title: 'Tell us about your space.',
            text: 'Share the location, rough size and what you dream of changing. We will reply within two working days to arrange an introductory call.',
            email: 'studio@aurelia.example',
            phone: '+351 21 555 0124',
            address: 'Rua das Flores 28, 1200-195 Lisboa, Portugal',
            hours: 'Mon–Thu · 9:00–17:30',
            formTitle: 'Start a conversation',
            formButtonLabel: 'Send enquiry',
            formNote: 'We reply to every enquiry personally within two working days.',
            formEndpoint: '',
          },
          { background: 'surface', padding: 'lg' },
        ),
      ],
    ),
  ],
);

/* ------------------------------------------------------------------ */
/* 3 · Bloom — Creative brand studio                                   */
/* ------------------------------------------------------------------ */

const bloom = makeProject(
  'bloom',
  'Bloom',
  'Bold creative agency site with work, services and project enquiry pages.',
  customTheme(
    'sunlit',
    {
      primary: '#ff4d2e',
      accent: '#ffc83d',
      bg: '#fff6ec',
      surface: '#ffffff',
      text: '#19130f',
      muted: '#6f6055',
      border: '#f0dfce',
    },
    { headingFont: 'grotesk', bodyFont: 'jakarta', radius: 24 },
  ),
  {
    brandName: 'Bloom',
    navCtaLabel: 'Let’s talk',
    navCtaHref: 'page:contact',
    footerText: 'An independent brand studio turning bold ideas into identities people remember.',
    footerEmail: 'hello@bloom.example',
    footerNote: '© 2026 Bloom Studio. All rights reserved.',
  },
  [
    page(
      'Home',
      'home',
      'Bloom — Independent brand studio in London',
      'Bloom is an independent brand studio creating bold identities, campaigns and digital experiences for ambitious teams.',
      [
        b(
          'hero',
          {
            layout: 'split',
            eyebrow: 'Independent brand studio',
            title: 'Brands that refuse to blend in.',
            subtitle:
              'Strategy, identity and digital design for ambitious teams who would rather be remembered than merely noticed.',
            primaryLabel: 'Start a project',
            primaryHref: 'page:contact',
            secondaryLabel: 'See our work',
            secondaryHref: 'page:work',
            note: 'Currently booking projects for Q1 2027',
            image: 'asset:bloom',
            imageAlt: 'Bold colourful collage of shapes in coral, yellow, blue and cream',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'logos',
          {
            title: 'Brands we have helped find their voice',
            items: [{ name: 'Northstar' }, { name: 'Kanso' }, { name: 'Fieldnote' }, { name: 'Loopwise' }, { name: 'Vertex' }, { name: 'Orbital' }],
          },
          { background: 'soft', padding: 'sm' },
        ),
        b(
          'features',
          {
            eyebrow: 'What we do',
            title: 'Big thinking, beautifully made.',
            subtitle: 'One senior team from first workshop to final launch — no hand-offs, no telephone game.',
            columns: '3',
            items: [
              {
                icon: 'compass',
                title: 'Brand strategy',
                text: 'Positioning, naming, messaging and a clear point of view that gives every decision a direction.',
              },
              {
                icon: 'pen',
                title: 'Visual identity',
                text: 'Logos, colour, typography and motion systems built to flex across every touchpoint.',
              },
              {
                icon: 'code',
                title: 'Digital design',
                text: 'Websites and product experiences that feel alive, load fast and turn curiosity into action.',
              },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '48', label: 'Brands launched' },
              { value: '12', label: 'Design awards' },
              { value: '9', label: 'Years independent' },
              { value: '6', label: 'Countries' },
            ],
          },
          { background: 'primary', padding: 'md' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'Recent launches',
            title: 'Work that works hard.',
            subtitle: 'A few identities and digital experiences we have shipped recently.',
            columns: '3',
            items: [
              { image: 'asset:bloom', title: 'Kanso — Coffee rebrand', tag: 'Identity' },
              { image: 'asset:waves', title: 'Orbital — Festival identity', tag: 'Campaign' },
              { image: 'asset:mesh-coral', title: 'Fieldnote — Product launch', tag: 'Digital' },
            ],
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'split',
          {
            eyebrow: 'How we work',
            title: 'A clear process, with room for play.',
            body: 'We keep things simple: listen hard, think boldly, test early and refine together. You will always know what is happening, why it matters and what comes next.',
            bullets: 'Two-week strategy sprint to align on the big idea\nWeekly reviews with the people doing the work\nLaunch-ready files, guidelines and templates',
            ctaLabel: 'See more of our work',
            ctaHref: 'page:work',
            image: 'asset:workspace',
            imageAlt: 'Design workspace with a monitor showing a colourful layout',
            imagePosition: 'right',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Client love',
            title: 'Good work, good people.',
            items: [
              {
                quote: 'Bloom gave us a brand that finally sounds like us — bold, warm and a little bit cheeky. Sales conversations got easier overnight.',
                name: 'Maya Chen',
                role: 'Founder, Kanso',
                avatar: 'asset:portrait-1',
              },
              {
                quote: 'They moved fast without cutting corners. The new identity and site came together in six weeks and our team is proud to share it.',
                name: 'Jonas Weber',
                role: 'CMO, Orbital',
                avatar: 'asset:portrait-2',
              },
            ],
          },
          { background: 'soft', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Got a bold idea?',
            title: 'Let’s make it impossible to ignore.',
            text: 'Tell us what you are launching, rebranding or rethinking. We will come back with a clear next step within two working days.',
            primaryLabel: 'Start a project',
            primaryHref: 'page:contact',
            secondaryLabel: 'See our work',
            secondaryHref: 'page:work',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Work',
      'work',
      'Selected Work — Bloom Brand Studio',
      'Explore brand identities, campaigns and digital products created by Bloom for ambitious teams across food, culture and tech.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Selected work',
            title: 'Work that works hard.',
            subtitle: 'Brand systems, campaigns and digital products built for clarity, character and commercial impact.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'Case studies',
            title: 'Recent projects',
            subtitle: 'Identity, digital and campaign work from the last three years.',
            columns: '2',
            items: [
              { image: 'asset:bloom', title: 'Kanso — Coffee rebrand', tag: 'Identity' },
              { image: 'asset:waves', title: 'Orbital — Festival identity', tag: 'Campaign' },
              { image: 'asset:mesh-coral', title: 'Fieldnote — Product launch', tag: 'Digital' },
              { image: 'asset:mobile-app', title: 'Loopwise — Habit app', tag: 'Product' },
              { image: 'asset:workspace', title: 'Bloom Studio — Website', tag: 'Digital' },
              { image: 'asset:aurora', title: 'Vertex — Brand platform', tag: 'Strategy' },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '4.8/5', label: 'Average client rating' },
              { value: '3.2×', label: 'Lift in qualified leads' },
              { value: '92%', label: 'Clients return for more' },
              { value: '6 wks', label: 'Typical launch timeline' },
            ],
          },
          { background: 'dark', padding: 'md' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Kind words',
            title: 'What it’s like to work with us.',
            items: [
              {
                quote: 'The team challenged our assumptions in the best way. We ended up with a brand that feels unmistakably ours and a website we are proud to send to investors.',
                name: 'Amara Okafor',
                role: 'Co-founder, Fieldnote',
                avatar: 'asset:portrait-3',
              },
              {
                quote: 'Every workshop felt energising, every deadline was met, and the final system is genuinely easy for our in-house team to use.',
                name: 'Maya Chen',
                role: 'Brand Lead, Loopwise',
                avatar: 'asset:portrait-1',
              },
            ],
          },
          { background: 'soft', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Next up',
            title: 'Your next chapter starts here.',
            text: 'Whether you are starting fresh or ready for a rebrand, we would love to hear what you are building.',
            primaryLabel: 'Start a project',
            primaryHref: 'page:contact',
            secondaryLabel: 'Back to home',
            secondaryHref: 'page:home',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Contact',
      'contact',
      'Contact Bloom — Start a brand project',
      'Tell Bloom about your next brand, website or campaign. Share your timeline and goals, and we will reply within two working days.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Contact',
            title: 'Tell us what you’re building.',
            subtitle: 'A new brand, a website that needs more punch or a launch on the horizon? We are all ears.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'contact',
          {
            eyebrow: 'Say hello',
            title: 'Let’s start with a conversation.',
            text: 'Fill in the form and tell us a little about your project, timeline and budget range. We reply to every enquiry within two working days.',
            email: 'hello@bloom.example',
            phone: '+44 20 5550 0182',
            address: '17 Redchurch Street, London E2 7DJ',
            hours: 'Mon–Fri · 9:30–18:00 GMT',
            formTitle: 'Project enquiry',
            formButtonLabel: 'Send enquiry',
            formNote: 'No hard sell, no jargon — just a friendly chat about whether we are the right fit.',
            formEndpoint: '',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'faq',
          {
            eyebrow: 'Before you ask',
            title: 'A few useful answers.',
            subtitle: 'The things founders usually want to know before we hop on a call.',
            items: [
              {
                question: 'What size of projects do you take on?',
                answer: 'Most engagements start around £8k for identity work and £15k for brand plus website. We are happy to shape a scope that fits your stage.',
              },
              {
                question: 'How long does a project take?',
                answer: 'A focused identity typically takes 4–6 weeks. Brand and website together usually run 8–10 weeks from kickoff.',
              },
              {
                question: 'Do you work with early-stage teams?',
                answer: 'Yes — some of our favourite projects start with a founder and a strong point of view. We will tell you honestly if we can add value at your stage.',
              },
              {
                question: 'Can you work with our in-house team?',
                answer: 'Absolutely. We often partner with internal marketing or product teams, providing direction, systems and hands-on support.',
              },
            ],
          },
          { background: 'soft', padding: 'lg', width: 'narrow' },
        ),
      ],
    ),
  ],
);

/* ------------------------------------------------------------------ */
/* 4 · Ember & Oak — Café & bakery                                    */
/* ------------------------------------------------------------------ */

const emberOak = makeProject(
  'ember-oak',
  'Ember & Oak',
  'Warm neighbourhood café and bakery site with menu and visit pages.',
  customTheme(
    'forest',
    {
      primary: '#e9b44c',
      accent: '#e76f51',
      bg: '#10201a',
      surface: '#162a22',
      text: '#f7f1e3',
      muted: '#b2c2b5',
      border: '#2a4237',
    },
    { headingFont: 'fraunces', bodyFont: 'jakarta', radius: 20 },
  ),
  {
    brandName: 'Ember & Oak',
    navCtaLabel: 'Book a table',
    navCtaHref: 'page:visit',
    footerText: 'A neighbourhood café and bakery serving slow mornings, wood-fired plates and very good coffee.',
    footerEmail: 'hello@emberandoak.example',
    footerNote: '© 2026 Ember & Oak. All rights reserved.',
  },
  [
    page(
      'Home',
      'home',
      'Ember & Oak — Neighbourhood café & bakery',
      'Ember & Oak is a neighbourhood café and bakery serving fresh pastries, seasonal wood-fired plates and very good coffee every day.',
      [
        b(
          'hero',
          {
            layout: 'split',
            eyebrow: 'Neighbourhood café & bakery',
            title: 'Slow mornings, wood-fired flavour.',
            subtitle:
              'Fresh pastries at dawn, seasonal plates all day and natural wine when the sun goes down. Pull up a chair — you’re home.',
            primaryLabel: 'View the menu',
            primaryHref: 'page:menu',
            secondaryLabel: 'Find us',
            secondaryHref: 'page:visit',
            note: 'Open daily from 7am · Walk-ins always welcome',
            image: 'asset:cafe',
            imageAlt: 'Warm café table with a coffee cup, croissant and sunlit window',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'logos',
          {
            title: 'As featured in',
            items: [{ name: 'The Morning Post' }, { name: 'Table & Thyme' }, { name: 'City Plate' }, { name: 'Slow Living' }, { name: 'Corner Guide' }],
          },
          { background: 'soft', padding: 'sm' },
        ),
        b(
          'split',
          {
            eyebrow: 'Our kitchen',
            title: 'Baked at dawn, served all day.',
            body: 'Our bakers start at 4am so the first croissants hit the counter warm. Everything is made in-house with stone-milled flour, cultured butter and fruit from the market down the road.',
            bullets: 'Pastries and sourdough baked fresh every morning\nSeasonal menu that changes with the growers’ market\nNatural wines, local beers and proper coffee',
            ctaLabel: 'Explore the menu',
            ctaHref: 'page:menu',
            image: 'asset:pastry',
            imageAlt: 'Golden croissant on parchment paper with coffee beans',
            imagePosition: 'right',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'On the table',
            title: 'Made to be shared.',
            subtitle: 'A little look at what is coming out of the kitchen this week.',
            columns: '3',
            items: [
              { image: 'asset:dish', title: 'Charred tomato & basil', tag: 'All-day kitchen' },
              { image: 'asset:pastry', title: 'Cultured butter croissant', tag: 'Bakery' },
              { image: 'asset:coffee', title: 'House flat white', tag: 'Coffee bar' },
            ],
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'features',
          {
            eyebrow: 'More than a café',
            title: 'Three good reasons to stay a little longer.',
            subtitle: '',
            columns: '3',
            items: [
              { icon: 'coffee', title: 'Coffee worth lingering over', text: 'Beans roasted locally each week and dialled in every morning by our baristas.' },
              { icon: 'leaf', title: 'A room that feels like home', text: 'Warm wood, soft light and a big communal table made for long conversations.' },
              { icon: 'users', title: 'Your new neighbourhood ritual', text: 'From morning meetings to Friday suppers, we are here seven days a week.' },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Regulars say',
            title: 'The corner everyone keeps coming back to.',
            items: [
              {
                quote: 'The croissant is genuinely the best in the city, and the people behind the counter make you feel like a regular from day one.',
                name: 'Maya Chen',
                role: 'Neighbour & morning regular',
                avatar: 'asset:portrait-1',
              },
              {
                quote: 'We came for a quick coffee and stayed for three hours. Now it is our Sunday ritual — pastries, papers and nowhere else to be.',
                name: 'Jonas Weber',
                role: 'Weekend regular',
                avatar: 'asset:portrait-2',
              },
            ],
          },
          { background: 'soft', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'See you soon',
            title: 'Save your seat at the table.',
            text: 'Book for brunch, dinner or your next long catch-up. We keep a few tables free for walk-ins every day.',
            primaryLabel: 'Find us & book',
            primaryHref: 'page:visit',
            secondaryLabel: 'View the menu',
            secondaryHref: 'page:menu',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Menu',
      'menu',
      'Menu — Ember & Oak Café & Bakery',
      'Explore the Ember & Oak menu: pastries baked at dawn, seasonal wood-fired plates all day and natural wine in the evening.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'The menu',
            title: 'From the bakery, kitchen and bar.',
            subtitle: 'Our menu follows the seasons and the market. Everything is baked, pickled and poured in-house.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'pricing',
          {
            eyebrow: 'Today’s favourites',
            title: 'What we’re serving',
            subtitle: 'A sample of the current menu. Ask the team about allergens — we are happy to help.',
            tiers: [
              {
                name: 'Bakery & mornings',
                price: 'from €4',
                period: '',
                description: 'Fresh from the oven until we sell out.',
                features: 'Cultured butter croissant\nCardamom morning bun\nSourdough toast, cultured butter & jam\nSeasonal fruit danish',
                ctaLabel: '',
                ctaHref: '',
                featured: false,
              },
              {
                name: 'All-day kitchen',
                price: '€16',
                period: 'per plate',
                description: 'Seasonal plates made for sharing.',
                features: 'Charred tomato & basil salad\nWood-roasted mushrooms on toast\nSlow eggs with herb oil\nEmber & Oak cheeseburger',
                ctaLabel: 'Book a table',
                ctaHref: 'page:visit',
                featured: true,
              },
              {
                name: 'Evenings & wine',
                price: '€34',
                period: 'per person',
                description: 'A relaxed set menu after 5pm.',
                features: 'Snacks & warm bread to start\nWood-fired main of the day\nSeasonal side plates\nGlass of natural wine or house soda',
                ctaLabel: 'Reserve an evening',
                ctaHref: 'page:visit',
                featured: false,
              },
            ],
          },
          { background: 'none', padding: 'lg', align: 'left' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'From the pass',
            title: 'A feast for the eyes',
            subtitle: 'Just a few of the plates you might find on the menu this month.',
            columns: '3',
            items: [
              { image: 'asset:dish', title: 'Charred tomato & basil', tag: 'Kitchen' },
              { image: 'asset:coffee', title: 'House flat white', tag: 'Coffee bar' },
              { image: 'asset:botanical', title: 'Garden greens', tag: 'Seasonal sides' },
            ],
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'faq',
          {
            eyebrow: 'Good to know',
            title: 'Dietary questions?',
            subtitle: 'A few notes to help everyone enjoy their visit.',
            items: [
              {
                question: 'Do you have vegetarian and vegan options?',
                answer: 'Yes — at least half of our menu is vegetarian or vegan, and our team can talk you through the current options.',
              },
              {
                question: 'Can you cater for allergies?',
                answer: 'We handle nuts, gluten and dairy in the same kitchen, so we cannot guarantee zero cross-contact. Please tell us about allergies when you order.',
              },
              {
                question: 'Can I buy bread and pastries to take away?',
                answer: 'Of course. The bakery counter is open from 7am until everything sells out — reserving a loaf the day before is always a good idea.',
              },
            ],
          },
          { background: 'none', padding: 'lg', width: 'narrow' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Hungry?',
            title: 'Come hungry, leave happy.',
            text: 'Book a table for brunch, lunch or dinner — or simply wander in and see what is fresh today.',
            primaryLabel: 'Find us',
            primaryHref: 'page:visit',
            secondaryLabel: 'Back to home',
            secondaryHref: 'page:home',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Visit',
      'visit',
      'Visit Ember & Oak — Hours & location',
      'Find Ember & Oak on the corner of Oak & 5th. See opening hours, book a table or get in touch about private events and catering.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Visit',
            title: 'Come sit awhile.',
            subtitle: 'Corner of Oak & 5th in the old market quarter. Open every day from 7am — later on Fridays and Saturdays.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'contact',
          {
            eyebrow: 'Find us',
            title: 'We saved you a seat.',
            text: 'Drop in for coffee, book a table for dinner or get in touch about private events and catering. We would love to hear from you.',
            email: 'hello@emberandoak.example',
            phone: '+1 (555) 014-7788',
            address: 'Corner of Oak & 5th, 214 Oak Street, Portland, OR',
            hours: 'Mon–Thu 7:00–17:00 · Fri–Sat 7:00–22:00 · Sun 8:00–16:00',
            formTitle: 'Book a table or say hello',
            formButtonLabel: 'Send message',
            formNote: 'For tables of 6 or more, or private events, send us a note and we will confirm within one working day.',
            formEndpoint: '',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'faq',
          {
            eyebrow: 'Plan your visit',
            title: 'Good to know before you arrive.',
            subtitle: '',
            items: [
              {
                question: 'Do you take reservations?',
                answer: 'Yes — for dinner and for groups of six or more. For daytime visits, most tables are kept for walk-ins.',
              },
              {
                question: 'Is there outdoor seating?',
                answer: 'We have a small pavement terrace with blankets and heaters for cooler evenings.',
              },
              {
                question: 'Are dogs welcome?',
                answer: 'Friendly, well-behaved dogs are welcome on the terrace and in the front room.',
              },
              {
                question: 'Is the café accessible?',
                answer: 'The ground floor and WC are step-free. Let us know if you need anything else and we will do our best to help.',
              },
            ],
          },
          { background: 'soft', padding: 'lg', width: 'narrow' },
        ),
      ],
    ),
  ],
);

/* ------------------------------------------------------------------ */
/* 5 · Lumen — Product designer portfolio                              */
/* ------------------------------------------------------------------ */

const lumen = makeProject(
  'lumen',
  'Lumen',
  'Product designer portfolio with case studies, about and contact sections.',
  makeTheme('porcelain'),
  {
    brandName: 'Lumen',
    navCtaLabel: 'Let’s talk',
    navCtaHref: 'page:about',
    footerText: 'Independent product designer helping teams turn complex problems into calm, useful software.',
    footerEmail: 'hello@lumen.example',
    footerNote: '© 2026 Lumen Design. All rights reserved.',
  },
  [
    page(
      'Home',
      'home',
      'Lumen — Product design by Maya Chen',
      'Lumen is the independent product design practice of Maya Chen, helping teams turn complex workflows into calm, useful software.',
      [
        b(
          'hero',
          {
            layout: 'split',
            eyebrow: 'Product designer · Available for select projects',
            title: 'I design calm, useful software.',
            subtitle:
              'I partner with founders and product teams to untangle complex workflows, ship thoughtful interfaces and build design systems that scale.',
            primaryLabel: 'View selected work',
            primaryHref: 'page:work',
            secondaryLabel: 'About me',
            secondaryHref: 'page:about',
            note: 'Currently booking projects for February 2027',
            image: 'asset:workspace',
            imageAlt: 'Bright design workspace with a monitor showing a clean interface',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'logos',
          {
            title: 'Teams I have designed with',
            items: [{ name: 'Northstar' }, { name: 'Loopwise' }, { name: 'Kanso' }, { name: 'Fieldnote' }, { name: 'Orbital' }],
          },
          { background: 'soft', padding: 'sm' },
        ),
        b(
          'features',
          {
            eyebrow: 'How I help',
            title: 'From fuzzy problem to shipped product.',
            subtitle: 'A hands-on design partner for teams who care about craft and momentum.',
            columns: '3',
            items: [
              {
                icon: 'compass',
                title: 'Product strategy',
                text: 'Workshops, journey maps and clear priorities that align your team around the right problem.',
              },
              {
                icon: 'layout',
                title: 'UX & UI design',
                text: 'Flows, prototypes and polished interfaces tested with real users before a line of code is written.',
              },
              {
                icon: 'layers',
                title: 'Design systems',
                text: 'Reusable components, tokens and documentation that keep product teams fast and consistent.',
              },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'Selected work',
            title: 'Recent projects',
            subtitle: 'A few product design engagements from the last two years.',
            columns: '3',
            items: [
              { image: 'asset:dashboard', title: 'Northstar — Analytics', tag: 'SaaS · 2026' },
              { image: 'asset:mobile-app', title: 'Loopwise — Habit app', tag: 'Mobile · 2025' },
              { image: 'asset:workspace', title: 'Kanso — Design system', tag: 'Tooling · 2025' },
            ],
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'split',
          {
            eyebrow: 'About',
            title: 'Design that makes complexity feel simple.',
            body: 'I have spent the last nine years designing digital products for startups and scale-ups — first in-house, now independently. My favourite projects are the ones where a messy workflow becomes something people actually enjoy using.',
            bullets: 'Nine years in product design, five independent\nEnd-to-end partner from discovery to launch\nAsync-friendly process with clear weekly updates',
            ctaLabel: 'More about how I work',
            ctaHref: 'page:about',
            image: 'asset:portrait-1',
            imageAlt: 'Stylized portrait of Maya Chen, product designer',
            imagePosition: 'left',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '9 yrs', label: 'Designing digital products' },
              { value: '30+', label: 'Products shipped' },
              { value: '4.9/5', label: 'Client satisfaction' },
              { value: '6', label: 'Industries served' },
            ],
          },
          { background: 'primary', padding: 'md' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Kind words',
            title: 'What it is like to work together.',
            items: [
              {
                quote: 'Maya brought clarity to a product that had grown messy. She asked the right questions, simplified the flows and shipped a design system our engineers actually love.',
                name: 'Jonas Weber',
                role: 'CTO, Northstar',
                avatar: 'asset:portrait-2',
              },
              {
                quote: 'Working with Lumen felt like adding a senior design team overnight. Calm, fast and always focused on what users need.',
                name: 'Amara Okafor',
                role: 'Founder, Loopwise',
                avatar: 'asset:portrait-3',
              },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Have a project in mind?',
            title: 'Let’s make your product feel effortless.',
            text: 'Tell me a little about your team, your users and what you are trying to ship. I reply to every enquiry personally within two working days.',
            primaryLabel: 'Start a conversation',
            primaryHref: 'page:about',
            secondaryLabel: 'See selected work',
            secondaryHref: 'page:work',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'Work',
      'work',
      'Selected Work — Lumen Product Design',
      'Case studies from Lumen: SaaS dashboards, mobile apps and design systems designed for clarity, usability and business impact.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'Selected work',
            title: 'Products designed to feel effortless.',
            subtitle: 'End-to-end product design for SaaS, mobile and internal tools — from first workshop to shipped interface.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'gallery',
          {
            eyebrow: 'Case studies',
            title: 'Recent projects',
            subtitle: 'A closer look at recent engagements across analytics, habits, tooling and onboarding.',
            columns: '2',
            items: [
              { image: 'asset:dashboard', title: 'Northstar — Analytics platform', tag: 'SaaS · 2026' },
              { image: 'asset:mobile-app', title: 'Loopwise — Habit app', tag: 'Mobile · 2025' },
              { image: 'asset:workspace', title: 'Kanso — Design system', tag: 'Tooling · 2025' },
              { image: 'asset:waves', title: 'Orbital — Onboarding flow', tag: 'SaaS · 2025' },
              { image: 'asset:mesh-coral', title: 'Fieldnote — Brand & app', tag: 'Product · 2024' },
              { image: 'asset:aurora', title: 'Vertex — Data workspace', tag: 'SaaS · 2024' },
            ],
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'stats',
          {
            items: [
              { value: '30+', label: 'Products shipped' },
              { value: '9 yrs', label: 'Design experience' },
              { value: '4.9/5', label: 'Average client rating' },
              { value: '6', label: 'Industries served' },
            ],
          },
          { background: 'primary', padding: 'md' },
        ),
        b(
          'split',
          {
            eyebrow: 'A typical engagement',
            title: 'Clear process, steady momentum.',
            body: 'Most projects start with a one-week discovery sprint, followed by focused design cycles with weekly demos. You get a hands-on partner, honest trade-offs and work that is ready for engineering.',
            bullets: 'Week 1 — Discovery & alignment\nWeeks 2–4 — Flows, wireframes & prototypes\nWeeks 5–8 — UI design, testing & handoff',
            ctaLabel: 'Start a project',
            ctaHref: 'page:about',
            image: 'asset:mobile-app',
            imageAlt: 'Two mobile app screens showing a habit tracking interface',
            imagePosition: 'right',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'cta',
          {
            eyebrow: 'Like what you see?',
            title: 'Let’s design something people love to use.',
            text: 'I take on two to three projects at a time so every client gets my full attention. Tell me what you are building.',
            primaryLabel: 'Get in touch',
            primaryHref: 'page:about',
            secondaryLabel: 'Back to home',
            secondaryHref: 'page:home',
          },
          { background: 'gradient', padding: 'lg', align: 'center' },
        ),
      ],
    ),
    page(
      'About',
      'about',
      'About Maya Chen — Lumen Product Design',
      'Meet Maya Chen, the product designer behind Lumen. Nine years of experience turning complex workflows into simple, useful software.',
      [
        b(
          'hero',
          {
            layout: 'centered',
            eyebrow: 'About',
            title: 'Hi, I’m Maya — product designer and systems thinker.',
            subtitle:
              'For the past nine years I have helped teams turn complicated problems into software that feels simple, calm and unmistakably human.',
            primaryLabel: '',
            primaryHref: '',
            secondaryLabel: '',
            secondaryHref: '',
            note: '',
            image: '',
            imageAlt: '',
          },
          { background: 'surface', padding: 'xl' },
        ),
        b(
          'split',
          {
            eyebrow: 'My story',
            title: 'From in-house designer to independent partner.',
            body: 'I started out designing internal tools for a logistics company, where I learned that the best interface is often the one that removes a step rather than adds a feature. Since going independent in 2021, I have partnered with startups and scale-ups across fintech, health, education and productivity.',
            bullets: 'Based in Lisbon, working with teams across Europe and the US\nFluent in Figma, prototyping and front-end collaboration\nComfortable leading workshops with founders and engineers',
            ctaLabel: 'See selected work',
            ctaHref: 'page:work',
            image: 'asset:portrait-1',
            imageAlt: 'Stylized portrait of Maya Chen, product designer',
            imagePosition: 'left',
          },
          { background: 'none', padding: 'lg' },
        ),
        b(
          'features',
          {
            eyebrow: 'How I work',
            title: 'Three promises for every project.',
            subtitle: '',
            columns: '3',
            items: [
              {
                icon: 'chat',
                title: 'Direct communication',
                text: 'You work with me directly — no account managers, no layers, no waiting for answers.',
              },
              {
                icon: 'clock',
                title: 'Weekly momentum',
                text: 'Every week ends with something you can see, click and react to, so there are no big surprises at handoff.',
              },
              {
                icon: 'shield',
                title: 'Built for handoff',
                text: 'Design files, tokens and documentation are organised so engineers can build with confidence.',
              },
            ],
          },
          { background: 'surface', padding: 'lg' },
        ),
        b(
          'testimonials',
          {
            eyebrow: 'Kind words',
            title: 'What clients say',
            items: [
              {
                quote: 'Maya is the rare designer who can zoom out to strategy and then sweat the spacing on a button. She raised the bar for our whole product team.',
                name: 'Amara Okafor',
                role: 'Founder, Loopwise',
                avatar: 'asset:portrait-3',
              },
              {
                quote: 'Clear thinking, beautiful execution and zero drama. Our onboarding conversion improved by 28% after the redesign.',
                name: 'Jonas Weber',
                role: 'CTO, Northstar',
                avatar: 'asset:portrait-2',
              },
            ],
          },
          { background: 'soft', padding: 'lg' },
        ),
        b(
          'contact',
          {
            eyebrow: 'Contact',
            title: 'Let’s talk about your product.',
            text: 'Tell me what you are building, where you are stuck and what success looks like. I reply to every enquiry within two working days.',
            email: 'hello@lumen.example',
            phone: '+351 91 555 0142',
            address: 'Remote · Lisbon, Portugal',
            hours: 'Mon–Fri · 9:00–17:00 WET',
            formTitle: 'Start a conversation',
            formButtonLabel: 'Send message',
            formNote: 'Share a few lines about your timeline and budget range so I can reply with something useful.',
            formEndpoint: '',
          },
          { background: 'none', padding: 'lg' },
        ),
      ],
    ),
  ],
);

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

export interface TemplateDef {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  bestFor: string;
  swatch: [string, string, string];
  project: Project;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: 'northstar',
    name: 'Northstar',
    category: 'SaaS & Tech',
    tagline: 'Clarity for every decision',
    description: 'A polished analytics landing site with pricing tiers, FAQ, customer stories and a contact page.',
    bestFor: 'Software products, startups & apps',
    swatch: ['#090b11', '#8b7dff', '#c9f45c'],
    project: northstar,
  },
  {
    id: 'aurelia',
    name: 'Aurelia Studio',
    category: 'Architecture',
    tagline: 'Spaces with quiet intention',
    description: 'An editorial portfolio for architecture and interior studios, with project gallery, team and enquiry pages.',
    bestFor: 'Architects, interior designers & makers',
    swatch: ['#f7f3ec', '#b4532a', '#1f4d3e'],
    project: aurelia,
  },
  {
    id: 'bloom',
    name: 'Bloom',
    category: 'Agency & Creative',
    tagline: 'Brands that refuse to blend in',
    description: 'A bold, colourful agency site with services, case studies, social proof and a project brief form.',
    bestFor: 'Brand studios, agencies & freelancers',
    swatch: ['#ff4d2e', '#ffc83d', '#fff6ec'],
    project: bloom,
  },
  {
    id: 'ember-oak',
    name: 'Ember & Oak',
    category: 'Food & Hospitality',
    tagline: 'Slow mornings, wood-fired flavour',
    description: 'A warm café and bakery site with a visual menu, story, gallery and booking enquiry page.',
    bestFor: 'Cafés, restaurants & bakeries',
    swatch: ['#10201a', '#e9b44c', '#e76f51'],
    project: emberOak,
  },
  {
    id: 'lumen',
    name: 'Lumen',
    category: 'Personal & Portfolio',
    tagline: 'Calm, useful software',
    description: 'A crisp personal portfolio for product designers, with case studies, process, testimonials and contact.',
    bestFor: 'Designers, developers & consultants',
    swatch: ['#f4f7fc', '#1f5eff', '#0b7f86'],
    project: lumen,
  },
];

export function getTemplate(id: string): TemplateDef | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

/** Create an editable copy of a template project with a fresh project id. */
export function instantiateTemplate(id: string): Project {
  const template = getTemplate(id);
  if (!template) throw new Error(`Unknown template: ${id}`);
  const copy = deepClone(template.project);
  const now = Date.now();
  copy.id = uid('prj');
  copy.createdAt = now;
  copy.updatedAt = now;
  copy.sourceTemplate = template.id;
  copy.pages = copy.pages.map((p) => ({ ...p, id: uid('pg') }));
  return copy;
}

export function createBlankProject(name = 'Untitled site'): Project {
  const now = Date.now();
  const year = new Date().getFullYear();
  return {
    schemaVersion: 1,
    id: uid('prj'),
    name,
    description: 'A fresh site built with NEXUS Web Studio.',
    createdAt: now,
    updatedAt: now,
    theme: makeTheme('midnight'),
    settings: {
      brandName: 'Your Studio',
      navCtaLabel: 'Say hello',
      navCtaHref: 'mailto:hello@example.com',
      footerText: 'A short line about your studio, product or project.',
      footerEmail: 'hello@example.com',
      footerNote: `© ${year} Your Studio. All rights reserved.`,
    },
    pages: [
      page('Home', 'home', `Home — Your Studio`, 'A new website built with NEXUS Web Studio. Edit this description to tell visitors what you do.', [
        b('hero', {}, { background: 'surface', padding: 'xl' }),
      ]),
    ],
  };
}

/** Rebuild nested arrays/objects after JSON import to avoid prototype pollution. */
export function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
