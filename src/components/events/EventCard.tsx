// src/components/events/EventCard.tsx
import { Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface EventCardProps {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  attendees?: number;
  image?: string;
  slug: string;
  isRegistered?: boolean;
}

export default function EventCard({
  title,
  description,
  date,
  location,
  attendees,
  image,
  slug,
  isRegistered,
}: EventCardProps) {
  return (
    <div className="group relative flex flex-col h-full bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/10 hover:-translate-y-1">
      {/* Image / Gradient Placeholder */}
      <div className="h-48 relative overflow-hidden bg-white/5">
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
            <Calendar className="w-12 h-12 text-white/20" />
          </div>
        )}

        {/* Date Badge */}
        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <Calendar className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-bold text-white">{date}</span>
        </div>

        {/* Registered Badge */}
        {isRegistered && (
          <div className="absolute top-4 right-4 bg-green-500/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-lg">
            Registered
          </div>
        )}
      </div>

      <div className="flex-1 p-5 flex flex-col">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-purple-300 transition-colors">
          {title}
        </h3>

        <p className="text-sm text-gray-400 line-clamp-2 mb-4 flex-1">
          {description}
        </p>

        <div className="space-y-3 mb-5">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="truncate">{location}</span>
          </div>

          {attendees !== undefined && (
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Users className="w-4 h-4 text-gray-500" />
              <span>{attendees} attendees</span>
            </div>
          )}
        </div>

        <Link
          to={`/events/${slug}`}
          className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:text-white text-gray-300 text-sm font-semibold transition-all group-hover:border-white/20"
        >
          <span>View Details</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
