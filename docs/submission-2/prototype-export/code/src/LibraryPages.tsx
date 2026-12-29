import { useState } from "react";
import { DisplayPhotoField, LibraryPhoto, photoCredits, samplePhoto } from "./LibraryPhotos";
import {
  ALLERGEN_OPTIONS,
  type CustomerRecord,
  type IngredientRecord,
  type IngredientSnapshot,
  type RecipeRecord,
} from "./library-data";

const storageMessage = "This browser could not save the change. Storage may be full or unavailable.";

function PhotoCredits() {
  return (
    <a className="text-button inline-flex min-h-11 w-fit items-center underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#824900]" href={photoCredits} target="_blank" rel="noreferrer">
      Sample photo credits
    </a>
  );
}

function ConfirmDialog({
  title,
  message,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => boolean | void;
}) {
  const [error, setError] = useState(false);
  return (
    <div className="dialog-backdrop">
      <div
        className="discard-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="library-dialog-title"
      >
        <h2 id="library-dialog-title">{title}</h2>
        <p>{message}</p>
        {error && <p role="alert">{storageMessage}</p>}
        <div className="button-row">
          <button className="button secondary" autoFocus onClick={onCancel}>
            Keep record
          </button>
          <button className="button danger" onClick={() => setError(onConfirm() === false)}>
            Delete record
          </button>
        </div>
      </div>
    </div>
  );
}

function AllergenPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <fieldset className="allergen-picker">
      <legend>Allergens to avoid</legend>
      <div>
        {ALLERGEN_OPTIONS.map((allergen) => (
          <label key={allergen}>
            <input
              type="checkbox"
              checked={selected.includes(allergen)}
              onChange={() =>
                onChange(
                  selected.includes(allergen)
                    ? selected.filter((item) => item !== allergen)
                    : [...selected, allergen],
                )
              }
            />
            <span>{allergen}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CustomersLibrary({
  records,
  onSave,
  onDelete,
}: {
  records: CustomerRecord[];
  onSave: (record: CustomerRecord) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState<CustomerRecord | null>(null);
  const [deleting, setDeleting] = useState<CustomerRecord | null>(null);
  const [name, setName] = useState("");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [unknown, setUnknown] = useState(false);

  const start = (record?: CustomerRecord) => {
    setEditing(
      record || {
        id: "",
        name: "",
        allergens: [],
        customRequirements: "",
        allergyInfoUnknown: false,
      },
    );
    setName(record?.name || "");
    setAllergens(record?.allergens || []);
    setCustom(record?.customRequirements || "");
    setUnknown(record?.allergyInfoUnknown || false);
  };
  const save = () => {
    if (!name.trim()) return;
    onSave({
      id: editing?.id || `customer-${Date.now()}`,
      name: name.trim(),
      allergens: unknown ? [] : allergens,
      customRequirements: unknown ? "" : custom.trim(),
      allergyInfoUnknown: unknown,
    });
    setEditing(null);
  };

  return (
    <div className="library-shell">
      <div className="library-toolbar">
        <p>
          Save only the allergy information you need. Phone numbers and addresses are not requested.
        </p>
        <button className="button primary" onClick={() => start()}>
          Add customer
        </button>
      </div>
      {editing && (
        <section className="library-editor" aria-labelledby="customer-editor-title">
          <h2 id="customer-editor-title">{editing.id ? "Edit customer" : "Add customer"}</h2>
          <label htmlFor="customerRecordName">Name or nickname</label>
          <input
            id="customerRecordName"
            className="field"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <label className="unknown-option">
            <input
              type="checkbox"
              checked={unknown}
              onChange={(event) => setUnknown(event.target.checked)}
            />
            <span>Allergy information is unknown</span>
          </label>
          {!unknown && (
            <>
              <AllergenPicker selected={allergens} onChange={setAllergens} />
              <label htmlFor="customRequirements">Other allergy requirements</label>
              <textarea
                id="customRequirements"
                className="short"
                value={custom}
                onChange={(event) => setCustom(event.target.value)}
                placeholder="Example: Avoid products with tree-nut precautionary statements"
              />
            </>
          )}
          <div className="button-row">
            <button className="button primary" disabled={!name.trim()} onClick={save}>
              Save customer
            </button>
            <button className="button secondary" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
      <div className="library-grid">
        {records.map((record) => (
          <article className="library-card" key={record.id}>
            <div>
              <span className="eyebrow">FICTIONAL PROTOTYPE CUSTOMER</span>
              <h2>{record.name}</h2>
              {record.allergyInfoUnknown ? (
                <span className="status status-warning">Allergy information unknown</span>
              ) : (
                <>
                  <small>ALLERGENS TO AVOID</small>
                  <div className="allergen-list">
                    {record.allergens.length ? (
                      record.allergens.map((item) => <span key={item}>{item}</span>)
                    ) : (
                      <span>None recorded</span>
                    )}
                  </div>
                  {record.customRequirements && <p>{record.customRequirements}</p>}
                </>
              )}
            </div>
            <div className="library-card-actions">
              <button className="button secondary" onClick={() => start(record)}>
                Edit
              </button>
              <button className="text-button danger-text" onClick={() => setDeleting(record)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="This customer will no longer be available for new checks. Saved assessment snapshots will not change."
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onDelete(deleting.id);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

export function IngredientsLibrary({
  records,
  onSave,
  onDelete,
  onView,
}: {
  records: IngredientRecord[];
  onSave: (record: IngredientRecord) => boolean;
  onDelete: (id: string) => boolean;
  onView: (id: string) => void;
}) {
  const [editing, setEditing] = useState<IngredientRecord | null>(null);
  const [deleting, setDeleting] = useState<IngredientRecord | null>(null);
  const [draft, setDraft] = useState<IngredientRecord | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const start = (record?: IngredientRecord) => {
    setSaveError(false);
    setPhotoBusy(false);
    const value = record || {
      id: "",
      name: "",
      brand: "",
      ingredientStatement: "",
      confirmedAllergens: [],
      precautionaryStatements: [],
      source: "manual" as const,
    };
    setEditing(value);
    setDraft({
      ...value,
      confirmedAllergens: [...value.confirmedAllergens],
      precautionaryStatements: [...value.precautionaryStatements],
    });
  };
  const update = (patch: Partial<IngredientRecord>) =>
    setDraft((value) => (value ? { ...value, ...patch } : value));
  const upload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      update({ imageName: file.name, imageData: String(reader.result), source: "manual" });
    reader.readAsDataURL(file);
  };
  const simulated = () =>
    update({
      name: "Almond Flour",
      brand: "Golden Spoon",
      ingredientStatement: "Blanched ground almonds.",
      confirmedAllergens: ["Almonds"],
      precautionaryStatements: ["Peanuts"],
      source: "simulated",
      imageName: "golden-spoon-sample-label.jpg",
      imageData: undefined,
    });

  return (
    <div className="library-shell">
      <div className="library-toolbar">
        <p>Keep package details for checks. Food photos are illustrative, not labels or allergen evidence.</p>
        <button className="button primary" disabled={photoBusy} onClick={() => start()}>
          Add ingredient
        </button>
      </div>
      {editing && draft && (
        <section className="library-editor" aria-labelledby="ingredient-editor-title">
          <h2 id="ingredient-editor-title">{editing.id ? "Edit ingredient" : "Add ingredient"}</h2>
          <div className="scan-options compact-scan-options">
            <label className="scan-option" htmlFor="libraryCamera">
              <input
                id="libraryCamera"
                className="sr-only"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) => upload(event.target.files?.[0])}
              />
              <strong>Take a photo</strong>
              <small>Use your camera</small>
            </label>
            <label className="scan-option" htmlFor="libraryUpload">
              <input
                id="libraryUpload"
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(event) => upload(event.target.files?.[0])}
              />
              <strong>Upload image</strong>
              <small>Choose a label photo</small>
            </label>
            <button className="scan-option" onClick={() => update({ source: "manual" })}>
              <strong>Enter manually</strong>
              <small>Confirm the package yourself</small>
            </button>
          </div>
          <button className="text-button" onClick={simulated}>
            Use clearly identified simulated sample extraction
          </button>
          {draft.imageName && (
            <div className="file-preview">
              {draft.imageData ? (
                <img src={draft.imageData} alt="Saved ingredient label preview" />
              ) : (
                <div className="sample-preview">GS</div>
              )}
              <div>
                <strong>{draft.imageName}</strong>
                <small>
                  {draft.source === "simulated"
                    ? "Simulated sample extraction"
                    : "Manually added image"}
                </small>
                <div>
                  <label className="text-button" htmlFor="libraryUpload">
                    Replace
                  </label>
                  <button
                    className="text-button danger-text"
                    onClick={() => update({ imageName: undefined, imageData: undefined })}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}
          <label htmlFor="libraryIngredientName">Ingredient name</label>
          <input
            id="libraryIngredientName"
            className="field"
            value={draft.name}
            onChange={(event) => update({ name: event.target.value })}
          />
          <DisplayPhotoField
            key={editing.id}
            sample={samplePhoto(draft.id, draft.name)}
            value={draft.displayPhoto}
            onChange={(displayPhoto) => update({ displayPhoto })}
            onBusy={setPhotoBusy}
          />
          <label htmlFor="libraryIngredientBrand">Brand</label>
          <input
            id="libraryIngredientBrand"
            className="field"
            value={draft.brand}
            onChange={(event) => update({ brand: event.target.value })}
          />
          <label htmlFor="libraryIngredientStatement">Ingredient statement</label>
          <textarea
            id="libraryIngredientStatement"
            value={draft.ingredientStatement}
            onChange={(event) => update({ ingredientStatement: event.target.value })}
          />
          <AllergenPicker
            selected={draft.confirmedAllergens}
            onChange={(value) => update({ confirmedAllergens: value })}
          />
          <label htmlFor="libraryPrecautionary">Precautionary statements</label>
          <input
            id="libraryPrecautionary"
            className="field"
            value={draft.precautionaryStatements.join(", ")}
            onChange={(event) =>
              update({
                precautionaryStatements: event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              })
            }
            placeholder="Separate with commas"
          />
          <div className={`source-banner ${draft.source}`}>
            <strong>
              {draft.source === "simulated"
                ? "Simulated extraction"
                : "Manually confirmed information"}
            </strong>
            <span>
              {draft.source === "simulated"
                ? "Check this sample against the displayed fields."
                : "This information was entered or confirmed by the baker."}
            </span>
          </div>
          {saveError && <p role="alert">{storageMessage} Try removing the display photo and saving again.</p>}
          <div className="button-row">
            <button
              className="button primary"
              disabled={photoBusy || !draft.name.trim() || !draft.brand.trim()}
              onClick={() => {
                if (!onSave({ ...draft, id: draft.id || `ingredient-${Date.now()}` })) {
                  setSaveError(true);
                  return;
                }
                setEditing(null);
                setDraft(null);
              }}
            >
              Save ingredient
            </button>
            <button
              className="button secondary"
              onClick={() => {
                setPhotoBusy(false);
                setEditing(null);
                setDraft(null);
              }}
            >
              Cancel
            </button>
          </div>
        </section>
      )}
      <div className="library-grid">
        {records.map((record) => {
          const photo = record.displayPhoto ?? samplePhoto(record.id, record.name);
          return (
            <article className="library-card wrap-anywhere" key={record.id}>
              <div>
                <div className="flex items-center gap-3">
                  <LibraryPhoto key={photo} src={photo} />
                  <div className="min-w-0">
                    <h2 className="leading-tight">{record.name}</h2>
                    <p>{record.brand}</p>
                    <span className={`source-pill mt-1 text-xs! ${record.source}`}>
                      {record.source === "simulated" ? "Simulated extraction" : "Manually confirmed"}
                    </span>
                  </div>
                </div>
                <div className="mt-3 mb-1 text-sm font-semibold">Confirmed allergens</div>
                <div className="allergen-list [&_span]:text-sm!">
                  {record.confirmedAllergens.length ? (
                    record.confirmedAllergens.map((item) => <span key={item}>{item}</span>)
                  ) : (
                    <span>None recorded</span>
                  )}
                </div>
                <div className="mt-2 mb-1 text-sm font-semibold">Precautionary</div>
                <p>{record.precautionaryStatements.join(", ") || "None recorded"}</p>
              </div>
              <div className="library-card-actions">
                <button className="button secondary" onClick={() => onView(record.id)}>
                  View
                </button>
                <button className="button secondary" disabled={photoBusy} onClick={() => start(record)}>
                  Edit
                </button>
                <button className="text-button danger-text min-h-11" onClick={() => setDeleting(record)}>
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <PhotoCredits />
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="Recipes using this ingredient will keep their saved allergen snapshot and show that the library record was removed."
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            if (!onDelete(deleting.id)) return false;
            if (editing?.id === deleting.id) {
              setEditing(null);
              setDraft(null);
              setPhotoBusy(false);
            }
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

export function RecipesLibrary({
  records,
  ingredients,
  onSave,
  onDelete,
  onView,
}: {
  records: RecipeRecord[];
  ingredients: IngredientRecord[];
  onSave: (record: RecipeRecord) => boolean;
  onDelete: (id: string) => boolean;
  onView: (id: string) => void;
}) {
  const [editing, setEditing] = useState<RecipeRecord | null>(null);
  const [deleting, setDeleting] = useState<RecipeRecord | null>(null);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [displayPhoto, setDisplayPhoto] = useState<string>();
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const start = (record?: RecipeRecord) => {
    setSaveError(false);
    setPhotoBusy(false);
    setDisplayPhoto(record?.displayPhoto);
    setEditing(
      record || { id: "", name: "", ingredientIds: [], ingredientSnapshots: [], tone: "amber" },
    );
    setName(record?.name || "");
    setSelected(
      record?.ingredientIds.filter((id) => ingredients.some((item) => item.id === id)) || [],
    );
  };
  const resolved = (record: RecipeRecord) =>
    record.ingredientSnapshots.map(
      (snapshot) => ingredients.find((item) => item.id === snapshot.id) || snapshot,
    );
  const save = () => {
    const snapshots: IngredientSnapshot[] = ingredients.filter((item) => selected.includes(item.id))
      .map(({ displayPhoto: _photo, ...ingredient }) => ingredient);
    snapshots.push(...removedSnapshots);
    if (!onSave({
      id: editing?.id || `recipe-${Date.now()}`,
      name: name.trim(),
      ingredientIds: [...selected, ...removedSnapshots.map((item) => item.id)],
      ingredientSnapshots: snapshots,
      tone: editing?.tone || "amber",
      displayPhoto,
    })) {
      setSaveError(true);
      return;
    }
    setEditing(null);
  };
  const removedSnapshots = editing?.ingredientSnapshots.filter(
    (item) => !ingredients.some((ingredient) => ingredient.id === item.id),
  ) ?? [];

  return (
    <div className="library-shell">
      <div className="library-toolbar">
        <p>Build recipes from saved ingredients to reuse their label information.</p>
        <button className="button primary" disabled={photoBusy} onClick={() => start()}>
          Add recipe
        </button>
      </div>
      {editing && (
        <section className="library-editor" aria-labelledby="recipe-editor-title">
          <h2 id="recipe-editor-title">{editing.id ? "Edit recipe" : "Add recipe"}</h2>
          <label htmlFor="recipeRecordName">Recipe name</label>
          <input
            id="recipeRecordName"
            className="field"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <DisplayPhotoField
            key={editing.id}
            sample={samplePhoto(editing.id, name)}
            value={displayPhoto}
            onChange={setDisplayPhoto}
            onBusy={setPhotoBusy}
            recipe
          />
          <fieldset className="ingredient-picker max-h-none! min-w-0 overflow-visible!">
            <legend>Choose saved ingredients</legend>
            {ingredients.map((ingredient) => (
              <label key={ingredient.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(ingredient.id)}
                  onChange={() =>
                    setSelected(
                      selected.includes(ingredient.id)
                        ? selected.filter((id) => id !== ingredient.id)
                        : [...selected, ingredient.id],
                    )
                  }
                />
                <span>
                  <strong>{ingredient.name}</strong>
                  <small>
                    {ingredient.brand} ·{" "}
                    {ingredient.confirmedAllergens.join(", ") || "No confirmed allergens recorded"}
                  </small>
                </span>
              </label>
            ))}
          </fieldset>
          {removedSnapshots.length > 0 && (
            <p className="record-warning">
              Saved allergen information is retained for removed ingredients: {removedSnapshots.map((item) => item.name).join(", ")}.
            </p>
          )}
          {saveError && <p role="alert">{storageMessage} Try removing the display photo and saving again.</p>}
          <div className="button-row">
            <button
              className="button primary"
              disabled={photoBusy || !name.trim() || (!selected.length && !removedSnapshots.length)}
              onClick={save}
            >
              Save recipe
            </button>
            <button className="button secondary" onClick={() => {
              setPhotoBusy(false);
              setEditing(null);
            }}>
              Cancel
            </button>
          </div>
        </section>
      )}
      <div className="library-grid">
        {records.map((record) => {
          const photo = record.displayPhoto ?? samplePhoto(record.id, record.name);
          const recipeIngredients = resolved(record);
          const allergens = [
            ...new Set(recipeIngredients.flatMap((item) => item.confirmedAllergens)),
          ];
          const precautions = [
            ...new Set(recipeIngredients.flatMap((item) => item.precautionaryStatements)),
          ];
          const removed = record.ingredientSnapshots.filter(
            (snapshot) => !ingredients.some((item) => item.id === snapshot.id),
          );
          const missing = recipeIngredients.filter(
            (item) =>
              !item.ingredientStatement ||
              (!item.confirmedAllergens.length && !item.precautionaryStatements.length),
          );
          return (
            <article className="library-card wrap-anywhere" key={record.id}>
              <div>
                <LibraryPhoto key={photo} src={photo} wide />
                <h2>{record.name}</h2>
                <div className="mt-2 mb-1 text-sm font-semibold">Known ingredient allergens</div>
                <div className="allergen-list [&_span]:text-sm!">
                  {allergens.length ? (
                    allergens.map((item) => <span key={item}>{item}</span>)
                  ) : (
                    <span>None recorded</span>
                  )}
                </div>
                <div className="mt-2 mb-1 text-sm font-semibold">Precautionary statements</div>
                <p>{precautions.join(", ") || "None recorded"}</p>
                {removed.length > 0 && (
                  <p className="record-warning">
                    Removed from library: {removed.map((item) => item.name).join(", ")}. Saved
                    allergen snapshots are retained.
                  </p>
                )}
                {missing.length > 0 && (
                  <p className="record-warning">
                    Missing information for: {missing.map((item) => item.name).join(", ")}
                  </p>
                )}
              </div>
              <div className="library-card-actions">
                <button className="button secondary" onClick={() => onView(record.id)}>
                  View
                </button>
                <button className="button secondary" disabled={photoBusy} onClick={() => start(record)}>
                  Edit
                </button>
                <button className="text-button danger-text min-h-11" onClick={() => setDeleting(record)}>
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <PhotoCredits />
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message="The recipe will be removed from your library. Existing assessment snapshots will not change."
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            if (!onDelete(deleting.id)) return false;
            if (editing?.id === deleting.id) {
              setEditing(null);
              setPhotoBusy(false);
            }
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}
