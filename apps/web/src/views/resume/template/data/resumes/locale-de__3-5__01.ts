import { getResumeThemeTemplate } from "@/views/resume/theme";

// 德文（德国）范本：表格式（tabellarisch）结构，不写照片与出生日期，按经历、 Ausbildung、Kenntnisse、Sprachen、Zertifikate 分块。
const themeUi = structuredClone(getResumeThemeTemplate("outline").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "Lukas Weber",
        position: "Frontend-Entwickler",
        phone: "+49 151 23456789",
        email: "lukas.weber@example.de",
        workTime: "2019.09",
        city: "München",
        linkedin: "https://www.linkedin.com/in/lukas-weber",
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>Frontend-Entwickler mit sechs Jahren Erfahrung in Digitalagenturen und konzernnahen Projekten, Schwerpunkt React und TypeScript.</p><p>Ich arbeite strukturiert, dokumentiere Entscheidungen nachvollziehbar und übernehme Verantwortung von der Konzeption bis zur Übergabe.</p>",
      },
    },
    work: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "Nordlicht Digital GmbH",
            department: "Frontend",
            post: "Frontend-Entwickler",
            city: "München",
            startTime: "2021.08",
            endTime: "heute",
            content:
              "<p>Entwicklung eines Kundenportals mit React und TypeScript; Ladezeit von 3,6 s auf 1,5 s reduziert.</p><p>Einführung einer gemeinsamen Komponentenbibliothek für vier Teams, dadurch rund 30 % weniger doppelte UI-Entwicklung.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "Webwerk AG",
            department: "Digital Solutions",
            post: "Junior Entwickler",
            city: "Augsburg",
            startTime: "2019.09",
            endTime: "2021.07",
            content:
              "<p>Umsetzung von Webanwendungen für mittelständische Kunden inklusive Tests und Dokumentation.</p><p>Automatisierung der Deployments, wodurch Releases etwa einen Tag schneller erfolgten.</p>",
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
            name: "Abfahrtsmonitor für Stadtbusse",
            post: "Projektleitung",
            startTime: "2023.04",
            endTime: "2023.11",
            content:
              "<p>Open-Source-Anwendung zur Visualisierung von Verspätungen auf 35 Linien, monatlich von rund 250 Personen genutzt.</p><p>Verantwortung für Datenpipeline, Tests und Beitragsrichtlinien.</p>",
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
            name: "Technische Universität München",
            education: "Bachelor of Science",
            post: "Informatik",
            city: "München",
            startTime: "2015.10",
            endTime: "2019.08",
            content:
              "<p>Bachelor Informatik, Schwerpunkte Webtechnologien und Datenbanksysteme, Abschlussnote 1,8.</p><p>Bachelorarbeit zu Barrierefreiheit in Verwaltungsoberflächen.</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>Kenntnisse:</strong> TypeScript, React, Vue, Node.js, Barrierefreiheit (BITV), Tests mit Vitest, Git.</p><p><strong>Sprachen:</strong> Deutsch (Muttersprache), Englisch (C1), Spanisch (A2).</p>",
      },
    },
    honor: {
      ui: { collapsed: ["1"] },
      list: [{ ui: {}, data: { name: "AWS Certified Developer – Associate", content: "2023.05" } }],
    },
  },
  config: {
    modules: [
      { key: "user" },
      { key: "advantage" },
      { key: "work" },
      { key: "project" },
      { key: "education" },
      { key: "skill" },
      { key: "honor" },
    ],
  },
  ui: {
    ...themeUi,
    // 正文语言固定为德文
    content: { ...themeUi.content, language: "de" },
  },
};

export default resumeData;
