import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { chatApi, type ChatAnalysisAttachment, type ChatSessionItem, type ChatMessageItem } from "../api/chat.api";
import { apiError, getApiBaseUrl } from "../lib/api";
import { Spinner } from "../components/ui/Spinner";
import { CameraCaptureDialog } from "../components/ui/CameraCaptureDialog";
import logoImg from "../assets/Logo.png";
import { useI18nStore } from "../store/i18n.store";

const SUGGESTIONS = [
  {
    icon: "🦐",
    title: "Phân biệt tôm thẻ và tôm sú",
    prompt: "Làm thế nào để phân biệt tôm thẻ chân trắng và tôm sú dựa trên hình thái bên ngoài và chân?",
  },
  {
    icon: "🧪",
    title: "Chỉ số nước lý tưởng",
    prompt: "Các chỉ số pH, độ kiềm, oxy hòa tan và độ mặn lý tưởng nhất để nuôi tôm là bao nhiêu?",
  },
  {
    icon: "⚠️",
    title: "Phòng ngừa bệnh đốm trắng",
    prompt: "Dấu hiệu nhận biết và cách phòng ngừa bệnh đốm trắng (WSSV) trên tôm nuôi như thế nào?",
  },
  {
    icon: "🌊",
    title: "Xử lý khí độc NH3 & NO2",
    prompt: "Cách xử lý khẩn cấp khi ao nuôi tôm bị bùng phát khí độc NH3 và NO2?",
  },
];

const QUICK_CHIPS = [
  "Phân biệt giống tôm",
  "Chỉ số nước chuẩn",
  "Xử lý khí độc NH3/NO2",
  "Bệnh đốm trắng WSSV",
  "Bệnh phân trắng & EHP",
  "Kỹ thuật canh vó thức ăn",
  "Cách ủ men EM tỏi",
];

type ChatAttachment = ChatAnalysisAttachment | { file: File; imageUrl: string };
type DisplayMessage = ChatMessageItem & { uploadedImageUrls?: string[] };
const CHAT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_CHAT_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_CHAT_IMAGES = 5;

export default function ChatPage() {
  const location = useLocation();
  const initialQuery = typeof location.state?.initialQuery === "string" ? location.state.initialQuery : "";
  const analysis = location.state?.analysis;
  const initialAnalysis = typeof analysis?.id === "string" &&
    typeof analysis?.imageUrl === "string" && analysis.imageUrl.startsWith("/shrimp-analysis/image/")
    ? { id: analysis.id, imageUrl: analysis.imageUrl } : undefined;
  return <ChatRoom key={location.key} initialQuery={initialQuery} initialAnalysis={initialAnalysis} />;
}

