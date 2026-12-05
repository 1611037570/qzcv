import { getResumeThemeTemplate } from "@/views/resume/theme";
import { xiaoyang } from "../avatar";

// 西班牙文（西班牙）范本：常见做法是附照片但不写年龄，先写个人简介，再写经历、学历、技能与语言。
const themeUi = structuredClone(getResumeThemeTemplate("tealRail").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "Lucía Fernández",
        position: "Desarrolladora front-end",
        phone: "+34 612 345 678",
        email: "lucia.fernandez@example.es",
        workTime: "2020.03",
        city: "Madrid",
        linkedin: "https://www.linkedin.com/in/lucia-fernandez",
        avatar: xiaoyang,
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>Desarrolladora front-end con cinco años de experiencia en equipos de producto, centrada en interfaces accesibles y rendimiento web.</p><p>Acostumbrada a trabajar con diseño y negocio para priorizar lo que más impacta a las personas usuarias.</p>",
      },
    },
    work: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "Estudio Nube",
            post: "Desarrolladora front-end",
            city: "Madrid",
            startTime: "2022.02",
            endTime: "actualidad",
            content:
              "<p>Rediseño del portal de clientes en React y TypeScript: el tiempo de carga bajó de 3,5 s a 1,3 s.</p><p>Creación de una biblioteca de componentes compartida por tres equipos, con cobertura de pruebas del 65 %.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "Agencia Pixel",
            post: "Desarrolladora web",
            city: "Valencia",
            startTime: "2020.03",
            endTime: "2022.01",
            content:
              "<p>Desarrollo de webs corporativas y áreas privadas para pymes, con especial atención a la accesibilidad.</p><p>Automatización de despliegues, reduciendo a la mitad el tiempo de entrega.</p>",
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
            name: "Panel de retrasos del transporte público",
            post: "Desarrolladora principal",
            startTime: "2023.09",
            endTime: "2024.03",
            content:
              "<p>Aplicación de código abierto que muestra retrasos de 40 líneas de autobús, usada por unas 300 personas al mes.</p><p>Diseño del proceso de sincronización de datos y de la guía para contribuir.</p>",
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
            name: "Universidad Politécnica de Madrid",
            education: "Grado",
            post: "Ingeniería Informática",
            city: "Madrid",
            startTime: "2016.09",
            endTime: "2020.06",
            content:
              "<p>Grado en Ingeniería Informática, especialidad en tecnologías de la información. Nota media 8,2/10.</p><p>Trabajo de fin de grado sobre accesibilidad en aplicaciones de gestión.</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>Competencias:</strong> React, TypeScript, Vue, accesibilidad (UNE-EN 301549), pruebas con Vitest, Git.</p><p><strong>Idiomas:</strong> español (nativo), inglés (C1), francés (B1).</p>",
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
    // 正文语言固定为西班牙文
    content: { ...themeUi.content, language: "es" },
  },
};

export default resumeData;
