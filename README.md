# 📔 AI 일기 감성 분석 (AI Diary Sentiment Analysis)

인공지능(Google Gemini)을 활용하여 하루의 일기를 분석하고 감정 상태를 진단해 주는 스마트 다이어리 서비스입니다. 분석된 일기는 구글 시트(Google Sheets)에 자동으로 기록됩니다.

## ✨ 주요 기능

*   **AI 감성 분석**: Google Gemini 1.5 Flash 모델을 사용하여 일기의 감정(행복, 슬픔, 분노, 놀람, 평온)을 분석하고 따뜻한 격려 메시지를 제공합니다.
*   **구글 시트 연동**: 분석이 완료되면 일기 내용과 작성 시간이 구글 시트에 자동으로 저장됩니다.
*   **일기 목록 열람**: 과거에 작성했던 일기들을 모달 창을 통해 최신순으로 확인할 수 있습니다.
*   **기록 불러오기**: 목록에서 과거 일기를 선택하면 메인 화면의 작성 영역으로 내용을 다시 불러올 수 있습니다.
*   **프리미엄 UI/UX**: `Tailwind CSS`와 `Framer Motion`을 활용한 세련된 디자인과 부드러운 애니메이션을 제공합니다.

## 🛠 기술 스택

*   **Frontend**: Next.js (App Router), React, Tailwind CSS, Framer Motion, Lucide React
*   **Backend**: Next.js API Routes (Edge Runtime)
*   **AI**: Vercel AI SDK, Google Gemini 1.5 Flash
*   **Database**: Google Sheets (via Google Apps Script)

## 🚀 시작하기

### 1. 환경 변수 설정
`.env.local` 파일을 생성하고 다음 항목을 입력하세요:

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_APPS_SCRIPT_URL=your_google_apps_script_url
```

### 2. Google Apps Script 설정
구글 시트의 **[확장 프로그램] > [Apps Script]** 에 아래 코드를 배포하세요:

```javascript
function doPost(e) {
  const ss = SpreadsheetApp.openById("YOUR_SHEET_ID");
  const sheet = ss.getSheets()[0];
  const data = JSON.parse(e.postData.contents);
  sheet.appendRow([data.datetime, data.diary]);
  return ContentService.createTextOutput(JSON.stringify({ "status": "success" })).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const ss = SpreadsheetApp.openById("YOUR_SHEET_ID");
  const sheet = ss.getSheets()[0];
  const values = sheet.getDataRange().getValues();
  const diaries = values.slice(1).map(v => ({ datetime: v[0], diary: v[1] })).reverse();
  return ContentService.createTextOutput(JSON.stringify(diaries)).setMimeType(ContentService.MimeType.JSON);
}
```
*배포 시 '액세스 권한'을 **[모든 사용자(Anyone)]** 로 설정해야 합니다.*

### 3. 개발 서버 실행
```bash
npm install
npm run dev
```

## 📄 라이선스
MIT License
