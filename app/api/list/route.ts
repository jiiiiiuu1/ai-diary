import { NextResponse } from "next/server";

export async function GET() {
  try {
    const scriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      return NextResponse.json(
        { status: "error", message: "NEXT_PUBLIC_APPS_SCRIPT_URL이 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    // Google Apps Script의 doGet을 호출
    const response = await fetch(scriptUrl, {
      method: "GET",
      cache: "no-store", // 실시간 조회를 위해 캐시 비활성화
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Fetch Diaries Error:", error);
    return NextResponse.json(
      { status: "error", message: error.message || "목록을 불러오는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
