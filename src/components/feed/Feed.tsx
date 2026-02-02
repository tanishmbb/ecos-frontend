import { useEffect, useState } from "react";
import { http } from "@services/http";
import { Link } from "react-router-dom";
import type { PublicEvent } from "@models/event";
import {
  Radio,
  Search,
  Bell,
  BrainCircuit,
  Heart,
  Plus,
  MessageCircle,
  Loader2,
} from "lucide-react";

/* ---------------- TYPES ---------------- */

type DomainActivity = {
  id: number;
  actor_name: string;
  verb: string;
  community_name: string;
  metadata: Record<string, unknown>;
  timestamp: string;
};

type Announcement = {
  id: number;
  title: string;
  message: string;
  created_at: string;
  organizer_name: string;
};

type Comment = {
  id: number;
  user: number;
  username: string;
  user_avatar?: string;
  text: string;
  created_at: string;
};

type FeedItem = {
  id: number;
  type: "event" | "announcement" | "activity";
  created_at: string;
  event?: PublicEvent & {
    banner?: string;
    location?: string;
    attendees_count?: number;
  };
  announcement?: Announcement;
  activity?: DomainActivity;
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  comments?: Comment[];
};

/* ---------------- FEED COMPONENT ---------------- */

export default function Feed() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeed() {
      try {
        const { data } = await http.get("/api/core/feed/");
        setItems(data);
      } catch (err) {
        console.error("Failed to load feed", err);
      } finally {
        setLoading(false);
      }
    }
    loadFeed();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-[#0A0A0A]/80 backdrop-blur-xl rounded-3xl sm:rounded-4xl border border-white/5 shadow-2xl overflow-hidden relative min-h-150">
        {/* Decorative Top Bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-cyan-400 to-purple-500 opacity-50" />

        {/* Header */}
        <div className="sticky top-0 z-20 bg-[#0A0A0A]/90 backdrop-blur-md p-4 sm:p-6 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-cyan-500 shadow-lg shadow-purple-500/20 animate-pulse-slow" />
            <span className="font-bold text-white text-lg tracking-tight">
              Unified Feed
            </span>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <button className="p-2 sm:p-2.5 hover:bg-white/5 rounded-full transition-colors text-gray-400 hover:text-white">
              <Search className="w-5 h-5" />
            </button>
            <button className="p-2 sm:p-2.5 hover:bg-white/5 rounded-full transition-colors text-gray-400 hover:text-white relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-[#0A0A0A]" />
            </button>
          </div>
        </div>

        {/* Items Container */}
        <div className="p-4 sm:p-6 space-y-6">
          {loading && (
            <div className="py-20 flex flex-col items-center justify-center gap-4 text-gray-500">
              <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
              <p className="text-sm font-medium animate-pulse">
                Syncing signals...
              </p>
            </div>
          )}

          {!loading && items.length === 0 && (
            <div className="py-20 text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <BrainCircuit className="w-8 h-8 text-gray-600" />
              </div>
              <h3 className="text-white font-bold text-lg">
                No signals detected
              </h3>
              <p className="text-gray-500 max-w-xs mx-auto text-sm">
                Join communities to populate your feed with events and updates.
              </p>
              <Link
                to="/cos"
                className="inline-block mt-4 text-purple-400 hover:text-purple-300 font-medium"
              >
                Explore Communities &rarr;
              </Link>
            </div>
          )}

          {items.map((item) => (
            <FeedItemCard key={item.id} item={item} />
          ))}
        </div>

        {/* FAB */}
        <Link
          to="/cos"
          className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-full flex items-center justify-center shadow-lg shadow-purple-500/20 cursor-pointer hover:scale-110 active:scale-95 transition-all z-30 group"
        >
          <Plus className="text-black w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
        </Link>
      </div>
    </div>
  );
}

/* ---------------- COMPONENT: INTERACTION FOOTER ---------------- */

interface InteractionFooterProps {
  liked: boolean;
  likeCount: number;
  commentsCount: number;
  onLike: (e: React.MouseEvent) => void;
}

function InteractionFooter({
  liked,
  likeCount,
  commentsCount,
  onLike,
}: InteractionFooterProps) {
  return (
    <div className="mt-4 pt-4 border-t border-white/5 flex gap-6">
      <button
        onClick={onLike}
        className={`text-xs flex items-center gap-1.5 font-bold transition-colors ${
          liked ? "text-pink-500" : "text-gray-500 hover:text-white"
        }`}
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
        <span>{likeCount}</span>
      </button>
      <button className="text-xs flex items-center gap-1.5 font-bold text-gray-500 hover:text-white transition-colors">
        <MessageCircle className="w-4 h-4" />
        <span>{commentsCount}</span>
      </button>
    </div>
  );
}