function ChatRoom({ initialQuery, initialAnalysis }: {
  initialQuery: string;
  initialAnalysis?: ChatAnalysisAttachment;
}) {
  const { t } = useI18nStore();
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [inputText, setInputText] = useState(initialQuery);
  const [attachments, setAttachments] = useState<ChatAttachment[]>(initialAnalysis ? [initialAnalysis] : []);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  );
  const [sessionToDelete, setSessionToDelete] = useState<ChatSessionItem | null>(null);
  const [isDeletingSession, setIsDeletingSession] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imagePreviews = useRef(new Set<string>());
  const submittingRef = useRef(false);

  useEffect(() => {
    const previews = imagePreviews.current;
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
      previews.clear();
    };
  }, []);

  function removeAttachment(attachment: ChatAttachment) {
    if (submittingRef.current) return;
    if ("file" in attachment) {
      URL.revokeObjectURL(attachment.imageUrl);
      imagePreviews.current.delete(attachment.imageUrl);
    }
    setAttachments((current) => current.filter((item) => item !== attachment));
  }

  function chooseImages(files: File[]) {
    if (!files.length || submittingRef.current) return;
    if (files.length + attachments.length > MAX_CHAT_IMAGES) {
      setError("Mỗi tin nhắn gửi tối đa 5 ảnh.");
      return;
    }
    if (files.some((file) => !CHAT_IMAGE_TYPES.includes(file.type) || file.size === 0)) {
      setError("Chọn ảnh JPG, PNG hoặc WEBP.");
      return;
    }
    const existingBytes = attachments.reduce((sum, item) => sum + ("file" in item ? item.file.size : 0), 0);
    if (files.reduce((sum, file) => sum + file.size, existingBytes) > MAX_CHAT_IMAGE_BYTES) {
      setError("Tổng dung lượng ảnh tối đa 10 MB.");
      return;
    }
    const selected = files.map((file) => {
      const imageUrl = URL.createObjectURL(file);
      imagePreviews.current.add(imageUrl);
      return { file, imageUrl };
    });
    setAttachments((current) => [...current, ...selected]);
    setError(null);
  }

  // Cuộn xuống tin nhắn mới nhất
  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
    });
  };

  useEffect(() => {
    scrollToBottom(true);
  }, [messages, isSending]);

  // Nạp danh sách các phiên trò chuyện khi mở trang
  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setIsLoadingSessions(true);
    setError(null);
    try {
      const data = await chatApi.getSessions();
      setSessions(data);
      if (data.length > 0 && !activeSessionId && !initialQuery) {
        selectSession(data[0].id);
      }
    } catch (err) {
      setError(apiError(err, "Không thể tải danh sách cuộc trò chuyện."));
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const selectSession = async (sessionId: string) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    setActiveSessionId(sessionId);
    setIsLoadingMessages(true);
    setError(null);
    try {
      const session = await chatApi.getSession(sessionId);
      setMessages(session.messages || []);
    } catch (err) {
      setError(apiError(err, "Không thể tải nội dung tin nhắn."));
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleCreateNewSession = async (initialPrompt?: string, images?: ChatAttachment[]) => {
    setError(null);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    try {
      const newSession = await chatApi.createSession();
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setMessages([]);

      if (initialPrompt) {
        await sendMessageToSession(newSession.id, initialPrompt, images);
      }
    } catch (err) {
      setError(apiError(err, "Không thể tạo cuộc trò chuyện mới."));
    }
  };

  const openDeleteModal = (e: React.MouseEvent, session: ChatSessionItem) => {
    e.stopPropagation();
    setSessionToDelete(session);
  };

  const confirmDeleteSession = async () => {
    if (!sessionToDelete) return;
    setIsDeletingSession(true);
    try {
      await chatApi.deleteSession(sessionToDelete.id);
      const remaining = sessions.filter((s) => s.id !== sessionToDelete.id);
      setSessions(remaining);

      if (activeSessionId === sessionToDelete.id) {
        if (remaining.length > 0) {
          selectSession(remaining[0].id);
        } else {
          setActiveSessionId(null);
          setMessages([]);
        }
      }
      setSessionToDelete(null);
    } catch (err) {
      setError(apiError(err, "Không thể xóa cuộc trò chuyện."));
    } finally {
      setIsDeletingSession(false);
    }
  };

  const sendMessageToSession = async (sessionId: string, text: string, images: ChatAttachment[] = []) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const analysis = images.find((image) => "id" in image);
    const uploads = images.filter((image) => "file" in image);
    const tempUserMsg: DisplayMessage = {
      id: `temp-${Date.now()}`,
      chatSessionId: sessionId,
      role: "user",
      content: trimmed,
      analysis,
      uploadedImageUrls: uploads.map((image) => image.imageUrl),
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputText("");
    setIsSending(true);
    setError(null);

    try {
      const aiMsg = await chatApi.sendMessage(sessionId, trimmed, analysis?.id, uploads.map((image) => image.file));
      setMessages((prev) => [...prev, aiMsg]);
      if (images.length) setAttachments([]);

      // Cập nhật lại tiêu đề session trong danh sách sidebar nếu là câu hỏi đầu tiên
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === sessionId) {
            return {
              ...s,
              title:
                s.title === "Cuộc trò chuyện mới" || s.title === "Đoạn chat mới"
                  ? trimmed.length > 30
                    ? `${trimmed.substring(0, 30)}...`
                    : trimmed
                  : s.title,
              updatedAt: new Date().toISOString(),
              messageCount: (s.messageCount || 0) + 2,
            };
          }
          return s;
        }),
      );
    } catch (err) {
      if (images.length) {
        setMessages((prev) => prev.filter((msg) => msg.id !== tempUserMsg.id));
        setInputText((draft) => draft || trimmed);
      }
      setError(apiError(err, "Lỗi khi gửi tin nhắn đến AI. Vui lòng thử lại."));
    } finally {
      setIsSending(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isSending || submittingRef.current) return;
    submittingRef.current = true;
    try {
      if (!activeSessionId) {
        await handleCreateNewSession(inputText, attachments);
      } else {
        await sendMessageToSession(activeSessionId, inputText, attachments);
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4.5rem)] bg-slate-50 dark:bg-[#030712] overflow-hidden animate-fade-in font-sans transition-colors">
      {/* Top Banner Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090d16] px-4 py-2.5 shadow-xs transition-colors">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            title="Đóng / Mở danh sách đoạn chat"
          >
            ☰
          </button>
          <div className="flex items-center gap-2.5">
            <img
              src={logoImg}
              alt="shrimpAI"
              className="h-8 w-8 rounded-full ring-2 ring-cyan-500/20 object-contain shadow-xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  {t("chatTitle")}
                </h2>
                <span className="inline-flex items-center rounded-full bg-cyan-50 dark:bg-cyan-950/50 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-300 ring-1 ring-inset ring-cyan-600/20 dark:ring-cyan-500/30">
                  AI Online
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t("chatSubtitle")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace: Sidebar + Chat Area */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Mobile Backdrop when Sidebar is Open */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 z-20 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar: Chat History */}
        <aside
          className={`${
            sidebarOpen ? "w-72 border-r" : "w-0 border-r-0"
          } max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:z-30 max-md:shadow-2xl md:relative flex flex-col border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090d16] transition-all duration-300 shrink-0 overflow-hidden select-none`}
        >
          <div className="w-72 flex flex-col h-full shrink-0">
            {/* New Chat Button */}
            <div className="p-3 border-b border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleCreateNewSession()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:from-cyan-700 hover:to-teal-700 transition active:scale-[0.98] cursor-pointer"
              >
                <span>➕</span> {t("clearChat")}
              </button>
            </div>

            {/* Session List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {isLoadingSessions ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  <Spinner className="h-5 w-5 mx-auto mb-2 text-cyan-500" />
                  Đang tải lịch sử...
                </div>
              ) : sessions.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Chưa có cuộc trò chuyện nào. Bấm nút phía trên để bắt đầu!
                </div>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => selectSession(session.id)}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs cursor-pointer transition ${
                      activeSessionId === session.id
                        ? "bg-cyan-50/80 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-300 font-bold border border-cyan-200/70 dark:border-cyan-800/70 shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate flex-1 mr-1">
                      <span className="text-sm shrink-0">💬</span>
                      <span className="truncate">{session.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => openDeleteModal(e, session)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition cursor-pointer"
                      title="Xóa đoạn chat này"
                    >
                      🗑️
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex flex-1 min-w-0 flex-col overflow-hidden bg-white dark:bg-[#090d16]">
          {/* Error Banner */}
          {error && (
            <div className="mx-4 mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-center justify-between shadow-xs">
              <span>⚠️ {error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-rose-500 font-bold hover:text-rose-800 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="max-w-3xl mx-auto w-full space-y-5">
              {isLoadingMessages ? (
                <div className="flex h-64 items-center justify-center">
                  <Spinner className="h-7 w-7 text-cyan-600" />
                </div>
              ) : messages.length === 0 ? (
                /* Welcome Hero & Prompt Suggestions */
                <div className="flex flex-col items-center justify-center max-w-xl mx-auto text-center py-8">
                  <div className="relative mb-4 flex items-center justify-center">
                    <img
                      src={logoImg}
                      alt="shrimpAI Assistant"
                      className="h-16 w-16 rounded-full object-contain ring-4 ring-cyan-500/20 dark:ring-cyan-500/30 shadow-md p-1 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {t("botWelcome").split(".")[0] || "Trợ lý AI Thủy sản shrimpAI"}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                    {t("botWelcome")}
                  </p>

                  {/* Suggestions Grid */}
                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
                    {SUGGESTIONS.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          if (!activeSessionId) {
                            handleCreateNewSession(sug.prompt);
                          } else {
                            sendMessageToSession(activeSessionId, sug.prompt);
                          }
                        }}
                        className="group flex flex-col p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-cyan-400 dark:hover:border-cyan-500 hover:bg-cyan-50/30 dark:hover:bg-slate-800/80 hover:shadow-sm transition duration-200 cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{sug.icon}</span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-cyan-800 dark:group-hover:text-cyan-400 transition">
                            {sug.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {sug.prompt}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Message Bubbles */
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <img
                        src={logoImg}
                        alt="shrimpAI"
                        className="h-8 w-8 shrink-0 rounded-full object-contain p-0.5 bg-white dark:bg-slate-800 ring-2 ring-cyan-500/20 shadow-xs"
                      />
                    )}

                    <div
                      className={`relative group max-w-2xl rounded-2xl p-4 text-xs leading-relaxed shadow-xs ${
                        msg.role === "user"
                          ? "bg-gradient-to-r from-cyan-600 to-teal-600 text-white font-medium"
                          : "bg-slate-50/90 dark:bg-[#0f172a] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <div>
                          {(msg.analysis || msg.uploadedImageUrls?.length) ? (
                            <div className="mb-2 flex flex-wrap gap-2">
                              {msg.analysis && <img src={getApiBaseUrl() + msg.analysis.imageUrl} alt="Ảnh tôm đính kèm"
                                loading="lazy" className="h-28 w-28 rounded-lg bg-black/10 object-contain" />}
                              {msg.uploadedImageUrls?.map((url, index) => (
                                <img key={url} src={url} alt={`Ảnh tải lên ${index + 1}`}
                                  className="h-28 w-28 rounded-lg bg-black/10 object-contain" />
                              ))}
                            </div>
                          ) : null}
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      ) : (
                        <div className="prose prose-xs max-w-none">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              table: ({ ...props }) => (
                                <div className="overflow-x-auto my-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
                                  <table
                                    className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-xs text-left"
                                    {...props}
                                  />
                                </div>
                              ),
                              thead: ({ ...props }) => (
                                <thead
                                  className="bg-gradient-to-r from-cyan-50 to-teal-50 dark:from-cyan-950/60 dark:to-teal-950/60 text-slate-800 dark:text-slate-200 font-bold"
                                  {...props}
                                />
                              ),
                              th: ({ ...props }) => (
                                <th
                                  className="px-3 py-2 font-bold text-cyan-900 dark:text-cyan-300 border-b border-cyan-100 dark:border-cyan-900/60 whitespace-nowrap"
                                  {...props}
                                />
                              ),
                              td: ({ ...props }) => (
                                <td
                                  className="px-3 py-1.5 text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/60"
                                  {...props}
                                />
                              ),
                              h3: ({ ...props }) => (
                                <h3
                                  className="text-sm font-bold text-cyan-900 dark:text-cyan-300 mt-2.5 mb-1 flex items-center gap-1.5"
                                  {...props}
                                />
                              ),
                              h4: ({ ...props }) => (
                                <h4
                                  className="text-xs font-bold text-teal-800 dark:text-teal-300 mt-2 mb-1"
                                  {...props}
                                />
                              ),
                              ul: ({ ...props }) => (
                                <ul
                                  className="list-disc pl-5 my-1.5 space-y-1 text-slate-700 dark:text-slate-300"
                                  {...props}
                                />
                              ),
                              ol: ({ ...props }) => (
                                <ol
                                  className="list-decimal pl-5 my-1.5 space-y-1 text-slate-700 dark:text-slate-300"
                                  {...props}
                                />
                              ),
                              li: ({ ...props }) => <li className="leading-relaxed" {...props} />,
                              blockquote: ({ ...props }) => (
                                <blockquote
                                  className="my-2.5 rounded-xl border-l-4 border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/40 p-3 text-xs text-slate-700 dark:text-slate-300 italic shadow-xs"
                                  {...props}
                                />
                              ),
                              code: ({ inline, children, ...props }: any) => {
                                return inline ? (
                                  <code
                                    className="rounded bg-slate-200/80 dark:bg-slate-800 px-1 py-0.5 font-mono text-[11px] text-cyan-800 dark:text-cyan-300 font-semibold"
                                    {...props}
                                  >
                                    {children}
                                  </code>
                                ) : (
                                  <pre className="my-2 overflow-x-auto rounded-xl bg-slate-900 dark:bg-slate-950 p-3 font-mono text-xs text-slate-100">
                                    <code {...props}>{children}</code>
                                  </pre>
                                );
                              },
                              p: ({ ...props }) => (
                                <p className="leading-relaxed my-1.5 text-slate-700 dark:text-slate-300" {...props} />
                              ),
                              strong: ({ ...props }) => (
                                <strong className="font-bold text-slate-900 dark:text-white" {...props} />
                              ),
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>

                          {/* Message Actions */}
                          <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyMessage(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 rounded px-2 py-0.5 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-300 transition cursor-pointer"
                              title="Sao chép nội dung"
                            >
                              {copiedId === msg.id ? "✓ Đã sao chép" : "📋 Sao chép"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {msg.role === "user" && (
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs shadow-xs">
                        Tôi
                      </div>
                    )}
                  </div>
                ))
              )}

              {/* AI Typing Indicator */}
              {isSending && (
                <div className="flex gap-3 justify-start items-center">
                  <img
                    src={logoImg}
                    alt="shrimpAI"
                    className="h-8 w-8 shrink-0 rounded-full object-contain p-0.5 bg-white dark:bg-slate-800 ring-2 ring-cyan-500/20 shadow-xs"
                  />
                  <div className="rounded-2xl border border-cyan-200 dark:border-cyan-800 bg-cyan-50/50 dark:bg-cyan-950/40 px-4 py-3 text-xs text-cyan-800 dark:text-cyan-300 flex items-center gap-2 shadow-xs">
                    <Spinner className="h-4 w-4 text-cyan-600" />
                    <span className="font-semibold">shrimpAI đang xử lý câu trả lời...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Quick suggestions pills when conversation is active */}
          {messages.length > 0 && (
            <div className="px-4 py-1.5 bg-slate-50 dark:bg-[#090d16] border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
                Gợi ý nhanh:
              </span>
              {QUICK_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (activeSessionId) {
                      sendMessageToSession(activeSessionId, chip);
                    }
                  }}
                  className="rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] text-slate-600 dark:text-slate-300 hover:border-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 hover:bg-cyan-50/40 dark:hover:bg-slate-700/60 transition whitespace-nowrap cursor-pointer shadow-2xs"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Bottom Chat Input Bar */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090d16] p-3 sm:p-4 transition-colors">
            {attachments.length > 0 && !isSending && (
              <div className="mx-auto mb-2 flex max-w-3xl flex-wrap gap-3 rounded-xl border border-cyan-200 p-2 dark:border-cyan-900">
                {attachments.map((attachment, index) => (
                  <div key={attachment.imageUrl} className="relative rounded-lg bg-slate-100 dark:bg-slate-800">
                    <img src={"file" in attachment ? attachment.imageUrl : getApiBaseUrl() + attachment.imageUrl}
                      alt={`Ảnh đính kèm ${index + 1}`} className="h-16 w-20 rounded-lg object-contain" />
                    <button type="button" onClick={() => removeAttachment(attachment)}
                      title={`Bỏ ảnh ${index + 1}`} aria-label={`Bỏ ảnh ${index + 1}`}
                      className="absolute right-0 top-0 grid size-6 cursor-pointer place-items-center rounded-full bg-slate-900/80 text-sm text-white hover:bg-slate-900">×</button>
                  </div>
                ))}
              </div>
            )}
            <div className="max-w-3xl mx-auto flex items-end gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/90 p-2 focus-within:border-cyan-500 focus-within:bg-white dark:focus-within:bg-slate-900 focus-within:ring-2 focus-within:ring-cyan-500/20 transition shadow-inner">
              <input type="file" hidden multiple ref={imageInputRef} accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const files = Array.from(event.currentTarget.files ?? []);
                  event.currentTarget.value = "";
                  chooseImages(files);
                }} />
              <button type="button" title="Đính kèm ảnh (tối đa 5)" aria-label="Đính kèm ảnh" disabled={isSending || attachments.length >= MAX_CHAT_IMAGES}
                onClick={() => imageInputRef.current?.click()}
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl text-cyan-700 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-cyan-300 dark:hover:bg-slate-800">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="m21 16-5-5-8 10" />
                </svg>
              </button>
              <button type="button" title="Chụp ảnh" aria-label="Chụp ảnh" disabled={isSending || attachments.length >= MAX_CHAT_IMAGES}
                onClick={() => { if (!submittingRef.current) setCameraOpen(true); }}
                className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl text-cyan-700 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-cyan-300 dark:hover:bg-slate-800">
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-2" aria-hidden="true">
                  <path d="M4 7h4l2-3h4l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </button>
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t("chatPlaceholder")}
                rows={1}
                className="flex-1 max-h-36 resize-none bg-transparent p-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none leading-relaxed"
                style={{
                  minHeight: "40px",
                }}
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!inputText.trim() || isSending}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-sm hover:from-cyan-700 hover:to-teal-700 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title={t("sendBtn")}
              >
                {isSending ? (
                  <Spinner className="h-4 w-4 text-white" />
                ) : (
                  <span className="text-sm">➤</span>
                )}
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-slate-400">
              shrimpAI có thể mắc lỗi. Hãy kiểm tra các thông tin chuyên ngành quan trọng.
            </p>
          </div>
        </div>
      </div>

      {cameraOpen && <CameraCaptureDialog onClose={() => setCameraOpen(false)} onCapture={(file) => {
        chooseImages([file]);
        setCameraOpen(false);
      }} />}

      {/* Custom Delete Confirmation Modal */}
      {sessionToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in"
          onClick={() => !isDeletingSession && setSessionToDelete(null)}
        >
          <div
            className="relative w-full max-w-sm sm:max-w-md rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0f172a] p-6 shadow-2xl border border-slate-100 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Xóa đoạn chat?
            </h3>
            <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Hành động này sẽ xóa <strong className="font-semibold text-slate-900 dark:text-white">{sessionToDelete.title}</strong>.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeletingSession}
                onClick={() => setSessionToDelete(null)}
                className="rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={isDeletingSession}
                onClick={confirmDeleteSession}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#e01e37] hover:bg-[#c9182b] px-5 py-2 text-xs font-bold text-white shadow-sm transition disabled:opacity-50 cursor-pointer"
              >
                {isDeletingSession && <Spinner className="h-3 w-3 text-white" />}
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
