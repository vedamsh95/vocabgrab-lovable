import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Plus,
  ArrowRight,
  Search,
  Layout,
  Layers,
  MessageSquare,
  X,
  PanelRightOpen,
  WandSparkles,
} from 'lucide-react';
import { AppHeader } from '../Common/AppHeader';
import { AppSection } from '../Common/AppSection';
import { AppCard } from '../Common/AppCard';
import { AppButton, type AppButtonVariant } from '../Common/AppButton';
import { AppTabs } from '../Common/AppTabs';
import { AppEmptyState } from '../Common/AppEmptyState';
import { AppModal } from '../Common/AppModal';
import { AppDrawer } from '../Common/AppDrawer';
import { UsageBadge } from '../Common/UsageBadge';
import { Logo } from '../Common/Logo';
import StandardAppShell from '../Layout/StandardAppShell';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { PageHeader } from '../Layout/PageHeader';

const buttonVariants: AppButtonVariant[] = ['primary', 'secondary', 'ghost', 'chip', 'unstyled'];
const previewButtonBase = 'inline-flex items-center justify-center gap-2 leading-none';
const buttonSizes = [
  { id: 'sm', label: 'Small', className: 'h-8 px-3 text-xs rounded-lg' },
  { id: 'md', label: 'Medium', className: 'h-10 px-4 text-sm rounded-xl' },
  { id: 'lg', label: 'Large', className: 'h-12 px-5 text-base rounded-xl' },
];
const buttonResponsiveSizes = [
  {
    id: 'touch',
    label: 'Mobile Touch',
    className: 'h-11 md:h-10 w-full sm:w-auto px-4 text-sm rounded-xl',
  },
  {
    id: 'hero',
    label: 'Hero CTA',
    className: 'h-12 md:h-11 w-full sm:w-auto px-5 text-base md:text-sm rounded-xl',
  },
];
const primitiveSizes = [
  { id: 'sm', label: 'Small' },
  { id: 'md', label: 'Medium' },
  { id: 'lg', label: 'Large' },
] as const;
type PrimitiveSize = (typeof primitiveSizes)[number]['id'];

const ComponentShowcasePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('buttons');
  const [preferredVariant, setPreferredVariant] = useState<AppButtonVariant>('secondary');
  const [showSelectedSecondary, setShowSelectedSecondary] = useState(true);
  const [primitiveSize, setPrimitiveSize] = useState<PrimitiveSize>('md');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerAnchor, setDrawerAnchor] = useState<'bottom' | 'right'>('bottom');

  const tabs = useMemo(
    () => [
      { id: 'buttons', label: 'Buttons' },
      { id: 'cards', label: 'Cards' },
      { id: 'layout', label: 'Layout' },
      { id: 'forms', label: 'Forms' },
      { id: 'overlays', label: 'Overlays' },
      { id: 'feedback', label: 'Feedback' },
      { id: 'empty', label: 'Empty State' },
    ],
    [],
  );

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={<Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />}
            title="Components"
            meta="Design system preview"
          />
          <PageHeader
            leading={<Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />}
            title="Component Showcase"
            meta="Preview and pick styles before we standardize across the app."
          />
        </>
      }
      contentClassName="overflow-y-auto"
    >
      <div className="mx-auto w-full max-w-6xl py-4 md:py-6 space-y-6">
        <AppCard className="p-3 md:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs uppercase tracking-wider text-text-muted mr-1">Primitive size</p>
            {primitiveSizes.map((size) => (
              <AppButton
                key={size.id}
                variant={primitiveSize === size.id ? 'primary' : 'chip'}
                className={previewButtonBase}
                onClick={() => setPrimitiveSize(size.id)}
              >
                {size.label}
              </AppButton>
            ))}
          </div>
        </AppCard>

        <AppCard className="p-4 md:p-5">
          <AppTabs items={tabs} activeId={activeTab} onChange={setActiveTab} size={primitiveSize} />
        </AppCard>

        {activeTab === 'buttons' && (
          <AppSection
            title="Button system"
            subtitle="Choose your preferred default button variant for upcoming migrations."
          >
            <AppCard className="p-4 md:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {buttonVariants.map((variant) => {
                  const selected = preferredVariant === variant;
                  return (
                    <div
                      key={variant}
                      className="rounded-2xl border border-border-default p-3 bg-bg-base/30"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-text-muted mb-2">
                        {variant}
                      </p>
                      <AppButton
                        variant={variant}
                        selected={variant === 'secondary' && selected}
                        onClick={() => setPreferredVariant(variant)}
                        className={[
                          'w-full h-11 rounded-xl text-sm font-semibold capitalize',
                          previewButtonBase,
                          selected ? 'ring-2 ring-primary/40' : '',
                          variant === 'ghost'
                            ? 'bg-bg-elevated hover:bg-bg-elevated-hover border border-border-default'
                            : '',
                          variant === 'chip' ? 'h-9 text-xs' : '',
                          variant === 'unstyled'
                            ? 'bg-bg-elevated hover:bg-bg-elevated-hover border border-border-default'
                            : '',
                        ]
                          .join(' ')
                          .trim()}
                      >
                        <Sparkles size={14} />
                        {variant}
                      </AppButton>
                    </div>
                  );
                })}
              </div>

              <div className="border border-border-default rounded-2xl p-4 space-y-3 bg-bg-base/30">
                <p className="text-sm text-text-muted">Current preferred variant</p>
                <div className="flex items-center gap-2">
                  <AppButton
                    type="button"
                    variant={showSelectedSecondary ? 'primary' : 'secondary'}
                    className={`h-8 px-3 text-xs rounded-lg ${previewButtonBase}`}
                    onClick={() => setShowSelectedSecondary((prev) => !prev)}
                  >
                    {showSelectedSecondary ? 'Selected ON' : 'Selected OFF'}
                  </AppButton>
                  <p className="text-xs text-text-muted">Toggle secondary selected preview</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <AppButton
                    variant={preferredVariant}
                    className={`h-10 min-w-[140px] px-4 rounded-xl ${previewButtonBase}`}
                  >
                    Primary Action
                  </AppButton>
                  <AppButton
                    variant="secondary"
                    selected={showSelectedSecondary}
                    className={`h-10 min-w-[120px] px-4 rounded-xl ${previewButtonBase}`}
                  >
                    Secondary
                  </AppButton>
                  <AppButton
                    variant="ghost"
                    className={`h-10 min-w-[120px] px-3 rounded-lg border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover ${previewButtonBase}`}
                  >
                    Ghost Action
                  </AppButton>
                  <AppButton variant="chip" className={`${previewButtonBase}`}>
                    Lexicon
                  </AppButton>
                  <AppButton
                    variant="unstyled"
                    className={`h-10 min-w-[120px] px-3 rounded-lg bg-bg-elevated border border-border-default ${previewButtonBase}`}
                  >
                    Unstyled Base
                  </AppButton>
                </div>
              </div>

              <div className="border border-border-default rounded-2xl p-4 space-y-4 bg-bg-base/30">
                <p className="text-sm text-text-muted">Sizes</p>
                <div className="space-y-3">
                  {buttonSizes.map((size) => (
                    <div key={size.id} className="flex flex-wrap items-center gap-3">
                      <p className="w-16 text-xs text-text-muted uppercase tracking-wider">
                        {size.label}
                      </p>
                      <AppButton
                        variant={preferredVariant}
                        className={`${size.className} min-w-[120px] ${previewButtonBase}`}
                      >
                        {size.id.toUpperCase()} Action
                      </AppButton>
                      <AppButton
                        variant="secondary"
                        selected={showSelectedSecondary}
                        className={`${size.className} min-w-[120px] ${previewButtonBase}`}
                      >
                        Secondary
                      </AppButton>
                      <AppButton
                        variant="ghost"
                        className={`${size.className} min-w-[120px] border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover ${previewButtonBase}`}
                      >
                        Ghost
                      </AppButton>
                      <AppButton variant="chip">Chip</AppButton>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-border-default rounded-2xl p-4 space-y-4 bg-bg-base/30">
                <p className="text-sm text-text-muted">Responsive (Mobile/Desktop)</p>
                <div className="space-y-3">
                  {buttonResponsiveSizes.map((size) => (
                    <div key={size.id} className="space-y-2">
                      <p className="text-xs text-text-muted uppercase tracking-wider">
                        {size.label}
                      </p>
                      <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
                        <AppButton
                          variant={preferredVariant}
                          className={`${size.className} ${previewButtonBase}`}
                        >
                          {size.id === 'touch' ? 'Tap Friendly' : 'Start Mission'}
                        </AppButton>
                        <AppButton
                          variant="secondary"
                          selected={showSelectedSecondary}
                          className={`${size.className} ${previewButtonBase}`}
                        >
                          {size.id === 'touch' ? 'Secondary' : 'Secondary CTA'}
                        </AppButton>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </AppCard>
          </AppSection>
        )}

        {activeTab === 'cards' && (
          <AppSection
            title="Card patterns"
            subtitle="Use these building blocks to keep tile spacing and hierarchy consistent."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AppCard size={primitiveSize} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-text-primary">Feature Card</h3>
                  <Layout size={16} className="text-text-muted" />
                </div>
                <p className="text-sm text-text-muted">
                  Best for dashboard tiles and section summaries.
                </p>
                <AppButton
                  variant={preferredVariant}
                  className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                >
                  Use this style
                </AppButton>
              </AppCard>

              <AppCard size={primitiveSize} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-text-primary">Action Card</h3>
                  <ArrowRight size={16} className="text-text-muted" />
                </div>
                <p className="text-sm text-text-muted">
                  Good for quick launch blocks with one primary action.
                </p>
                <div className="flex gap-2">
                  <AppButton
                    variant={preferredVariant}
                    className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                  >
                    Launch
                  </AppButton>
                  <AppButton
                    variant="ghost"
                    className={`h-9 px-3 rounded-lg border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover ${previewButtonBase}`}
                  >
                    Learn more
                  </AppButton>
                </div>
              </AppCard>

              <AppCard
                variant="prosody"
                title="Prosody Custom Card"
                subtitle="Reusable custom surface for shadowing setup/stage/analysis"
                badge="Gemini"
              >
                <div className="space-y-3">
                  <p className="text-sm text-text-muted">
                    This is the dedicated Prosody card style used in the practice flow.
                  </p>
                  <div className="flex gap-2">
                    <AppButton
                      variant={preferredVariant}
                      className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                    >
                      Primary action
                    </AppButton>
                    <AppButton
                      variant="chip"
                      className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                    >
                      Option
                    </AppButton>
                  </div>
                </div>
              </AppCard>
            </div>
          </AppSection>
        )}

        {activeTab === 'layout' && (
          <AppSection
            title="Layout primitives"
            subtitle="Preview how headers, sections, and tabs combine into a page shell."
          >
            <div className="space-y-4">
              <AppCard size={primitiveSize} className="p-5">
                <AppHeader
                  size={primitiveSize}
                  leading={<Layers size={18} className="text-primary" />}
                  title="Section Header Example"
                  subtitle="Use for major page sections with one or two actions."
                  actions={
                    <div className="flex gap-2">
                      <AppButton
                        variant="ghost"
                        className={`h-9 px-3 rounded-lg border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover ${previewButtonBase}`}
                      >
                        Secondary
                      </AppButton>
                      <AppButton
                        variant={preferredVariant}
                        className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                      >
                        Primary
                      </AppButton>
                    </div>
                  }
                />
              </AppCard>

              <AppCard size={primitiveSize} className="p-5">
                <AppSection
                  size={primitiveSize}
                  title="Reusable section block"
                  subtitle="Pair AppSection + AppCard for consistent spacing."
                  actions={
                    <AppButton
                      variant="ghost"
                      className={`h-8 px-2 rounded-md text-xs border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover ${previewButtonBase}`}
                    >
                      See all
                    </AppButton>
                  }
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[1, 2, 3].map((item) => (
                      <AppCard key={item} size={primitiveSize} className="p-4 bg-bg-base/40">
                        <p className="text-sm font-semibold text-text-primary">Tile {item}</p>
                        <p className="text-xs text-text-muted mt-1">
                          Reusable summary tile content.
                        </p>
                      </AppCard>
                    ))}
                  </div>
                </AppSection>
              </AppCard>
            </div>
          </AppSection>
        )}

        {activeTab === 'forms' && (
          <AppSection
            title="Form controls"
            subtitle="Use this as the visual reference for inputs, selects, and field spacing."
          >
            <AppCard className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="space-y-2 block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Text input
                  </span>
                  <input className="input w-full" placeholder="Enter title" />
                </label>

                <label className="space-y-2 block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Select
                  </span>
                  <select className="input w-full" defaultValue="beginner">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </label>
              </div>

              <label className="space-y-2 block">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Text area
                </span>
                <textarea
                  className="input w-full min-h-28"
                  placeholder="Add context for AI generation"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <AppButton
                  variant={preferredVariant}
                  className={`h-10 px-4 rounded-xl ${previewButtonBase}`}
                >
                  Save
                </AppButton>
                <AppButton
                  variant="secondary"
                  className={`h-10 px-4 rounded-xl ${previewButtonBase}`}
                >
                  Cancel
                </AppButton>
                <AppButton
                  variant="ghost"
                  className={`h-10 px-3 rounded-lg border border-border-default bg-bg-elevated ${previewButtonBase}`}
                  disabled
                >
                  Disabled
                </AppButton>
              </div>
            </AppCard>
          </AppSection>
        )}

        {activeTab === 'overlays' && (
          <AppSection
            title="Overlays"
            subtitle="Validate modal and drawer behavior before using them in features."
          >
            <AppCard className="p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border-default bg-bg-base/30 p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-text-primary">Modal preview</h3>
                  <p className="text-xs text-text-muted">
                    Centered focus dialog for confirmations and short workflows.
                  </p>
                  <AppButton
                    variant={preferredVariant}
                    className={`h-10 px-4 rounded-xl ${previewButtonBase}`}
                    onClick={() => setIsModalOpen(true)}
                  >
                    <MessageSquare size={16} />
                    Open Modal
                  </AppButton>
                </div>

                <div className="rounded-2xl border border-border-default bg-bg-base/30 p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-text-primary">Drawer preview</h3>
                  <p className="text-xs text-text-muted">
                    Side or bottom panel for settings and secondary controls.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <AppButton
                      variant={drawerAnchor === 'bottom' ? 'primary' : 'secondary'}
                      className={`h-8 px-3 rounded-lg text-xs ${previewButtonBase}`}
                      onClick={() => setDrawerAnchor('bottom')}
                    >
                      Bottom
                    </AppButton>
                    <AppButton
                      variant={drawerAnchor === 'right' ? 'primary' : 'secondary'}
                      className={`h-8 px-3 rounded-lg text-xs ${previewButtonBase}`}
                      onClick={() => setDrawerAnchor('right')}
                    >
                      Right
                    </AppButton>
                    <AppButton
                      variant="secondary"
                      className={`h-10 px-4 rounded-xl ${previewButtonBase}`}
                      onClick={() => setIsDrawerOpen(true)}
                    >
                      <PanelRightOpen size={16} />
                      Open Drawer
                    </AppButton>
                  </div>
                </div>
              </div>
            </AppCard>

            <AppModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              contentClassName="max-w-lg mx-auto"
            >
              <AppCard className="p-5 bg-bg-surface">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-text-primary">Example Modal</h3>
                  <AppButton
                    variant="unstyled"
                    className="p-2 rounded-lg hover:bg-bg-elevated"
                    onClick={() => setIsModalOpen(false)}
                  >
                    <X size={16} />
                  </AppButton>
                </div>
                <p className="text-sm text-text-muted mb-4">
                  Use AppModal for confirmation flows and focused multi-step actions.
                </p>
                <div className="flex justify-end gap-2">
                  <AppButton
                    variant="secondary"
                    className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </AppButton>
                  <AppButton
                    variant={preferredVariant}
                    className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                  >
                    Confirm
                  </AppButton>
                </div>
              </AppCard>
            </AppModal>

            <AppDrawer
              isOpen={isDrawerOpen}
              onClose={() => setIsDrawerOpen(false)}
              anchor={drawerAnchor}
              contentClassName={
                drawerAnchor === 'bottom'
                  ? 'left-0 right-0 mx-auto w-full max-w-2xl'
                  : 'top-0 right-0 h-full w-full max-w-md'
              }
            >
              <div
                className={`bg-bg-surface border border-border-default p-5 h-full ${
                  drawerAnchor === 'bottom' ? 'rounded-t-2xl' : 'rounded-l-2xl'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-text-primary">Example Drawer</h3>
                  <AppButton
                    variant="unstyled"
                    className="p-2 rounded-lg hover:bg-bg-elevated"
                    onClick={() => setIsDrawerOpen(false)}
                  >
                    <X size={16} />
                  </AppButton>
                </div>
                <p className="text-sm text-text-muted mb-4">
                  Drawers are best for settings, filters, and secondary flows.
                </p>
                <AppButton
                  variant={preferredVariant}
                  className={`h-9 px-3 rounded-lg ${previewButtonBase}`}
                  onClick={() => setIsDrawerOpen(false)}
                >
                  Done
                </AppButton>
              </div>
            </AppDrawer>
          </AppSection>
        )}

        {activeTab === 'feedback' && (
          <AppSection
            title="Feedback components"
            subtitle="Reference for usage/status patterns used across dashboard and gated features."
          >
            <AppCard className="p-5 space-y-4">
              <div className="flex items-center gap-2 text-text-primary">
                <WandSparkles size={16} className="text-primary" />
                <h3 className="text-sm font-semibold">Usage badges</h3>
              </div>
              <p className="text-xs text-text-muted">
                These render live values when usage data is available for the signed-in account.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-start">
                <UsageBadge feature="ai_generations" label="AI Gens" />
                <UsageBadge feature="roleplay_turns" label="Roleplay Turns" />
                <UsageBadge feature="prosody_analysis" label="Prosody Analysis" />
                <UsageBadge feature="forensic_reports" label="Forensics" compact />
                <UsageBadge feature="roleplay_scenarios" label="Scenarios" compact />
                <UsageBadge feature="prosody_generations" label="Prosody Gen" compact />
              </div>
            </AppCard>
          </AppSection>
        )}

        {activeTab === 'empty' && (
          <AppSection
            title="Empty states"
            subtitle="Preview fallback messaging and CTA combinations."
          >
            <AppCard size={primitiveSize} className="p-3 md:p-4">
              <AppEmptyState
                size={primitiveSize}
                title="No items found"
                message="Create your first item to start building this section."
                icon={Search}
                actions={
                  <>
                    <AppButton
                      variant={preferredVariant}
                      className={`h-10 rounded-xl ${previewButtonBase}`}
                    >
                      <Plus size={16} />
                      Create Item
                    </AppButton>
                    <AppButton
                      variant="secondary"
                      className={`h-10 rounded-xl ${previewButtonBase}`}
                    >
                      Browse Templates
                    </AppButton>
                  </>
                }
              />
            </AppCard>
          </AppSection>
        )}
      </div>
    </StandardAppShell>
  );
};

export default ComponentShowcasePage;
