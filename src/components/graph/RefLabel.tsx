import { GitBranchIcon, GitCommitIcon, GlobeIcon, TagIcon, type Icon } from '@primer/octicons-react'
import type { CheckoutTarget, GitRef } from '../../services/gitHistory'
import { Spinner } from '../ui/spinner'
import { cn } from '../ui/utils'

const STYLES: Record<GitRef['kind'] | 'current' | 'detached', { icon: Icon; className: string }> = {
  local: {
    icon: GitBranchIcon,
    className: 'border-accent-fg/25 bg-accent-subtle text-accent-fg'
  },
  // The branch HEAD is on
  current: { icon: GitBranchIcon, className: 'border-transparent bg-accent text-fg-on-emphasis' },
  remote: { icon: GlobeIcon, className: 'border-border bg-canvas-subtle text-fg-muted' },
  tag: { icon: TagIcon, className: 'border-attention-fg/25 bg-attention-subtle text-attention-fg' },
  detached: {
    icon: GitCommitIcon,
    className: 'border-attention-fg/25 bg-attention-subtle text-attention-fg'
  }
}

const PILL_CLASS =
  'inline-flex h-5 max-w-[220px] shrink-0 items-center gap-1 rounded-md border px-1.5 font-mono text-[11px]'

// A branch with no commits of its own yet gets a dashed outline: a label waiting for its first commit
const NEW_BRANCH_CLASS = {
  current: 'border-dashed border-fg-on-emphasis/70',
  local: 'border-dashed border-accent-fg'
}

// A pill you can click to switch to its branch (only local and remote ones ever are) deepens its
// fill on hover, the way a branch-tip row deepens its tint
const SWITCHABLE_CLASS: Partial<Record<keyof typeof STYLES, string>> = {
  local: 'enabled:hover:bg-accent-fg/10 dark:enabled:hover:bg-accent-fg/20',
  remote: 'enabled:hover:bg-hover enabled:hover:text-fg'
}

// Switching to the pill's branch, from a card
interface PillAction {
  // The branch you end up on, for "Switch to <label>"
  label: string
  onClick: () => void
  // This pill's checkout is running
  busy: boolean
  // Another checkout is running
  disabled: boolean
}

interface PillProps {
  kind: keyof typeof STYLES
  name: string
  isNew?: boolean
  className?: string
  action?: PillAction
}

function Pill({ kind, name, isNew = false, className: extra, action }: PillProps) {
  const { icon: PillIcon, className } = STYLES[kind]
  const newClass = isNew && (kind === 'current' || kind === 'local') && NEW_BRANCH_CLASS[kind]
  const content = (
    <>
      {action?.busy ? (
        <Spinner className="size-3 border-[1.5px]" />
      ) : (
        <PillIcon size={12} className="shrink-0" />
      )}
      <span className="truncate">{name}</span>
    </>
  )

  if (!action) {
    return (
      <span
        title={isNew ? `${name}: no commits yet` : name}
        className={cn(PILL_CLASS, className, newClass, extra)}
      >
        {content}
      </span>
    )
  }
  const label = action.busy ? `Checking out ${action.label}…` : `Switch to ${action.label}`
  return (
    <button
      type="button"
      // Skipped when a keyboard pin picks the card's first control (see DAGGraph)
      data-ref-pill
      title={label}
      aria-label={label}
      aria-busy={action.busy || undefined}
      disabled={action.busy || action.disabled}
      onClick={action.onClick}
      className={cn(
        PILL_CLASS,
        className,
        newClass,
        SWITCHABLE_CLASS[kind],
        'cursor-pointer transition-colors duration-150 disabled:cursor-default motion-reduce:transition-none',
        action.disabled && 'opacity-60',
        extra
      )}
    >
      {content}
    </button>
  )
}

interface RefLabelsProps {
  refs: GitRef[]
  // HEAD points at this commit without being on a branch
  detached: boolean
  // In windows under 900px wide, show only the first pill (detached HEAD or the current branch
  // come first) and fold the rest into "+N", so the commit message keeps some room
  collapse?: boolean
  // Cards only: the branches whose pills switch to them when clicked (see checkoutTargets), the
  // pill whose checkout is running, and running one
  targets?: Map<string, CheckoutTarget>
  switchingRef?: string
  onSwitch?: (ref: string) => void
  className?: string
}

// Branch, remote branch and tag names on a commit, as GitHub-style pills
export function RefLabels({
  refs,
  detached,
  collapse = false,
  targets,
  switchingRef,
  onSwitch,
  className
}: RefLabelsProps) {
  const pills: PillProps[] = refs.map((ref) => {
    const target = targets?.get(ref.name)
    return {
      kind: ref.kind === 'local' && ref.isCurrent ? 'current' : ref.kind,
      name: ref.name,
      isNew: ref.isNew,
      action:
        target && onSwitch
          ? {
              label: target.label,
              onClick: () => onSwitch(ref.name),
              busy: switchingRef === ref.name,
              disabled: switchingRef !== undefined && switchingRef !== ref.name
            }
          : undefined
    }
  })
  // The pill that matters most leads: where HEAD is
  const currentIndex = pills.findIndex((pill) => pill.kind === 'current')
  if (currentIndex > 0) pills.unshift(...pills.splice(currentIndex, 1))
  if (detached) pills.unshift({ kind: 'detached', name: 'HEAD (detached)' })
  if (pills.length === 0) return null

  const folded = pills.slice(1)
  return (
    <span className={cn('flex items-center gap-1', className)}>
      {pills.map((pill, index) => (
        <Pill
          key={`${pill.kind}:${pill.name}`}
          {...pill}
          className={collapse && index > 0 ? 'max-[900px]:hidden' : undefined}
        />
      ))}
      {collapse && folded.length > 0 && (
        <span
          title={folded.map((pill) => pill.name).join(', ')}
          className={cn(PILL_CLASS, 'hidden border-border text-fg-muted max-[900px]:inline-flex')}
        >
          +{folded.length}
        </span>
      )}
    </span>
  )
}