/* ---------------- COMPONENT: FEED ITEM CARD ---------------- */

function FeedItemCard({ item }: { item: FeedItem }) {
  const [liked, setLiked] = useState(item.is_liked);
  const [likeCount, setLikeCount] = useState(item.likes_count);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isNowLiked = !liked;
    setLiked(isNowLiked);
    setLikeCount((prev) => (isNowLiked ? prev + 1 : prev - 1));

    try {
      await http.post(`/api/core/feed/${item.id}/like/`);
    } catch {
      setLiked(!isNowLiked);
      setLikeCount((prev) => (!isNowLiked ? prev + 1 : prev - 1));
    }
  };

  const footerProps = {
    liked,
    likeCount,
    commentsCount: item.comments_count,
    onLike: handleLike,
  };

  /* --- RENDER EVENT --- */
  if (item.type === "event" && item.event) {
    const evt = item.event;
    return (
      <div className="space-y-3">
        {/* Context Header */}
        <div className="flex items-center gap-2 pl-1">
          <BrainCircuit className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-xs font-mono text-purple-400 uppercase tracking-wider">
            Event in {evt.community_name || "COS"}
          </span>
        </div>

        {/* We use standard EventCard but wrapped for feed interactions if needed,
            or just custom rendered. Let's use custom render to fit feed style
            but reusing EventCard's logic would be ideal if layout matched.
            Since feed items have specific social footers, let's keep it custom but consistent.
        */}
        <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all">
          <Link to={`/events/${evt.id}`} className="block">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 sm:gap-4">
              {/* Image Section */}
              <div className="h-48 sm:h-auto bg-gray-800 relative group overflow-hidden">
                {evt.banner ? (
                  <img
                    src={evt.banner}
                    alt={evt.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
                    <BrainCircuit className="w-8 h-8 text-white/20" />
                  </div>
                )}
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white border border-white/10 uppercase">
                  {new Date(evt.start_time).toLocaleDateString()}
                </div>
              </div>

              {/* Content Section */}
              <div className="p-5 sm:col-span-2 flex flex-col justify-center">
                <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover:text-purple-300 transition-colors">
                  {evt.title}
                </h3>
                <p className="text-sm text-gray-400 line-clamp-2 mb-4 leading-relaxed">
                  {evt.description}
                </p>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="px-2 py-1 rounded bg-white/5 border border-white/5">
                    {evt.location}
                  </span>
                  <span>•</span>
                  <span>{evt.attendees_count || 0} attending</span>
                </div>
              </div>
            </div>
          </Link>

          <div className="px-5 pb-4">
            <InteractionFooter {...footerProps} />
          </div>
        </div>
      </div>
    );
  }

  /* --- RENDER ANNOUNCEMENT --- */
  if (item.type === "announcement" && item.announcement) {
    const ann = item.announcement;
    return (
      <div className="p-5 rounded-3xl bg-white/5 border border-white/5 hover:border-blue-500/30 hover:bg-white/[0.07] transition-all group">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">
              {ann.organizer_name || "Community Announcement"}
            </h4>
            <p className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">
              {new Date(ann.created_at).toLocaleDateString()} • ANNOUNCEMENT
            </p>
          </div>
        </div>

        <h3 className="text-lg font-bold text-white mb-2">{ann.title}</h3>
        <p className="text-sm text-gray-300 leading-relaxed mb-2 whitespace-pre-wrap">
          {ann.message}
        </p>

        <InteractionFooter {...footerProps} />
      </div>
    );
  }

  /* --- RENDER GENERIC ACTIVITY --- */
  if (item.activity) {
    const act = item.activity;
    return (
      <div className="p-5 rounded-3xl bg-white/5 border border-white/5 hover:border-gray-500/30 hover:bg-white/[0.07] transition-all">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gray-500/10 flex items-center justify-center text-gray-400 shrink-0">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">
                {act.actor_name}
              </span>
              <span className="text-xs text-gray-500">in</span>
              <span className="font-bold text-sm text-white">
                {act.community_name}
              </span>
            </div>
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
              {act.verb} • {new Date(act.timestamp).toLocaleDateString()}
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-300 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5">
          {(act.metadata?.title as string) || "Performed an action"}
        </p>

        <InteractionFooter {...footerProps} />
      </div>
    );
  }

  return null;
}
