import { getResumeThemeTemplate } from "@/views/resume/theme";
import { xiaoyang } from "../avatar";

// 日文（日本）范本：按日式履歴書习惯保留照片与出生日期，学歴・職歴按年月顺序排列，并附資格と自己PR。
const themeUi = structuredClone(getResumeThemeTemplate("frameProfile").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "佐藤 健太",
        position: "Webエンジニア",
        birthday: "1994.05",
        phone: "090-1234-5678",
        email: "k.sato@example.jp",
        workTime: "2017.04",
        sex: "男性",
        currentCity: "東京都",
        avatar: xiaoyang,
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>業務系Webシステムの開発を7年間担当し、要件整理からリリース後の運用改善まで一貫して対応してきました。</p><p>フロントエンドを軸にAPI設計やCI整備にも踏み込み、チーム全体の開発速度を上げることを得意としています。</p>",
      },
    },
    education: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "早稲田大学",
            college: "理工学部",
            education: "学士",
            post: "情報理工学科",
            city: "東京都",
            startTime: "2013.04",
            endTime: "2017.03",
            content:
              "<p>情報理工学科にて、アルゴリズム・データベース・Web工学を履修。</p><p>卒業研究では、業務画面の操作ログを用いた改善提案手法を検討しました。</p>",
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
            name: "株式会社ブルースカイ",
            department: "デジタルソリューション事業部",
            post: "Webエンジニア",
            city: "東京都",
            startTime: "2020.04",
            endTime: "現在",
            content:
              "<p>社内業務システムの画面開発を担当し、TypeScriptとReactを用いて12画面の刷新を完了しました。</p><p>CIパイプラインを整備し、リリース作業の所要時間を約40%短縮しました。</p>",
            tags: ["チーム開発", "業務システム"],
          },
        },
        {
          ui: {},
          data: {
            name: "株式会社ネクストシステム",
            department: "システム開発部",
            post: "ITエンジニア",
            city: "東京都",
            startTime: "2017.04",
            endTime: "2020.03",
            content:
              "<p>受託案件のWebアプリケーション開発に従事し、画面実装とテスト設計を担当しました。</p><p>保守手順書を整備し、引き継ぎ後の問い合わせ対応時間を短縮しました。</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>言語・フレームワーク：</strong>TypeScript、React、Vue、Node.js、Java。</p><p><strong>業務知識：</strong>要件定義、テスト設計、保守運用、アクセシビリティ対応。</p>",
      },
    },
    honor: {
      ui: { collapsed: ["1"] },
      list: [
        { ui: {}, data: { name: "基本情報技術者試験", content: "2016.11 合格" } },
        { ui: {}, data: { name: "TOEIC L&R 850点", content: "2019.05 取得" } },
      ],
    },
  },
  config: {
    modules: [
      { key: "user" },
      { key: "advantage" },
      { key: "education" },
      { key: "work" },
      { key: "skill" },
      { key: "honor" },
    ],
  },
  ui: {
    ...themeUi,
    // 正文语言固定为日文
    content: { ...themeUi.content, language: "ja" },
  },
};

export default resumeData;
