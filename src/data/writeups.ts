/**
 * Writeups & Security Notes Data
 * ------------------------------------------------------------
 * To publish a new writeup permanently, add a new object to the
 * WRITEUPS array below. You can also draft one directly on the
 * /writeups page and click "Copy Code Snippet" to paste here.
 */

export type WriteupCategory =
  | 'Email Security'
  | 'Web Security'
  | 'TryHackMe'
  | 'CTF'
  | 'Tooling';

export interface WriteupSection {
  heading?: string;
  paragraphs: string[];
  code?: {
    lang: string;
    snippet: string;
  };
}

export interface WriteupPost {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  category: WriteupCategory;
  tags: string[];
  summary: string;
  sections: WriteupSection[];
}

export const WRITEUP_CATEGORIES: Array<'All' | WriteupCategory> = [
  'All',
  'Email Security',
  'Web Security',
  'TryHackMe',
  'CTF',
  'Tooling',
];

export const WRITEUPS: WriteupPost[] = [
  {
    slug: 'email-header-forensics-spf-dkim-dmarc',
    title: 'Dissecting Email Headers: How SPF, DKIM & DMARC Catch Spoofing',
    date: '2026-03-14',
    readTime: '5 min read',
    category: 'Email Security',
    tags: ['SPF', 'DKIM', 'DMARC', 'Phishing', 'Python'],
    summary:
      'Notes from building NETRA-Mail — tracing Authentication-Results headers, spotting Reply-To mismatches, and scoring suspicious URLs.',
    sections: [
      {
        heading: 'Why display names lie',
        paragraphs: [
          'Most credential-harvesting emails rely on the gap between what a mail client shows in the inbox and what the SMTP envelope actually carried. While building NETRA-Mail, the highest-signal checks started right in the raw RFC 5322 headers.',
          'Checking the Return-Path against the From header immediately catches naive spoofing, while Authentication-Results tells us whether the receiving MTA validated SPF, DKIM, and DMARC alignment.',
        ],
      },
      {
        heading: 'Quick header triage in Python',
        paragraphs: [
          'Python’s standard email.parser module makes extracting authentication verdicts clean without external dependencies. Combining alignment failures with high-entropy or punycode URLs dramatically reduces false positives.',
        ],
        code: {
          lang: 'python',
          snippet: `from email import policy
from email.parser import BytesParser

def inspect_headers(raw_eml: bytes) -> dict:
    msg = BytesParser(policy=policy.default).parsebytes(raw_eml)
    return {
        "from": msg.get("From", ""),
        "return_path": msg.get("Return-Path", ""),
        "auth_results": msg.get_all("Authentication-Results", []),
    }`,
        },
      },
      {
        heading: 'Key takeaway',
        paragraphs: [
          'A single failed check rarely proves phishing on its own — misconfigured legitimate senders fail SPF all the time. Weighting authentication alignment alongside URL lexical anomalies and urgency cues gave much cleaner triage results.',
        ],
      },
    ],
  },
  {
    slug: 'manifest-v3-phishing-detection',
    title: 'Real-Time Homograph & Form Inspection in Chrome Manifest V3',
    date: '2026-02-22',
    readTime: '6 min read',
    category: 'Web Security',
    tags: ['Chrome Extension', 'Manifest V3', 'Homograph', 'JavaScript'],
    summary:
      'Architecture lessons from Phishing Shield AI — detecting IDN lookalike domains and cross-origin password forms without slowing page loads.',
    sections: [
      {
        heading: 'Catching lookalike domains client-side',
        paragraphs: [
          'Attackers often register Internationalized Domain Names (IDNs) using visually similar Unicode characters that browsers serialize into punycode (xn--). Inspecting window.location.hostname inside a lightweight content script lets us flag mixed-script lookalikes before a user even focuses an input field.',
        ],
      },
      {
        heading: 'Inspecting credential forms safely',
        paragraphs: [
          'Another strong heuristic in Phishing Shield AI is auditing every form containing an input[type="password"] element and verifying whether its action attribute submits to an unrelated third-party origin.',
        ],
        code: {
          lang: 'javascript',
          snippet: `function findSuspiciousPasswordForms(doc = document) {
  const origin = window.location.origin;
  return Array.from(doc.forms).filter((form) => {
    const hasPassword = Boolean(form.querySelector('input[type="password"]'));
    if (!hasPassword) return false;
    const actionUrl = new URL(form.action || window.location.href, origin);
    return actionUrl.origin !== origin;
  });
}`,
        },
      },
      {
        heading: 'Performance & privacy rules',
        paragraphs: [
          'Under Manifest V3, keeping heuristics local in the content script avoids shipping sensitive page DOMs to external APIs and keeps detection latency under a few milliseconds.',
        ],
      },
    ],
  },
  {
    slug: 'tryhackme-networking-linux-field-notes',
    title: 'Networking & Linux Field Notes from TryHackMe Pre Security',
    date: '2026-01-19',
    readTime: '4 min read',
    category: 'TryHackMe',
    tags: ['TryHackMe', 'Linux', 'Nmap', 'Wireshark', 'TCP/IP'],
    summary:
      'A personal cheat sheet of packet-capture filters, Linux permission checks, and enumeration habits I rely on while moving into Jr Penetration Tester.',
    sections: [
      {
        heading: 'Reading traffic with Wireshark filters',
        paragraphs: [
          'During TryHackMe networking labs, narrowing captures down quickly saves huge amounts of time. Focusing on DNS queries, HTTP POST requests, and TCP SYN/RST patterns surfaces misconfigurations and cleartext protocols almost immediately.',
        ],
        code: {
          lang: 'bash',
          snippet: `# Fast Wireshark display filters I reuse often
dns.qry.name
http.request.method == "POST"
tcp.flags.syn == 1 && tcp.flags.ack == 0`,
        },
      },
      {
        heading: 'Linux permissions & enumeration habits',
        paragraphs: [
          'Understanding SUID binaries, cron jobs, and file ownership is foundational before jumping into privilege escalation rooms. Keeping clean, repeatable notes for every lab makes the transition to Cyber Security 101 and Jr Penetration Tester much smoother.',
        ],
      },
    ],
  },
];
