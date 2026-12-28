export const AREAS = [
  { slug: 'matematikk', no: 'Matematikk', en: 'Maths' },
  { slug: 'naturfag', no: 'Naturfag', en: 'Science' },
  { slug: 'verdensrommet', no: 'Verdensrommet', en: 'Space' },
  { slug: 'kropp', no: 'Kropp og helse', en: 'Body and health' },
  { slug: 'kart', no: 'Kart og geografi', en: 'Maps and geography' },
  { slug: 'historie', no: 'Historie og samfunn', en: 'History and society' },
  { slug: 'sprak', no: 'Språk og oppslag', en: 'Language and reference' },
  { slug: 'koding', no: 'Koding og KI', en: 'Coding and AI' },
  { slug: 'design', no: 'Design og håndverk', en: 'Design and craft' },
  { slug: 'musikk', no: 'Musikk og kunst', en: 'Music and art' },
  { slug: 'teknikk', no: 'Teknikk og elektronikk', en: 'Technology and electronics' },
  { slug: 'spill', no: 'Spill og byggverk', en: 'Games and building' },
  { slug: 'kurs', no: 'Kurs, video og verktøy', en: 'Courses, video and tools' },
] as const;

export type AreaSlug = (typeof AREAS)[number]['slug'];
export type Lang = 'no' | 'en';

export const AREA_SLUGS = AREAS.map((a) => a.slug) as [AreaSlug, ...AreaSlug[]];

export const isArea = (s: string | null): s is AreaSlug =>
  AREAS.some((a) => a.slug === s);

export const areaName = (slug: AreaSlug, lang: Lang): string =>
  AREAS.find((a) => a.slug === slug)![lang];
