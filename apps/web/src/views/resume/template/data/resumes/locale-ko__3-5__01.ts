import { getResumeThemeTemplate } from "@/views/resume/theme";
import { xiaoyang } from "../avatar";

// 韩文（韩国）范本：按韩国企业习惯保留照片与出生日期，学历在前、经历按时间倒序，并列出资格证与自我介绍。
const themeUi = structuredClone(getResumeThemeTemplate("colorBar").item.ui);
const resumeData: any = {
  data: {
    user: {
      ui: {},
      data: {
        name: "이서준",
        position: "백엔드 개발자",
        birthday: "1995.02",
        phone: "010-2345-6789",
        email: "seojun.lee@example.kr",
        workTime: "2019.03",
        sex: "남",
        currentCity: "서울",
        avatar: xiaoyang,
      },
    },
    advantage: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p>금융과 커머스 서비스에서 6년간 백엔드 개발을 담당하며 결제·정산 API와 배치 시스템을 안정적으로 운영해 왔습니다.</p><p>장애 원인을 로그와 지표로 좁혀내고, 개선 결과를 문서로 남겨 같은 문제가 반복되지 않도록 합니다.</p>",
      },
    },
    education: {
      ui: { collapsed: ["1"] },
      list: [
        {
          ui: {},
          data: {
            name: "한양대학교",
            college: "컴퓨터소프트웨어학부",
            education: "학사",
            post: "컴퓨터소프트웨어학",
            city: "서울",
            startTime: "2013.03",
            endTime: "2019.02",
            content:
              "<p>알고리즘, 데이터베이스, 운영체제를 전공했으며 학점 3.7/4.5를 유지했습니다.</p><p>졸업 프로젝트로 주문·정산 흐름을 재현한 서버 애플리케이션을 구현했습니다.</p>",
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
            name: "(주)한빛페이",
            department: "핀테크개발팀",
            post: "백엔드 개발자",
            city: "서울",
            startTime: "2021.03",
            endTime: "현재",
            tags: ["핵심 멤버", "성능 개선"],
            content:
              "<p>결제 승인 API를 Spring Boot 기반으로 개편해 평균 응답 시간을 320ms에서 140ms로 줄였습니다.</p><p>정산 배치를 재설계해 월말 처리 시간을 약 3시간 단축했습니다.</p>",
          },
        },
        {
          ui: {},
          data: {
            name: "(주)넥스트웨이",
            department: "서버개발팀",
            post: "서버 개발",
            city: "서울",
            startTime: "2019.03",
            endTime: "2021.02",
            content:
              "<p>커머스 서비스의 상품·주문 API를 개발하고, 트래픽 증가 구간의 캐시 전략을 정리했습니다.</p><p>장애 대응 절차와 모니터링 항목을 문서화했습니다.</p>",
          },
        },
      ],
    },
    skill: {
      ui: { collapsed: ["1"] },
      data: {
        content:
          "<p><strong>기술 스택:</strong> Java, Spring Boot, MySQL, Redis, Kafka, Docker.</p><p><strong>업무 역량:</strong> API 설계, 배치 처리, 장애 분석, 코드 리뷰.</p>",
      },
    },
    honor: {
      ui: { collapsed: ["1"] },
      list: [
        { ui: {}, data: { name: "정보처리기사", content: "2018.11 취득" } },
        { ui: {}, data: { name: "SQLD", content: "2019.06 취득" } },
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
    // 正文语言固定为韩文
    content: { ...themeUi.content, language: "ko" },
  },
};

export default resumeData;
