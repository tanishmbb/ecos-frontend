import { useEffect, useState } from "react";
import { Plus, FolderGit2 } from "lucide-react";
import { fetchProjects, type Project } from "@api/projects";
import CreateProjectModal from "@components/projects/CreateProjectModal";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Projects (n-COS)
          </h1>
          <p className="text-gray-400">
            Collaborative initiatives across communities.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-xl font-bold hover:bg-gray-200 transition"
        >
          <Plus className="w-5 h-5" /> New Project
        </button>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <div
            key={p.id}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-white/20 transition group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                <FolderGit2 className="w-6 h-6" />
              </div>
              <span
                className={`px-2 py-1 rounded text-xs font-mono uppercase ${
                  p.status === "active"
                    ? "bg-green-500/10 text-green-400"
                    : "bg-gray-500/10 text-gray-400"
                }`}
              >
                {p.status}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
              {p.title}
            </h3>
            <p className="text-gray-400 text-sm line-clamp-2 mb-4">
              {p.description}
            </p>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-white/5">
              <span>{p.community_name}</span>
              <span>By {p.owner_name}</span>
            </div>
          </div>
        ))}

        {!loading && projects.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-500 border border-white/5 rounded-2xl border-dashed">
            <p>No projects yet. Be the first to start one!</p>
          </div>
        )}
      </div>

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}
