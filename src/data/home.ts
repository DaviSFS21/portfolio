// Home content in both languages, taken from the current site (index.html and pt-br.html).
import type { ImageMetadata } from 'astro';
import type { Lang } from '../design-system/components/i18n';
import type { TechName } from '../design-system/components/techPaths';
import daviSoares from '../assets/projects/davi-soares.svg';
import ctBravus from '../assets/projects/ct-bravus.png';
import { SABOR_GREEN, SABOR_LOGO } from './saborLogo';

type Localized<T> = Record<Lang, T>;

export const TECHNOLOGIES: TechName[] = ['java', 'spring', 'postgresql', 'mysql', 'rails', 'react', 'typescript', 'docker', 'git'];

export const ABOUT: Localized<{ text: string; technologiesIntro: string; cta: string; photoAlt: string }> = {
  pt: {
    text: 'Sou um entusiasta de carros, apreciador da boa música e da culinária italiana, e atualmente estou cursando Banco de Dados. Gosto de solucionar problemas, de códigos organizados, gosto de acompanhar tendências e de aprender coisas novas.',
    technologiesIntro: 'Algumas das tecnologias que domino/estudo:',
    cta: 'Mais informações',
    photoAlt: 'Foto de Davi Soares',
  },
  en: {
    text: "I'm a car enthusiast, lover of good music and the Italian cuisine, and I'm currently studying Database. I enjoy solving problems, working with clean codes, staying up to date with trends, and learning new things.",
    technologiesIntro: 'Here are some of the technologies that I study and specialize in:',
    cta: 'More info',
    photoAlt: 'Photo of Davi Soares',
  },
};

export const CONTACTS = {
  resume: { pt: '/assets/Curriculo Davi Soares.pdf', en: '/assets/Curriculum Davi Soares.pdf' } satisfies Localized<string>,
  email: 'davisfs2110@gmail.com',
  socials: [
    { type: 'linkedin', label: 'Davi Soares', href: 'https://www.linkedin.com/in/dsf21/' },
    { type: 'github', label: 'DaviSFS21', href: 'https://github.com/DaviSFS21' },
  ] as const,
};

export interface HomeProject {
  slug: string;
  title: string;
  variant: 'wide' | 'half';
  /** Screenshot or logo file. Not needed when markup is given. */
  image?: ImageMetadata;
  /** Inline SVG mark, animated with CSS, in place of the image. */
  markup?: string;
  /** Card background in the project's own color. */
  background?: string;
  /** The image is a screenshot: in a half card it fills the width instead of being sized like a logo. */
  shot?: boolean;
  /** Image width inside the card. Default: 80%. */
  imageWidth?: string;
  alt: Localized<string>;
  description: Localized<string[]>;
  /** Live site, opened in a new tab. Without it the card goes to the project page (stage 3). */
  external?: string;
}

export const PROJECTS: HomeProject[] = [
  {
    slug: 'sabor-do-reino',
    title: 'Sabor do Reino - Branding',
    variant: 'wide',
    markup: SABOR_LOGO,
    background: SABOR_GREEN,
    alt: { pt: 'Logo Sabor do Reino', en: 'Sabor do Reino logo' },
    description: {
      pt: [
        'Projeto freelance. Modernização da marca de marmitas saudáveis e artesanais do chef Caio Lavigner.',
        'A coroa ficou, a letra ganhou uma serifa com voz de cardápio. Da marca saíram a landing page, posts, vídeos e um panfleto.',
      ],
      en: [
        "Freelance project. A refresh of chef Caio Lavigner's brand of healthy, handmade meal kits.",
        'The crown stayed, the lettering got a serif with a menu voice. The brand led to a landing page, posts, videos and a flyer.',
      ],
    },
  },
  {
    slug: 'davi-soares',
    title: 'Davi Soares - Branding',
    variant: 'half',
    image: daviSoares,
    alt: { pt: 'Assinatura DAVI', en: 'DAVI signature' },
    description: {
      pt: ['Projeto em constante melhoria e desenvolvimento, com o intuito de promoção pessoal e o de causar uma boa primeira impressão com uma identidade visual marcante.'],
      en: ['Project in constant improvement and development, with the intention of personal promotion and of causing a good first impression with a striking visual identity.'],
    },
  },
  {
    slug: 'ct-bravus',
    title: 'CT Bravus',
    variant: 'half',
    image: ctBravus,
    shot: true,
    alt: { pt: 'Página inicial do site da CT Bravus', en: 'Home page of the CT Bravus website' },
    description: {
      pt: ['Projeto freelance. Uma landing page desenvolvida com React para promover a CT Bravus, academia local focada em crosstraining.'],
      en: ['Freelance project. A landing page built with React to promote CT Bravus, a local crosstraining gym.'],
    },
  },
];
