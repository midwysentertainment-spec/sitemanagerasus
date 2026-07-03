import { useState } from "react";
import { apiClient } from "../../services/api";
import { useNavigate } from "react-router-dom";

type Level = {
  name: string;
};

type Building = {
  name: string;
  levels: Level[];
};

export default function NewProjectWizard() {
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState("");
  const [address, setAddress] = useState("");
  const [buildings, setBuildings] = useState<Building[]>([
    { name: "", levels: [{ name: "" }] },
  ]);

  const [loading, setLoading] = useState(false);

  function updateBuilding(index: number, name: string) {
    const copy = [...buildings];
    copy[index].name = name;
    setBuildings(copy);
  }

  function addBuilding() {
    setBuildings([...buildings, { name: "", levels: [{ name: "" }] }]);
  }

  function removeBuilding(index: number) {
    setBuildings(buildings.filter((_, i) => i !== index));
  }

  function updateLevel(buildingIndex: number, levelIndex: number, name: string) {
    const copy = [...buildings];
    copy[buildingIndex].levels[levelIndex].name = name;
    setBuildings(copy);
  }

  function addLevel(buildingIndex: number) {
    const copy = [...buildings];
    copy[buildingIndex].levels.push({ name: "" });
    setBuildings(copy);
  }

  function removeLevel(buildingIndex: number, levelIndex: number) {
    const copy = [...buildings];
    copy[buildingIndex].levels = copy[buildingIndex].levels.filter(
      (_, i) => i !== levelIndex
    );
    setBuildings(copy);
  }

  const createProject = async () => {
    setLoading(true);

    try {
      const payload = {
        name: projectName.trim(),
        address: address.trim(),
        buildings: buildings
          .filter((building) => building.name.trim())
          .map((building) => ({
            name: building.name.trim(),
            levels: building.levels
              .filter((level) => level.name.trim())
              .map((level) => ({
                name: level.name.trim(),
              })),
          })),
      };

      await apiClient.post("/setup/project", payload);
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wizard-page">
      <h1>Nouveau chantier</h1>

      <input
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        placeholder="Nom du chantier"
      />

      <input
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        placeholder="Adresse"
      />

      <h2>Bâtiments</h2>

      {buildings.map((building, buildingIndex) => (
        <div key={buildingIndex} className="wizard-card">
          <input
            value={building.name}
            onChange={(e) => updateBuilding(buildingIndex, e.target.value)}
            placeholder="Nom du bâtiment, ex : Bâtiment A"
          />

          <h3>Niveaux</h3>

          {building.levels.map((level, levelIndex) => (
            <div key={levelIndex} className="wizard-row">
              <input
                value={level.name}
                onChange={(e) =>
                  updateLevel(buildingIndex, levelIndex, e.target.value)
                }
                placeholder="Niveau, ex : RDC, R+1, R-1"
              />

              <button
                type="button"
                onClick={() => removeLevel(buildingIndex, levelIndex)}
              >
                Supprimer
              </button>
            </div>
          ))}

          <button type="button" onClick={() => addLevel(buildingIndex)}>
            + Ajouter un niveau
          </button>

          {buildings.length > 1 && (
            <button type="button" onClick={() => removeBuilding(buildingIndex)}>
              Supprimer le bâtiment
            </button>
          )}
        </div>
      ))}

      <button type="button" onClick={addBuilding}>
        + Ajouter un bâtiment
      </button>

      <button onClick={createProject} disabled={loading}>
        {loading ? "Création..." : "Créer le chantier"}
      </button>
    </div>
  );
}