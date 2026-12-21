import { useState, type DragEvent } from 'react';
import { BLOCK_DEFS } from '../lib/blocks';
import { BLOCK_ICON } from '../lib/icons';
import {
  activePage,
  deleteBlock,
  duplicateBlock,
  moveBlock,
  reorderBlock,
  selectBlock,
  setStudioTab,
  useAppState,
} from '../lib/store';
import { Icon } from './Icon';

export function LayersPanel() {
  const state = useAppState();
  const page = activePage(state);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  if (!page) return null;
  const blocks = page.blocks;

  function onDragStart(event: DragEvent<HTMLDivElement>, index: number) {
    setDragIndex(index);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
  }

  function onDragOver(event: DragEvent<HTMLDivElement>, index: number) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (overIndex !== index) setOverIndex(index);
  }

  function onDrop(event: DragEvent<HTMLDivElement>, index: number) {
    event.preventDefault();
    const raw = dragIndex ?? Number(event.dataTransfer.getData('text/plain'));
    setDragIndex(null);
    setOverIndex(null);
    if (Number.isInteger(raw) && raw !== index) reorderBlock(raw, index);
  }

  function onDragEnd() {
    setDragIndex(null);
    setOverIndex(null);
  }

  return (
    <div className="panel-scroll layers-panel">
      <div className="panel-title-row">
        <div>
          <h3 className="panel-title">{page.name}</h3>
          <p className="panel-subtitle">
            {blocks.length} block{blocks.length === 1 ? '' : 's'} · drag to reorder
          </p>
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className="panel-empty">
          <Icon name="layers" size={22} />
          <strong>This page has no blocks yet</strong>
          <p>Add a hero, gallery, pricing table or any other block to get started.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStudioTab('blocks')}>
            <Icon name="plus" size={14} /> Browse blocks
          </button>
        </div>
      ) : (
        <div className="layer-list" role="list" aria-label="Blocks on this page">
          {blocks.map((block, index) => {
            const selected = state.selectedBlockId === block.id;
            const def = BLOCK_DEFS[block.type];
            return (
              <div
                key={block.id}
                role="listitem"
                className={`layer-row ${selected ? 'is-selected' : ''} ${dragIndex === index ? 'is-dragging' : ''} ${overIndex === index && dragIndex !== null && dragIndex !== index ? 'is-drag-over' : ''}`}
                draggable
                onDragStart={(event) => onDragStart(event, index)}
                onDragOver={(event) => onDragOver(event, index)}
                onDrop={(event) => onDrop(event, index)}
                onDragEnd={onDragEnd}
              >
                <span className="layer-grip" title="Drag to reorder" aria-hidden="true">
                  <Icon name="grip" size={15} />
                </span>
                <button
                  type="button"
                  className="layer-main"
                  onClick={() => selectBlock(block.id, { scroll: true })}
                  aria-current={selected ? 'true' : undefined}
                >
                  <span className="layer-icon" aria-hidden="true">
                    <Icon name={BLOCK_ICON[block.type] ?? 'blocks'} size={15} />
                  </span>
                  <span className="layer-text">
                    <strong>{block.name || def?.defaultName || block.type}</strong>
                    <span>
                      {index + 1} · {def?.label ?? block.type}
                    </span>
                  </span>
                </button>
                <div className="layer-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => moveBlock(block.id, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${block.name} up`}
                    title="Move up"
                  >
                    <Icon name="chevron-up" size={14} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => moveBlock(block.id, 1)}
                    disabled={index === blocks.length - 1}
                    aria-label={`Move ${block.name} down`}
                    title="Move down"
                  >
                    <Icon name="chevron-down" size={14} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => duplicateBlock(block.id)}
                    aria-label={`Duplicate ${block.name}`}
                    title="Duplicate"
                  >
                    <Icon name="duplicate" size={13} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn mini-btn-danger"
                    onClick={() => deleteBlock(block.id)}
                    aria-label={`Delete ${block.name}`}
                    title="Delete"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
