/*
 * MASTER PROFILE: the single source of truth for this website.
 *
 * Every fact here comes from Nandha's resume (December 2026). Nothing on the
 * page is invented: if it isn't here, it isn't on the site.
 *
 * The site shows the short fields (`brief`, `summary`). The full resume detail
 * (`points`, `contributions`) is kept too, for a future career assistant.
 *
 * Links: a URL shows the button; "" hides it until filled (the release gate
 * test fails while email or resume is empty); null hides it for good.
 *
 * Experience is counted automatically from `career.start` ("YYYY-MM"), so it
 * never needs a monthly update. Anywhere a value says {experience}, the page
 * fills in the live figure.
 *
 * A future AI career assistant may change how these facts are *presented* for a
 * given job. It must never change *what happened*. Edit facts here, by hand.
 */
window.PROFILE = {
  person: {
    name: "Nandha Kumar",
    career: {
      start: "", // TODO: month your first automation job started, e.g. "2022-08"
      fallback: "About 4 years", // shown until `start` is set (from the resume)
    },
    headline: "Senior Software Engineer",
    company: "Wipro",
    tagline: "Automation · AI-driven Quality Engineering",
    summary:
      "I build test automation teams can trust: scalable frameworks for web and mobile with Playwright, Selenium and Appium, and AI that migrates legacy Tosca tests to Playwright and heals broken locators.",
    glance: [
      { label: "Domain", value: "Banking & Financial Services" },
      { label: "Experience", value: "{experience}" },
      { label: "Focus", value: "Automation frameworks, AI-driven testing" },
      { label: "Education", value: "B.Tech, Information Technology · Anna University, 2022" },
      { label: "Locations", value: "Bengaluru · Chennai · Hyderabad" },
    ],
    links: {
      linkedin: "https://www.linkedin.com/in/nandhasurya/",
      github: null, // hidden: not on the resume
      email: "", // TODO: email for recruiters
      resume: "", // TODO: put the CV PDF in assets/ and set e.g. "assets/Nandha-Kumar-CV.pdf"
    },
    openTo:
      "Open to Senior or Lead Automation Engineer, SDET and AI Automation Engineer roles in quality engineering and AI-driven software engineering.",
    where: "India · Bengaluru · Chennai · Hyderabad",
    roles: [
      "Senior Automation Engineer",
      "Lead Automation Engineer",
      "SDET",
      "AI Automation Engineer",
      "Quality Engineering",
      "AI-driven Software Engineering",
    ],
    focus: "Building scalable automation frameworks, intelligent testing solutions and AI-powered engineering systems.",
  },

  // Results from the resume, worded as outcomes. The first one is featured with a
  // before → after figure; `project` links a card to its project further down.
  achievements: [
    {
      label: "Performance",
      title: "Helped cut regression time nearly in half",
      text: "Improved parallel test execution and tuned test case and property configurations, helping shorten regression execution.",
      // From the resume: "from approximately 15 days to 8 days". The page works out the percentage.
      figure: { from: 15, to: 8, unit: "days", caption: "Approximate regression execution time" },
      project: "regression",
    },
    {
      label: "AI agent",
      title: "Built an AI agent for test migration",
      text: "It helps convert existing Tosca automation into Playwright scripts, reducing manual migration effort.",
      project: "tosca",
    },
    {
      label: "AI · resilience",
      title: "Brought self-healing to Playwright",
      text: "AI-assisted locator recovery that reduces reliance on manually maintaining brittle selectors.",
      project: "selfheal",
    },
    {
      label: "Mobile",
      title: "One framework for Android and iOS",
      text: "Built a cross-platform framework for banking apps, with JSON device configuration and cloud execution on SeeTest.",
      project: "mobile",
    },
    {
      label: "Leadership",
      title: "Leads automation activities",
      text: "Coordinates technical tasks and mentors team members in automation development, working with development, QA and DevOps teams.",
      project: null, // links to the experience section instead
    },
  ],

  // Add awards and certifications when you have them; each list shows on the page only once it has entries.
  // Format: { title: "Name of the award or certificate", by: "Who gave it", year: "YYYY" }
  awards: [],
  certifications: [],

  experience: [
    {
      role: "Senior Software Engineer",
      org: "Wipro",
      domain: "Banking & Financial Services",
      period: "", // not on the resume; add e.g. "2022 – Present" to show it
      brief: [
        "Design, develop and maintain automation frameworks for web and mobile applications.",
        "Build web automation in Playwright with TypeScript, and Java-based mobile automation with Appium across Android and iOS.",
        "Implement Page Object Model architecture and reusable components, and integrate test execution into CI/CD and cloud device platforms.",
        "Investigate complex automation failures and resolve framework-level issues.",
        "Lead automation activities: coordinate tasks, mentor team members and work with development, QA and DevOps teams.",
      ],
      points: [
        "Design, develop and maintain automation frameworks for web and mobile applications.",
        "Develop Playwright automation solutions using TypeScript for web application testing.",
        "Build and maintain Java-based mobile automation frameworks using Appium.",
        "Implement Page Object Model architecture and reusable automation components.",
        "Develop and maintain automated test execution across Android and iOS platforms.",
        "Integrate automation execution into CI/CD workflows.",
        "Work with cloud-based device execution platforms for mobile automation.",
        "Investigate complex automation failures and resolve framework-level issues.",
        "Lead automation activities, coordinate task allocation and support team members.",
        "Collaborate with cross-functional teams to improve automation coverage and software quality.",
      ],
      stack: ["Playwright", "TypeScript", "Java", "Appium", "Selenium", "TestNG", "Cucumber", "Digital.ai / SeeTest"],
    },
  ],

  education: [
    { degree: "Bachelor of Technology, Information Technology", school: "Anna University", year: "2022" },
  ],

  projects: [
    {
      id: "tosca",
      label: "AI agent",
      title: "Tosca-to-Playwright conversion agent",
      summary:
        "An AI-powered agent that helps migrate existing Tosca automation into Playwright scripts, reducing the manual effort of a framework migration.",
      tech: ["AI agents", "Playwright", "TypeScript"],
      contributions: [
        "Developed an AI-assisted automation conversion workflow.",
        "Worked on transforming existing automation artifacts into Playwright-compatible scripts.",
        "Focused on reducing manual effort involved in automation framework migration.",
        "Explored intelligent automation approaches for legacy test conversion.",
      ],
    },
    {
      id: "selfheal",
      label: "AI · resilience",
      title: "Self-healing Playwright automation",
      summary:
        "AI-assisted locator recovery that makes Playwright tests more resilient, reducing the time spent maintaining brittle selectors.",
      tech: ["Playwright", "TypeScript", "AI"],
      contributions: [
        "Implemented AI-assisted locator recovery capabilities.",
        "Explored intelligent handling of automation failures.",
        "Improved the maintainability of automated test scripts.",
        "Reduced reliance on manually maintaining brittle selectors.",
      ],
    },
    {
      id: "mobile",
      label: "Mobile",
      title: "Cross-platform mobile automation framework",
      summary:
        "A framework for Android and iOS banking apps, with Page Object Model, TestNG and Cucumber, JSON-based device configuration and cloud execution on SeeTest.",
      tech: ["Java", "Appium", "TestNG", "Cucumber", "SeeTest"],
      contributions: [
        "Implemented Page Object Model architecture.",
        "Integrated TestNG and Cucumber for structured test execution.",
        "Developed JSON-based device configuration.",
        "Supported cloud-based device execution through SeeTest.",
        "Built reusable automation components.",
        "Investigated CI/CD execution and mobile automation framework issues.",
      ],
    },
    {
      id: "regression",
      label: "Performance",
      title: "Regression execution optimisation",
      summary:
        "Improved parallel execution and tuned test case and property configurations, helping cut regression execution from about 15 days to 8 days.",
      tech: ["Selenium", "Java", "Digital.ai"],
      contributions: [
        "Improved parallel test execution.",
        "Optimised test case and property configurations.",
        "Helped reduce regression execution duration from approximately 15 days to 8 days.",
        "Improved execution efficiency and regression delivery timelines.",
      ],
    },
  ],

  skills: [
    { group: "Automation", items: ["Playwright", "Selenium WebDriver", "Appium", "TestNG", "JUnit", "Cucumber"] },
    { group: "AI & intelligent automation", items: ["AI agent development", "AI-assisted test automation", "Self-healing automation", "Tosca-to-Playwright conversion", "AI-powered automation workflows"] },
    { group: "Engineering practices", items: ["Page Object Model", "BDD", "Data-driven testing", "Framework development", "Parallel execution", "Cross-platform automation", "Reusable components"] },
    { group: "Mobile", items: ["Android", "iOS", "Digital.ai / SeeTest", "Cloud device execution"] },
    { group: "Languages", items: ["Java", "TypeScript", "SQL"] },
    { group: "Tools", items: ["Git", "Bitbucket", "Jira", "CI/CD pipelines"] },
  ],

  // Full "Leadership & Collaboration" section of the resume (summarised in the experience brief).
  leadership: [
    "Lead automation activities and coordinate technical tasks.",
    "Support and mentor team members in automation development.",
    "Contribute to framework design and technical problem-solving.",
    "Collaborate with development, QA and DevOps teams.",
    "Investigate complex framework and execution challenges.",
  ],
};
