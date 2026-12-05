import { isDrink } from '../game/home'
import type { Drink, Snack } from '../game/home'

function Bite({ food }: { food: Exclude<Snack, Drink> }) {
  switch (food) {
    case 'apple-slices':
      return <><path d="M-19-9Q0 3 19-9C15 16-14 17-19-9Z" fill="#ed766a" stroke="#ad514a" /><path d="M-16-8Q0 1 16-8Q3 13-12 3Z" fill="#fff1c8" /><ellipse cx="1" cy="-2" rx="2" ry="3" fill="#795441" /></>
    case 'berry-bowl':
      return <g stroke="#4d6486"><circle cx="-10" cy="0" r="8" fill="#687db4" /><circle cx="2" cy="-7" r="9" fill="#8496ca" /><circle cx="12" cy="2" r="8" fill="#596fa5" /><path d="m-13-3 4-2m8-5 4-2m7 11 4-2" stroke="#dce8f6" /></g>
    case 'oat-bites':
      return <g stroke="#a47c4d"><circle cx="-7" cy="0" r="10" fill="#e8c78d" /><circle cx="8" cy="-4" r="10" fill="#f1d8a4" /><path d="m-13-2 4 2m4 2 3-3m6-4 3-3m3 8 3-2" fill="none" /></g>
    case 'watermelon':
      return <><path d="M-22 0 2-19 20 2Q2 23-22 0Z" fill="#f28a8e" stroke="#ba6367" /><path d="M-22 0Q0 14 20 2Q2 23-22 0Z" fill="#9dc783" stroke="#719a60" /><path d="m-7-2 1 2m9-9 1 2m5 5 1 2" stroke="#805557" strokeWidth="2.5" /></>
    case 'carrot-sticks':
      return <g stroke="#b87746"><path d="m-19 2 27-16 5 7-27 17Z" fill="#ed9d52" /><path d="M-15 3 18-6l3 8-33 10Z" fill="#ffb965" /><path d="m-5 2 2 4m9-7 2 4" /></g>
    case 'cucumber-rounds':
      return <g stroke="#68956b"><ellipse cx="-8" cy="-4" rx="14" ry="9" fill="#aad291" /><ellipse cx="7" cy="3" rx="14" ry="10" fill="#d4e8ac" strokeWidth="3" /><path d="m1 3 3-2m5 5 1-3m2-3 3 1" stroke="#94b781" /></g>
  }
}

const LIQUID: Record<Drink, string> = { water: '#a7dbeb', 'apple-juice': '#f2bb64', 'strawberry-smoothie': '#e89bae' }

function Cup({ snack }: { snack: Drink }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
      <rect x="-18" y="-13" width="36" height="44" rx="7" fill="#f4fbfb" stroke="#759798" strokeWidth="2.5" />
      <rect className="cup-liquid" x="-15" y="-6" width="30" height="34" rx="4" fill={LIQUID[snack]} />
      <path d="M1 22v-45l-19-8" fill="none" stroke="#a26c77" strokeWidth="5" /><path d="M1 21v-44l-18-8" fill="none" stroke="#ffe3e8" strokeWidth="2" />
      <path d="M-18-12h36m-30 6v12" fill="none" stroke="#adc8c8" strokeWidth="2" />
      {snack === 'strawberry-smoothie' && <g><path d="M8-14q9-9 16-2 1 8-10 14Z" fill="#e68289" /><path d="m13-16 1-6 4 5 6-2-4 6Z" fill="#86ac7a" /></g>}
      {snack === 'apple-juice' && <path d="M8-13q5-17 16-11-3 12-16 11Z" fill="#98b877" />}
  </g>
}

export function ShelfPortion({ snack }: { snack: Snack }) {
  return <svg viewBox="-32 -34 64 68" aria-hidden="true">{isDrink(snack) ? <Cup snack={snack} />
    : <g transform="translate(0 18)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cy="9" rx="29" ry="6" fill="#fff5df" stroke="#a78769" /><Bite food={snack} />
    </g>}</svg>
}

export function KitchenServing({ snack }: { snack: Snack }) {
  if (isDrink(snack)) return <g transform="translate(303 381)"><g className="sip-cup"><Cup snack={snack} /></g></g>
  return <>
    <g transform="translate(295 378)" stroke="#a78769" strokeWidth="2">
      <ellipse rx="33" ry="8" fill="#fffaf0" />
      <path d="M-33 0q33 13 66 0-5 19-33 20T-33 0Z" fill="#f6dfbd" />
    </g>
    <g transform="translate(300 369)">
      <g className="feeding-spoon">
        <path d="m8 4 33 9" stroke="#789794" strokeWidth="7" strokeLinecap="round" />
        <ellipse cy="5" rx="20" ry="7" fill="#d9e8e1" stroke="#789794" strokeWidth="2" />
        <g className="mouthful" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><Bite food={snack} /></g>
      </g>
    </g>
    <g className="munch-crumbs" fill="#edc486">
      <circle cx="263" cy="325" r="3" /><circle cx="242" cy="329" r="2.5" /><circle cx="275" cy="332" r="2" />
    </g>
  </>
}
