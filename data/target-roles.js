export const specializationRoles = {
  // Technology
  "Software Development": [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Software Engineer",
    "Java Developer",
    "Python Developer",
    "Mobile App Developer",
    "DevOps Engineer"
  ],
  "IT Services": [
    "IT Support Specialist",
    "Systems Administrator",
    "Network Engineer",
    "IT Project Manager",
    "Help Desk Analyst"
  ],
  "Cybersecurity": [
    "Security Analyst",
    "Penetration Tester",
    "Security Engineer",
    "Security Architect",
    "Incident Responder"
  ],
  "Cloud Computing": [
    "Cloud Engineer",
    "Cloud Architect",
    "Cloud Administrator",
    "Solutions Architect",
    "DevOps Engineer"
  ],
  "Artificial Intelligence/Machine Learning": [
    "AI Engineer",
    "Machine Learning Engineer",
    "Data Scientist",
    "NLP Engineer",
    "Computer Vision Engineer",
    "AI Research Scientist"
  ],
  "Data Science & Analytics": [
    "Data Analyst",
    "Data Scientist",
    "Data Engineer",
    "Business Intelligence Analyst",
    "Data Architect"
  ],
  "Internet & Web Services": [
    "Web Developer",
    "SEO Specialist",
    "Web Administrator",
    "Product Manager",
    "UX/UI Designer"
  ],

  // Financial Services
  "Banking": [
    "Retail Banker",
    "Loan Officer",
    "Credit Analyst",
    "Branch Manager",
    "Mortgage Specialist"
  ],
  "Investment Banking": [
    "Investment Banking Analyst",
    "Investment Banking Associate",
    "Portfolio Manager",
    "Equity Research Analyst"
  ],
  "Insurance": [
    "Insurance Underwriter",
    "Insurance Agent",
    "Claims Adjuster",
    "Actuary",
    "Risk Analyst"
  ],
  "FinTech": [
    "FinTech Developer",
    "Risk Analyst",
    "Financial Data Analyst",
    "Quantitative Analyst",
    "Product Manager"
  ],

  // Healthcare
  "Healthcare Services": [
    "Healthcare Administrator",
    "Medical Assistant",
    "Patient Coordinator",
    "Practice Manager"
  ],
  "Biotechnology": [
    "Biotech Research Associate",
    "Biotechnologist",
    "Clinical Research Coordinator",
    "Bioinformatics Analyst"
  ],
  "Healthcare IT": [
    "Healthcare IT Analyst",
    "Clinical Informatics Specialist",
    "Healthcare Software Engineer",
    "Epic Systems Analyst"
  ],

  // Professional Services (Consulting)
  "Management Consulting": [
    "Management Consultant",
    "Strategy Consultant",
    "Business Analyst",
    "Project Manager"
  ],
  "IT Consulting": [
    "IT Consultant",
    "Systems Analyst",
    "Technical Consultant",
    "Solutions Architect"
  ],
  "Strategy Consulting": [
    "Strategy Consultant",
    "Corporate Strategy Analyst",
    "Management Consultant"
  ],

  // Media
  "Digital Marketing": [
    "Digital Marketing Specialist",
    "SEO Specialist",
    "Social Media Manager",
    "Content Strategist",
    "PPC Specialist"
  ],
  "Gaming & Esports": [
    "Game Developer",
    "Game Designer",
    "Esports Manager",
    "Game Tester",
    "Community Manager"
  ]
};

export function getTargetRolesForSpecialization(specialization) {
  if (!specialization) return [];
  return specializationRoles[specialization] || [];
}

