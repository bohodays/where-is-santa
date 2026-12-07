import { Jua } from "next/font/google";

// 웹 글꼴은 큰 숫자·제목의 주아(Jua) 하나만 받는다. 본문은 폰에 들어 있는 기본 글꼴이다(globals.css의 --font-sans).
// 본문 웹 글꼴(IBM Plex Sans KR 세 굵기, 약 190 kB)은 느린 망에서 앱 JS와 망을 나눠 써서
// 카운트다운을 1.2초 늦췄다(docs/beta-measure.md). 공유 카드 그림(서버, src/app/og)은 페이지 무게와 상관없어 Plex를 그대로 쓴다.
// 빌드 때 받아 우리 도메인에서 내보낸다(방문자가 Google에 직접 접속하지 않는다).
// 한글은 쓰인 글자 범위만 나눠 받는다. 미리 받지 않고(preload: false) 먼저 시스템 글꼴로 보여준다(swap).
// 앱(layout.tsx)과 Storybook(.storybook/preview.tsx)이 같이 쓴다.
const jua = Jua({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-jua",
});

/** <html>에 붙이는 글꼴 CSS 변수 클래스 (--font-jua) */
export const fontVariables = jua.variable;
