import type { Lang } from '../design-system/components/i18n';

/** Site copy that is not part of the design system's COPY (src/design-system/components/i18n.ts). */
export const UI = {
  en: {
    title: 'Davi Soares | Software Engineer — Java, Spring Boot & React',
    description:
      'Davi Soares is a software engineer based in the state of São Paulo, Brazil, building full-stack systems with Java, Spring Boot, React and TypeScript — and brand identities with a standard. No slop.',
  },
  pt: {
    title: 'Davi Soares | Software Engineer — São Paulo, Brasil',
    description:
      'Davi Soares é software engineer no estado de São Paulo. Construo sistemas full-stack com Java, Spring Boot, React e TypeScript — e identidades visuais com padrão, sem slop.',
  },
} as const satisfies Record<Lang, Record<string, string>>;
