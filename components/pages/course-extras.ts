/**
 * Per-course extras from the earlier course page (tools, who the course is for, course FAQs), keyed by course slug.
 * Moved here unchanged from components/CourseDetailPageClient.tsx. Courses without an entry show none of these.
 */
export interface CourseExtras {
  tools: string[];
  audience: Array<{ title: string; text: string }>;
  faqs: Array<{ question: string; answer: string }>;
}

export const COURSE_EXTRAS: Record<string, CourseExtras> = {
  "ai-automation": {
    "tools": [
      "n8n",
      "Railway",
      "Google Cloud Console",
      "Google Gemini API",
      "Vertex AI",
      "REST APIs",
      "Webhooks",
      "PostgreSQL",
      "Supabase",
      "Docker",
      "GitHub"
    ],
    "audience": [
      {
        "title": "Developers",
        "text": "Learn to build intelligent AI agents, API integrations and automated backend workflows."
      },
      {
        "title": "AI Enthusiasts",
        "text": "Explore Agentic AI, LLM-powered workflows, RAG and multi-agent orchestration."
      },
      {
        "title": "Automation Professionals",
        "text": "Build, deploy and manage production-ready business automation systems."
      }
    ],
    "faqs": [
      {
        "question": "Do I need programming experience?",
        "answer": "Basic familiarity with any programming language is recommended. Python is preferred but not required."
      },
      {
        "question": "Do I need to understand APIs?",
        "answer": "Yes. A basic understanding of APIs and HTTP requests is a prerequisite for this course."
      },
      {
        "question": "Which tools and platforms will I learn?",
        "answer": "You will work with n8n, Railway, Google Cloud Console, REST APIs, webhooks, PostgreSQL, Supabase, Docker and GitHub."
      },
      {
        "question": "Will I build a real-world project?",
        "answer": "Yes. The course concludes with an end-to-end Agentic AI capstone project integrating n8n, Railway, Google Cloud APIs and AI agents."
      },
      {
        "question": "What equipment do I need?",
        "answer": "You need a laptop with at least 8GB RAM, internet connectivity, a Google account and a GitHub account."
      }
    ]
  },
  "web-development": {
    "tools": [
      "VS Code",
      "HTML / CSS",
      "JavaScript",
      "React",
      "Next.js",
      "Node.js",
      "MongoDB",
      "Vercel"
    ],
    "audience": [
      {
        "title": "Students & graduates",
        "text": "Build job-ready engineering skills and an industry portfolio employers trust."
      },
      {
        "title": "Career switchers",
        "text": "Transition into professional software engineering with a structured mentor-led path."
      },
      {
        "title": "Founders",
        "text": "Architect, code and launch your own software products and digital platforms."
      }
    ],
    "faqs": [
      {
        "question": "I have never coded. Can I join?",
        "answer": "Yes. The curriculum starts from absolute fundamentals and systematically builds your abilities week by week."
      },
      {
        "question": "Do I need a powerful laptop?",
        "answer": "Any laptop with at least 8 GB of RAM and standard internet connectivity is sufficient for web development."
      },
      {
        "question": "Will I get career and internship support?",
        "answer": "We provide portfolio reviews, resume optimization, and interview coaching. Outstanding performers earn direct internship access at DCS."
      }
    ]
  },
  "graphic-designing-with-ai": {
    "tools": [
      "Adobe Photoshop",
      "Adobe Illustrator",
      "Adobe InDesign",
      "Figma",
      "Canva Pro",
      "Adobe Firefly",
      "Midjourney",
      "ChatGPT Images"
    ],
    "audience": [
      {
        "title": "Beginners & Students",
        "text": "Learn graphic design from the fundamentals without requiring prior design experience."
      },
      {
        "title": "Freelancers",
        "text": "Build a professional design portfolio and prepare to offer creative services to clients."
      },
      {
        "title": "Marketers & Business Owners",
        "text": "Create professional brand identities, advertisements and social media creatives."
      }
    ],
    "faqs": [
      {
        "question": "Do I need previous graphic design experience?",
        "answer": "No. This course starts with design fundamentals and gradually progresses to professional graphic design and AI-powered workflows."
      },
      {
        "question": "Which software will I learn?",
        "answer": "You will learn Photoshop, Illustrator, InDesign, Figma, Canva Pro, Adobe Firefly and AI image generation tools."
      },
      {
        "question": "Will I build a portfolio?",
        "answer": "Yes. You will complete three portfolio projects and graduate with a portfolio containing 10 or more design pieces."
      }
    ]
  },
  "video-editing-graphic-design": {
    "tools": [
      "Adobe Premiere Pro",
      "Adobe After Effects",
      "DaVinci Resolve",
      "CapCut Desktop & Mobile",
      "Adobe Media Encoder",
      "Descript",
      "Runway",
      "ElevenLabs"
    ],
    "audience": [
      {
        "title": "Beginners & Students",
        "text": "Learn video editing from the basics without requiring previous editing experience."
      },
      {
        "title": "Freelancers & Creators",
        "text": "Build a professional showreel and offer video editing services to global clients."
      },
      {
        "title": "Marketers & Business Owners",
        "text": "Create engaging social media videos, advertisements and commercial content."
      }
    ],
    "faqs": [
      {
        "question": "Do I need previous video editing experience?",
        "answer": "No. The course starts with editing fundamentals and progresses to professional video editing, motion graphics and AI workflows."
      },
      {
        "question": "Which software will I learn?",
        "answer": "You will learn Adobe Premiere Pro, After Effects, DaVinci Resolve, CapCut, Adobe Media Encoder and AI creative tools."
      },
      {
        "question": "Will I have a showreel after completing the course?",
        "answer": "Yes. You will complete three practical projects and develop a professional showreel for your portfolio."
      }
    ]
  },
  "computer-basics": {
    "tools": [
      "Windows",
      "MS Word",
      "MS Excel",
      "PowerPoint",
      "Gmail",
      "Google Drive",
      "Chrome",
      "2FA Apps"
    ],
    "audience": [
      {
        "title": "Absolute beginners",
        "text": "Start from zero with friendly, patient instructors guiding every click."
      },
      {
        "title": "Adults & job seekers",
        "text": "Gain the fundamental digital literacy that modern office employers require."
      },
      {
        "title": "Students",
        "text": "Build a solid IT foundation before enrolling in advanced software courses."
      }
    ],
    "faqs": [
      {
        "question": "I have never used a computer before. Can I join?",
        "answer": "Absolutely. This course is specially tailored for complete beginners with zero prior experience."
      },
      {
        "question": "Are classes conducted in Urdu or English?",
        "answer": "Classes are taught in conversational Urdu and English terminology so everyone can follow comfortably."
      },
      {
        "question": "What course can I take after completing this?",
        "answer": "You can smoothly advance into Enterprise Web Dev, Video Editing & Graphic Design, or AI Automation."
      }
    ]
  }
};

/** Older course URLs that share an entry */
export const COURSE_EXTRAS_ALIASES: Record<string, string> = {
  'ai-automation-agents': 'ai-automation',
  web: 'web-development',
  'web-dev': 'web-development',
  'enterprise-web-dev': 'web-development',
  'video-design': 'video-editing-graphic-design',
  'video-editing': 'video-editing-graphic-design',
  'computer-basics-office': 'computer-basics',
};
