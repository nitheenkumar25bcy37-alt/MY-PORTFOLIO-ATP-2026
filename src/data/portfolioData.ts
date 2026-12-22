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
    'Aspiring Security Engineer',
    'Learning AI & Cybersecurity',
  ],
  about: {
    summary:
      'I am a B.Tech CSE (Cyber Security) undergraduate at IIIT Kottayam, learning how to investigate suspicious activity, build practical security tools, and make threat detection decisions easier to explain.',
    goal: 'Seeking a security engineering, threat detection, incident response, or AI security internship from May to mid-August 2027.',
  },
  statusCard: {
    status: 'learning',
    focus: 'Email security & threat detection',
    next: 'Defensive security labs',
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
    { group: 'Programming (coursework & projects)', items: ['Python', 'Java', 'JavaScript', 'C++'] },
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
      summary: 'Team project exploring explainable detection of suspicious emails.',
      tags: ['Python', 'Cybersecurity', 'Email Security'],
      github: 'Private team project',
      githubUrl: '',
      learned:
        'Email authentication results and link signals need context. For example, a synthetic billing email can look suspicious even when legitimate. Comparing benign and suspicious examples helps identify false positives and improve detection without relying on authentication alone.',
    },
    {
      id: 'phishing-shield-ai',
      name: 'Phishing Shield AI',
      summary: 'Portfolio project exploring phishing detection in a browser extension.',
      tags: ['JavaScript', 'Chrome Extension', 'Web Security'],
      github: 'No public repository linked',
      githubUrl: '',
      learned:
        'Browser security projects helped me understand why page and URL indicators should be evaluated together, and why suspicious signals do not automatically prove a page is malicious.',
    },
    {
      id: 'network-resilience',
      name: 'Network Resilience Analyzer',
      summary: 'Course project modelling communication network resilience using graph analysis.',
      tags: ['Python', 'NetworkX', 'Network Resilience'],
      github: 'View on GitHub',
      githubUrl: 'https://github.com/nitheenkumar25bcy37-alt/network-resilence',
      learned:
        'Explored how the structure of a sample network affects resilience when devices fail. The public repository includes a notebook, plots, and a report.',
    },
  ],
  learning: {
    goal: 'Summer 2027 security engineering internship (May to mid-August)',
    tryHackMe: [
      { name: 'Pre Security', status: 'Done' },
      { name: 'Cyber Security 101', status: 'Done' },
      { name: 'SEC1 exam preparation', status: 'In Progress' },
      { name: 'Security engineering and defensive labs', status: 'Planned' },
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
        state: 'done',
        statusLabel: 'Completed',
        note: 'Completed the TryHackMe Cyber Security 101 learning path in December 2026.',
      },
      {
        title: 'SEC1 preparation',
        state: 'current',
        statusLabel: 'Preparing',
        note: 'Revising cybersecurity fundamentals using hands-on practice labs before attempting the separate certification exam.',
      },
      {
        title: 'Security Engineering',
        state: 'future',
        statusLabel: 'Planned',
        note: 'Explore application security, threat detection, incident response and defensive applications of AI.',
      },
      {
        title: 'Internship 2027',
        state: 'future',
        statusLabel: 'Target',
        note: 'Seeking a May to mid-August 2027 internship to learn from security practitioners and contribute to defensive projects.',
      },
    ],
  },
  certifications: [
    {
      name: 'TryHackMe Pre Security',
      issuer: 'TryHackMe',
      status: 'Completed',
    },
  ],
  links: {
    github: {
      label: 'GitHub',
      handle: 'nitheenkumar25bcy37-alt',
      url: 'https://github.com/nitheenkumar25bcy37-alt',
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

