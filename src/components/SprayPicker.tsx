import { paintName, SPRAY_PAINTS } from '../game/sprayCans'
import { Icon } from './Icon'

export function SprayPicker({ onPick }: { onPick: (paint: string) => void }) {
  return <div className="color-panel spray-picker">
    <div className="color-grid" role="group" aria-label="Spray colors">{SPRAY_PAINTS.map(paint => {
      const label = paintName(paint)
      return <button key={paint} type="button" aria-label={`${label} spray`} className="tool-button color-button" onClick={() => onPick(paint)}>
        <Icon name="color" paint={paint} size={40} /><span className="tool-label">{label}</span>
      </button>
    })}</div>
  </div>
}
