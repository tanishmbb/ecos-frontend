// src/components/dashboard/DashboardQuickActions.tsx
import { Link } from "react-router-dom";
import { Search, Ticket, User, ShieldCheck } from "lucide-react";

export default function DashboardQuickActions() {
  const actions = [
    {
      label: "Find Communities",
      icon: Search,
      to: "/cos",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20 group-hover:border-blue-500/40",
    },
    {
      label: "My Certificates",
      icon: ShieldCheck,
      to: "/app/certificates",
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20 group-hover:border-purple-500/40",
    },
    {
      label: "My Tickets",
      icon: Ticket,
      to: "/app/registrations",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20 group-hover:border-emerald-500/40",
    },
    {
      label: "Edit Profile",
      icon: User,
      to: "/app/profile",
      color: "text-pink-400",
      bg: "bg-pink-500/10",
      border: "border-pink-500/20 group-hover:border-pink-500/40",
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      {actions.map((action, i) => (
        <Link
          key={i}
          to={action.to}
          className={`
            group flex items-center gap-4 p-3 rounded-xl
            transition-all duration-200 hover:translate-x-1
          `}
          style={{
            backgroundColor: "var(--bg-card)",
            border: "1px solid var(--border-primary)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-card-hover)";
            e.currentTarget.style.borderColor = "var(--accent-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "var(--bg-card)";
            e.currentTarget.style.borderColor = "var(--border-primary)";
          }}
        >
          <div
            className={`p-2 rounded-lg ${action.bg} ${action.color} group-hover:scale-110 transition-transform`}
          >
            <action.icon className="w-5 h-5" />
          </div>
          <span
            className="text-sm font-medium transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            {action.label}
          </span>
        </Link>
      ))}
    </div>
  );
}
