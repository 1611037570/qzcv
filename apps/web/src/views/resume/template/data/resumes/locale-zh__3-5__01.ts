import { getResumeThemeTemplate } from "@/views/resume/theme";
import { xiaoyang } from "../avatar";

// 中文（中国大陆）范本：按国内社招习惯保留证件照、出生日期与政治面貌，先写技能与项目成果。
const themeUi = structuredClone(getResumeThemeTemplate("default").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "张亦然",
        position: "前端工程师",
        birthday: "1996.03",
        phone: "13800138000",
        email: "zhangyiran@example.com",
        workTime: "2018.07",
        sex: "男",
        political: "共青团员",
        currentCity: "上海",
        wechat: "zhang_yiran",
        avatar: xiaoyang,
      },
    },
    jobIntent: {
      ui: {},
      data: {
        position: "前端工程师",
        status: "在职看机会",
        arrivalTime: "一个月内到岗",
        city: "上海",
        salary: "30k-40k",
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>四年互联网前端经验，主导过企业级低代码平台与经营数据看板建设，熟悉从需求评审、联调到上线复盘的完整链路。</p><p>习惯用数据衡量改动效果，能把性能与体验问题拆成可执行的优化项。</p>",
      },
    },
    education: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "华东师范大学",
            college: "计算机科学与技术学院",
            education: "本科",
            mode: "全日制",
            post: "计算机科学与技术",
            city: "上海",
            startTime: "2014.09",
            endTime: "2018.06",
            content:
              "<p>主修数据结构、操作系统与软件工程，GPA 3.6/4.0。</p><p>毕业设计完成基于组件化的可视化页面搭建工具原型。</p>",
          },
        },
      ],
    },
    work: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "上海云栖网络科技有限公司",
            department: "前端架构组",
            post: "前端工程师",
            city: "上海",
            startTime: "2021.04",
            endTime: "至今",
            tags: ["核心成员", "跨部门协作"],
            content:
              "<p>负责企业级低代码搭建平台的前端架构，支撑 12 条业务线的页面配置需求。</p><p>推动构建流程与组件库升级，首屏加载时间从 3.4 秒降至 1.5 秒。</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "杭州拾光信息技术有限公司",
            department: "产品研发部",
            post: "前端开发工程师",
            city: "杭州",
            startTime: "2018.07",
            endTime: "2021.03",
            content:
              "<p>参与商家经营数据看板开发，负责图表模块与筛选交互，服务约 8000 家商户。</p><p>梳理组件复用规范，将同类页面开发工时缩短约 40%。</p>",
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
            name: "低代码页面搭建平台",
            post: "前端负责人",
            city: "上海",
            startTime: "2022.03",
            endTime: "2022.12",
            tags: ["已上线", "团队协作"],
            content:
              "<p>设计拖拽画布与物料协议，支持运营人员零代码配置活动页，上线后累计生成 260 个页面。</p><p>搭建页面渲染沙箱与埋点方案，配置错误率下降约 35%。</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>技术栈：</strong>TypeScript、Vue 3、React、Vite、Node.js，熟悉组件库与前端工程化体系。</p><p><strong>工程能力：</strong>性能优化、埋点与监控、CI 流程搭建、代码评审。</p>",
      },
    },
  },
  config: {
    modules: [
      { key: "user" },
      { key: "jobIntent" },
      { key: "advantage" },
      { key: "education" },
      { key: "work" },
      { key: "project" },
      { key: "skill" },
    ],
  },
  ui: {
    ...themeUi,
    // 正文语言固定为中文
    content: { ...themeUi.content, language: "zh" },
  },
};

export default resumeData;
