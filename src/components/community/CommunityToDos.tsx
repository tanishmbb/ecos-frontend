import { useEffect, useState } from "react";
import { createCommunityToDo, fetchCommunityToDos } from "@api/communities.api";
import type { CommunityToDo } from "@models/community";
import { useCommunity } from "@community/hooks";
import { Button } from "@components/ui/Button";
import { Card } from "@components/ui/Card";
import { Input } from "@components/ui/Input";

export default function CommunityToDos() {
  const { activeMembership, isOrganizer } = useCommunity();
  const [todos, setTodos] = useState<CommunityToDo[]>([]);
  const [loading, setLoading] = useState(true);
  const [createMode, setCreateMode] = useState(false);

  // Create form state
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  useEffect(() => {
    if (!activeMembership) return;
    loadToDos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMembership]);

  const loadToDos = async () => {
    if (!activeMembership) return;
    setLoading(true);
    try {
      const data = await fetchCommunityToDos(activeMembership.community);
      setTodos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMembership || !title) return;

    try {
      await createCommunityToDo(activeMembership.community, {
        title,
        priority,
        status: "planned",
        description: "",
      });
      setCreateMode(false);
      setTitle("");
      loadToDos();
    } catch (err) {
      console.error("Failed to create todo", err);
    }
  };

  if (loading) return <div className="text-gray-400">Loading tasks...</div>;

  const todoByStatus = {
    planned: todos.filter((t) => t.status === "planned"),
    active: todos.filter((t) => t.status === "active"),
    completed: todos.filter((t) => t.status === "completed"),
  };

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Community Tasks</h2>
        {isOrganizer && (
          <Button onClick={() => setCreateMode(!createMode)} size="sm">
            {createMode ? "Cancel" : "New Task"}
          </Button>
        )}
      </header>

      {createMode && (
        <Card className="p-4 border-purple-500/50">
          <form onSubmit={handleCreate} className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="text-xs text-gray-400">Task Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Priority</label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as "low" | "medium" | "high")
                }
                className="block w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2 text-white focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <Button type="submit">Add</Button>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Column
          title="Planned"
          items={todoByStatus.planned}
          color="bg-gray-500"
        />
        <Column
          title="In Progress"
          items={todoByStatus.active}
          color="bg-blue-500"
        />
        <Column
          title="Completed"
          items={todoByStatus.completed}
          color="bg-green-500"
        />
      </div>
    </div>
  );
}

function Column({
  title,
  items,
  color,
}: {
  title: string;
  items: CommunityToDo[];
  color: string;
}) {
  return (
    <div className="bg-white/5 rounded-xl p-4 min-h-75">
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <h3 className="font-semibold text-gray-300">{title}</h3>
        <span className="text-xs text-gray-500 ml-auto">{items.length}</span>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-3 bg-black/40 rounded-lg border border-white/5 hover:border-white/20 transition"
          >
            <div className="flex justify-between items-start">
              <p className="text-sm font-medium text-white">{item.title}</p>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded ${
                  item.priority === "high"
                    ? "bg-red-500/20 text-red-300"
                    : item.priority === "medium"
                    ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-gray-500/20 text-gray-300"
                }`}
              >
                {item.priority}
              </span>
            </div>
            {item.assigned_to && (
              <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                <div className="w-4 h-4 rounded-full bg-purple-900 flex items-center justify-center text-[8px]">
                  U
                </div>
                Assigned
              </div>
            )}
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-center py-8 text-gray-600 text-xs italic">
            Empty
          </div>
        )}
      </div>
    </div>
  );
}
