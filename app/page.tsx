"use client";

import { useState, useEffect } from "react";
import { Sparkles, BookText, Save, X, Calendar, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const EMOTIONS = [
  { id: "happy", emoji: "😊", label: "행복" },
  { id: "sad", emoji: "😢", label: "슬픔" },
  { id: "angry", emoji: "😠", label: "분노" },
  { id: "surprised", emoji: "😲", label: "놀람" },
  { id: "calm", emoji: "😌", label: "편안" },
];

export default function Home() {
  const [diary, setDiary] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ emotion: string; text: string } | null>(null);

  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showList, setShowList] = useState(false);
  const [diaries, setDiaries] = useState<{ datetime: string; diary: string }[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [dateTime, setDateTime] = useState({ date: "", day: "", time: "" });

  const handleAnalyze = async () => {
    if (!diary.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diary }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "분석에 실패했습니다.");
      }

      const data = await response.json();
      setResult(data);
      
      // 자동 분석 완료 후 구글 시트에 자동 저장 수행
      handleSave(true);
    } catch (error: any) {
      console.error(error);
      alert(error.message || "AI 분석 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async (isSilent = false) => {
    if (!diary.trim()) return;

    setIsSaving(true);
    try {
      const now = new Date();
      // YYYY-MM-DD HH:mm:ss 형식으로 날짜 생성
      const formattedDateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          datetime: formattedDateTime,
          diary: diary 
        }),
      });

      const data = await response.json();
      if (data.status === "success") {
        if (!isSilent) alert("구글 시트에 성공적으로 저장되었습니다!");
      } else {
        throw new Error(data.message || "저장에 실패했습니다.");
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message || "저장 중 오류가 발생했습니다. .env.local 설정 혹은 앱스스크립트 배포 상태를 확인해 주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  const fetchDiaries = async () => {
    setIsLoadingList(true);
    try {
      const response = await fetch("/api/list");
      const data = await response.json();
      if (Array.isArray(data)) {
        setDiaries(data);
        setShowList(true);
      } else {
        throw new Error(data.message || "목록을 불러오지 못했습니다.");
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleSelectEntry = (entry: { datetime: string; diary: string }) => {
    // 1. 일기 내용 로드
    setDiary(entry.diary);
    
    // 2. 날짜 및 시간 영역 업데이트
    const dateObj = new Date(entry.datetime);
    setDateTime({
      date: `${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`,
      day: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"][dateObj.getDay()],
      time: dateObj.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: true }),
    });
    
    // 3. 모달 닫기 및 이전 분석 결과 초기화
    setShowList(false);
    setResult(null);
  };

  useEffect(() => {
    setMounted(true);
    const now = new Date();
    setDateTime({
      date: `${now.getMonth() + 1}월 ${now.getDate()}일`,
      day: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"][now.getDay()],
      time: now.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: true }),
    });
  }, []);

  if (!mounted) return null;

  const { date: formattedDate, day: dayOfWeek, time: formattedTime } = dateTime;

  return (
    <div className="min-h-screen bg-[#F4F7FA] font-sans text-[#1A1C1E]">
      <div className="mx-auto max-w-2xl px-6 py-12">
        {/* Header Section */}
        <header className="mb-10 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-[#2D3139]">{formattedDate}</h1>
            <p className="mt-1 text-sm font-medium text-[#6B7280]">
              {dayOfWeek} • {formattedTime}
            </p>
          </div>
          <div className="flex flex-col items-end gap-6">
            <button 
              onClick={fetchDiaries}
              disabled={isLoadingList}
              className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#4B5563] shadow-sm transition-all hover:bg-gray-50 active:scale-95 disabled:opacity-50"
            >
              <BookText size={16} />
              {isLoadingList ? "로딩 중..." : "일기 목록"}
            </button>
            <h2 className="text-xl font-bold text-[#2D3139]">오늘의 일기 회고</h2>
          </div>
        </header>

        {/* Content Section */}
        <main className="space-y-6">


          {/* Diary Input Area */}
          <div className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-black/5">
            <textarea
              className="h-64 w-full resize-none border-none bg-transparent p-0 text-lg leading-relaxed text-[#4B5563] placeholder:text-[#BEC4CD] focus:outline-none focus:ring-0"
              placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
              value={diary}
              onChange={(e) => setDiary(e.target.value)}
            />
            
            <div className="mt-4 flex justify-end">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !diary.trim()}
                className={`flex items-center gap-2 rounded-2xl px-6 py-3 font-bold text-white transition-all active:scale-95 ${
                  isAnalyzing || !diary.trim()
                    ? "bg-gray-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] shadow-[0_4px_15px_rgba(124,58,237,0.3)] hover:opacity-90"
                }`}
              >
                {isAnalyzing ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    <Sparkles size={20} />
                  </motion.div>
                ) : (
                  <Sparkles size={20} />
                )}
                <span>AI 분석하기</span>
              </button>
            </div>
          </div>

          {/* Sentiment Emoji Area */}
          <div className="flex justify-between rounded-3xl bg-[#F0F4F8] p-4">
            {EMOTIONS.map((emotion) => (
              <motion.div
                key={emotion.id}
                initial={false}
                animate={{
                  scale: result?.emotion === emotion.id ? 1.25 : 1,
                  filter: result?.emotion === emotion.id ? "grayscale(0%)" : "grayscale(100%)",
                  opacity: result?.emotion && result.emotion !== emotion.id ? 0.4 : 1,
                }}
                className={`flex h-16 w-16 cursor-default items-center justify-center rounded-full transition-shadow ${
                  result?.emotion === emotion.id ? "bg-white shadow-lg" : "bg-transparent"
                }`}
              >
                <span className="text-3xl">{emotion.emoji}</span>
              </motion.div>
            ))}
          </div>

          {/* AI Analysis Result Area */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="overflow-hidden rounded-3xl bg-[#E0E7FF] p-8 border-l-4 border-[#7C3AED]"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-[#4338CA]">AI 일기 감성 분석 결과</h3>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(result.text);
                      alert("분석 결과가 복사되었습니다!");
                    }}
                    className="text-sm font-medium text-[#4338CA] hover:underline"
                  >
                    복사하기
                  </button>
                </div>
                <p className="text-lg leading-relaxed text-[#3730A3]">
                  {result.text}
                </p>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => handleSave()}
                    disabled={isSaving}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white transition-all active:scale-95 ${
                      isSaving
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-[#4338CA] hover:bg-[#3730A3] shadow-md"
                    }`}
                  >
                    {isSaving ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                      >
                        <Save size={16} />
                      </motion.div>
                    ) : (
                      <Save size={16} />
                    )}
                    <span>구글 시트에 기록하기</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Diary List Modal */}
      <AnimatePresence>
        {showList && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowList(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-xl overflow-hidden rounded-[32px] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-gray-100 p-6 px-8">
                <h3 className="text-xl font-bold text-[#2D3139]">기록된 일기 목록</h3>
                <button
                  onClick={() => setShowList(false)}
                  className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4 px-8 pb-8 custom-scrollbar">
                {diaries.length === 0 ? (
                  <div className="py-20 text-center text-gray-400">
                    <BookText className="mx-auto mb-3 opacity-20" size={48} />
                    <p>아직 기록된 일기가 없습니다.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {diaries.map((entry, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => handleSelectEntry(entry)}
                        className="group relative cursor-pointer rounded-2xl bg-[#F9FAFB] p-5 transition-all hover:bg-white hover:shadow-lg hover:ring-2 hover:ring-[#7C3AED]/20 ring-1 ring-gray-100"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-3 text-sm font-semibold text-[#7C3AED]">
                            <div className="flex items-center gap-1">
                              <Calendar size={14} />
                              <span>{new Date(entry.datetime).toLocaleDateString("ko-KR", { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                            <div className="flex items-center gap-1 opacity-60">
                              <Clock size={14} />
                              <span>{new Date(entry.datetime).toLocaleTimeString("ko-KR", { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                          <div className="opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="text-xs font-bold text-[#7C3AED]">불러오기 →</span>
                          </div>
                        </div>
                        <p className="line-clamp-3 whitespace-pre-wrap leading-relaxed text-[#4B5563] text-sm">
                          {entry.diary}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E7EB;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #D1D5DB;
        }
      `}</style>
    </div>
  );
}
