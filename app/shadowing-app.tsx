"use client";

import { useRef, useState } from "react";
import { audioLibrary } from "./audio-library.generated";

type Track = { file: string; src: string; order: number };
type Segment = { id: string; complete: Track | null; tracks: Track[] };
type Lesson = { id: string; segments: Segment[] };
type Tab = "conversation" | "role";

const library = audioLibrary as unknown as {
  counts: { conversation: number; role: number; total: number };
  conversation: Lesson[];
  role: Lesson[];
};

function lessonName(id: string) {
  return id === "00" ? "導入／說明" : `第 ${id} 課`;
}

function segmentName(id: string) {
  return id === "00" ? "導入" : `第 ${id} 段`;
}

export default function ShadowingApp() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tab, setTab] = useState<Tab>("conversation");
  const [openLesson, setOpenLesson] = useState<string | null>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const lessons = library[tab];

  function stopAudio() {
    audioRef.current?.pause();
    setActiveSrc(null);
    setIsPlaying(false);
    setAudioError(null);
    setCurrentTime(0);
    setDuration(0);
  }

  function rewindFiveSeconds() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, audio.currentTime - 5);
    setCurrentTime(audio.currentTime);
  }

  function seekTo(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60);
    return `${minutes}:${remainder.toString().padStart(2, "0")}`;
  }

  function switchTab(next: Tab) {
    if (next === tab) return;
    stopAudio();
    setTab(next);
    setOpenLesson(null);
  }

  async function toggleTrack(track: Track) {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(null);

    try {
      if (activeSrc === track.src) {
        if (audio.paused) await audio.play();
        else audio.pause();
        return;
      }
      audio.pause();
      audio.src = track.src;
      setActiveSrc(track.src);
      await audio.play();
    } catch {
      setIsPlaying(false);
      setAudioError(`無法播放 ${track.file}`);
    }
  }

  function renderTrack(track: Track, label: string, kind: "complete" | "sequence") {
    const active = activeSrc === track.src;
    return (
      <button
        key={`${kind}-${track.src}`}
        className={`track ${kind} ${active ? "active-track" : ""}`}
        onClick={() => void toggleTrack(track)}
        aria-label={`${active && isPlaying ? "暫停" : "播放"}${label}：${track.file}`}
      >
        <span className="play" aria-hidden="true">{active && isPlaying ? "Ⅱ" : "▶"}</span>
        <span className="track-copy"><b>{label}</b><small>{track.file}</small></span>
        <span className="listen">{active && isPlaying ? "播放中" : active ? "已暫停" : "播放"}</span>
      </button>
    );
  }

  return (
    <main>
      {/* 練習素材目前只有音檔，尚無可對應的字幕檔。 */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => { setIsPlaying(false); setActiveSrc(null); setCurrentTime(0); setDuration(0); }}
        onError={() => setAudioError("音檔載入失敗，請確認 files 資料夾仍在專案中。")}
      />

      <header className="hero">
        <div className="brand"><span className="brand-mark">影</span><span>日語影子跟讀</span></div>
        <div className="hero-copy">
          <p className="eyebrow">SHADOWING PRACTICE</p>
          <h1>跟著聲音，<br /><em>說出自然日語。</em></h1>
          <p className="intro">按課程練習完整會話，再依順序逐段跟讀。一次專注一課，讓耳朵與口說同步前進。</p>
        </div>
        <div className="stats">
          <span><b>{library.conversation.length}</b> 課程</span>
          <span><b>{library.counts.total}</b> 音檔</span>
          <span><b>2</b> 練習模式</span>
        </div>
      </header>

      <section className="library" aria-label="練習音檔庫">
        <nav className="tabs" aria-label="練習模式">
          <button className={tab === "conversation" ? "active" : ""} onClick={() => switchTab("conversation")} aria-pressed={tab === "conversation"}>
            會話演練 <small>{library.counts.conversation}</small>
          </button>
          <button className={tab === "role" ? "active" : ""} onClick={() => switchTab("role")} aria-pressed={tab === "role"}>
            角色演練 <small>{library.counts.role}</small>
          </button>
        </nav>

        <div className="section-heading">
          <div><p className="eyebrow">LESSON LIBRARY</p><h2>{tab === "role" ? "角色演練" : "會話演練"}</h2></div>
          <p>點選一課展開練習內容</p>
        </div>

        {audioError && <p className="audio-error" role="alert">{audioError}</p>}

        {activeSrc && (
          <div className="playback-controls" aria-label="播放控制">
            <button type="button" className="rewind" onClick={rewindFiveSeconds} aria-label="倒退 5 秒">
              <span aria-hidden="true">↶</span> 5 秒
            </button>
            <span className="time">{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration || 0)}
              onChange={(event) => seekTo(Number(event.currentTarget.value))}
              aria-label="播放進度"
              aria-valuetext={`${formatTime(currentTime)}，共 ${formatTime(duration)}`}
              disabled={!duration}
              style={{ "--progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as React.CSSProperties}
            />
            <span className="time">{formatTime(duration)}</span>
          </div>
        )}

        <div className="lesson-grid">
          {lessons.map((lesson) => {
            const isOpen = openLesson === lesson.id;
            return (
              <article className={`lesson-card ${isOpen ? "open" : ""}`} key={lesson.id}>
                <button
                  className="lesson-title"
                  aria-expanded={isOpen}
                  onClick={() => { stopAudio(); setOpenLesson(isOpen ? null : lesson.id); }}
                >
                  <span className="lesson-number">{lesson.id}</span>
                  <span><b>{lessonName(lesson.id)}</b><small>{lesson.segments.length} 個練習段落</small></span>
                  <span className="chevron" aria-hidden="true">⌄</span>
                </button>

                {isOpen && (
                  <div className="segments">
                    {lesson.segments.map((segment) => (
                      <section className="segment" key={segment.id}>
                        <div className="segment-title">
                          <span>{segment.id}</span>
                          <div>
                            <b>{segmentName(segment.id)}</b>
                            <small>{tab === "role" ? `${segment.complete ? "完整會話＋" : ""}${segment.tracks.length} 個跟讀片段` : "完整會話"}</small>
                          </div>
                        </div>
                        <div className="track-list">
                          {tab === "role" && segment.complete && renderTrack(segment.complete, "完整會話", "complete")}
                          {segment.tracks.map((track) => renderTrack(track, tab === "role" ? `會話 ${track.order}` : "播放會話", "sequence"))}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <footer><span>影 SHADOWING</span><p>每天一點，讓日語成為自然反應。</p></footer>
    </main>
  );
}