export const roleSkillsMap = {
  "Full Stack Developer": ["React.js", "Node.js", "TypeScript", "Docker", "AWS", "REST APIs", "SQL", "Git"],
  "Frontend Developer": ["React.js", "JavaScript", "HTML5/CSS3", "TypeScript", "Tailwind CSS", "Next.js", "Git"],
  "Backend Developer": ["Node.js", "Python", "SQL", "Docker", "REST APIs", "Redis", "AWS", "Git", "System Design"],
  "Software Engineer": ["Data Structures", "Algorithms", "Java", "Python", "System Design", "Git", "SQL"],
  "AI Engineer": ["Python", "TensorFlow", "PyTorch", "Generative AI", "NLP", "LLMs", "Docker", "AWS"],
  "Machine Learning Engineer": ["Python", "scikit-learn", "TensorFlow", "PyTorch", "SQL", "Pandas", "Docker"],
  "Data Scientist": ["Python", "R", "SQL", "Pandas", "NumPy", "Statistics", "Tableau", "Machine Learning"],
  "FinTech Developer": ["Python", "Go", "SQL", "Docker", "REST APIs", "Blockchain", "Financial Markets"],
  "Quantitative Analyst": ["Python", "C++", "SQL", "Statistics", "Calculus", "Pandas", "Algorithms"],
  "Cybersecurity Analyst": ["Network Security", "Linux", "Python", "SIEM Tools", "Cryptography", "Firewalls"],
  "Management Consultant": ["Business Analysis", "Strategy", "Excel", "PowerPoint", "Financial Modeling", "Project Management"]
};

export function getSkillsForRole(role) {
  if (!role) return [];
  
  const matchedKey = Object.keys(roleSkillsMap).find(
    (key) => key.toLowerCase() === role.toLowerCase()
  );
  
  if (matchedKey) {
    return roleSkillsMap[matchedKey];
  }
  
  const lowerRole = role.toLowerCase();
  if (lowerRole.includes("data") || lowerRole.includes("analyst") || lowerRole.includes("analytics")) {
    if (lowerRole.includes("engineer")) {
      return ["Python", "SQL", "Spark", "Hadoop", "Data Pipelines", "Git", "Cloud Platforms (AWS/GCP)"];
    }
    return ["SQL", "Python", "Tableau", "Excel", "PowerBI", "Statistics", "Data Visualization"];
  }
  if (lowerRole.includes("developer") || lowerRole.includes("engineer") || lowerRole.includes("architect")) {
    return ["JavaScript", "TypeScript", "SQL", "Git", "System Design", "REST APIs", "Docker", "Software Engineering"];
  }
  if (lowerRole.includes("consultant") || lowerRole.includes("manager") || lowerRole.includes("strategist")) {
    return ["Problem Solving", "Communication", "Project Management", "Excel", "Agile", "Business Strategy"];
  }
  
  return ["Problem Solving", "Communication", "Git", "SQL", "Project Management", "Agile Methodologies"];
}

