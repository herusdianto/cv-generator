import { createEmptyCv } from './defaults';
import { newId } from '../lib/id';
import type { CV } from '../types/cv';

/** Fictional sample data for the "Use sample" option. */
export function createSampleCv(): CV {
  const cv = createEmptyCv();
  return {
    ...cv,
    meta: { ...cv.meta, title: 'Sample CV' },
    basics: {
      fullName: 'Alex Morgan',
      headline: 'Senior Software Engineer',
      email: 'alex.morgan@example.com',
      phone: '+1 555 0100',
      location: 'Springfield',
      photo: '',
      summary:
        'Software engineer with 8 years of experience building web platforms and APIs. ' +
        'Focused on reliable systems, clear code, and mentoring teams to ship steadily.',
      links: [
        { id: newId(), label: 'GitHub', url: 'https://github.com/example' },
        { id: newId(), label: 'Website', url: 'https://example.com' },
      ],
    },
    experience: [
      {
        id: newId(),
        company: 'Northwind Labs',
        position: 'Senior Software Engineer',
        location: 'Remote',
        startDate: '2022-03',
        endDate: '',
        current: true,
        highlights: [
          'Led the migration of a monolith to services, cutting deploy time from 40 to 8 minutes.',
          'Designed a billing API handling 2M requests per day with 99.95% uptime.',
          'Mentored 4 engineers through code review and pairing.',
        ],
      },
      {
        id: newId(),
        company: 'Contoso Digital',
        position: 'Software Engineer',
        location: 'Springfield',
        startDate: '2018-07',
        endDate: '2022-02',
        current: false,
        highlights: [
          'Built the customer dashboard used by 30k monthly active users.',
          'Introduced automated end-to-end tests, reducing production incidents by 35%.',
        ],
      },
    ],
    education: [
      {
        id: newId(),
        institution: 'State University',
        degree: 'B.Sc.',
        field: 'Computer Science',
        startDate: '2014-08',
        endDate: '2018-06',
        gpa: '3.7 / 4.0',
      },
    ],
    skills: [
      { id: newId(), name: 'Languages', keywords: ['TypeScript', 'Go', 'Python', 'SQL'], level: 5 },
      { id: newId(), name: 'Frameworks', keywords: ['React', 'Node.js', 'Express'], level: 4 },
      { id: newId(), name: 'Tools', keywords: ['PostgreSQL', 'Docker', 'Kubernetes', 'AWS'], level: 4 },
    ],
    projects: [
      {
        id: newId(),
        name: 'Open-source rate limiter',
        description: 'A small, well-tested rate-limiting library for Node.js services.',
        url: 'https://github.com/example/rate-limiter',
        tech: ['TypeScript', 'Redis'],
      },
    ],
    certifications: [
      {
        id: newId(),
        name: 'Cloud Solutions Architect – Associate',
        issuer: 'Example Cloud',
        date: '2023-05',
        url: '',
      },
    ],
    languages: [
      { id: newId(), name: 'English', fluency: 'Native' },
      { id: newId(), name: 'Spanish', fluency: 'Professional' },
    ],
  };
}
