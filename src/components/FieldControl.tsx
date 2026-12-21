import { useState } from 'react';
import type { FieldDef, ListField, SimpleField } from '../lib/blocks';
import type { Device } from '../lib/types';
import { deepClone, getByPath } from '../lib/utils';
import { Icon } from './Icon';
import { ImagePicker } from './ImagePicker';

interface SimpleControlProps {
  field: SimpleField;
  value: unknown;
  onChange: (value: unknown) => void;
  idPrefix: string;
  hideLabel?: boolean;
}

const DEVICE_LABELS: { key: Device; label: string; icon: string }[] = [
  { key: 'desktop', label: 'Desktop', icon: 'monitor' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet' },
  { key: 'mobile', label: 'Mobile', icon: 'smartphone' },
];

export function SimpleFieldControl({ field, value, onChange, idPrefix, hideLabel = false }: SimpleControlProps) {
  const id = `${idPrefix}-${field.path.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  const text = value == null ? '' : String(value);

  if (field.kind === 'toggle') {
    return (
      <div className="field field-toggle">
        <button
          type="button"
          id={id}
          role="switch"
          aria-checked={Boolean(value)}
          className={`switch ${value ? 'is-on' : ''}`}
          onClick={() => onChange(!value)}
        >
          <span className="switch-thumb" />
        </button>
        <label htmlFor={id} className="field-toggle-label">
          {field.label}
        </label>
        {field.hint && <p className="field-hint">{field.hint}</p>}
      </div>
    );
  }

  if (field.kind === 'image') {
    return (
      <div className="field">
        {!hideLabel && <span className="field-label">{field.label}</span>}
        <ImagePicker label={field.label} value={text} onChange={(next) => onChange(next)} />
        {field.hint && <p className="field-hint">{field.hint}</p>}
      </div>
    );
  }

  if (field.kind === 'breakpoints') {
    const active = Array.isArray(value) ? (value as string[]) : [];
    return (
      <div className="field">
        {!hideLabel && <span className="field-label">{field.label}</span>}
        <div className="breakpoint-row">
          {DEVICE_LABELS.map((device) => {
            const on = active.includes(device.key);
            return (
              <button
                key={device.key}
                type="button"
                className={`breakpoint-btn ${on ? 'is-on' : ''}`}
                aria-pressed={on}
                onClick={() => onChange(on ? active.filter((d) => d !== device.key) : [...active, device.key])}
                title={on ? `Visible on ${device.label.toLowerCase()} — click to hide` : `Hidden on ${device.label.toLowerCase()} — click to show`}
              >
                <Icon name={device.icon} size={16} />
                <span>{device.label}</span>
                <Icon name={on ? 'eye-off' : 'eye'} size={13} />
              </button>
            );
          })}
        </div>
        {field.hint && <p className="field-hint">{field.hint}</p>}
      </div>
    );
  }

  if (field.kind === 'select') {
    return (
      <div className="field">
        {!hideLabel && (
          <label className="field-label" htmlFor={id}>
            {field.label}
          </label>
        )}
        <div className="select-wrap">
          <select id={id} className="input select" value={text} onChange={(event) => onChange(event.target.value)}>
            {(field.options ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size={15} className="select-caret" />
        </div>
        {field.hint && <p className="field-hint">{field.hint}</p>}
      </div>
    );
  }

  if (field.kind === 'textarea') {
    return (
      <div className="field">
        {!hideLabel && (
          <label className="field-label" htmlFor={id}>
            {field.label}
          </label>
        )}
        <textarea
          id={id}
          className="input textarea"
          rows={field.rows ?? 3}
          placeholder={field.placeholder}
          value={text}
          onChange={(event) => onChange(event.target.value)}
        />
        {field.hint && <p className="field-hint">{field.hint}</p>}
      </div>
    );
  }

  return (
    <div className="field">
      {!hideLabel && (
        <label className="field-label" htmlFor={id}>
          {field.label}
        </label>
      )}
      <input
        id={id}
        className="input"
        type="text"
        placeholder={field.placeholder}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      />
      {field.hint && <p className="field-hint">{field.hint}</p>}
    </div>
  );
}

interface ListEditorProps {
  field: ListField;
  value: unknown;
  onChange: (value: unknown) => void;
  idPrefix: string;
}

export function ListEditor({ field, value, onChange, idPrefix }: ListEditorProps) {
  const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
  const [expanded, setExpanded] = useState<number | null>(items.length === 1 ? 0 : null);
  const max = field.max ?? 24;
  const atMax = items.length >= max;

  function updateItems(next: Record<string, unknown>[]) {
    onChange(next);
  }

  function updateItem(index: number, next: Record<string, unknown>) {
    const copy = deepClone(items);
    copy[index] = next;
    updateItems(copy);
  }

  function addItem() {
    if (atMax) return;
    const next = [...items, deepClone(field.defaultItem)];
    updateItems(next);
    setExpanded(next.length - 1);
  }

  function removeItem(index: number) {
    const next = items.filter((_, i) => i !== index);
    updateItems(next);
    if (expanded === index) setExpanded(null);
    else if (expanded !== null && expanded > index) setExpanded(expanded - 1);
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = deepClone(items);
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateItems(copy);
    if (expanded === index) setExpanded(target);
    else if (expanded === target) setExpanded(index);
  }

  function duplicateItem(index: number) {
    if (atMax) return;
    const copy = deepClone(items);
    copy.splice(index + 1, 0, deepClone(items[index]));
    updateItems(copy);
    setExpanded(index + 1);
  }

  return (
    <div className="field list-field">
      <div className="list-head">
        <span className="field-label">{field.label}</span>
        <span className="list-count">
          {items.length} / {max}
        </span>
      </div>
      {items.length === 0 && <p className="list-empty">Nothing here yet. Add the first {field.itemLabel.toLowerCase()} below.</p>}
      <div className="list-items">
        {items.map((item, index) => {
          const isOpen = expanded === index;
          const rawTitle = getByPath(item, field.itemTitlePath);
          const title = (typeof rawTitle === 'string' && rawTitle.trim()) || `${field.itemLabel} ${index + 1}`;
          return (
            <div key={index} className={`list-item ${isOpen ? 'is-open' : ''}`}>
              <div className="list-item-head">
                <button
                  type="button"
                  className="list-item-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : index)}
                >
                  <span className="list-item-index">{index + 1}</span>
                  <span className="list-item-title">{title}</span>
                  <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={15} />
                </button>
                <div className="list-item-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${field.itemLabel} ${index + 1} up`}
                    title="Move up"
                  >
                    <Icon name="arrow-up" size={13} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Move ${field.itemLabel} ${index + 1} down`}
                    title="Move down"
                  >
                    <Icon name="arrow-down" size={13} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => duplicateItem(index)}
                    disabled={atMax}
                    aria-label={`Duplicate ${field.itemLabel} ${index + 1}`}
                    title="Duplicate"
                  >
                    <Icon name="duplicate" size={13} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn mini-btn-danger"
                    onClick={() => removeItem(index)}
                    aria-label={`Remove ${field.itemLabel} ${index + 1}`}
                    title="Remove"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
              {isOpen && (
                <div className="list-item-body">
                  {field.fields.map((sub) => (
                    <SimpleFieldControl
                      key={sub.path}
                      field={sub}
                      value={item[sub.path]}
                      idPrefix={`${idPrefix}-${field.path}-${index}`}
                      onChange={(nextValue) => updateItem(index, { ...item, [sub.path]: nextValue })}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" className="btn btn-secondary btn-sm btn-block list-add" onClick={addItem} disabled={atMax}>
        <Icon name="plus" size={15} /> {atMax ? `Maximum ${max} reached` : (field.addLabel ?? `Add ${field.itemLabel.toLowerCase()}`)}
      </button>
    </div>
  );
}

interface FieldControlProps {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  idPrefix: string;
}

export function FieldControl({ field, value, onChange, idPrefix }: FieldControlProps) {
  if (field.kind === 'list') {
    return <ListEditor field={field} value={value} onChange={onChange} idPrefix={idPrefix} />;
  }
  return <SimpleFieldControl field={field} value={value} onChange={onChange} idPrefix={idPrefix} />;
}
