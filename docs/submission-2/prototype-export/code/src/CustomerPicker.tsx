
import { useState, useEffect, useRef, useId } from "react";

type Option = { id: string; name: string };

type CustomerPickerProps = {
  customers: { id: string; name: string }[];
  value: string;
  onChange: (value: string) => void;
};

type SearchableDropdownProps = {
  id?: string;
  label: string;
  items: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder: string;
  groupLabel: string;
  fixedOptions?: Option[];
};

export function SearchableDropdown({
  id, label, items, value, onChange,
  placeholder = "Choose an option", searchPlaceholder,
  groupLabel, fixedOptions = [],
}: SearchableDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pickerId = useId();

  const options = fixedOptions;
  const selected = [...options, ...items].find(item => item.id === value);
  const filteredCustomers = items.filter(item =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, []);

  function chooseCustomer(id: string) {
    onChange(id);
    setOpen(false);
    setSearch("");
    triggerRef.current?.focus();
  }

  return (
    <div
      className="customer-dropdown"
      ref={pickerRef}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
          setSearch("");
          triggerRef.current?.focus();
        }
      }}
    >
      <label className="font-[700] text-[14px]" id={`${pickerId}-label`}>
        {label}
      </label>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        className="customer-dropdown-trigger"
        aria-labelledby={`${pickerId}-label ${pickerId}-value`}
        aria-expanded={open}
        aria-controls={
          open ? `${pickerId}-options` : undefined
        }
        onClick={() => {
          setOpen(!open);
          setSearch("");
        }}
      >
        <span id={`${pickerId}-value`}>
          {selected?.name || placeholder}
        </span>

        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{
            transform: open
              ? "rotate(180deg)"
              : "rotate(0deg)",
          }}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className="customer-dropdown-menu"
          id={`${pickerId}-options`}
        >
          <div className="customer-search">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>

            <input
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          {options.map((option) => (
            <button
              type="button"
              key={option.id}
              className="customer-dropdown-option"
              aria-pressed={value === option.id}
              onClick={() => chooseCustomer(option.id)}
            >
              <span>{option.name}</span>

              {value === option.id && (
                <span aria-hidden="true">✓</span>
              )}
            </button>
          ))}

          <div className="customer-list-heading">
            {groupLabel} ({filteredCustomers.length})
          </div>

          <div className="customer-scroll-list">
            {filteredCustomers.map((customer) => (
              <button
                type="button"
                key={customer.id}
                className="customer-dropdown-option"
                aria-pressed={value === customer.id}
                onClick={() =>
                  chooseCustomer(customer.id)
                }
              >
                <span>{customer.name}</span>

                {value === customer.id && (
                  <span aria-hidden="true">✓</span>
                )}
              </button>
            ))}

            {filteredCustomers.length === 0 && (
              <p className="customer-empty">
                {search
                  ? "No matching results"
                  : "No saved items yet"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function CustomerPicker({ customers, value, onChange }: CustomerPickerProps) {
  return (
    <SearchableDropdown
      id="customerSelection"
      label="Optional customer"
      items={customers}
      value={value}
      onChange={onChange}
      placeholder="Select customer"
      searchPlaceholder="Search customers..."
      groupLabel="Saved customers"
      fixedOptions={[
        { id: "one-time", name: "One-time check" },
        { id: "none", name: "No customer selected" },
      ]}
    />
  );
}
