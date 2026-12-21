import { useMemo, useState } from 'react';
import { BLOCK_CATEGORIES, BLOCK_DEFS, BLOCK_TYPES, type BlockCategory } from '../lib/blocks';
import { BLOCK_ICON } from '../lib/icons';
import { addBlock, useAppState } from '../lib/store';
import { Icon } from './Icon';

export function BlocksPanel() {
  const { selectedBlockId } = useAppState();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | BlockCategory>('All');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = BLOCK_TYPES.filter((type) => {
      const def = BLOCK_DEFS[type];
      if (category !== 'All' && def.category !== category) return false;
      if (!q) return true;
      return `${def.label} ${def.description} ${def.category} ${type}`.toLowerCase().includes(q);
    });
    return BLOCK_CATEGORIES.map((cat) => ({
      category: cat,
      items: filtered.filter((type) => BLOCK_DEFS[type].category === cat),
    })).filter((g) => g.items.length > 0);
  }, [query, category]);

  const total = groups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <div className="panel-scroll blocks-panel">
      <div className="panel-search">
        <Icon name="search" size={16} />
        <input
          type="search"
          className="panel-search-input"
          placeholder="Search blocks…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search blocks"
        />
        {query && (
          <button type="button" className="panel-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
            <Icon name="x" size={13} />
          </button>
        )}
      </div>
      <div className="chips-row" role="group" aria-label="Filter blocks by category">
        {(['All', ...BLOCK_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chip ${category === cat ? 'is-active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="panel-hint">
        {selectedBlockId ? 'New blocks are inserted right after the selected block.' : 'Click any block to add it to the end of this page.'}
      </p>

      {total === 0 && (
        <div className="panel-empty">
          <Icon name="search" size={22} />
          <strong>No blocks match “{query}”</strong>
          <p>Try a different word or clear the category filter.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {groups.map((group) => (
        <section key={group.category} className="block-group">
          <h3 className="block-group-title">
            {group.category}
            <span>{group.items.length}</span>
          </h3>
          <div className="block-list">
            {group.items.map((type) => {
              const def = BLOCK_DEFS[type];
              return (
                <button
                  key={type}
                  type="button"
                  className="block-card"
                  onClick={() => addBlock(type)}
                  aria-label={`Add ${def.label} block`}
                >
                  <span className="block-card-icon" aria-hidden="true">
                    <Icon name={BLOCK_ICON[type] ?? 'blocks'} size={19} />
                  </span>
                  <span className="block-card-text">
                    <strong>{def.label}</strong>
                    <span>{def.description}</span>
                  </span>
                  <span className="block-card-add" aria-hidden="true">
                    <Icon name="plus" size={15} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
