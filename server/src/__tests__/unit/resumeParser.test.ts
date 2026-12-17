import { describe, it, expect } from 'vitest';
import { parseResumeTextToContent } from '../../utils/resumeParser';

describe('resumeParser (unit)', () => {
  it('parses a traditional Bangladeshi CV with personal details, CGPA, skills, languages, and references', () => {
    const sampleText = `
CURRICULUM VITAE
Tanvir Ahmed
Full Stack Software Engineer
Address: Dhanmondi, Dhaka, Bangladesh
Phone: +8801711223344
Email: tanvir.ahmed@example.com
https://linkedin.com/in/tanvirahmed
https://github.com/tanvirahmed

Career Objective
Motivated software engineer with 3 years of experience building scalable web applications.

Work Experience
Software Engineer — Dhaka Digital Ltd | Jan 2022 - Present
- Built React and Next.js applications serving 50,000+ users
- Optimized PostgreSQL queries reducing latency by 40%

Academic Qualifications
B.Sc. in Computer Science — BUET | CGPA 3.82 / 4.00 | 2018 - 2022
HSC — Notre Dame College | GPA 5.00 | 2017

Skills
Technical Skills: React, TypeScript, Node.js, PostgreSQL
Soft Skills: Communication, Leadership

Projects
Career Connect Portal https://careerconnect.example.com
Technologies: Next.js, Express, Prisma
Built a full-stack job portal with resume builder.

Certifications
AWS Certified Developer — Amazon Web Services (2024)

Languages
Bengali (Native) • English (Fluent)

References
Dr. Mahmudul Hasan
Professor
BUET
mahmud@buet.ac.bd
+8801700000001

Personal Information
Date of Birth: 14 May 1998
Nationality: Bangladeshi
Permanent Address: Chattogram, Bangladesh
`;

    const { content, parseSummary } = parseResumeTextToContent(
      sampleText,
      'traditional_bd'
    );

    expect(content.personalInfo.fullName).toBe('Tanvir Ahmed');
    expect(content.personalInfo.email).toBe('tanvir.ahmed@example.com');
    expect(content.personalInfo.phone).toContain('8801711223344');
    expect(content.personalInfo.linkedin).toContain('linkedin.com/in/tanvirahmed');
    expect(content.personalInfo.github).toContain('github.com/tanvirahmed');
    expect(content.personalInfo.dateOfBirth).toBe('14 May 1998');
    expect(content.personalInfo.nationality).toBe('Bangladeshi');
    expect(content.personalInfo.permanentAddress).toBe('Chattogram, Bangladesh');

    expect(content.summary.heading).toBe('Career Objective');
    expect(content.summary.text).toContain('3 years of experience');

    expect(content.experience).toHaveLength(1);
    expect(content.experience[0].position).toBe('Software Engineer');
    expect(content.experience[0].company).toBe('Dhaka Digital Ltd');
    expect(content.experience[0].current).toBe(true);
    expect(content.experience[0].responsibilities).toContain('50,000+ users');

    expect(content.education).toHaveLength(2);
    expect(content.education[0].result).toContain('3.82');
    expect(content.education[0].graduationYear).toBe('2022');
    expect(content.education[1].result).toContain('5.00');

    expect(content.skills.technical).toEqual(
      expect.arrayContaining(['React', 'TypeScript', 'Node.js', 'PostgreSQL'])
    );
    expect(content.skills.soft).toEqual(
      expect.arrayContaining(['Communication', 'Leadership'])
    );

    expect(content.projects).toHaveLength(1);
    expect(content.projects[0].technologies).toContain('Prisma');

    expect(content.certifications).toHaveLength(1);
    expect(content.certifications[0].date).toBe('2024');

    expect(content.languages).toHaveLength(2);
    expect(content.languages[0]).toMatchObject({
      language: 'Bengali',
      proficiency: 'Native',
    });

    expect(content.references.availableOnRequest).toBe(false);
    expect(content.references.items).toHaveLength(1);
    expect(content.references.items[0].email).toBe('mahmud@buet.ac.bd');

    expect(parseSummary.extractedSections).toEqual(
      expect.arrayContaining([
        'Personal Information',
        'Summary',
        'Work Experience',
        'Education',
        'Skills',
      ])
    );
  });

  it('detects "Available upon request" in References', () => {
    const text = `
Farhana Rahman
farhana@example.com

Summary
Frontend developer specializing in TypeScript.

References
Available upon request.
`;
    const { content } = parseResumeTextToContent(text, 'modern_pro');
    expect(content.references.availableOnRequest).toBe(true);
    expect(content.references.items).toHaveLength(0);
  });

  it('throws BadRequestError when file text is empty or too short (e.g., scanned PDF)', () => {
    expect(() => parseResumeTextToContent('   \n  ', 'ats_friendly')).toThrow(
      /no readable text/i
    );
  });

  it('parses a multi-page developer resume with categorized skills, multi-line experience, SELECTED PROJECTS, custom sections, and PDF links', () => {
    const devResumeText = `
Than Win Hline
Afsar Uddin Road, Dhanmondi-15, Dhaka
+88-01871675808 | thanwinhline84@gmail.com | Linkedin | Github | Portfolio
OBJECTIVE
Backend-focused Full Stack Developer with hands-on experience in building scalable applications using
Node.js, Express, MongoDB, SQL, and Next.js.
SKILLS
Programming Languages: JavaScript (ES6+), TypeScript, C++, Python
Backend Development: Node.js, Express, REST API, Authentication & Authorization
Frontend Development: React, Next.js, Zustand, React Query, Tailwind CSS
Database Management: SQL, MySQL, MongoDB, Mongoose, Redis
Other Tools & Platforms: Docker, BullMQ, Socket.IO, Jira
Version Control: Git & GitHub
Strong problem-solving, communication, and collaboration skills
EXPERIENCE
Full Stack Developer
Maple Service Solution limited, Dhaka
May 2025 - Present
● Digital Wallet: Developed secure APIs for authentication and KYC; collaborated with clients to
refine requirements.
● Webshop (E-commerce): Built backend APIs for product and order management; contributed to
frontend with Next.js and optimized database performance.
Software Engineer(Intern), Bongodev
March 2025 - May 2025
1. Contributed to an Appointment Booking System during the internship.
2. Developed dashboard components including appointment management, slot selection, and user
profile editing.
PROBLEM SOLVING
Solved 350+ algorithm and data structure problems on Leetcode and GeeksforGeeks
Leetcode
Geeksforgeeks
SELECTED PROJECTS
Appointment Booking system(Internship project)
March 2025 - May 2025
Tech Stack: React, TypeScript, Node.js, Express, MongoDB, Mongoose, React Query
1. Built the dashboard for managing appointments, slot selection, and user profile editing.
2. Followed clean code practices and performed peer code reviews.
Github Repo
Career Connect, Full Stack Job Portal
April 2024 - May 2025
Tech Stack: React, TypeScript, Node.js, MongoDB, Zod, React Hook Form, Zustand, Tailwind CSS, BullMQ,
Redis, Socket.IO
1. Built a responsive job platform with JWT authentication, Twilio SMS verification, and a custom UI
without third-party libraries.
Live Demo | Github Repo
Swift Rent-Full Stack Rental Application Platform
March 2025 - Present
Tech Stack: Next.js, React, TypeScript, Node.js, MongoDB, Mongoose, Zod, React Query, Zustand
1. Designed a rental platform with secure JWT auth and geospatial queries.
Live Demo | Github Repo
EDUCATION
Master of Computer Science and Technology (Partially Completed)
Chang’an University, Xi'an, China
September 2022 - October 2024
● Research Interest: Cloud computing and Big Data
Bachelor of Computer Science and Technology
Ningbo University of Technology, Ningbo, China
September 2017 – June 2021
CERTIFICATIONS
1. SQL Basic By Hackerrank
2. Mongodb Basics By Mongodb University
`;

    const { content } = parseResumeTextToContent(devResumeText, 'modern_pro', [
      'https://linkedin.com/in/thanwinhline',
      'https://github.com/thanwinhline',
      'https://thanwinhline.dev',
    ]);

    expect(content.personalInfo.fullName).toBe('Than Win Hline');
    expect(content.personalInfo.address).toBe(
      'Afsar Uddin Road, Dhanmondi-15, Dhaka'
    );
    expect(content.personalInfo.headline).toBe('');
    expect(content.personalInfo.email).toBe('thanwinhline84@gmail.com');
    expect(content.personalInfo.phone).toBe('+88-01871675808');
    expect(content.personalInfo.linkedin).toBe(
      'https://linkedin.com/in/thanwinhline'
    );
    expect(content.personalInfo.github).toBe('https://github.com/thanwinhline');
    expect(content.personalInfo.portfolio).toBe('https://thanwinhline.dev');

    expect(content.summary.heading).toBe('Objective');
    expect(content.summary.text).toContain('Node.js, Express, MongoDB');

    // Skills: category labels stripped, soft skills separated
    expect(content.skills.technical).toEqual(
      expect.arrayContaining([
        'JavaScript (ES6+)',
        'TypeScript',
        'Node.js',
        'Next.js',
        'Docker',
        'Git & GitHub',
      ])
    );
    expect(
      content.skills.technical.some((s) => s.includes('Programming Languages:'))
    ).toBe(false);
    expect(content.skills.soft).toEqual(
      expect.arrayContaining(['problem-solving', 'communication', 'collaboration'])
    );

    // Experience: 2 clean entries with dates and merged wrapped bullets
    expect(content.experience).toHaveLength(2);
    expect(content.experience[0]).toMatchObject({
      position: 'Full Stack Developer',
      company: 'Maple Service Solution limited',
      location: 'Dhaka',
      startDate: 'May 2025',
      endDate: '',
      current: true,
    });
    expect(content.experience[0].responsibilities).toContain(
      'collaborated with clients to refine requirements.'
    );
    expect(content.experience[1]).toMatchObject({
      position: 'Software Engineer(Intern)',
      company: 'Bongodev',
      startDate: 'March 2025',
      endDate: 'May 2025',
      current: false,
    });
    expect(content.experience[1].responsibilities).toContain(
      'slot selection, and user profile editing.'
    );

    // Custom section: Problem Solving separated cleanly from Experience
    expect(content.customSections).toHaveLength(1);
    expect(content.customSections[0].title).toBe('Problem Solving');
    expect(content.customSections[0].items[0].heading).toContain('350+');

    // Projects: 3 projects with wrapped Tech Stack & dates, no fake projects from bullets or link labels
    expect(content.projects).toHaveLength(3);
    expect(content.projects[0]).toMatchObject({
      name: 'Appointment Booking system(Internship project)',
      startDate: 'March 2025',
      endDate: 'May 2025',
    });
    expect(content.projects[0].technologies).toEqual(
      expect.arrayContaining(['React', 'TypeScript', 'React Query'])
    );
    expect(content.projects[1].name).toBe('Career Connect, Full Stack Job Portal');
    expect(content.projects[1].technologies).toEqual(
      expect.arrayContaining(['BullMQ', 'Redis', 'Socket.IO'])
    );
    expect(content.projects[2].name).toBe(
      'Swift Rent-Full Stack Rental Application Platform'
    );

    // Education: 2 degrees with institutions and years
    expect(content.education).toHaveLength(2);
    expect(content.education[0]).toMatchObject({
      degree: 'Master of Computer Science and Technology (Partially Completed)',
      institution: "Chang’an University, Xi'an, China",
      startYear: '2022',
      graduationYear: '2024',
    });
    expect(content.education[1]).toMatchObject({
      degree: 'Bachelor of Computer Science and Technology',
      institution: 'Ningbo University of Technology, Ningbo, China',
      startYear: '2017',
      graduationYear: '2021',
    });

    // Certifications: numbered prefixes stripped and "By" split into issuer
    expect(content.certifications).toHaveLength(2);
    expect(content.certifications[0]).toMatchObject({
      name: 'SQL Basic',
      issuer: 'Hackerrank',
    });
    expect(content.certifications[1]).toMatchObject({
      name: 'Mongodb Basics',
      issuer: 'Mongodb University',
    });
  });
});
