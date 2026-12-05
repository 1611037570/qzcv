import { getResumeThemeTemplate } from "@/views/resume/theme";
import { xiaoyang } from "../avatar";

// 俄文（俄罗斯）范本：当地简历常附照片并写明出生日期，按「опыт работы → образование → навыки → языки」组织内容。
const themeUi = structuredClone(getResumeThemeTemplate("inkSidebar").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "Дмитрий Волков",
        position: "Frontend-разработчик",
        birthday: "1994.08",
        phone: "+7 916 234-56-78",
        email: "d.volkov@example.ru",
        workTime: "2018.08",
        sex: "Мужской",
        currentCity: "Москва",
        avatar: xiaoyang,
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>Frontend-разработчик с шестью годами опыта в продуктовых командах: интерфейсы на React и TypeScript, дизайн-системы, производительность.</p><p>Довожу задачи до измеримого результата и поддерживаю документацию в актуальном состоянии.</p>",
      },
    },
    work: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "ООО «Цифровой контур»",
            department: "Департамент разработки",
            post: "Frontend-разработчик",
            city: "Москва",
            startTime: "2020.06",
            endTime: "настоящее время",
            content:
              "<p>Переработал клиентский портал на React и TypeScript: время загрузки снизилось с 4,2 до 1,7 секунды.</p><p>Собрал библиотеку компонентов для трёх команд, дублирование интерфейсного кода сократилось примерно на 30%.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "Студия «Вектор»",
            department: "Веб-направление",
            post: "Разработчик",
            city: "Москва",
            startTime: "2018.08",
            endTime: "2020.05",
            content:
              "<p>Разрабатывал корпоративные сайты и личные кабинеты для малого бизнеса, включая тесты и документацию.</p><p>Автоматизировал сборку и выкладку релизов, сроки поставки сократились почти вдвое.</p>",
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
            name: "Мониторинг задержек городского транспорта",
            post: "Ведущий разработчик",
            startTime: "2023.04",
            endTime: "2023.11",
            content:
              "<p>Открытый проект визуализации задержек 35 маршрутов, которым ежемесячно пользуются около 250 человек.</p><p>Отвечал за конвейер данных, тесты и руководство для участников.</p>",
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
            name: "МГТУ им. Н. Э. Баумана",
            education: "Бакалавр",
            post: "Программное обеспечение ЭВМ",
            city: "Москва",
            startTime: "2014.09",
            endTime: "2018.06",
            content:
              "<p>Бакалавриат по направлению «Программное обеспечение ЭВМ», средний балл 4,6/5.</p><p>Дипломная работа посвящена доступности интерфейсов корпоративных систем.</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>Навыки:</strong> React, TypeScript, Vue, Node.js, Vite, Jest, Git.</p><p><strong>Языки:</strong> русский (родной), английский (C1), немецкий (A2).</p>",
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
    // 正文语言固定为俄文
    content: { ...themeUi.content, language: "ru" },
  },
};

export default resumeData;
