import type { RoomId } from '../game/home'
import { BathroomRoom } from './BathroomRoom'
import { BedroomRoom } from './BedroomRoom'
import { KitchenRoom } from './KitchenRoom'
import { LivingRoom } from './LivingRoom'

export function SalonRoom({ room = 'living-room' }: { room?: RoomId }) {
  return <svg className="salon-room" data-room={room} viewBox="0 0 1520 520" aria-hidden="true">
    {room === 'kitchen' ? <KitchenRoom /> : room === 'bedroom' ? <BedroomRoom /> : room === 'bathroom' ? <BathroomRoom /> : <LivingRoom />}
  </svg>
}