export const skillMetadata = {
  // AI/ML
  "TensorFlow": { difficulty: "Intermediate", duration: "3-4 weeks", impact: "High", why: "High-performance deep learning library critical for model training." },
  "PyTorch": { difficulty: "Intermediate", duration: "3-4 weeks", impact: "High", why: "Industry-standard research and production framework for neural networks." },
  "Python": { difficulty: "Beginner", duration: "3-4 weeks", impact: "High", why: "The foundational programming language for data science, AI, and backend scripting." },
  "Generative AI": { difficulty: "Intermediate", duration: "2-3 weeks", impact: "High", why: "Crucial for building modern LLM-powered applications and agents." },
  "NLP": { difficulty: "Intermediate", duration: "3-4 weeks", impact: "High", why: "Necessary for understanding text structures, tokenization, and processing language data." },
  "LLMs": { difficulty: "Intermediate", duration: "2 weeks", impact: "High", why: "Core component of modern AI engineer and developer toolkits." },
  "scikit-learn": { difficulty: "Intermediate", duration: "2-3 weeks", impact: "High", why: "Essential package for traditional machine learning algorithms and preprocessing." },
  "Pandas": { difficulty: "Beginner", duration: "1-2 weeks", impact: "Medium", why: "The go-to library for data manipulation, analysis, and cleaning in Python." },
  "NumPy": { difficulty: "Beginner", duration: "1 week", impact: "Medium", why: "Fundamental package for scientific computing and array operations in Python." },

  // Web Dev / Frontend / Backend
  "React.js": { difficulty: "Intermediate", duration: "2-3 weeks", impact: "High", why: "Modern frontend library standard for building component-based interfaces." },
  "JavaScript": { difficulty: "Beginner", duration: "3-4 weeks", impact: "High", why: "The foundational language of the web, required for client-side interactivity." },
  "HTML5/CSS3": { difficulty: "Beginner", duration: "1-2 weeks", impact: "Medium", why: "The building blocks of web pages, layouts, and styles." },
  "TypeScript": { difficulty: "Intermediate", duration: "1-2 weeks", impact: "High", why: "Provides static typing and safety, standard for large-scale codebases." },
  "Tailwind CSS": { difficulty: "Beginner", duration: "3-5 days", impact: "Medium", why: "Utility-first CSS framework for building modern and responsive layouts quickly." },
  "Next.js": { difficulty: "Intermediate", duration: "2 weeks", impact: "High", why: "Leading React framework for production-ready, server-side rendered apps." },
  "Node.js": { difficulty: "Beginner", duration: "3-4 weeks", impact: "High", why: "Server-side JavaScript runtime for constructing scalable network APIs." },
  "REST APIs": { difficulty: "Beginner", duration: "1 week", impact: "High", why: "Standard architecture pattern for data exchange between clients and servers." },
  "Go": { difficulty: "Intermediate", duration: "3-4 weeks", impact: "High", why: "High-performance compilable language favored for microservices and fintech." },

  // Databases
  "SQL": { difficulty: "Beginner", duration: "2 weeks", impact: "High", why: "Crucial for writing relational queries, schema design, and storing data." },
  "Redis": { difficulty: "Intermediate", duration: "1 week", impact: "Medium", why: "In-memory database used for high-speed caching and session management." },
  "PostgreSQL": { difficulty: "Beginner", duration: "2 weeks", impact: "High", why: "Robust open-source relational database standard for production." },

  // Cloud & DevOps
  "Docker": { difficulty: "Intermediate", duration: "1-2 weeks", impact: "Medium", why: "Containerization tool used for building reproducible environment files." },
  "Kubernetes": { difficulty: "Advanced", duration: "3-4 weeks", impact: "High", why: "Container orchestration standard for automated deployment and scaling." },
  "AWS": { difficulty: "Advanced", duration: "3-4 weeks", impact: "High", why: "Leading cloud platform for hosting application code and systems." },
  "Git": { difficulty: "Beginner", duration: "3 days", impact: "High", why: "The essential version control tool used in all software engineering teams." },
  "System Design": { difficulty: "Advanced", duration: "4-6 weeks", impact: "High", why: "Architectural blueprint concepts needed to design scalable, reliable systems." }
};

export function getSkillMetadata(skill) {
  const normalized = skill?.trim();
  if (!normalized) return null;
  
  // Case-insensitive match
  const matchedKey = Object.keys(skillMetadata).find(
    (k) => k.toLowerCase() === normalized.toLowerCase()
  );
  
  if (matchedKey) {
    return skillMetadata[matchedKey];
  }
  
  // Fallback
  return {
    difficulty: "Intermediate",
    duration: "2-3 weeks",
    impact: "High",
    why: `Highly sought-after technical capability required for roles in this domain.`
  };
}

