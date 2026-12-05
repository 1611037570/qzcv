import { getResumeThemeTemplate } from "@/views/resume/theme";

// 英文（美国）范本：不写照片、出生日期、性别与政治面貌，强调可量化的成果，单栏 ATS 友好排版。
const themeUi = structuredClone(getResumeThemeTemplate("minimal").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "Ethan Chen",
        position: "Software Engineer",
        phone: "(206) 555-0142",
        email: "ethan.chen@example.com",
        workTime: "2024.06",
        city: "Seattle, WA",
        linkedin: "https://www.linkedin.com/in/ethan-chen",
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>Front-end engineer with one year of product experience building accessible, data-heavy web applications in React and TypeScript.</p><p>Known for turning vague requirements into shippable plans and measuring the impact of every release.</p>",
      },
    },
    work: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "Northwind Labs",
            post: "Front-end Engineer",
            city: "Seattle, WA",
            startTime: "2024.06",
            endTime: "Present",
            content:
              "<p>Rebuilt the customer analytics dashboard in React and TypeScript, cutting first load time from 4.1s to 1.6s for 12k monthly users.</p><p>Owned the shared component library used by four product teams, reducing duplicated UI code by roughly 30%.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "Brightline Studio",
            post: "Software Engineering Intern",
            city: "Seattle, WA",
            startTime: "2023.06",
            endTime: "2023.09",
            content:
              "<p>Built an internal tool that automated weekly reporting and saved the team about six hours per week.</p><p>Added end-to-end tests for the checkout flow, catching three regressions before release.</p>",
          },
        },
      ],
    },
    project: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "Transit Delay Dashboard",
            post: "Solo developer",
            startTime: "2024.09",
            endTime: "2025.02",
            content:
              "<p>Published an open-source dashboard that visualizes bus delays across 60 routes, used by about 400 riders each month.</p><p>Designed the data sync pipeline and wrote the contributor guide that now has five outside contributors.</p>",
          },
        },
      ],
    },
    education: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "University of Washington",
            education: "Bachelor of Science",
            post: "Computer Science",
            city: "Seattle, WA",
            startTime: "2020.09",
            endTime: "2024.06",
            content:
              "<p>GPA 3.8/4.0. Coursework: Data Structures, Distributed Systems, Human-Computer Interaction.</p><p>Teaching assistant for the introductory web development course for two quarters.</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>Languages:</strong> TypeScript, JavaScript, Python, SQL.</p><p><strong>Frameworks and tools:</strong> React, Next.js, Vue, Node.js, Vite, Playwright, GitHub Actions.</p>",
      },
      list: [
        { data: { name: "React", desc: "Three years building production interfaces", level: 4 } },
        { data: { name: "TypeScript", desc: "Typed APIs and shared component libraries", level: 4 } },
      ],
    },
    honor: {
      ui: { collapsed: ["1"] },
      list: [{ ui: {}, data: { name: "AWS Certified Cloud Practitioner", content: "Issued 2024.05" } }],
    },
  },
  // 模块顺序按美国招聘习惯：概述 → 工作 → 项目 → 技能 → 教育 → 认证
  config: {
    modules: [
      { key: "user" },
      { key: "advantage" },
      { key: "work" },
      { key: "project" },
      { key: "skill" },
      { key: "education" },
      { key: "honor" },
    ],
  },
  ui: {
    ...themeUi,
    // 正文语言固定为英文，套用范本后无需再手动切换
    content: { ...themeUi.content, language: "en" },
  },
};

export default resumeData;
