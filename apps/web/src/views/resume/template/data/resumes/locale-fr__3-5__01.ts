import { getResumeThemeTemplate } from "@/views/resume/theme";

// 法文（法国）范本：不写照片、年龄与婚姻状况，按法国习惯先写职业简介，再写经历、学历、技能与语言。
const themeUi = structuredClone(getResumeThemeTemplate("monoEditorial").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "Camille Dubois",
        position: "Développeuse front-end",
        phone: "+33 6 12 34 56 78",
        email: "camille.dubois@example.fr",
        workTime: "2020.06",
        city: "Paris",
        linkedin: "https://www.linkedin.com/in/camille-dubois",
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>Développeuse front-end avec cinq ans d'expérience en équipe produit, spécialisée dans les interfaces React et les systèmes de design.</p><p>J'aime travailler au plus près des utilisateurs et mesurer l'impact de chaque évolution avant de la généraliser.</p>",
      },
    },
    work: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "Atelier Numérique",
            post: "Développeuse front-end",
            city: "Paris",
            startTime: "2022.01",
            endTime: "aujourd'hui",
            content:
              "<p>Refonte du portail client en React et TypeScript : temps de chargement réduit de 3,8 s à 1,4 s.</p><p>Mise en place d'un système de design partagé par trois équipes, avec une couverture de tests portée à 70 %.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "Studio Lumen",
            post: "Développeuse web",
            city: "Lyon",
            startTime: "2020.06",
            endTime: "2021.12",
            content:
              "<p>Développement de sites vitrines et d'espaces clients pour des PME, avec un focus sur l'accessibilité.</p><p>Automatisation des mises en production, divisant par deux le temps de livraison.</p>",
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
            name: "Observatoire des délais de transport",
            post: "Développeuse principale",
            startTime: "2023.09",
            endTime: "2024.03",
            content:
              "<p>Application open source qui visualise les retards de 40 lignes de bus, utilisée par environ 300 personnes chaque mois.</p><p>Conception du pipeline de données et rédaction du guide de contribution.</p>",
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
            name: "Université Paris-Saclay",
            education: "Master",
            post: "Informatique",
            city: "Orsay",
            startTime: "2018.09",
            endTime: "2020.06",
            content:
              "<p>Master informatique, parcours interaction humain-machine. Mention bien.</p><p>Mémoire sur l'accessibilité des interfaces de gestion de données.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "Université de Lyon",
            education: "Licence",
            post: "MIAGE",
            city: "Lyon",
            startTime: "2015.09",
            endTime: "2018.06",
            content: "<p>Licence MIAGE : informatique appliquée à la gestion, stage de fin d'études en agence web.</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>Compétences techniques :</strong> React, TypeScript, Next.js, tests Jest, accessibilité RGAA, Git.</p><p><strong>Langues :</strong> français (langue maternelle), anglais (C1), allemand (B1).</p>",
      },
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
    ],
  },
  ui: {
    ...themeUi,
    // 正文语言固定为法文
    content: { ...themeUi.content, language: "fr" },
  },
};

export default resumeData;