// ─────────────────────────────────────────────────────────────
// ROLE DESCRIPTIONS  (short card copy per role)
// ─────────────────────────────────────────────────────────────
export const ROLE_DESCRIPTIONS = {
  "AI Engineer":                   "Build LLM-powered applications, generative AI agents, and production-grade AI systems.",
  "Machine Learning Engineer":     "Design, build, and deploy predictive models and end-to-end ML pipelines.",
  "Data Scientist":                "Extract insights from data, perform statistical modeling, and build data systems.",
  "NLP Engineer":                  "Process and understand natural language using modern transformer and LLM architectures.",
  "Computer Vision Engineer":      "Build image recognition, object detection, and video analysis systems.",
  "AI Research Scientist":         "Advance the state of the art in machine learning through experimental research.",
  "Backend Developer":             "Build robust APIs, scale databases, and architect microservices.",
  "Frontend Developer":            "Design pixel-perfect UIs, manage client state, and optimize web performance.",
  "Full Stack Developer":          "Own complete end-to-end applications from UI to API to database.",
  "Software Engineer":             "Write clean, efficient code and contribute to large-scale software systems.",
  "DevOps Engineer":               "Automate deployment pipelines, manage cloud infrastructure, and ensure reliability.",
  "Data Analyst":                  "Analyze datasets, build dashboards, and turn data into actionable business insights.",
  "Data Engineer":                 "Build and maintain large-scale data pipelines and storage infrastructure.",
  "Cloud Engineer":                "Design and operate cloud infrastructure on AWS, GCP, or Azure.",
  "Branch Manager":                "Lead branch operations, drive sales targets, and manage customer relationships.",
  "Assistant Branch Manager":      "Support branch leadership, coordinate team activities, and handle escalations.",
  "Retail Banker":                 "Deliver banking products and services to individual and small business customers.",
  "Loan Officer":                  "Evaluate loan applications, conduct credit analysis, and manage lending portfolios.",
  "Credit Analyst":                "Assess creditworthiness of borrowers and manage credit risk exposure.",
  "Mortgage Specialist":           "Guide clients through mortgage products, underwriting, and home loan processes.",
  "Investment Banking Analyst":    "Perform financial modeling, due diligence, and deal support for M&A and capital markets.",
  "Portfolio Manager":             "Manage investment portfolios, perform asset allocation, and optimize returns.",
  "FinTech Developer":             "Build financial technology platforms, payment systems, and regulatory-compliant APIs.",
  "Risk Analyst":                  "Identify, assess, and mitigate financial, operational, and compliance risks.",
  "Management Consultant":         "Solve complex business problems and drive organizational transformation for clients.",
  "Business Analyst":              "Bridge business needs and technology through requirements gathering and process analysis.",
  "Strategy Consultant":           "Develop corporate growth strategies, market entry plans, and operational improvements.",
  "IT Consultant":                 "Advise clients on technology strategy, vendor selection, and digital transformation.",
  "Healthcare Administrator":      "Manage healthcare facility operations, budgets, and regulatory compliance.",
  "Digital Marketing Specialist":  "Drive online growth through SEO, paid ads, social media, and content strategy.",
  "SEO Specialist":                "Optimize websites for search engine rankings and organic traffic growth.",
  "__default__":                   "Practice real interview scenarios tailored to your selected role and industry.",
};

export function getRoleDescription(role) {
  if (!role) return ROLE_DESCRIPTIONS["__default__"];
  const key = Object.keys(ROLE_DESCRIPTIONS).find(
    k => k.toLowerCase() === role.toLowerCase()
  );
  return ROLE_DESCRIPTIONS[key] || ROLE_DESCRIPTIONS["__default__"];
}

