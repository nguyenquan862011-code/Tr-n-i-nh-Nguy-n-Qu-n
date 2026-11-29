import React, { useEffect, useState, useRef, useMemo } from "react";
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Music,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  ListMusic,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  X,
  Sliders,
  Search,
  Filter,
  RotateCcw,
  Upload,
  Trash2,
} from "lucide-react";
import { audioManager, getDefaultAudioState, type AudioState } from "@/lib/audio-manager";
import type { AudioLicenseType } from "@/lib/config";

interface AudioControllerProps {
  className?: string;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function AudioController({ className = "" }: AudioControllerProps) {
  const [audioState, setAudioState] = useState<AudioState>(getDefaultAudioState);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"controls" | "playlist" | "licenses">("controls");

  // Filter and search states
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "unavailable">("all");
  const [licenseFilter, setLicenseFilter] = useState<"all" | AudioLicenseType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    void audioManager.hydrateCustomTracks();

    const unsubscribe = audioManager.subscribe((state) => {
      setAudioState(state);
    });

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowPlayerModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      unsubscribe();
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const added = await audioManager.addCustomTrack(file);
    if (added) {
      setUploadStatus(`Đã tải lên: ${added.title}`);
      setActiveTab("controls");
      setTimeout(() => setUploadStatus(null), 4000);
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    audioManager.toggle();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    audioManager.setVolume(newVol);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    audioManager.seek(targetTime);
  };

  const resetFilters = () => {
    setStatusFilter("all");
    setLicenseFilter("all");
    setSearchQuery("");
  };

  const isPlaying = audioState.isPlaying;
  const volumePercent = Math.round(audioState.volume * 100);

  const availableTracks = useMemo(
    () => audioState.playlist.filter((t) => t.isAvailable && Boolean(t.src)),
    [audioState.playlist],
  );
  const unverifiedTracks = useMemo(
    () => audioState.playlist.filter((t) => !t.isAvailable),
    [audioState.playlist],
  );

  const ccBy4Count = useMemo(
    () => audioState.playlist.filter((t) => t.licenseType === "cc-by-4.0").length,
    [audioState.playlist],
  );
  const ccByCount = useMemo(
    () => audioState.playlist.filter((t) => t.licenseType === "cc-by-3.0").length,
    [audioState.playlist],
  );
  const publicDomainCount = useMemo(
    () => audioState.playlist.filter((t) => t.licenseType === "public-domain").length,
    [audioState.playlist],
  );
  const unverifiedCount = useMemo(
    () => audioState.playlist.filter((t) => t.licenseType === "unverified").length,
    [audioState.playlist],
  );

  const filteredTracks = useMemo(() => {
    return audioManager.filterTracks({
      playlist: audioState.playlist,
      status: statusFilter,
      license: licenseFilter,
      search: searchQuery,
    });
  }, [audioState.playlist, statusFilter, licenseFilter, searchQuery]);

  const isFiltered =
    statusFilter !== "all" || licenseFilter !== "all" || searchQuery.trim().length > 0;

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      {/* Compact Main Audio Pill */}
      <div
        className={`flex items-center gap-1.5 rounded-full border border-[#384180] bg-gradient-to-r from-[#181F4A] to-[#282F6B] px-2.5 py-1 text-xs text-[#EDEBF8] transition-all duration-200 hover:border-[#7D65F6]/70 ${
          isPlaying ? "ring-1 ring-[#7D65F6]/65 shadow-sm" : ""
        }`}
      >
        <button
          type="button"
          onClick={handleToggle}
          className="flex items-center gap-1.5 focus-visible:outline-none cursor-pointer"
          title={
            isPlaying
              ? `Tạm dừng: ${audioState.currentTrack.title}`
              : `Phát nhạc: ${audioState.currentTrack.title}`
          }
          aria-label={isPlaying ? "Tạm dừng nhạc nền" : "Bật nhạc nền"}
        >
          {isPlaying ? (
            <div
              className="flex items-end gap-0.5 h-3.5 w-3.5 pb-0.5 justify-center"
              aria-hidden="true"
            >
              <span className="w-0.5 bg-[#C6BCFF] animate-[pulse_0.8s_ease-in-out_infinite] h-3" />
              <span className="w-0.5 bg-[#7D65F6] animate-[pulse_0.6s_ease-in-out_infinite_0.2s] h-2" />
              <span className="w-0.5 bg-[#4CE0B3] animate-[pulse_1s_ease-in-out_infinite_0.4s] h-3.5" />
            </div>
          ) : (
            <Play className="size-3 text-[#EDEBF8]/80 fill-current" />
          )}

          <span className="max-w-[120px] truncate font-medium text-[11px] text-[#EDEBF8]">
            {audioState.currentTrack.title}
          </span>
        </button>

        {/* Status indicator tag */}
        <span
          className={`px-1.5 py-0.2 text-[9px] font-mono rounded ${
            audioState.currentTrack.isCustom
              ? "text-[#C6BCFF] bg-[#5B3FE0]/45"
              : audioState.currentTrack.isAvailable
                ? "text-[#4CE0B3] bg-[#169E7B]/25"
                : "text-amber-300 bg-amber-900/40"
          }`}
        >
          {audioState.currentTrack.isCustom
            ? "Cá nhân"
            : audioState.currentTrack.isAvailable
              ? "CC/PD"
              : "Chờ tệp"}
        </span>

        {/* Quick Mute Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            audioManager.toggleMute();
          }}
          className="text-[#B7B4D8] hover:text-white transition-colors"
          title={audioState.isMuted ? "Bật tiếng" : "Tắt tiếng"}
          aria-label="Tắt hoặc bật tiếng nhanh"
        >
          {audioState.isMuted || audioState.volume === 0 ? (
            <VolumeX className="size-3 text-red-400" />
          ) : (
            <Volume2 className="size-3 text-[#4CE0B3]" />
          )}
        </button>

        {/* Expand / Settings Button */}
        <button
          type="button"
          onClick={() => setShowPlayerModal(!showPlayerModal)}
          className="ml-0.5 flex size-5 items-center justify-center rounded-full text-[#B7B4D8] hover:bg-white/10 hover:text-white transition-colors"
          title="Mở Studio âm thanh & Bộ lọc Playlist"
          aria-label="Mở Studio âm thanh và bộ lọc playlist"
        >
          <Sliders className="size-3 text-[#C6BCFF]" />
        </button>
      </div>

      {/* Autoplay blocked banner notice */}
      {audioState.autoplayBlocked && (
        <div className="absolute top-full mt-1.5 right-0 z-50 w-64 rounded-xl bg-card border border-amber-500/40 p-2.5 text-xs text-foreground shadow-xl backdrop-blur-md">
          <div className="flex items-start gap-1.5">
            <AlertCircle className="size-4 shrink-0 text-amber-500 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-foreground">Âm thanh chưa tự phát</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Chính sách trình duyệt yêu cầu tương tác. Nhấn nút bên dưới để bật nhạc nền.
              </p>
              <button
                type="button"
                onClick={() => audioManager.play()}
                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#5B3FE0] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#7055F0] transition-colors"
              >
                <Play className="size-2.5 fill-current" />
                <span>Bật âm thanh ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input for custom user audio upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
        onChange={handleFileUpload}
        className="hidden"
        aria-label="Tải tệp nhạc từ máy lên"
      />

      {/* EXPANDED POPUP STUDIO & PLAYLIST DIALOG */}
      {showPlayerModal && (
        <div className="absolute right-0 top-full mt-2 z-50 w-96 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#121636]/98 border border-[#2E356B] p-3.5 shadow-2xl backdrop-blur-xl text-[#EDEBF8] transition-all">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-white/12">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-[#5B3FE0]/25 border border-[#7D65F6]/40 text-[#C6BCFF]">
                <Music className="size-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-white tracking-wide">
                  Trường THPT Tam Giang · Audio Studio
                </h3>
                <p className="text-[10px] text-[#B7B4D8]">Nhạc mở & tải tệp nhạc cá nhân của bạn</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg bg-[#5B3FE0]/25 border border-[#7D65F6]/40 px-2 py-1 text-[10px] font-medium text-[#C6BCFF] hover:bg-[#5B3FE0] hover:text-white transition-colors"
                title="Đưa tệp nhạc từ máy lên phát ngay"
              >
                <Upload className="size-3" />
                <span>Tải nhạc lên</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPlayerModal(false)}
                className="flex size-7 items-center justify-center rounded-lg text-[#B7B4D8] hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Đóng"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {uploadStatus && (
            <div className="mt-2 rounded-lg border border-[#22B88D]/40 bg-[#169E7B]/20 px-2.5 py-1.5 text-[11px] text-[#4CE0B3] flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 shrink-0" />
              <span className="truncate">{uploadStatus}</span>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 mt-2.5 bg-[#0D102A] p-1 rounded-lg border border-[#2E356B] text-[11px]">
            <button
              type="button"
              onClick={() => setActiveTab("controls")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 rounded-md font-medium transition-colors ${
                activeTab === "controls"
                  ? "bg-[#5B3FE0] text-white shadow-sm"
                  : "text-[#B7B4D8] hover:text-white"
              }`}
            >
              <Sliders className="size-3" />
              <span>Phát nhạc</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("playlist")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 rounded-md font-medium transition-colors ${
                activeTab === "playlist"
                  ? "bg-[#5B3FE0] text-white shadow-sm"
                  : "text-[#B7B4D8] hover:text-white"
              }`}
            >
              <ListMusic className="size-3" />
              <span>
                Playlist ({availableTracks.length}/{audioState.playlist.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("licenses")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 rounded-md font-medium transition-colors ${
                activeTab === "licenses"
                  ? "bg-[#5B3FE0] text-white shadow-sm"
                  : "text-[#B7B4D8] hover:text-white"
              }`}
            >
              <ShieldCheck className="size-3" />
              <span>Bản quyền</span>
            </button>
          </div>

          {/* TAB 1: CONTROLS */}
          {activeTab === "controls" && (
            <div className="mt-3">
              {/* Current Track Banner */}
              <div className="rounded-xl bg-[#1B214D]/85 border border-[#2E356B] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[#5B3FE0]/30 px-1.5 py-0.5 text-[9px] font-mono text-[#C6BCFF] border border-[#7D65F6]/40">
                        {audioState.currentTrack.genre}
                      </span>
                      <span className="rounded bg-[#121636] px-1.5 py-0.5 text-[9px] font-mono text-[#4CE0B3] border border-[#2E356B]">
                        {audioState.currentTrack.license}
                      </span>
                    </div>

                    <h4 className="mt-1.5 text-sm font-semibold text-white truncate">
                      {audioState.currentTrack.title}
                    </h4>

                    <p className="text-[11px] text-[#B7B4D8] truncate mt-0.5">
                      {audioState.currentTrack.composer
                        ? `${audioState.currentTrack.composer} • `
                        : ""}
                      {audioState.currentTrack.artist}
                    </p>
                  </div>

                  {audioState.currentTrack.isAvailable && audioState.currentTrack.src ? (
                    <span className="flex items-center gap-1 text-[10px] font-medium text-[#4CE0B3] shrink-0 bg-[#169E7B]/25 px-1.5 py-0.5 rounded border border-[#22B88D]/35">
                      <CheckCircle2 className="size-3" />
                      Có tệp hợp lệ
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-medium text-amber-300 shrink-0 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">
                      <AlertCircle className="size-3" />
                      Chưa có tệp
                    </span>
                  )}
                </div>

                {/* Source & Attribution Link */}
                <div className="mt-2 pt-2 border-t border-[#2E356B]/70 flex items-center justify-between text-[10px] text-[#B7B4D8]">
                  <span>Nguồn: {audioState.currentTrack.sourceName}</span>
                  {audioState.currentTrack.sourceUrl && (
                    <a
                      href={audioState.currentTrack.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#A794FF] hover:text-[#C6BCFF] hover:underline"
                    >
                      <span>Xem nguồn</span>
                      <ExternalLink className="size-2.5" />
                    </a>
                  )}
                </div>

                {/* Attribution Text if required */}
                {audioState.currentTrack.attribution && (
                  <p className="mt-1.5 text-[9px] font-mono text-[#B7B4D8]/90 bg-[#121636]/80 rounded p-1.5 border border-[#2E356B] leading-relaxed">
                    {audioState.currentTrack.attribution}
                  </p>
                )}

                {/* Track Notice (if unverified or fallback) */}
                {audioState.trackNotice && (
                  <p className="mt-2 text-[10px] text-amber-300/90 bg-amber-500/10 rounded px-2 py-1.5 border border-amber-500/20 leading-snug">
                    {audioState.trackNotice}
                  </p>
                )}

                {/* Progress Bar & Timestamps */}
                <div className="mt-3">
                  <div className="relative flex items-center">
                    <input
                      type="range"
                      min="0"
                      max={audioState.duration || 100}
                      step="1"
                      value={audioState.currentTime}
                      onChange={handleProgressChange}
                      className="w-full accent-[#7D65F6] cursor-pointer h-1.5 bg-[#0D102A] rounded-lg"
                      aria-label="Thanh thời gian"
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-[#B7B4D8]">
                    <span>{formatTime(audioState.currentTime)}</span>
                    <span>{formatTime(audioState.duration)}</span>
                  </div>
                </div>

                {/* Player Controls (Shuffle, Prev, Play/Pause, Next, Repeat) */}
                <div className="mt-2 flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => audioManager.toggleShuffle()}
                    className={`p-1.5 rounded-lg transition-colors ${
                      audioState.isShuffle
                        ? "text-[#C6BCFF] bg-[#5B3FE0]/30"
                        : "text-[#B7B4D8] hover:text-white"
                    }`}
                    title={audioState.isShuffle ? "Xáo trộn: Bật" : "Xáo trộn: Tắt"}
                    aria-label="Chế độ xáo trộn bài"
                  >
                    <Shuffle className="size-3.5" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => audioManager.previous()}
                      className="flex size-7 items-center justify-center rounded-full bg-white/8 text-[#EDEBF8] hover:bg-white/15 transition-colors"
                      title="Bài trước"
                      aria-label="Bài trước"
                    >
                      <SkipBack className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={handleToggle}
                      className="flex size-9 items-center justify-center rounded-full bg-[#5B3FE0] text-white shadow-md hover:bg-[#7055F0] transition-all cursor-pointer"
                      title={isPlaying ? "Tạm dừng" : "Phát nhạc"}
                      aria-label={isPlaying ? "Tạm dừng" : "Phát nhạc"}
                    >
                      {isPlaying ? (
                        <Pause className="size-4 fill-current" />
                      ) : (
                        <Play className="size-4 fill-current ml-0.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => audioManager.next()}
                      className="flex size-7 items-center justify-center rounded-full bg-white/8 text-[#EDEBF8] hover:bg-white/15 transition-colors"
                      title="Bài tiếp theo"
                      aria-label="Bài tiếp theo"
                    >
                      <SkipForward className="size-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => audioManager.cycleRepeatMode()}
                    className={`p-1.5 rounded-lg transition-colors ${
                      audioState.repeatMode !== "off"
                        ? "text-[#C6BCFF] bg-[#5B3FE0]/30"
                        : "text-[#B7B4D8] hover:text-white"
                    }`}
                    title={`Chế độ lặp: ${
                      audioState.repeatMode === "all"
                        ? "Lặp danh sách"
                        : audioState.repeatMode === "one"
                          ? "Lặp bài hiện tại"
                          : "Không lặp"
                    }`}
                    aria-label="Chế độ lặp"
                  >
                    {audioState.repeatMode === "one" ? (
                      <Repeat1 className="size-3.5" />
                    ) : (
                      <Repeat className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Volume Control Row */}
              <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-[#1B214D]/60 border border-[#2E356B] px-3 py-2">
                <button
                  type="button"
                  onClick={() => audioManager.toggleMute()}
                  className="text-[#B7B4D8] hover:text-white transition-colors"
                  title={audioState.isMuted ? "Bật tiếng" : "Tắt tiếng"}
                  aria-label="Bật hoặc tắt tiếng"
                >
                  {audioState.isMuted || audioState.volume === 0 ? (
                    <VolumeX className="size-4 text-red-400" />
                  ) : (
                    <Volume2 className="size-4 text-[#4CE0B3]" />
                  )}
                </button>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={audioState.isMuted ? 0 : audioState.volume}
                  onChange={handleVolumeChange}
                  className="w-full accent-[#7D65F6] cursor-pointer h-1.5 bg-[#0D102A] rounded-lg"
                  aria-label="Âm lượng"
                />

                <span className="font-mono text-[11px] text-[#C6BCFF] w-8 text-right font-medium">
                  {audioState.isMuted ? "0%" : `${volumePercent}%`}
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: PLAYLIST VIEW WITH ADVANCED FILTERING */}
          {activeTab === "playlist" && (
            <div className="mt-3 space-y-2.5">
              {/* Upload & Search Bar */}
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search className="size-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#B7B4D8]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm theo tên bài, tác giả, thể loại..."
                    className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#0D102A] border border-[#2E356B] text-xs text-white placeholder-[#B7B4D8]/60 focus:outline-none focus:border-[#7D65F6] transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#B7B4D8] hover:text-white"
                      aria-label="Xóa từ khóa tìm kiếm"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#5B3FE0] px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#7055F0] transition-colors"
                  title="Chọn tệp MP3 / WAV / M4A / OGG từ thiết bị"
                >
                  <Upload className="size-3" />
                  <span>Đưa nhạc lên</span>
                </button>
              </div>

              {/* Status Filter Row */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] text-[#B7B4D8]">
                  <span className="font-medium flex items-center gap-1 text-[#C6BCFF]">
                    <Filter className="size-2.5" />
                    <span>Trạng thái tệp:</span>
                  </span>
                  {isFiltered && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-[#4CE0B3] hover:text-white hover:underline text-[10px] flex items-center gap-0.5"
                    >
                      <RotateCcw className="size-2.5" />
                      <span>Đặt lại lọc</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 transition-colors ${
                      statusFilter === "all"
                        ? "bg-[#5B3FE0] text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-[#B7B4D8] hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    Tất cả ({audioState.playlist.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("available")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 flex items-center gap-1 transition-colors ${
                      statusFilter === "available"
                        ? "bg-[#169E7B] text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-[#4CE0B3] hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    <CheckCircle2 className="size-2.5" />
                    <span>Có tệp mở ({availableTracks.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("unavailable")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 flex items-center gap-1 transition-colors ${
                      statusFilter === "unavailable"
                        ? "bg-amber-700/80 text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-amber-300 hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    <AlertCircle className="size-2.5" />
                    <span>Chưa có tệp ({unverifiedTracks.length})</span>
                  </button>
                </div>
              </div>

              {/* License Filter Row */}
              <div className="space-y-1">
                <div className="text-[10px] text-[#B7B4D8] font-medium">
                  <span>Giấy phép bản quyền:</span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none text-[10px]">
                  <button
                    type="button"
                    onClick={() => setLicenseFilter("all")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 transition-colors ${
                      licenseFilter === "all"
                        ? "bg-[#5B3FE0] text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-[#B7B4D8] hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    Mọi giấy phép
                  </button>
                  <button
                    type="button"
                    onClick={() => setLicenseFilter("cc-by-4.0")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 transition-colors ${
                      licenseFilter === "cc-by-4.0"
                        ? "bg-[#5B3FE0] text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-[#4CE0B3] hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    CC BY 4.0 ({ccBy4Count})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLicenseFilter("cc-by-3.0")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 transition-colors ${
                      licenseFilter === "cc-by-3.0"
                        ? "bg-[#5B3FE0] text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-[#4CE0B3] hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    CC BY 3.0 ({ccByCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLicenseFilter("public-domain")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 transition-colors ${
                      licenseFilter === "public-domain"
                        ? "bg-[#5B3FE0] text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-[#C6BCFF] hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    Public Domain ({publicDomainCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLicenseFilter("unverified")}
                    className={`px-2 py-0.5 rounded-md font-medium shrink-0 transition-colors ${
                      licenseFilter === "unverified"
                        ? "bg-amber-700/80 text-white shadow-sm"
                        : "bg-[#1B214D]/70 text-amber-300 hover:text-white border border-[#2E356B]"
                    }`}
                  >
                    Chưa xác minh ({unverifiedCount})
                  </button>
                </div>
              </div>

              {/* Filter result counter */}
              <div className="flex items-center justify-between px-1 text-[10px] text-[#B7B4D8]">
                <span>
                  Kết quả: <strong className="text-white">{filteredTracks.length}</strong> bài hát
                </span>
                {isFiltered && (
                  <span className="text-[#C6BCFF] font-mono text-[9px]">Đang lọc</span>
                )}
              </div>

              {/* Scrollable Tracks List */}
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                {filteredTracks.length === 0 ? (
                  <div className="rounded-xl bg-[#0D102A] border border-[#2E356B] p-4 text-center">
                    <AlertCircle className="size-5 text-[#B7B4D8] mx-auto mb-1.5" />
                    <p className="text-xs text-white font-medium">Không tìm thấy bài hát</p>
                    <p className="text-[10px] text-[#B7B4D8] mt-0.5">
                      Thử điều chỉnh từ khóa tìm kiếm hoặc bấm đặt lại bộ lọc.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#5B3FE0] text-white hover:bg-[#7055F0] transition-colors"
                    >
                      <RotateCcw className="size-3" />
                      <span>Xem toàn bộ playlist</span>
                    </button>
                  </div>
                ) : (
                  filteredTracks.map((track) => {
                    const isSelected = track.id === audioState.currentTrack.id;
                    const hasValidFile = track.isAvailable && Boolean(track.src);

                    return (
                      <div
                        key={track.id}
                        className={`w-full flex items-center justify-between rounded-lg p-2 transition-all ${
                          isSelected
                            ? hasValidFile
                              ? "bg-[#5B3FE0]/25 border border-[#7D65F6]/60 text-white"
                              : "bg-amber-950/30 border border-amber-600/50 text-amber-100"
                            : "bg-[#1B214D]/55 hover:bg-[#1B214D] border border-transparent text-[#EDEBF8]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => audioManager.selectTrack(track.id)}
                          className="min-w-0 flex-1 pr-2 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-[#0D102A] px-1.5 py-0.2 text-[9px] font-mono text-[#C6BCFF]">
                              {track.isCustom ? "Cá nhân" : track.genre}
                            </span>
                            <span
                              className={`rounded px-1 py-0.2 text-[8px] font-mono border ${
                                track.isCustom
                                  ? "bg-[#5B3FE0]/40 text-[#C6BCFF] border-[#7D65F6]/40"
                                  : track.licenseType === "public-domain"
                                    ? "bg-[#169E7B]/30 text-[#4CE0B3] border-[#22B88D]/35"
                                    : track.licenseType === "cc-by-3.0" ||
                                        track.licenseType === "cc-by-4.0"
                                      ? "bg-[#5B3FE0]/30 text-[#C6BCFF] border-[#7D65F6]/40"
                                      : "bg-amber-900/30 text-amber-300 border-amber-600/30"
                              }`}
                            >
                              {track.isCustom
                                ? "Tải lên"
                                : track.licenseType === "public-domain"
                                  ? "Public Domain"
                                  : track.licenseType === "cc-by-4.0"
                                    ? "CC BY 4.0"
                                    : track.licenseType === "cc-by-3.0"
                                      ? "CC BY 3.0"
                                      : "Chưa xác minh"}
                            </span>
                            <p className="text-xs font-medium truncate">{track.title}</p>
                          </div>
                          <p className="text-[10px] text-[#B7B4D8] truncate mt-0.5">
                            {track.composer ? `${track.composer} • ` : ""}
                            {track.artist}
                            {!hasValidFile && (
                              <span className="text-amber-400/90 ml-1">
                                (Chưa có tệp bản quyền)
                              </span>
                            )}
                          </p>
                        </button>

                        <div className="shrink-0 flex items-center gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={() => audioManager.selectTrack(track.id)}
                            className="shrink-0"
                          >
                            {hasValidFile ? (
                              isSelected && isPlaying ? (
                                <span className="flex items-center gap-1 text-[#4CE0B3] font-semibold font-mono">
                                  <span className="size-1.5 rounded-full bg-[#4CE0B3] animate-ping" />
                                  Đang phát
                                </span>
                              ) : (
                                <span className="text-[#C6BCFF] font-medium bg-[#5B3FE0]/25 px-1.5 py-0.5 rounded border border-[#7D65F6]/35">
                                  Phát bài
                                </span>
                              )
                            ) : (
                              <span className="text-amber-400/80 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                                Chưa có tệp
                              </span>
                            )}
                          </button>
                          {track.isCustom && (
                            <button
                              type="button"
                              onClick={() => void audioManager.removeCustomTrack(track.id)}
                              className="rounded p-1 text-[#B7B4D8] hover:bg-red-500/20 hover:text-red-300 transition-colors"
                              title="Xóa bài nhạc đã tải lên"
                              aria-label={`Xóa ${track.title}`}
                            >
                              <Trash2 className="size-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 3: LICENSES & ATTRIBUTION */}
          {activeTab === "licenses" && (
            <div className="mt-3 max-h-72 overflow-y-auto space-y-2.5 pr-1 text-xs">
              {/* Compliance Policy Banner */}
              <div className="rounded-xl bg-[#169E7B]/18 border border-[#22B88D]/35 p-2.5">
                <div className="flex items-center gap-1.5 text-[#4CE0B3] font-semibold text-[11px]">
                  <ShieldCheck className="size-3.5" />
                  <span>Chính sách Bản quyền Âm thanh — Trường THPT Tam Giang</span>
                </div>
                <p className="mt-1 text-[10px] text-[#EDEBF8]/85 leading-relaxed">
                  Trường THPT Tam Giang tuân thủ nghiêm ngặt luật sở hữu trí tuệ: chỉ tích hợp các
                  tệp âm thanh có giấy phép tự do phù hợp (Creative Commons CC BY, CC0, Public
                  Domain) hoặc do nền tảng tự khởi tạo. Các tác phẩm chưa xác minh hoặc thuộc bản
                  quyền thương mại độc quyền được bảo toàn trạng thái{" "}
                  <strong className="text-amber-300">Chưa có tệp</strong> và không tải tệp trái
                  phép.
                </p>
              </div>

              {/* Verified Tracks Attribution Details */}
              <div className="space-y-2">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#B7B4D8] px-1 font-semibold">
                  Danh mục tệp âm thanh đã xác minh ({availableTracks.length} bài)
                </p>

                {availableTracks.map((track) => (
                  <div
                    key={track.id}
                    className="rounded-lg bg-[#1B214D]/70 border border-[#2E356B] p-2.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div>
                        <h5 className="font-semibold text-white text-[11px]">{track.title}</h5>
                        <p className="text-[10px] text-[#B7B4D8]">
                          {track.composer ? `Sáng tác: ${track.composer} | ` : ""}
                          {track.artist}
                        </p>
                      </div>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[#5B3FE0]/30 text-[#C6BCFF] border border-[#7D65F6]/40 shrink-0">
                        {track.licenseType === "public-domain"
                          ? "Public Domain"
                          : track.licenseType === "cc-by-4.0"
                            ? "CC BY 4.0"
                            : "CC BY 3.0"}
                      </span>
                    </div>

                    <div className="text-[10px] space-y-1 text-[#B7B4D8]">
                      <p>
                        <strong className="text-[#EDEBF8]">Giấy phép:</strong> {track.license}
                        {track.licenseUrl && (
                          <a
                            href={track.licenseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[#A794FF] hover:underline ml-1"
                          >
                            <span>Xem điều khoản</span>
                            <ExternalLink className="size-2.5" />
                          </a>
                        )}
                      </p>
                      <p>
                        <strong className="text-[#EDEBF8]">Nguồn lưu trữ:</strong>{" "}
                        {track.sourceName}
                        {track.sourceUrl && (
                          <a
                            href={track.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-[#A794FF] hover:underline ml-1"
                          >
                            <span>Tài liệu nguồn</span>
                            <ExternalLink className="size-2.5" />
                          </a>
                        )}
                      </p>
                      {track.attribution && (
                        <p className="p-1 rounded bg-[#0D102A] font-mono text-[9px] text-[#C6BCFF]/90 border border-[#2E356B]">
                          {track.attribution}
                        </p>
                      )}
                      {track.note && <p className="italic text-[9px]">{track.note}</p>}
                    </div>
                  </div>
                ))}
              </div>

              {/* Unverified / Pending Catalog */}
              <div className="space-y-2 pt-2 border-t border-[#2E356B]">
                <p className="text-[10px] font-mono uppercase tracking-wider text-amber-400 px-1 font-semibold flex items-center gap-1">
                  <AlertCircle className="size-3" />
                  Danh mục chờ thẩm định bản quyền ({unverifiedTracks.length} bài)
                </p>

                {unverifiedTracks.map((track) => (
                  <div
                    key={track.id}
                    className="rounded-lg bg-[#1B214D]/40 border border-[#2E356B] p-2 text-[10px] space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{track.title}</span>
                      <span className="text-amber-400 bg-amber-500/10 px-1 py-0.2 rounded text-[8px] font-mono border border-amber-500/20">
                        Chưa có tệp
                      </span>
                    </div>
                    <p className="text-[#B7B4D8]">Nghệ sĩ: {track.artist}</p>
                    <p className="text-amber-300/80">{track.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function AutoplayPromptBanner() {
  const [audioState, setAudioState] = useState<AudioState>(getDefaultAudioState);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return audioManager.subscribe((state) => {
      setAudioState(state);
    });
  }, []);

  if (!audioState.autoplayBlocked || dismissed || audioState.isPlaying) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-border bg-card/95 p-3.5 text-foreground shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#5B3FE0]/12 text-[#5B3FE0] dark:text-[#C6BCFF] border border-[#5B3FE0]/25">
          <Music className="size-4 animate-bounce" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-foreground">Bật nhạc nền học tập</p>
          <p className="text-[11px] text-muted-foreground truncate">
            {audioState.currentTrack.title} ({audioState.currentTrack.genre})
          </p>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-lg px-2.5 py-1 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          Để sau
        </button>
        <button
          type="button"
          onClick={() => {
            audioManager.play();
            setDismissed(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B3FE0] px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-[#7055F0] transition-colors"
        >
          <Play className="size-3 fill-current" />
          Bật nhạc ngay
        </button>
      </div>
    </div>
  );
}
