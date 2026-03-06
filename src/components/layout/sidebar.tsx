"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquare, Plus, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

type Chat = {
  id: string;
  title: string;
  created_at: string;
};

function formatTimeAgo(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const sec = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min${min === 1 ? "" : "s"} ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hour${hr === 1 ? "" : "s"} ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} day${day === 1 ? "" : "s"} ago`;
  const week = Math.floor(day / 7);
  if (week < 4) return `${week} week${week === 1 ? "" : "s"} ago`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month} month${month === 1 ? "" : "s"} ago`;
  const year = Math.floor(day / 365);
  return `${year} year${year === 1 ? "" : "s"} ago`;
}

export function Sidebar() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let mounted = true;

    const fetchChats = async () => {
      setError(null);
      const { data, error: err } = await supabase
        .from("chat")
        .select("*")
        .order("created_at", { ascending: false });

      if (!mounted) return;
      if (err) {
        setError(err.message);
        setChats([]);
      } else if (data) {
        setChats(data);
      }
      setLoading(false);
    };

    fetchChats();

    // Like ChatGPT: on new chat just refetch once so "New chat" appears; title stays default
    // until next natural refresh (focus, navigate). LLM updates DB in background.
    const handleNewChat = () => fetchChats();

    const handleFocus = () => fetchChats();

    window.addEventListener("chat-created", handleNewChat);
    window.addEventListener("focus", handleFocus);

    return () => {
      mounted = false;
      window.removeEventListener("chat-created", handleNewChat);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden fixed left-3 top-3 z-[70] h-9 w-9 rounded-lg border border-zinc-800 bg-black/80 text-zinc-300 backdrop-blur"
        onClick={() => setMobileOpen((prev) => !prev)}
        aria-label="Toggle history panel"
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </Button>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close history panel"
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-full w-72 max-w-[85vw] flex-col border-r border-zinc-800 bg-black/90 font-sans transition-transform duration-300 md:static md:z-auto md:w-64 md:max-w-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        <div className="p-4 flex items-center justify-between border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-200">History</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setMobileOpen(false);
              router.push("/");
            }}
            className="h-8 w-8 text-zinc-400 hover:text-white"
          >
            <Plus size={18} />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {loading && (
              <div className="space-y-1 p-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-1.5 px-3 py-2 rounded-lg min-w-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Skeleton className="h-4 w-4 shrink-0 rounded bg-zinc-800" />
                      <Skeleton className="h-4 flex-1 max-w-[85%] rounded bg-zinc-800" />
                    </div>
                    <Skeleton className="h-3 w-12 ml-7 rounded bg-zinc-800/80" />
                  </div>
                ))}
              </div>
            )}
            {!loading && error && (
              <div className="text-xs text-red-400/90 text-center p-4 break-words">
                {error}
              </div>
            )}
            {!loading &&
              !error &&
              chats.map((chat) => {
                const isActive = pathname === `/chat/${chat.id}`;
                return (
                  <Link
                    key={chat.id}
                    href={`/chat/${chat.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex flex-col gap-0.5 px-3 py-2 rounded-lg text-sm transition-colors min-w-0",
                      isActive
                        ? "bg-zinc-800 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200",
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MessageSquare size={16} className="shrink-0" />
                      <span className="truncate flex-1">{chat.title}</span>
                    </div>
                    <div
                      className={cn(
                        "text-[10px] uppercase tracking-wider flex justify-end",
                        isActive ? "text-zinc-500" : "text-zinc-600",
                      )}
                    >
                      {formatTimeAgo(chat.created_at)}
                    </div>
                  </Link>
                );
              })}
            {!loading && !error && chats.length === 0 && (
              <div className="text-xs text-zinc-600 text-center p-4">
                No previous chats found.
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </>
  );
}
