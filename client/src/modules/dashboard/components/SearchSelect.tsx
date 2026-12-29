
import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface Option {
  id: number;
  name: string;
  description?: string;
}

interface SearchSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSelectOption?: (option: Option) => void;
  options: Option[];
  allowNew?: boolean;
  required?: boolean;
  className?: string;
}

export const inputClass =
  'h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15';

export const labelClass =
  'mb-1 block text-xs font-medium text-gray-700';

function SearchSelect({
  label,
  value,
  onChange,
  onSelectOption,
  options = [],
  allowNew = false,
  required,
  className = '',
}: SearchSelectProps) {
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);

  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const typed = (query ?? '').trim();
  const search = typed.toLowerCase();

  const exact = options.find(
    (option) => option.name.toLowerCase() === search,
  );

  const matches = options
    .filter((option) =>
      option.name.toLowerCase().includes(search),
    )
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase().startsWith(search)) -
        Number(a.name.toLowerCase().startsWith(search)),
    )
    .map((option) => ({
      key: String(option.id),
      name: option.name,
      description: option.description,
      isNew: false,
    }));

  const canAdd = allowNew && search !== '' && !exact;

  const items = canAdd
    ? [
        {
          key: 'new',
          name: typed,
          description: undefined,
          isNew: true,
        },
        ...matches,
      ]
    : matches;

  useEffect(() => {
    if (open) {
      listRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      listRef.current?.children[active]?.scrollIntoView({
        block: 'nearest',
      });
    }
  }, [open, active]);

  const openList = () => {
    if (open) return;

    setOpen(true);

    const index = options.findIndex(
      (option) => option.name === value,
    );

    setActive(Math.max(0, index));
  };

  const close = () => {
    setOpen(false);
    setQuery(null);
  };

  const select = (item: (typeof items)[number]) => {
    onChange(item.name);

    if (!item.isNew) {
      const selectedOption = options.find(
        (option) => String(option.id) === item.key,
      );

      if (selectedOption) {
        onSelectOption?.(selectedOption);
      }
    }

    close();
  };

  const handleBlur = () => {
    if (allowNew && query !== null) {
      onChange(exact?.name ?? typed);
    }

    close();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();

      if (!open) return openList();

      const move = event.key === 'ArrowDown' ? 1 : -1;

      if (items.length) {
        setActive(
          (active + move + items.length) % items.length,
        );
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();

      if (!open) {
        openList();
      } else if (items[active]) {
        select(items[active]);
      }
    } else if (
      event.key === 'Tab' &&
      open &&
      search &&
      !allowNew &&
      items.length
    ) {
      select(items[active]);
    } else if (event.key === 'Escape') {
      close();
    }
  };

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={
          open && items[active]
            ? `${id}-${active}`
            : undefined
        }
        autoComplete="off"
        required={required}
        placeholder={
          allowNew ? 'Search or type new' : 'Search'
        }
        className={inputClass}
        value={query ?? value}
        onFocus={openList}
        onClick={openList}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActive(0);

          if (allowNew || event.target.value === '') {
            onChange(event.target.value);
          }
        }}
      />

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-300 bg-white py-1 shadow-lg"
        >
          {items.map((item, index) => (
            <li
              key={item.key}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => select(item)}
              onMouseMove={() => setActive(index)}
              className={`cursor-pointer px-3 py-2 text-sm ${
                index === active
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-gray-800'
              }`}
            >
              <div className="font-medium">
                {item.isNew
                  ? `Add “${item.name}”`
                  : item.name}
              </div>

              {item.description && (
                <div className="mt-0.5 text-xs text-gray-500">
                  {item.description}
                </div>
              )}
            </li>
          ))}

          {!items.length && (
            <li className="px-3 py-2 text-sm text-gray-500">
              No results
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

export default SearchSelect;