// ─────────────────────────────────────────────────────────────
// ROLE BLUEPRINTS  (5 round names per role × 3 difficulty tiers)
// ─────────────────────────────────────────────────────────────
export const ROLE_BLUEPRINTS = {
  "AI Engineer": {
    Beginner:     ["Python Syntax & Basics", "NumPy & Pandas Introduction", "Intro to Neural Networks", "Basic Model Training & Evaluation", "HR & Motivation"],
    Intermediate: ["Python OOP & Advanced Libraries", "TensorFlow / PyTorch Core APIs", "Deep Learning & Neural Architectures", "Model Deployment & REST APIs", "Behavioral & Problem Solving"],
    Advanced:     ["Advanced Python (Generators, Decorators, Concurrency)", "Distributed Training (DDP, FSDP) & Optimization", "LLM Fine-Tuning & Transformer Architecture", "MLOps, System Design & SLA", "Leadership & Stakeholder Management"],
  },
  "Machine Learning Engineer": {
    Beginner:     ["Python Basics & Data Types", "Data Preprocessing with Pandas", "Intro to ML Algorithms (Linear/Logistic)", "scikit-learn Basics", "HR & Motivation"],
    Intermediate: ["Python OOP & Library Ecosystem", "ML Pipeline Design & Feature Engineering", "Model Selection, Evaluation & Tuning", "MLOps Foundations & Model Serving", "Behavioral Interview"],
    Advanced:     ["Advanced ML Theory & Research Concepts", "Large-Scale Data Pipelines & Spark", "Production Model Monitoring & Drift Detection", "System Design for ML Platforms", "Leadership, Ethics & Team Management"],
  },
  "Data Scientist": {
    Beginner:     ["Python & Data Types", "Pandas & NumPy Basics", "Descriptive Statistics & Probability", "Data Visualization (Matplotlib/Seaborn)", "HR & Motivation"],
    Intermediate: ["Statistical Modeling & Regression", "ML Algorithms & Model Evaluation", "SQL & Advanced Data Querying", "Experimentation, A/B Testing & Metrics", "Behavioral Interview"],
    Advanced:     ["Bayesian Inference & Causal Modeling", "Large-Scale Analytics Pipelines", "Advanced Experimentation & Multi-Armed Bandits", "Data Architecture & Governance", "Leadership & Cross-Functional Communication"],
  },
  "Backend Developer": {
    Beginner:     ["Programming Basics & Data Structures", "Basic SQL & Database Queries", "Simple REST API Design & Routing", "Basic Deployment & CLI Tools", "HR & Motivation"],
    Intermediate: ["OOP, Design Patterns & SOLID Principles", "Databases (SQL/NoSQL), Indexing & Caching", "API Design, Authentication & Microservices", "Docker, CI/CD & Cloud Deployment", "Behavioral Interview"],
    Advanced:     ["Distributed Systems & High-Scale Protocols", "Database Sharding, CQRS & Event Sourcing", "Microservice Orchestration & Service Mesh", "System Design, SLA & Fault Tolerance", "Leadership, Architecture Reviews & Mentoring"],
  },
  "Frontend Developer": {
    Beginner:     ["HTML/CSS Fundamentals", "JavaScript Basics & DOM Manipulation", "React Component Model & Props", "Basic Responsive Design & Flexbox", "HR & Motivation"],
    Intermediate: ["JavaScript / TypeScript Deep Dive", "React, Next.js & Modern CSS Frameworks", "State Management, Hooks & Web Performance", "Web Accessibility, SEO & Testing", "Behavioral Interview"],
    Advanced:     ["JavaScript Engine Internals (V8, Event Loop)", "Virtual DOM, Hydration & Rendering Performance", "Micro-Frontend Architecture & Module Federation", "CI/CD, Web Vitals & Build Optimization", "Leadership, Code Review & Architecture Decisions"],
  },
  "Full Stack Developer": {
    Beginner:     ["HTML/CSS & JavaScript Basics", "React + Simple API Integration", "Basic Authentication & Form Handling", "Simple Deployment & Environment Setup", "HR & Motivation"],
    Intermediate: ["Frontend & Backend Framework Integration", "Full Stack Data Flow, Auth & Security", "Database Integration & ORM Usage", "Performance Optimization & Monitoring", "Behavioral Interview"],
    Advanced:     ["Serverless Architectures & Edge Functions", "OAuth 2.0, SSO & End-to-End Encryption", "Full Stack System Design at Scale", "DevOps, Observability & SLAs", "Leadership, Architecture & Cross-Team Collaboration"],
  },
  "Software Engineer": {
    Beginner:     ["Core Programming Fundamentals", "Data Structures (Arrays, Linked Lists, Trees)", "Basic Algorithms & Sorting", "Version Control & Git Workflow", "HR & Motivation"],
    Intermediate: ["OOP Principles & Design Patterns", "Advanced Data Structures & Algorithms", "System Design Basics", "Testing, CI/CD & Code Quality", "Behavioral Interview"],
    Advanced:     ["Advanced Algorithms & Competitive Programming", "Distributed Systems & Concurrency", "Large-Scale System Design", "Engineering Leadership & Architecture", "Stakeholder Communication & Mentoring"],
  },
  "DevOps Engineer": {
    Beginner:     ["Linux & Shell Scripting Basics", "Git & Basic CI/CD Pipelines", "Docker Basics & Containerization", "Cloud Fundamentals (AWS/GCP/Azure)", "HR & Motivation"],
    Intermediate: ["Infrastructure as Code (Terraform/Ansible)", "Kubernetes & Container Orchestration", "CI/CD Pipelines (GitHub Actions, Jenkins)", "Monitoring & Logging (Prometheus, Grafana)", "Behavioral Interview"],
    Advanced:     ["Advanced Kubernetes & Service Mesh (Istio)", "Multi-Cloud Architecture & Cost Optimization", "Site Reliability Engineering (SRE) Principles", "Security Hardening & DevSecOps", "Leadership & On-Call Culture"],
  },
  "Data Analyst": {
    Beginner:     ["Excel & Spreadsheet Fundamentals", "SQL Basics & Simple Queries", "Data Cleaning & Preparation", "Basic Data Visualization (Charts, Graphs)", "HR & Motivation"],
    Intermediate: ["Advanced SQL & Window Functions", "BI Tools (Power BI / Tableau)", "Statistical Analysis & Interpretation", "Dashboard Design & Storytelling with Data", "Behavioral Interview"],
    Advanced:     ["Advanced Analytics & Predictive Modeling", "Large-Scale SQL & Data Warehouse Querying", "Strategic Insights & Executive Reporting", "Data Governance & Quality Management", "Leadership & Cross-Functional Communication"],
  },
  "Branch Manager": {
    Beginner:     ["Banking Fundamentals & Products", "Customer Service & Communication Basics", "KYC, AML & Compliance Basics", "Basic Team Coordination", "HR & Motivation"],
    Intermediate: ["Branch Operations & Daily Management", "Customer Relationship Management & Sales", "Financial Reporting & Target Achievement", "Team Leadership & Staff Development", "Behavioral & Situational Questions"],
    Advanced:     ["Strategic Branch Growth & Business Development", "Risk Management, Audits & Regulatory Compliance", "High-Value Client Portfolio Management", "Cross-Functional Leadership & Performance Reviews", "Complex Situational & Crisis Management"],
  },
  "Retail Banker": {
    Beginner:     ["Banking Products & Terminology", "Customer Interaction & Service Standards", "Cash Handling & Transaction Basics", "KYC & AML Basics", "HR & Motivation"],
    Intermediate: ["Sales & Cross-Selling Banking Products", "Loan Processing & Credit Basics", "Regulatory Compliance & Documentation", "Customer Issue Resolution & Escalation", "Behavioral Interview"],
    Advanced:     ["Advanced Portfolio Management", "In-Depth Regulatory Compliance & Risk", "High-Net-Worth Client Management", "Team Coaching & Sales Leadership", "Complex Situational Scenarios"],
  },
  "Loan Officer": {
    Beginner:     ["Loan Types & Core Terminology", "Customer Financial Assessment Basics", "Credit Score & Bureau Reports", "Documentation & Process Requirements", "HR & Motivation"],
    Intermediate: ["Loan Underwriting & Decision Making", "Credit Risk Analysis & Ratios", "Regulatory Compliance & Fair Lending", "Client Relationship Building & Retention", "Behavioral Interview"],
    Advanced:     ["Complex Credit Structuring & Analysis", "Portfolio Risk Management & Stress Testing", "Regulatory Audit Preparedness", "High-Value Commercial Loan Structuring", "Leadership, Strategy & Business Development"],
  },
  "Credit Analyst": {
    Beginner:     ["Credit Basics & Terminology", "Financial Statement Reading", "Risk Identification Basics", "Compliance & Documentation", "HR & Motivation"],
    Intermediate: ["Credit Risk Analysis & Ratios", "Financial Modeling for Credit", "Industry & Sector Risk Assessment", "Credit Report Writing & Approvals", "Behavioral Interview"],
    Advanced:     ["Advanced Portfolio Risk Management", "Stress Testing & Scenario Analysis", "Regulatory Capital Requirements (Basel)", "Strategic Credit Policy", "Leadership & Team Management"],
  },
  "Management Consultant": {
    Beginner:     ["Business Basics & Analytical Frameworks", "Problem Structuring & Issue Trees", "Excel & Data Analysis Fundamentals", "Stakeholder Communication Basics", "HR & Motivation"],
    Intermediate: ["Strategy Frameworks (SWOT, Porter's 5, BCG)", "Case Study Analysis & Business Problem Solving", "Project Management & Timeline Execution", "Client Presentation & Communication Skills", "Behavioral Interview"],
    Advanced:     ["Complex Business Transformation & Change Management", "M&A Due Diligence & Integration", "Executive Stakeholder Management & Board Presentations", "Advanced Financial Modeling & Scenario Planning", "Leadership, Ethics & Practice Development"],
  },
  "Business Analyst": {
    Beginner:     ["Business Analysis Fundamentals", "Requirements Gathering Techniques", "Agile & Scrum Basics", "Excel, Documentation & User Stories", "HR & Motivation"],
    Intermediate: ["Process Mapping, BPMN & Workflow Analysis", "Stakeholder Management & Gap Analysis", "Use Case & Feature Specification Writing", "SQL for Reporting & Data Analysis", "Behavioral Interview"],
    Advanced:     ["Enterprise Architecture & Digital Transformation", "Advanced Data Modeling & System Integration", "Change Management & Organizational Design", "Strategic Planning & Business Case Development", "Leadership & Cross-Functional Communication"],
  },
  "__default__": {
    Beginner:     ["Core Fundamentals & Terminology", "Key Tools & Concepts for the Role", "Domain Introduction & Industry Context", "Basic Problem Solving & Communication", "HR & Motivation"],
    Intermediate: ["Core Concepts & Frameworks", "Industry-Specific Skills & Tools", "Role-Specific Scenarios & Case Studies", "Performance, Best Practices & Standards", "Behavioral Interview"],
    Advanced:     ["Advanced Domain Expertise & Innovation", "Complex Problem Scenarios & Edge Cases", "Leadership, Strategic Thinking & Decision Making", "Industry Trends & Emerging Technologies", "Stakeholder Management & Ethics"],
  },
};

