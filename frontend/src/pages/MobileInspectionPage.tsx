import { useEffect, useState } from "react";
import { ArrowLeft, Camera, CheckCircle2, ClipboardCheck, Save } from "lucide-react";
import { apiClient } from "../services/api";

type Task = {
  id: string;
  title: string;
  category: string;
  location?: string;
  status: string;
  checklist: string[];
};

export default function MobileInspectionPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [comment, setComment] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiClient.get("/mobile/inspection-tasks").then((r) => setTasks(r.data));
  }, []);

  function toggle(item: string) {
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));
  }

  async function validateTask() {
    if (!selectedTask) return;

    await apiClient.post("/mobile/inspection-results", {
      task_id: selectedTask.id,
      title: selectedTask.title,
      checklist_results: checked,
      comment,
      photo_name: photoName,
    });

    setSaved(true);
    setTimeout(() => {
      setSelectedTask(null);
      setChecked({});
      setComment("");
      setPhotoName("");
      setSaved(false);
    }, 800);
  }

  if (selectedTask) {
    const total = selectedTask.checklist.length;
    const done = selectedTask.checklist.filter((item) => checked[item]).length;

    return (
      <div className="mobile-page">
        <div className="mobile-header">
          <button onClick={() => setSelectedTask(null)}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>{selectedTask.title}</h1>
            <p>{selectedTask.location || selectedTask.category}</p>
          </div>
        </div>

        <div className="mobile-progress">
          <strong>{done}/{total}</strong>
          <span>points contrôlés</span>
        </div>

        <div className="mobile-card">
          {selectedTask.checklist.map((item) => (
            <button
              key={item}
              className={`check-row ${checked[item] ? "checked" : ""}`}
              onClick={() => toggle(item)}
            >
              <span>{checked[item] ? "✓" : ""}</span>
              {item}
            </button>
          ))}
        </div>

        <div className="mobile-card">
          <label className="photo-button">
            <Camera size={20} />
            Ajouter une photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => setPhotoName(e.target.files?.[0]?.name || "")}
            />
          </label>

          {photoName && <p className="photo-name">Photo : {photoName}</p>}

          <textarea
            placeholder="Commentaire / anomalie relevée..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <button className="mobile-validate" onClick={validateTask}>
          {saved ? <CheckCircle2 size={20} /> : <Save size={20} />}
          {saved ? "Enregistré" : "Valider le contrôle"}
        </button>
      </div>
    );
  }

  return (
    <div className="mobile-page">
      <div className="mobile-title">
        <ClipboardCheck size={32} />
        <h1>Mes missions</h1>
        <p>Contrôles chantier à réaliser avant jeudi soir</p>
      </div>

      <div className="mission-list">
        {tasks.map((task) => (
          <button
            key={task.id}
            className="mission-card"
            onClick={() => setSelectedTask(task)}
          >
            <div>
              <span>{task.category}</span>
              <h2>{task.title}</h2>
              <p>{task.location}</p>
            </div>
            <strong>Ouvrir</strong>
          </button>
        ))}
      </div>
    </div>
  );
}