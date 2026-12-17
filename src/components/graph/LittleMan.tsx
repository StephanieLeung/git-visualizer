import { KebabHorizontalIcon } from '@primer/octicons-react'
import box from '../../assets/littleman-box.png'
import cheer from '../../assets/littleman-cheer.png'
import idle from '../../assets/littleman-idle.png'
import suitcase from '../../assets/littleman-suitcase.png'
import { useGit, type CharacterState } from '../../context/GitContext'
import { Button } from '../ui/button'
import { cn } from '../ui/utils'

// Rendered size (sprite + gap + menu button), used by DAGGraph to stand him next to HEAD
export const LITTLEMAN_WIDTH = 71
export const LITTLEMAN_HEIGHT = 44

// All four share one crop and face right, toward HEAD, so changing state never moves him
const STATE_SPRITES: Record<CharacterState, { src: string; alt: string }> = {
  idle: { src: idle, alt: 'LittleMan' },
  working: { src: cheer, alt: 'LittleMan cheering: a push or pull is running' },
  dirty: { src: box, alt: 'LittleMan holding a gift box: there are uncommitted changes' },
  stashed: { src: suitcase, alt: 'LittleMan carrying a suitcase: changes are stashed' }
}

interface LittleManProps {
  // HEAD's card (which holds the git actions) is pinned open
  actionsOpen: boolean
  onToggleActions: () => void
}

// The character standing next to HEAD; his button opens and closes HEAD's card of git actions
export function LittleMan({ actionsOpen, onToggleActions }: LittleManProps) {
  const { characterState } = useGit()
  const sprite = STATE_SPRITES[characterState]

  // gap-2 plus the ~4px of clear space right of his standing art makes the 12px gap that DAGGraph
  // also leaves between the button and lane 0, so the button sits centred
  return (
    <div className="flex items-center gap-2">
      {/* He hops while a push or pull runs; under reduced motion he just cheers */}
      <img
        src={sprite.src}
        alt={sprite.alt}
        data-state={characterState}
        draggable={false}
        className={cn(
          'h-11 w-[39px] origin-bottom object-contain',
          characterState === 'working' && 'motion-safe:animate-hop'
        )}
      />
      {/* data-pin-target: a click here toggles the card rather than counting as clicking outside it */}
      <Button
        size="sm"
        data-pin-target
        aria-label="Git actions"
        aria-expanded={actionsOpen}
        title="Git actions"
        onClick={onToggleActions}
        className="w-6 px-0"
      >
        <KebabHorizontalIcon size={16} className="text-fg-muted" />
      </Button>
    </div>
  )
}
