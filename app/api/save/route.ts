import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { datetime, diary } = await req.json();
    const scriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      return NextResponse.json(
        { status: "error", message: "NEXT_PUBLIC_APPS_SCRIPT_URL이 설정되지 않았습니다. .env.local 파일을 확인해 주세요." },
        { status: 500 }
      );
    }

    // Google Apps Script는 보안상 302 리다이렉트를 사용하므로, 
    // fetch 라이브러리가 자동으로 이를 따라가도록(redirect: 'follow') 처리해야 합니다.
    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ datetime, diary }),
    });

    // 응답 텍스트 확인 (JSON이 아닐 경우 대비)
    const resText = await response.text();
    try {
      const result = JSON.parse(resText);
      return NextResponse.json(result);
    } catch (parseError) {
      console.error("Apps Script Response is not JSON:", resText);
      return NextResponse.json(
        { status: "error", message: "Google Apps Script 응답이 JSON 형식이 아닙니다. 배포 설정을 확인해 주세요." },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Save to Google Sheets Error:", error);
    return NextResponse.json(
      { status: "error", message: error.message || "구글 시트 저장 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
