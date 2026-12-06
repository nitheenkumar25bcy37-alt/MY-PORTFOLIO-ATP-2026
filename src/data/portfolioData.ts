export type ThemeMode = 'dark' | 'light';
export type ViewMode = 'terminal' | 'classic';
export type SectionId =
  | 'home'
  | 'about'
  | 'education'
  | 'skills'
  | 'projects'
  | 'learning'
  | 'writeups'
  | 'contact';

export type PageId = SectionId;

export interface ProjectItem {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  github: string;
  githubUrl: string;
  learned: string;
}

export interface RoadmapNode {
  title: string;
  state: 'done' | 'current' | 'future';
  statusLabel: string;
  note: string;
}

export interface TryHackMeTrackItem {
  name: string;
  status: string;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  status: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface PortfolioLink {
  label: string;
  handle: string;
  url: string;
}

export interface PortfolioData {
  name: string;
  monogram: string;
  tagline: string;
  profilePhoto: string;
  roles: string[];
  about: {
    summary: string;
    goal: string;
  };
  statusCard: {
    status: string;
    focus: string;
    next: string;
  };
  education: {
    degree: string;
    institution: string;
    cgpa: string;
    expectedGraduation: string;
    coursework: string[];
  };
  skills: SkillGroup[];
  projects: ProjectItem[];
  learning: {
    goal: string;
    tryHackMe: TryHackMeTrackItem[];
    packetJourney: RoadmapNode[];
  };
  certifications: CertificationItem[];
  links: {
    github: PortfolioLink;
    linkedin: PortfolioLink;
    email: PortfolioLink;
  };
}

export const PORTFOLIO_DATA: PortfolioData = {
  name: 'Nitheen Kumar',
  monogram: 'NK',
  tagline: 'B.Tech Cybersecurity student at IIIT Kottayam',
  profilePhoto: '/src/assets/images/nitheen_exact_portrait_1796540201390.jpg',
  roles: [
    'Cybersecurity Student',
    'Aspiring Penetration Tester',
    'Security Tool Builder',
  ],
  about: {
    summary:
      'I am a B.Tech CSE (Cyber Security) undergraduate at IIIT Kottayam focused on building practical security tools, understanding network and web vulnerabilities, and sharpening offensive security fundamentals.',
    goal: 'Goal: Cybersecurity internship in 2027.',
  },
  statusCard: {
    status: 'learning',
    focus: 'Jr Pentester',
    next: 'Web App Pentesting',
  },
  education: {
    degree: 'B.Tech CSE (Cyber Security)',
    institution: 'IIIT Kottayam',
    cgpa: '8.57/10',
    expectedGraduation: 'April 2029',
    coursework: [
      'Computer Networks',
      'Operating Systems',
      'Data Structures & Algorithms',
      'Information & Network Security',
    ],
  },
  skills: [
    { group: 'Languages', items: ['Python', 'Java', 'JavaScript', 'C++'] },
    { group: 'Web', items: ['HTML & CSS', 'React.js', 'Node.js', 'Tailwind CSS'] },
    {
      group: 'Cybersecurity',
      items: ['Linux', 'Network Security', 'Nmap & Wireshark', 'Web Security'],
    },
    { group: 'Tools', items: ['Git & GitHub', 'Docker'] },
  ],
  projects: [
    {
      id: 'netra-mail',
      name: 'NETRA-Mail',
      summary: 'Email phishing detector.',
      tags: ['Python', 'Cybersecurity', 'Email Security'],
      github: 'github.com/nk_vibes27/netra-mail',
      githubUrl: 'https://github.com/nk_vibes27',
      learned:
        'Implemented SPF, DKIM, and DMARC header inspection alongside URL entropy and lexical scoring to flag spoofed and credential-harvesting emails.',
    },
    {
      id: 'phishing-shield-ai',
      name: 'Phishing Shield AI',
      summary: 'Chrome extension for phishing detection.',
      tags: ['JavaScript', 'Chrome Extension', 'Web Security'],
      github: 'github.com/nk_vibes27/phishing-shield-ai',
      githubUrl: 'https://github.com/nk_vibes27',
      learned:
        'Built real-time DOM and URL analysis inside Manifest V3 content scripts to detect homograph domains and suspicious credential forms before submission.',
    },
    {
      id: 'hackathon-email-threat',
      name: 'SentinelMail AI',
      summary: 'AI-powered email threat detection platform.',
      tags: ['Python', 'AI', 'Threat Detection'],
      github: 'github.com/nk_vibes27/sentinelmail-ai',
      githubUrl: 'https://github.com/nk_vibes27',
      learned:
        'Combined social-engineering language heuristics with attachment metadata triage in a rapid hackathon prototype for security analysts.',
    },
  ],
  learning: {
    goal: 'Cybersecurity internship in 2027',
    tryHackMe: [
      { name: 'Pre Security', status: 'Done' },
      { name: 'Cyber Security 101', status: 'Finishing' },
      { name: 'Jr Penetration Tester', status: 'Next' },
      { name: 'Web Application Pentesting', status: 'Planned' },
    ],
    packetJourney: [
      {
        title: 'Networking',
        state: 'done',
        statusLabel: 'Completed',
        note: 'Core TCP/IP, DNS, HTTP/S, packet analysis with Wireshark, and subnetting fundamentals.',
      },
      {
        title: 'Linux',
        state: 'done',
        statusLabel: 'Completed',
        note: 'Command-line fluency, file permissions, process management, and bash scripting.',
      },
      {
        title: 'Cyber Security 101',
        state: 'current',
        statusLabel: 'Finishing',
        note: 'Wrapping up TryHackMe Cyber Security 101 rooms across offensive and defensive basics.',
      },
      {
        title: 'Jr Penetration Tester',
        state: 'future',
        statusLabel: 'Up Next',
        note: 'Structured enumeration, exploitation methodology, privilege escalation, and reporting.',
      },
      {
        title: 'Web App Pentesting',
        state: 'future',
        statusLabel: 'Planned',
        note: 'Deep dive into OWASP Top 10, authentication flaws, APIs, and manual web testing.',
      },
      {
        title: 'Internship 2027',
        state: 'future',
        statusLabel: 'Target',
        note: 'Applying security tooling and pentesting skills in a 2027 cybersecurity internship.',
      },
    ],
  },
  certifications: [
    {
      name: 'TryHackMe Pre Security',
      issuer: 'TryHackMe',
      status: 'Completed',
    },
    {
      name: 'TryHackMe Cyber Security 101',
      issuer: 'TryHackMe',
      status: 'In Progress',
    },
  ],
  links: {
    github: {
      label: 'GitHub',
      handle: 'nk_vibes27',
      url: 'https://github.com/nk_vibes27',
    },
    linkedin: {
      label: 'LinkedIn',
      handle: 'in/nitheenkumar27',
      url: 'https://www.linkedin.com/in/nitheenkumar27/',
    },
    email: {
      label: 'Email',
      handle: 'nitheenkumar027@gmail.com',
      url: 'mailto:nitheenkumar027@gmail.com',
    },
  },
};

export interface NavItem {
  id: SectionId;
  label: string;
  path: string;
}

export const NAV_SECTIONS: NavItem[] = [
  { id: 'home', label: 'Home', path: '/' },
  { id: 'about', label: 'About', path: '/about' },
  { id: 'education', label: 'Education', path: '/education' },
  { id: 'skills', label: 'Skills', path: '/skills' },
  { id: 'projects', label: 'Projects', path: '/projects' },
  { id: 'learning', label: 'Learning', path: '/learning' },
  { id: 'writeups', label: 'Writeups', path: '/writeups' },
  { id: 'contact', label: 'Contact', path: '/contact' },
];

