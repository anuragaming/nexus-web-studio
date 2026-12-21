import { useState } from 'react';
import { findPageBySlug } from '../lib/render';
import { createFromTemplate } from '../lib/store';
import { getTemplate } from '../lib/templates';
import type { Device } from '../lib/types';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { PreviewFrame } from './PreviewFrame';
import { DEVICE_WIDTHS } from './ScaledFrame';

const DEVICES: { key: Device; label: string; icon: string }[] = [
  { key: 'desktop', label: 'Desktop', icon: 'monitor' },
  { key: 'tablet', label: 'Tablet', icon: 'tablet' },
  { key: 'mobile', label: 'Mobile', icon: 'smartphone' },
];

interface TemplatePreviewModalProps {
  templateId: string;
  onClose: () => void;
}

export function TemplatePreviewModal({ templateId, onClose }: TemplatePreviewModalProps) {
  const template = getTemplate(templateId);
  const [pageId, setPageId] = useState<string | null>(template?.project.pages[0]?.id ?? null);
  const [device, setDevice] = useState<Device>('desktop');

  if (!template) return null;
  const project = template.project;
  const page = project.pages.find((p) => p.id === pageId) ?? project.pages[0];
  if (!page) return null;

  return (
    <Modal
      title={`${template.name} · Live template preview`}
      subtitle={`${template.category} — ${template.description}`}
      onClose={onClose}
      size="xl"
      className="template-modal"
      footer={
        <>
          <span className="modal-foot-note">
            <Icon name="sparkles" size={14} /> {project.pages.length} pages · {template.bestFor}
          </span>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={() => createFromTemplate(template.id)}>
            <Icon name="wand" size={15} /> Use this template
          </button>
        </>
      }
    >
      <div className="template-preview">
        <div className="shared-toolbar">
          <div className="shared-pages" role="tablist" aria-label="Template pages">
            {project.pages.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === page.id}
                className={`preview-page-tab ${p.id === page.id ? 'is-active' : ''}`}
                onClick={() => setPageId(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="device-switch" role="group" aria-label="Preview device">
            {DEVICES.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`device-btn ${device === item.key ? 'is-active' : ''}`}
                onClick={() => setDevice(item.key)}
                aria-pressed={device === item.key}
                title={`${item.label} · ${DEVICE_WIDTHS[item.key]}px`}
              >
                <Icon name={item.icon} size={15} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="shared-stage">
          <div className="shared-frame">
            <PreviewFrame
              key={`${project.id}:${page.id}`}
              project={project}
              page={page}
              width={DEVICE_WIDTHS[device]}
              title={`${template.name}: ${page.name}`}
              onEscape={onClose}
              onNavigate={(slug) => {
                const target = findPageBySlug(project, slug);
                if (target) setPageId(target.id);
              }}
            />
          </div>
        </div>
        <p className="shared-note">
          <Icon name="info" size={14} /> This is a real, interactive preview — try the navigation, mobile menu and forms. Using
          the template creates an editable copy; the original stays untouched.
        </p>
      </div>
    </Modal>
  );
}
