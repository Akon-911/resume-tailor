export interface SampleProfile {
  id: string;
  title: string;
  badge: string;
  resume: string;
  jobDescription: string;
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: "frontend-lead",
    title: "Senior Frontend Engineer → Staff UI Engineer at TechCorp",
    badge: "Engineering",
    resume: `ALEX RIVERA
San Francisco, CA | alex.rivera@example.com | (555) 234-5678 | linkedin.com/in/alexrivera-dev | github.com/alexrivera

PROFESSIONAL SUMMARY
Frontend developer with 6 years of experience building web applications using React and JavaScript. Passionate about user interfaces and writing clean code. Looking for a challenging senior engineering role.

TECHNICAL SKILLS
- Languages: JavaScript (ES6+), TypeScript, HTML5, CSS3, Python (basic)
- Frameworks & Libraries: React, Redux, Express, Next.js, Jest
- Tools: Git, Webpack, Docker, Postman, JIRA

PROFESSIONAL EXPERIENCE

Software Engineer | CloudScale Systems | 2021 – Present
- Built features for the customer analytics dashboard in React and TypeScript.
- Worked with backend team to integrate REST APIs.
- Fixed UI bugs and resolved customer support tickets.
- Participated in weekly sprint planning and code reviews.
- Maintained component library used by several teams.

Frontend Developer | PixelCraft Media | 2018 – 2021
- Created responsive marketing landing pages using HTML, CSS, and modern JavaScript.
- Converted design mockups from Figma into web pages.
- Collaborated with marketing team to run A/B tests on sign-up funnels.
- Improved site loading speed by compressing images and minifying assets.

EDUCATION
B.S. in Computer Science | University of California, Davis | 2018`,
    jobDescription: `Staff / Lead Frontend Engineer (Core Platform & Design Systems)
TechCorp Inc. — Remote / San Francisco, CA

About the Role:
We are looking for a Staff / Lead Frontend Engineer to drive our core web architecture, micro-frontends, and enterprise design system. You will elevate frontend performance, mentor senior engineers, and collaborate closely with product management and UX design.

Key Responsibilities:
- Lead the architectural vision for our high-throughput React & TypeScript web applications serving 5M+ monthly active users.
- Drive web performance optimization, targeting top-tier Core Web Vitals (LCP < 1.8s, INP < 150ms).
- Architect and scale our distributed Design System and reusable component ecosystem with accessibility (WCAG 2.1 AA) at its foundation.
- Spearhead CI/CD pipelines, automated testing (Jest, Playwright / Cypress, visual regression), and zero-downtime deployment workflows.
- Champion engineering excellence through architecture reviews, mentoring, and technical RFCs.

Qualifications:
- 5+ years of production experience with modern React, TypeScript, state management, and modern bundling (Vite, Webpack, Module Federation).
- Deep expertise in web performance profiling, browser rendering engines, and Core Web Vitals optimization.
- Demonstrated success scaling component libraries or enterprise design systems.
- Strong testing discipline with end-to-end and integration testing frameworks.
- Excellent communication and cross-functional leadership skills.`,
  },
  {
    id: "product-manager",
    title: "Product Manager → Senior Growth PM at FinTech SaaS",
    badge: "Product",
    resume: `JORDAN CHEN
New York, NY | jordan.chen@example.com | (555) 345-6789 | linkedin.com/in/jordanchen-pm

SUMMARY
Product Manager with 4 years of experience managing B2B SaaS web products. Skilled in scrum, writing user stories, and working with engineering and design.

SKILLS
Product Strategy, Agile / Scrum, User Stories, Roadmap Planning, Wireframing, SQL (basic), Amplitude, Google Analytics, Figma, JIRA.

WORK EXPERIENCE

Product Manager | Nova Financial Software | 2022 – Present
- Managed the onboarding workflow for new enterprise banking clients.
- Gathered requirements from stakeholders and translated them into Jira epics and stories.
- Ran daily standups, backlog refinement, and sprint retrospectives for a team of 7 engineers.
- Tracked user engagement metrics and reported progress to leadership during quarterly reviews.

Associate Product Manager | VenturePulse | 2020 – 2022
- Conducted customer user interviews to identify product pain points.
- Assisted lead PM in prioritizing features for mobile payment portal.
- Monitored product bug backlog and coordinated hotfixes with QA.

EDUCATION
B.A. in Economics | New York University | 2020`,
    jobDescription: `Senior Product Manager, Growth & Self-Serve PLG
Apex FinTech Cloud — New York, NY / Hybrid

About the Position:
Apex is looking for a Senior Product Manager to own our Product-Led Growth (PLG) funnel, trial-to-paid conversion, and automated onboarding monetization.

Key Responsibilities:
- Own end-to-end PLG funnel strategy: activation, retention, monetization, and self-serve checkout workflows.
- Formulate growth hypotheses, design rigorous statistical A/B tests, and drive experiments that boost trial conversion and net revenue retention (NRR).
- Partner with growth marketing, data science, and engineering to deeply analyze user cohort retention and customer lifetime value (LTV:CAC).
- Define product North Star metrics, track performance via Mixpanel/Amplitude, and execute rapid feature iterations.
- Lead user journey optimization to reduce time-to-value (TTV) from 14 days to under 48 hours.

Requirements:
- 4+ years of product management experience with proven success in B2B SaaS Growth, PLG, or freemium-to-paid conversion.
- Data-driven mindset with advanced proficiency in cohort analysis, A/B testing methodologies, and analytics tools (Amplitude, Mixpanel, SQL).
- Strong technical fluency to collaborate with full-stack engineering and pricing/packaging teams.
- Exceptional analytical, cross-functional leadership, and communication skills.`,
  },
  {
    id: "data-analyst",
    title: "Data Analyst → Senior Analytics Engineer at RetailScale",
    badge: "Data & BI",
    resume: `SARAH PATEL
Austin, TX | sarah.patel@example.com | (555) 456-7890 | linkedin.com/in/sarahpatel-data

OBJECTIVE
Motivated data analyst with 3 years of experience in data extraction and dashboarding. Seeking a senior data analytics role to help business leaders make informed decisions.

SKILLS
SQL, Python (Pandas), Tableau, Excel (Pivot Tables, VLOOKUP), Power BI, Git, Snowflake (basic).

EXPERIENCE

Data Analyst | RetailHub Solutions | 2022 – Present
- Built sales reports and dashboards in Tableau for regional sales executives.
- Wrote SQL queries to extract transactional data from internal databases.
- Cleaned and prepared raw customer survey data using Python and Excel.
- Responded to ad-hoc data requests from marketing and finance departments.

Junior Data Specialist | InsightPulse | 2021 – 2022
- Maintained weekly KPI spreadsheets and updated executive slide decks.
- Investigated data discrepancies across disparate inventory files.
- Assisted senior analysts in building automated reporting scripts.

EDUCATION
B.S. in Statistics | University of Texas at Austin | 2021`,
    jobDescription: `Senior Analytics Engineer / Business Intelligence Lead
OmniRetail Group — Austin, TX / Remote

Role Overview:
OmniRetail is seeking a Senior Analytics Engineer to modernize our enterprise data stack, build reliable dbt transformation models, and deliver executive-grade BI intelligence.

Key Responsibilities:
- Architect and maintain production-grade data models in Snowflake using dbt (data build tool) following dimensional modeling best practices.
- Partner with product, finance, and supply chain stakeholders to define standardized business metrics and KPIs.
- Build interactive, real-time Tableau and Power BI executive command centers with automated data pipelines.
- Implement data quality tests, automated monitoring (Great Expectations/Elementary), and CI/CD pipelines for data transformations.
- Optimize complex SQL query performance across petabyte-scale data warehouses to reduce compute costs.

Qualifications:
- 3+ years in data analytics, BI engineering, or analytics engineering.
- Advanced SQL proficiency (window functions, CTEs, query performance tuning) and dbt experience.
- Experience with modern cloud data warehouses (Snowflake, BigQuery, or Databricks).
- Proven track record designing dimensional models (star/snowflake schemas).
- Strong data visualization expertise (Tableau, Power BI, Looker).`,
  },
];
