
import { useState } from "react";
import {
  emptyEquipment,
  equipmentAllergens,
  type EquipmentRecord,
  type EquipmentUsage,
} from "./equipment-data";

type Props = {
  equipment: EquipmentRecord[];
  onChange: (items: EquipmentRecord[]) => void;
};

function EquipmentIcon() {
  return (
    <div className="equipment-icon">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 11h18" />
        <path d="M3 11c0 5 4 9 9 9s9-4 9-9" />
        <path d="M9 21h6" />
        <path d="m14 11 5-8" />
        <path d="m17 2 4 2" />
      </svg>
    </div>
  );
}

export function EquipmentLibrary({
  equipment,
  onChange,
}: Props) {
  const [mode, setMode] = useState<
    "list" | "add" | "edit" | "view"
  >("list");

  const [draft, setDraft] =
    useState<EquipmentRecord>({
      ...emptyEquipment,
    });

  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] =
    useState<string | null>(null);

  const update = (
    changes: Partial<EquipmentRecord>
  ) => {
    setDraft((previous) => ({
      ...previous,
      ...changes,
    }));
  };

  const backToList = () => {
    setMode("list");
    setDeleteId(null);
  };

  const addEquipment = () => {
    setDraft({
      ...emptyEquipment,
      allergens: [],
    });
    setMode("add");
  };

  const openEquipment = (
    item: EquipmentRecord,
    nextMode: "view" | "edit"
  ) => {
    setDraft({
      ...item,
      allergens: [...item.allergens],
    });
    setMode(nextMode);
  };

  const toggleAllergen = (allergen: string) => {
    update({
      exposureKnown: true,
      allergens: draft.allergens.includes(allergen)
        ? draft.allergens.filter(
            (item) => item !== allergen
          )
        : [...draft.allergens, allergen],
    });
  };

  const saveEquipment = () => {
    if (!draft.name.trim()) return;

    const record: EquipmentRecord = {
      ...draft,
      id: draft.id || crypto.randomUUID(),
      name: draft.name.trim(),
      allergens: draft.exposureKnown
        ? draft.allergens
        : [],
      notes: draft.notes.trim(),
    };

    if (mode === "edit") {
      onChange(
        equipment.map((item) =>
          item.id === record.id ? record : item
        )
      );
    } else {
      onChange([...equipment, record]);
    }

    backToList();
  };

  const removeEquipment = (id: string) => {
    onChange(
      equipment.filter((item) => item.id !== id)
    );
    backToList();
  };

  const exposureText = (item: EquipmentRecord) => {
    if (!item.exposureKnown) {
      return "Previous exposure unknown";
    }

    return item.allergens.length
      ? item.allergens.join(", ")
      : "No known exposure reported";
  };

  const filteredEquipment = equipment.filter(
    (item) =>
      item.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  );

  // ADD AND EDIT SCREEN

  if (mode === "add" || mode === "edit") {
    return (
      <section className="eq-library">
        <button
          className="eq-back"
          onClick={backToList}
        >
          ← Back to equipment
        </button>

        <h2>
          {mode === "add"
            ? "Add Equipment"
            : "Edit Equipment"}
        </h2>

        <div className="eq-form">
          <div className="eq-icon-center">
            <EquipmentIcon />
          </div>

          <label className="eq-label">
            Equipment name *
            <input
              className="eq-input"
              placeholder="e.g. Mixing Bowl"
              value={draft.name}
              onChange={(e) =>
                update({ name: e.target.value })
              }
            />
          </label>

          <div className="eq-field">
            <strong>How is this equipment used?</strong>

            <div className="eq-options">
              {(
                [
                  "Shared",
                  "Dedicated",
                  "Unknown",
                ] as EquipmentUsage[]
              ).map((usage) => (
                <button
                  key={usage}
                  type="button"
                  aria-pressed={draft.usage === usage}
                  className={`eq-chip ${
                    draft.usage === usage
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => update({ usage })}
                >
                  {usage}
                </button>
              ))}
            </div>
          </div>

          <div className="eq-field">
            <strong>
              Known previous allergen exposure
            </strong>

            <p className="eq-muted">
              Select allergens previously handled
              using this equipment.
            </p>

            <div className="eq-options">
              {equipmentAllergens.map((allergen) => (
                <button
                  key={allergen}
                  type="button"
                  aria-pressed={
                    draft.exposureKnown &&
                    draft.allergens.includes(allergen)
                  }
                  className={`eq-chip ${
                    draft.exposureKnown &&
                    draft.allergens.includes(allergen)
                      ? "selected"
                      : ""
                  }`}
                  onClick={() =>
                    toggleAllergen(allergen)
                  }
                >
                  {allergen}
                </button>
              ))}

              <button
                type="button"
                aria-pressed={
                  draft.exposureKnown &&
                  draft.allergens.length === 0
                }
                className={`eq-chip ${
                  draft.exposureKnown &&
                  draft.allergens.length === 0
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  update({
                    exposureKnown: true,
                    allergens: [],
                  })
                }
              >
                None known
              </button>

              <button
                type="button"
                aria-pressed={!draft.exposureKnown}
                className={`eq-chip ${
                  !draft.exposureKnown
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  update({
                    exposureKnown: false,
                    allergens: [],
                  })
                }
              >
                Unknown
              </button>
            </div>
          </div>

          <label className="eq-label">
            Last cleaned (optional)
            <input
              className="eq-input"
              type="date"
              value={draft.lastCleaned}
              onChange={(e) =>
                update({
                  lastCleaned: e.target.value,
                })
              }
            />
          </label>

          <label className="eq-label">
            Notes (optional)
            <textarea
              className="eq-input"
              rows={3}
              placeholder="Add any useful information..."
              value={draft.notes}
              onChange={(e) =>
                update({ notes: e.target.value })
              }
            />
          </label>

          <button
            className="eq-primary"
            disabled={!draft.name.trim()}
            onClick={saveEquipment}
          >
            Save Equipment
          </button>

          <button
            className="eq-secondary"
            onClick={backToList}
          >
            Cancel
          </button>
        </div>
      </section>
    );
  }

  // VIEW EQUIPMENT SCREEN

  if (mode === "view") {
    return (
      <section className="eq-library">
        <button
          className="eq-back"
          onClick={backToList}
        >
          ← Back to equipment
        </button>

        <div className="eq-card">
          <div className="eq-card-header">
            <EquipmentIcon />

            <div className="eq-card-info">
              <h2>{draft.name}</h2>
              <p>{draft.usage} equipment</p>
            </div>
          </div>

          <div className="eq-detail">
            <strong>Previous allergen exposure</strong>
            <p>{exposureText(draft)}</p>
          </div>

          <div className="eq-detail">
            <strong>Last cleaned</strong>
            <p>
              {draft.lastCleaned || "Not recorded"}
            </p>
          </div>

          <div className="eq-detail">
            <strong>Notes</strong>
            <p>{draft.notes || "No notes added"}</p>
          </div>

          <button
            className="eq-primary"
            onClick={() => setMode("edit")}
          >
            Edit Equipment
          </button>
        </div>

        <div className="eq-notice">
          Cleaning and dedicated equipment do not
          guarantee the absence of allergens.
          Review exposure before preparation.
        </div>
      </section>
    );
  }

  // EQUIPMENT LIBRARY SCREEN

  
// EQUIPMENT LIBRARY SCREEN

return (
  <div className="library-shell">
    <div className="library-toolbar">
      <p>
        Save equipment and its previous allergen
        exposure for future baking assessments.
      </p>

      <button
        className="button primary"
        onClick={addEquipment}
      >
        Add equipment
      </button>
    </div>

    <input
      className="field"
      placeholder="Search equipment..."
      aria-label="Search equipment"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />

    <div className="library-grid">
      {filteredEquipment.length === 0 && (
        <div className="library-card">
          <strong>No equipment found</strong>
          <p>
            {search
              ? "Try another search."
              : "Add your first equipment item."}
          </p>
        </div>
      )}

      {filteredEquipment.map((item) => (
        <article
          className="library-card"
          key={item.id}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
            }}
          >
            <EquipmentIcon />

            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="eyebrow">
                {item.usage.toUpperCase()} EQUIPMENT
              </span>

              <h2>{item.name}</h2>

              <small>
                PREVIOUS ALLERGEN EXPOSURE
              </small>

              <div className="allergen-list">
                {!item.exposureKnown ? (
                  <span>Exposure unknown</span>
                ) : item.allergens.length ? (
                  item.allergens.map((allergen) => (
                    <span key={allergen}>
                      {allergen}
                    </span>
                  ))
                ) : (
                  <span>
                    No known exposure reported
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="library-card-actions">
            <button
              className="button secondary"
              onClick={() =>
                openEquipment(item, "view")
              }
            >
              View
            </button>

            <button
              className="button secondary"
              onClick={() =>
                openEquipment(item, "edit")
              }
            >
              Edit
            </button>

            <button
              className="text-button danger-text"
              onClick={() => setDeleteId(item.id)}
            >
              Delete
            </button>
          </div>

          {deleteId === item.id && (
            <div className="eq-confirm">
              <strong>Delete {item.name}?</strong>

              <p>
                This will remove the equipment
                from your saved library.
              </p>

              <div className="button-row">
                <button
                  className="button danger"
                  onClick={() =>
                    removeEquipment(item.id)
                  }
                >
                  Delete
                </button>

                <button
                  className="button secondary"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </article>
      ))}
    </div>
  </div>
);
}