export function getBlueprintForRole(role, difficulty = "Intermediate") {
  if (!role) return ROLE_BLUEPRINTS["__default__"][difficulty];
  const key = Object.keys(ROLE_BLUEPRINTS).find(
    k => k.toLowerCase() === role.toLowerCase()
  );
  const map = ROLE_BLUEPRINTS[key] || ROLE_BLUEPRINTS["__default__"];
  return map[difficulty] || map["Intermediate"] || ROLE_BLUEPRINTS["__default__"]["Intermediate"];
}

// ─────────────────────────────────────────────────────────────
// CAREER PROGRESSIONS  (5-stage ladder per role)
// ─────────────────────────────────────────────────────────────
export const CAREER_PROGRESSIONS = {
  "AI Engineer":                ["AI Intern", "Junior AI Engineer", "AI Engineer", "Senior AI Engineer", "AI Architect"],
  "Machine Learning Engineer":  ["ML Intern", "Junior ML Engineer", "ML Engineer", "Senior ML Engineer", "ML Lead / Principal"],
  "Data Scientist":             ["Data Analyst Intern", "Junior Data Scientist", "Data Scientist", "Senior Data Scientist", "Chief Data Officer"],
  "NLP Engineer":               ["NLP Intern", "Junior NLP Engineer", "NLP Engineer", "Senior NLP Engineer", "AI Research Lead"],
  "Computer Vision Engineer":   ["CV Intern", "Junior CV Engineer", "Computer Vision Engineer", "Senior CV Engineer", "Computer Vision Lead"],
  "AI Research Scientist":      ["Research Intern", "Research Scientist", "Senior Research Scientist", "Principal Scientist", "Research Director"],
  "Backend Developer":          ["Junior Backend Dev", "Backend Developer", "Senior Backend Developer", "Tech Lead", "Principal Engineer"],
  "Frontend Developer":         ["Junior Frontend Dev", "Frontend Developer", "Senior Frontend Developer", "UI/UX Lead", "Principal Engineer"],
  "Full Stack Developer":       ["Junior Full Stack Dev", "Full Stack Developer", "Senior Full Stack Developer", "Tech Lead", "Principal Engineer"],
  "Software Engineer":          ["Software Engineer I", "Software Engineer II", "Senior Software Engineer", "Staff Engineer", "Principal Engineer"],
  "DevOps Engineer":            ["Junior DevOps", "DevOps Engineer", "Senior DevOps Engineer", "Platform Lead", "VP of Engineering"],
  "Data Analyst":               ["Data Analyst Intern", "Junior Data Analyst", "Data Analyst", "Senior Data Analyst", "Analytics Manager"],
  "Data Engineer":              ["Data Engineer I", "Data Engineer II", "Senior Data Engineer", "Data Architect", "Head of Data Engineering"],
  "Cloud Engineer":             ["Cloud Intern", "Junior Cloud Engineer", "Cloud Engineer", "Senior Cloud Engineer", "Cloud Architect"],
  "Branch Manager":             ["Banking Trainee", "Assistant Branch Manager", "Branch Manager", "Regional Manager", "Area Head / VP"],
  "Assistant Branch Manager":   ["Banking Associate", "Senior Associate", "Assistant Branch Manager", "Branch Manager", "Regional Manager"],
  "Retail Banker":              ["Banking Intern", "Retail Banking Associate", "Retail Banker", "Senior Banker", "Branch Manager"],
  "Loan Officer":               ["Credit Analyst Trainee", "Junior Loan Officer", "Loan Officer", "Senior Loan Officer", "Credit Manager"],
  "Credit Analyst":             ["Analyst Trainee", "Junior Credit Analyst", "Credit Analyst", "Senior Credit Analyst", "Credit Manager / VP"],
  "Mortgage Specialist":        ["Mortgage Associate", "Mortgage Processor", "Mortgage Specialist", "Senior Mortgage Specialist", "Mortgage Manager"],
  "Investment Banking Analyst": ["IB Analyst", "IB Associate", "Vice President", "Director", "Managing Director"],
  "Portfolio Manager":          ["Research Analyst", "Associate Portfolio Manager", "Portfolio Manager", "Senior Portfolio Manager", "CIO / Fund Director"],
  "FinTech Developer":          ["Junior FinTech Dev", "FinTech Developer", "Senior FinTech Developer", "Tech Lead (FinTech)", "Head of Engineering"],
  "Risk Analyst":               ["Risk Analyst I", "Risk Analyst II", "Senior Risk Analyst", "Risk Manager", "Chief Risk Officer"],
  "Management Consultant":      ["Analyst", "Associate Consultant", "Management Consultant", "Senior Consultant / Engagement Manager", "Partner / Director"],
  "Business Analyst":           ["Junior Business Analyst", "Business Analyst", "Senior Business Analyst", "Lead BA / Product Manager", "Head of Business Analysis"],
  "Strategy Consultant":        ["Analyst", "Associate", "Strategy Consultant", "Senior Consultant", "Partner"],
  "IT Consultant":              ["Junior IT Consultant", "IT Consultant", "Senior IT Consultant", "IT Manager / Architect", "CTO / IT Director"],
  "Healthcare Administrator":   ["Administrative Coordinator", "Healthcare Administrator", "Senior Administrator", "Operations Director", "Hospital CEO / COO"],
  "Digital Marketing Specialist":["Marketing Intern", "Digital Marketing Coordinator", "Digital Marketing Specialist", "Senior Marketing Specialist", "Marketing Manager"],
  "SEO Specialist":             ["SEO Intern", "SEO Analyst", "SEO Specialist", "Senior SEO Specialist", "Head of SEO"],
  "__default__":                ["Intern / Trainee", "Junior Professional", "Mid-Level Professional", "Senior Professional", "Lead / Manager / Director"],
};

export function getCareerProgression(role) {
  if (!role) return CAREER_PROGRESSIONS["__default__"];
  const key = Object.keys(CAREER_PROGRESSIONS).find(
    k => k.toLowerCase() === role.toLowerCase()
  );
  return CAREER_PROGRESSIONS[key] || CAREER_PROGRESSIONS["__default__"];
}
