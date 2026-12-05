function Towel({ x, y, color }: { x: number; y: number; color: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="0" y="-13" width="79" height="13" rx="6" fill={color} />
    <path d="M70-4H9q-8 0-5-5" fill="none" stroke="#766f64" opacity=".34" strokeWidth="1.8" />
    <path d="M56-12v7m4-7v7" stroke="#fff9e6" strokeWidth="2" opacity=".74" />
  </g>
}

function SoapPump({ x, y, color }: { x: number; y: number; color: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0-27v-9h9" fill="none" stroke="#977f59" strokeWidth="3" strokeLinecap="round" />
    <rect x="-5" y="-29" width="10" height="5" rx="1.5" fill="#c7a576" />
    <rect x="-10" y="-25" width="20" height="25" rx="5" fill={color} />
    <rect x="-7" y="-17" width="14" height="10" rx="2" fill="#fff3d5" /><path d="M-3-12h6" stroke="#ab966f" strokeWidth="2" />
  </g>
}

export function ShampooBottle() {
  return <svg viewBox="-22 -44 44 44" aria-hidden="true">
    <path d="M0-30v-9h11" fill="none" stroke="#99734e" strokeWidth="4" strokeLinecap="round" />
    <rect x="-6" y="-33" width="12" height="6" rx="2" fill="#d2af77" />
    <rect x="-13" y="-28" width="26" height="27" rx="6" fill="#e39a79" stroke="#ad785d" strokeWidth="2" />
    <rect x="-10" y="-21" width="20" height="15" rx="4" fill="#fff3d4" />
    <circle cx="-2" cy="-13" r="4" fill="#ecb45c" /><path d="M-2-16q2-6 7-5-1 5-7 5Z" fill="#84a37b" />
  </svg>
}

export function SoapBar() {
  return <svg viewBox="-22 -22 44 22" aria-hidden="true">
    <rect x="-15" y="-16" width="30" height="15" rx="6" fill="#d98f85" stroke="#ab7269" strokeWidth="1.6" />
    <rect x="-14" y="-16" width="28" height="11" rx="5.5" fill="#f3b5a5" />
    <path d="M-10-12q1-2 4-2h3" fill="none" stroke="#ffe1ce" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M-2-8q0-6 8-6-1 6-8 6Z" fill="#dc978a" />
  </svg>
}

// A small crate of color spray cans on the towel stack; pressing it chooses a color of can to take out.
function SprayCaddy() {
  const cans: [number, number, string][] = [[-21, -10, '#eb9c95'], [-7, -6, '#b5a0d8'], [8, -7, '#8cbfc4'], [22, -10, '#e5b75c']]
  return <g transform="translate(233 284)" pointerEvents="none">
    <ellipse rx="33" ry="3" fill="#6d5a45" opacity=".2" />
    {cans.map(([x, top, color]) => <g key={color} transform={`translate(${x} ${top})`}>
      <rect x="-6.5" y="-24" width="13" height="30" rx="3.5" fill={color} stroke="#7a6a5d" strokeWidth="1.2" />
      <rect x="-6.5" y="-11" width="13" height="9" fill="#fff4d8" opacity=".78" />
      <path d="M-3.5-21v14" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".42" />
      <rect x="-3.5" y="-29" width="7" height="6" rx="1.8" fill="#8f8070" stroke="#6d6054" strokeWidth="1" />
      <path d="M0-27h5.5" stroke="#6d6054" strokeWidth="1.6" strokeLinecap="round" />
    </g>)}
    <path d="M-32-18h64l-3 18h-58Z" fill="#c9a074" stroke="#9b7752" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M-31-12h62m-61 6h60" stroke="#a98259" strokeWidth="1.3" /><path d="M-32-18h64" stroke="#e3c398" strokeWidth="2.2" />
    <circle cx="-21" cy="-9" r="1.3" fill="#8a6945" /><circle cx="21" cy="-9" r="1.3" fill="#8a6945" />
  </g>
}

function LinenCorner() {
  return <>
    <ellipse cx="187" cy="414" rx="118" ry="7" fill="#697768" opacity=".16" />
    <path d="M71 391h12v23H71Zm205 0h12v23h-12Z" fill="#a57f60" />
    <rect x="64" y="146" width="230" height="253" rx="8" fill="#ccaa84" stroke="#a98867" strokeWidth="3" />
    <rect x="76" y="160" width="206" height="154" rx="4" fill="#ab896b" />
    <path d="M81 166h196v144H81Z" fill="#dfc5a0" /><path d="M82 170h194m-194 75h194" stroke="#c7a681" strokeWidth="6" />
    <rect x="58" y="140" width="242" height="12" rx="5" fill="#b68e68" /><path d="M63 142h232" stroke="#e9cba4" strokeWidth="3" />
    <path d="M74 233h210v9H74Zm0 77h210v9H74Z" fill="#bd946d" />
    <rect x="83" y="229" width="191" height="4" rx="2" fill="#f3dfb9" />
    <path d="M92 271h82l-5 38H98Z" fill="url(#bath-weave)" /><rect x="89" y="267" width="88" height="7" rx="3" fill="#bd966d" />
    <rect x="120" y="278" width="27" height="11" rx="3" fill="#fcf1d9" /><path d="M127 284h13" stroke="#ab956d" strokeWidth="2" />
    <Towel x={191} y={310} color="#efd8ac" /><Towel x={194} y={297} color="#e3c18f" />
    <SprayCaddy />
    {[78, 181].map(x => <g key={x}><rect x={x} y="329" width="99" height="58" rx="4" fill="#dfbf96" stroke="#b48f6c" strokeWidth="2" />
      <rect x={x + 7} y="336" width="85" height="44" rx="2" fill="#d6b38b" /><circle cx={x + (x === 78 ? 81 : 18)} cy="355" r="4" fill="#947650" /></g>)}
    <g transform="translate(116 140)">
      <g className="room-plant">
        <path d="M0-22q-5-28 2-56m-2 44q-12-16-23-20m22 13q13-19 26-21" fill="none" stroke="#7d906e" strokeWidth="2.8" />
        <path d="M0-62q-17-1-18-17 17-2 18 17Zm0-3q-2-22 13-27 5 15-13 27Zm-14 18q-19 2-25-13 17-6 25 13Zm30-6q0-19 19-21 1 17-19 21Z" fill="#91aa86" />
        <path d="M-1-45q-16-2-21-19 18-3 21 19Zm10 2q6-19 28-14-6 15-28 14Z" fill="#b0bf91" />
      </g>
      <path d="M-20-26h40L14-2q-14 4-28 0Z" fill="#c98169" /><rect x="-22" y="-29" width="44" height="7" rx="3" fill="#dc9b7c" />
    </g>
    <g transform="translate(235 140)">
      <rect x="-19" y="-32" width="38" height="32" rx="6" fill="#ebeee1" stroke="#b7c6b8" strokeWidth="2" />
      <path d="M-15-17q9-4 17 0t13 0v12h-30Z" fill="#f3d9ac" /><rect x="-21" y="-37" width="42" height="7" rx="3" fill="#b99973" />
      <circle cy="-40" r="4" fill="#a78560" />
    </g>

    <g transform="translate(353 87)">
      <rect x="1" y="3" width="104" height="97" rx="5" fill="#dfcfb3" /><rect width="104" height="97" rx="4" fill="#bd9870" />
      <rect x="5" y="5" width="94" height="87" rx="2" fill="#fff2d6" />
      <path d="M15 18h74v57H15Z" fill="#c9ded1" /><circle cx="73" cy="32" r="8" fill="#f8d399" />
      <path d="M15 63q17-13 38 0t36-1v13H15Z" fill="#95bbaf" />
      <path d="M29 63q-2-20 15-21 5-9 16-6l8 6q14 1 14 10 0 11-22 13Z" fill="#c2956d" />
      <circle cx="47" cy="39" r="5" fill="#b48764" /><path d="M61 46q3 3 6 0" fill="none" stroke="#79634f" strokeWidth="2" />
      <circle cx="54" cy="31" r="6" fill="#eab260" /><path d="M54 26q3-7 10-7-1 6-10 7Z" fill="#82a17c" />
      <path d="M23 66q17-3 31 0t27-1" fill="none" stroke="#daebe0" strokeWidth="2" /><path d="M39 83h26" stroke="#d4b68a" strokeWidth="3" />
    </g>
    <path d="M334 223h142" stroke="#ae916c" strokeWidth="7" strokeLinecap="round" /><circle cx="335" cy="223" r="5" fill="#c9ab7f" /><circle cx="475" cy="223" r="5" fill="#c9ab7f" />
    <path d="M351 221h61v97q-11 5-21 1-15 4-40 0Z" fill="#e6ac99" /><path d="M356 226v83m48-83v84" stroke="#ce9586" strokeWidth="2.5" />
    <path d="M352 301h59m-59 7h59" stroke="#fff0d6" strokeWidth="3" />
    <path d="M426 221h32v66q-12 5-32 0Z" fill="#b5caba" /><path d="M426 278h32" stroke="#f8efd9" strokeWidth="3" />
    <g transform="translate(423 414)">
      <ellipse cx="0" cy="0" rx="43" ry="5" fill="#708475" opacity=".14" />
      <path d="M-32-37h9l-3 36h-8Zm54 0h9l2 36h-8Z" fill="#b28b66" /><rect x="-39" y="-42" width="78" height="9" rx="4" fill="#cfaa7f" />
      <path d="M-20-64q1-27 21-27t22 27" fill="none" stroke="#aa8d69" strokeWidth="3" />
      <path d="M-25-67h51l-5 24q-20 5-41 0Z" fill="#dfbd91" stroke="#b99571" strokeWidth="1.5" />
      <path d="M-22-58q22 4 46 0m-44 10q20 4 41 0" fill="none" stroke="#b49772" strokeWidth="2" />
      <ellipse cy="-67" rx="25" ry="4" fill="#bd9b77" /><path d="M-9-67q8-7 19-1l-1 13-7-2-7 1Z" fill="#f3e8ce" />
    </g>
  </>
}

function GardenBath() {
  return <>
    <path d="M581 214v-76a94 94 0 0 1 188 0v76Z" fill="#fff6dc" stroke="#bdab88" strokeWidth="3" />
    <g clipPath="url(#bath-window)">
      <rect x="589" y="52" width="172" height="154" fill="url(#bath-sky)" /><circle cx="716" cy="95" r="17" fill="#ffdf9a" />
      <path d="M583 169q44-42 85-22t100-7v70H583Z" fill="#bed0ae" />
      <path d="M585 188q39-27 75-15t108-21v58H585Z" fill="#a1bda2" />
      <path d="M588 92q33 16 60 17m-36-8q3 13 16 22" fill="none" stroke="#97a486" strokeWidth="3" />
      <path d="M611 101q-2-14 11-17 2 11-11 17Zm19 6q9-14 21-10-5 11-21 10Zm-10 8q-13 1-17-8 11-3 17 8Z" fill="#90aa86" />
      <circle cx="629" cy="125" r="7" fill="#edbc72" /><circle cx="645" cy="116" r="5" fill="#e7ac64" />
      <path d="M675 49v163m-89-74h177" stroke="#fff5da" strokeWidth="5" />
      <path d="M588 169h174v24q-14 8-29 1-14 8-29 1-14 8-29 0-14 8-29 0-14 8-29-1-14 8-29 0Z" fill="#fff5da" opacity=".87" />
      <path d="M588 169h174" stroke="#c1aa82" strokeWidth="2.5" /><path d="M597 171v19m29-19v20m29-20v20m29-20v20m29-20v20m29-20v19" stroke="#dddbc5" strokeWidth="2" />
    </g>
    <rect x="572" y="211" width="206" height="9" rx="4" fill="#caa37c" /><path d="M578 212h194" stroke="#ecd3a8" strokeWidth="3" />

    <ellipse cx="663" cy="413" rx="155" ry="11" fill="#708475" opacity=".17" />
    <path d="M545 376h21l-10 32q-1 6-14 4l-3-4Zm208 0h21l11 32q0 7-13 4l-6-5Z" fill="#bc9b69" stroke="#a78b63" strokeWidth="2" />
    <path d="M803 304v-61q0-22-17-22t-16 21v6" fill="none" stroke="#9e845c" strokeWidth="9" strokeLinecap="round" />
    <path d="M802 291v-48q0-19-15-19" fill="none" stroke="#e1c18b" strokeWidth="3" strokeLinecap="round" />
    <path d="M794 263h20m-10-5v11" stroke="#ae8d60" strokeWidth="5" strokeLinecap="round" /><ellipse cx="770" cy="248" rx="6" ry="3" fill="#c3a576" />
    <path d="M494 286q2 74 52 98 32 15 122 15t115-17q32-23 45-96Z" fill="url(#bath-enamel)" stroke="#719a91" strokeWidth="3" />
    <path d="M513 309q14 55 54 68" fill="none" stroke="#cef0d9" strokeWidth="5" opacity=".65" strokeLinecap="round" />
    <path d="M571 381q35 9 77 9" fill="none" stroke="#cee5ce" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="660" cy="286" rx="171" ry="23" fill="#fdf5db" stroke="#a1b9a6" strokeWidth="2.5" />
    <ellipse cx="660" cy="285" rx="158" ry="16" fill="#9dcfc5" /><path d="M525 282q20-6 49-6m91 18q28 1 46-2m62-8 22-1" stroke="#d4eade" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <g transform="translate(547 285)">
      <ellipse cx="1" cy="2" rx="23" ry="3" fill="none" stroke="#def3e5" strokeWidth="2" />
      <g className="room-duck">
        <path d="M-16-9q5 3 13 0 6-7 15-5 9 3 7 10-3 8-20 6-13-1-15-11Z" fill="#f5c55f" stroke="#d1a256" strokeWidth="1.5" />
        <circle cx="11" cy="-16" r="9" fill="#f7cf71" /><path d="M17-16l10 2-9 4Z" fill="#d8935c" /><circle cx="14" cy="-18" r="1.5" fill="#665640" />
        <path d="M-7-6q4 5 12 1" fill="none" stroke="#dfae55" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="translate(680 279)">
        <ellipse cx="0" cy="2" rx="15" ry="2.5" fill="none" stroke="#d4eade" strokeWidth="1.5" />
        <path d="M-9 0q-2-11 8-11 11-2 12 9-6 6-20 2Z" fill="#edb65f" /><path d="M0-10q4-8 12-6-2 7-12 6Z" fill="#86a57d" />
      </g>
    </g>
    <path d="M718 267l35 1 11 36-41 4Z" fill="#ae8965" /><path d="m718 265 35 1 10 34-40 4Z" fill="#d8b287" />
    <path d="m725 268 6 30m1-30 6 30m1-30 6 29m1-29 6 28" stroke="#b9926d" strokeWidth="2" />
    <ellipse cx="738" cy="281" rx="18" ry="5" fill="#faf2d8" stroke="#c3ad8b" strokeWidth="1.3" />

    <path d="M571 428q-10 1-17 8l-33 25q-8 8 6 8h253q14 0 7-8l-23-26q-6-7-17-7Z" fill="#d9b677" />
    <path d="M574 434h172q9 0 14 6l16 21H538l26-21q5-6 10-6Z" fill="none" stroke="#f5e1b0" strokeWidth="2.5" />
    {[610, 656, 702].map(x => <g key={x} transform={`translate(${x} 446)`}><path d="M-14 0q1 10 14 10T14 0Z" fill="#f9e3aa" /><path d="m-8 2 5 5m3-5v6m4-2 5-4" stroke="#dfb76d" strokeWidth="2" /></g>)}
  </>
}

// The beauty cabinet's two shelves in the 1520 x 520 picture. The upper one holds a blush brush and a bottle of nail polish in their
// dishes; the lower one has the makeup case, a press target, and the dish where the tool picked from it rests.
export const BEAUTY = {
  makeupCase: { x: 1124, y: 200, width: 44, height: 34 },
  blushDish: [1146, 170],
  bottleDish: [1192, 170],
  toolDish: [1192, 232],
} as const

export function PolishBottle({ color }: { color: string | null }) {
  return <svg viewBox="-15 -40 30 40" aria-hidden="true">
    <ellipse cy="-1" rx="11" ry="2.2" fill="#6d5a45" opacity=".22" />
    <path d="M-10-6Q-10-1.5-5.5-1.5H5.5Q10-1.5 10-6V-17.5Q10-22.5 5.2-23.4L3.4-24V-26.5H-3.4V-24L-5.2-23.4Q-10-22.5-10-17.5Z"
      fill={color ?? '#d6ebf3'} stroke="#00000040" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M-8.4-4.6h16.8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".3" />
    <path d="M7.5-17.5v10" stroke="#000" strokeWidth="2.2" strokeLinecap="round" opacity=".09" />
    <path d="M-7.8-18.4q.5-2.6 3.4-3.2m-2.2 4.6v8.4" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" opacity=".6" />
    <rect x="-5.6" y="-15" width="11.2" height="7.4" rx="3.2" fill="#fffaf0" opacity=".9" />
    {color === null
      ? <path d="M0-14q3 3.6 0 5.2-3-1.6 0-5.2Z" fill="#8cc3d8" />
      : <path d="M0-8.8c-3-1.6-3.8-3.4-2.5-4.4 1-.6 1.9 0 2.5.8.6-.8 1.5-1.4 2.5-.8 1.3 1 .5 2.8-2.5 4.4Z" fill="#d46f93" />}
    <rect x="-4" y="-28" width="8" height="3.2" rx="1" fill="#d9ccd1" stroke="#00000030" strokeWidth=".8" />
    <rect x="-4.6" y="-39.4" width="9.2" height="12" rx="2.6" fill={color ? '#4f4249' : '#d9879f'} stroke="#00000040" strokeWidth="1" />
    <path d="M-1-37.4v7.8m2-7.8v7.8" stroke="#fff" strokeWidth=".7" strokeLinecap="round" opacity=".2" />
    <path d="M-3.1-37.6v6.2" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".4" />
  </svg>
}

// Cabinet art beside the mirror, in the wall space where the second lamp used to hang.
function BeautyCabinet() {
  return <g data-beauty-cabinet="">
    <g transform="translate(1196 96)">
      <path d="M-8 0 -6-11h12l2 11Z" fill="#c98f75" stroke="#a56f58" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M0-11q-9-4-8-16 8 2 8 16Zm0 0q8-5 11-15-9 0-11 15Zm0 0q-1-10 2-19 6 8-2 19Z" fill="#8fb086" stroke="#6f9167" strokeWidth="1.2" strokeLinejoin="round" />
    </g>
    <rect x="1120" y="104" width="102" height="142" rx="8" fill="#927b5d" opacity=".15" />
    <rect x="1117" y="102" width="102" height="140" rx="7" fill="#d9b58b" stroke="#b58f68" strokeWidth="2" />
    <rect x="1123" y="110" width="90" height="124" rx="4" fill="#efdab6" />
    <path d="M1141 111v60m24-60v60m24-60v60M1141 180v53m24-53v53m24-53v53" stroke="#e5cfa6" strokeWidth="1.4" />
    <rect x="1123" y="172" width="90" height="7" fill="#c9a37a" /><path d="M1123 173h90" stroke="#f4dbb3" strokeWidth="1.6" />
    <rect x="1112" y="96" width="112" height="9" rx="3" fill="#b9916b" /><path d="M1115 98h106" stroke="#f4dbb3" strokeWidth="2" strokeLinecap="round" />
    <rect x="1112" y="234" width="112" height="8" rx="3" fill="#b9916b" /><path d="M1115 236h106" stroke="#f4dbb3" strokeWidth="2" strokeLinecap="round" />
    {[BEAUTY.blushDish, BEAUTY.bottleDish, BEAUTY.toolDish].map(([x, y]) => <g key={`${x}-${y}`}>
      <ellipse cx={x} cy={y - 1} rx="17" ry="3.6" fill="#e3c9a0" stroke="#c7a67a" strokeWidth="1.2" />
      <ellipse cx={x} cy={y - 1.6} rx="12.5" ry="2" fill="#f1e1c2" />
    </g>)}
    <g transform="translate(1146 232)">
      <ellipse rx="22" ry="2.6" fill="#6d5a45" opacity=".2" />
      <path d="M-7-23v-4q0-3 3-3h8q3 0 3 3v4" fill="none" stroke="#a9697f" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="-20" y="-23" width="40" height="23" rx="5.5" fill="#ec9fb7" stroke="#b7647f" strokeWidth="1.5" />
      <path d="M-19.4-13h38.8" stroke="#c97891" strokeWidth="1.4" /><path d="M-17-21h34" stroke="#f8c9d7" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="-3.2" y="-16" width="6.4" height="6.4" rx="1.6" fill="#e0c47f" stroke="#b79a52" strokeWidth="1" />
      <path d="M0-4.2c-5-2.7-6.4-5.7-4.2-7.3 1.6-1 3.2 0 4.2 1.4 1-1.4 2.6-2.4 4.2-1.4 2.2 1.6.8 4.6-4.2 7.3Z" transform="translate(0 6) scale(.56)" fill="#fff2f6" opacity=".85" />
    </g>
  </g>
}

function StylingVanity() {
  return <>
    <g data-styling-rack="">
      <rect x="812" y="181" width="163" height="61" rx="8" fill="#927b5d" opacity=".15" />
      <rect x="809" y="178" width="163" height="61" rx="8" fill="#d9b58b" stroke="#b58f68" strokeWidth="2" />
      <rect x="815" y="184" width="151" height="49" rx="5" fill="#efdab6" />
      {[836, 888, 940].map(x => <g key={x}>
        <circle cx={x} cy="188" r="3" fill="#b08d65" />
        <path d={`M${x - 19} 231h38`} stroke="#d1b08a" strokeWidth="2" strokeLinecap="round" />
      </g>)}
      <rect x="805" y="234" width="171" height="8" rx="3" fill="#b9916b" />
      <path d="M810 235h161" stroke="#f4dbb3" strokeWidth="2" strokeLinecap="round" />
    </g>
    <rect x="955" y="68" width="153" height="178" rx="65" fill="#c5af8b" /><rect x="958" y="66" width="147" height="176" rx="62" fill="#e2bf8b" stroke="#af906c" strokeWidth="2" />
    <rect x="965" y="73" width="133" height="161" rx="56" fill="url(#bath-glass)" />
    <path d="m980 163 66-77m-57 89 65-77m-30 111 53-62" stroke="#f5f7e6" opacity=".57" strokeWidth="5" strokeLinecap="round" />
    <ellipse cx="1033" cy="412" rx="142" ry="7" fill="#708475" opacity=".15" />
    <path d="M899 389h12l-3 23h-8Zm254 0h12l-1 23h-8Z" fill="#a78267" />
    <rect x="893" y="306" width="279" height="93" rx="7" fill="#cc9984" stroke="#ad8573" strokeWidth="2.5" />
    {[901, 1035].map(x => <g key={x}><rect x={x} y="315" width="127" height="74" rx="4" fill="#e4b7a0" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${x + 9 + i * 11} 323v58`} stroke="#d3a28e" strokeWidth="2" strokeLinecap="round" />)}
      <path d={`M${x + 50} 327h27`} stroke="#a18360" strokeWidth="5" strokeLinecap="round" /></g>)}
    <rect x="882" y="299" width="301" height="12" rx="5" fill="#c3b9a2" /><rect x="881" y="295" width="302" height="10" rx="4" fill="#faf1db" />
    <SoapPump x={953} y={295} color="#a8bd98" />
    <g transform="translate(1136 295)">
      <path d="m-3-16-6-20m11 18 5-19" stroke="#a98768" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="-11" cy="-40" rx="6" ry="10" transform="rotate(-17 -11 -40)" fill="#b58a69" />
      <path d="m-14-43 3 8m0-10 4 9m11-2 3-10 7 2-4 10Z" fill="#dcae86" stroke="#c39573" strokeWidth="1.6" />
      <path d="M-13-23h26l-3 22q-10 3-20 0Z" fill="#8fb5a7" /><path d="M-10-18h20" stroke="#c4d6be" strokeWidth="2" />
    </g>
    <path d="M1046 271v-10q0-13-11-13t-11 15" fill="none" stroke="#b49667" strokeWidth="5" strokeLinecap="round" /><path d="M1038 265h17" stroke="#b49667" strokeWidth="4" strokeLinecap="round" />
    <path d="M969 274q5 24 61 24t61-24Z" fill="#e6e9d8" stroke="#bbc7b8" strokeWidth="2" />
    <ellipse cx="1030" cy="274" rx="61" ry="9" fill="#fff8e4" stroke="#c5ccba" strokeWidth="2" /><ellipse cx="1030" cy="274" rx="48" ry="5" fill="#cedcd1" /><ellipse cx="1030" cy="275" rx="4" ry="1.7" fill="#a5afa1" />
  </>
}

const showerHead = 'translate(1404 119)'

export function ShowerHandle({ running, onStart }: { running: boolean; onStart: () => void }) {
  return <button type="button" className="wardrobe-door shower-handle" aria-label="Start shower" onClick={onStart}>
    <svg viewBox="-12 -12 24 24" aria-hidden="true">
      <circle r="10" fill="#dfc696" stroke="#aa9069" strokeWidth="2" />
      <path d={running ? 'M0 0l6 4' : 'M0 0l5-6'} stroke="#a88a60" strokeWidth="3" strokeLinecap="round" />
    </svg>
  </button>
}

export function ShowerWater() {
  return <svg className="shower-water" viewBox="0 0 1520 520" aria-hidden="true">
    <g transform={showerHead}>
      <path d="M-17 4h34l40 273q-54 15-114 0Z" fill="#b9e8ef" opacity=".16" />
      {[-3, -2, -1, 0, 1, 2, 3].map(lane => <path key={lane} className="shower-drops"
        d={`M${lane * 5} 5q${lane * 3} 76 ${lane * 14} 273`} fill="none" stroke={lane % 2 ? '#f0fcff' : '#9ad9e7'}
        strokeWidth={lane % 2 ? 2 : 3} strokeLinecap="round" style={{ animationDelay: `${lane * .09}s` }} />)}
      <ellipse className="shower-ripple" cy="279" rx="51" ry="5" fill="none" stroke="#f1ffff" strokeWidth="2" />
      <ellipse className="shower-ripple" cy="280" rx="29" ry="3" fill="none" stroke="#a4dae1" strokeWidth="2" style={{ animationDelay: '-.48s' }} />
    </g>
  </svg>
}

function ShowerNook() {
  return <>
    <rect x="1233" y="87" width="249" height="320" rx="12" fill="#88a99e" />
    <rect data-shower-stall="" x="1240" y="94" width="235" height="305" rx="8" fill="#b2cfc0" /><rect x="1240" y="94" width="235" height="305" rx="8" fill="url(#bath-tiles)" />
    <path d="M1443 255V118q0-19-18-19h-21v9" fill="none" stroke="#a28762" strokeWidth="6" strokeLinecap="round" />
    <g transform={showerHead}><path d="M-21 0q2-16 21-16T21 0Z" fill="#c6a575" /><ellipse data-shower-head="" rx="22" ry="4" fill="#e0c895" /></g>
    <rect x="1344" y="210" width="65" height="57" rx="7" fill="#8fb1a4" /><rect x="1349" y="215" width="55" height="48" rx="4" fill="#a2c2b2" />
    <rect x="1384" y="239" width="12" height="21" rx="3" fill="#eee2be" /><rect x="1386" y="235" width="8" height="5" rx="1" fill="#c0ac85" />
    <path d="M1344 263h65" stroke="#eee3c5" strokeWidth="6" strokeLinecap="round" />
    <path d="M1242 392h232l13 17h-258Z" fill="#d8e2d3" /><ellipse cx="1397" cy="401" rx="12" ry="3" fill="#91a69b" />
    <rect x="1227" y="408" width="261" height="10" rx="4" fill="#f1ecda" stroke="#bec7b5" strokeWidth="2" />
    <path d="M1224 90h266" fill="none" stroke="#a48c6a" strokeWidth="6" strokeLinecap="round" />
    {[1243, 1264, 1285, 1306, 1327].map(x => <rect key={x} x={x - 3} y="85" width="6" height="17" rx="3" fill="none" stroke="#c5a87b" strokeWidth="2.5" />)}
    <path d="M1237 100h97q-4 82-58 134 10 77 28 148-16 10-31 2-16 8-37 0Z" fill="#e6b6a4" stroke="#c89d8e" strokeWidth="2" />
    <path d="M1256 103q0 74-8 126m31-126q-4 70-22 126m42-126q-4 56-32 126m-19 15-3 132m13-132 8 134m1-135 16 132" fill="none" stroke="#d3a08f" strokeWidth="3" strokeLinecap="round" />
    <path d="m1236 230 42-5 1 9-43 6Z" fill="#e6cb94" /><path d="m1276 232 10 14-1 9m-6-24 13 9 3 6" fill="none" stroke="#caa876" strokeWidth="2.5" />
    <path d="M1296 431h147l12 19h-173Z" fill="#bc9670" stroke="#af8b68" strokeWidth="2" strokeLinejoin="round" />
    <path d="M1295 436h149m-153 5h156m-160 5h164" stroke="#dec09a" strokeWidth="3" />
  </>
}

export function BathroomRoom() {
  return <>
    <defs>
      <linearGradient id="bath-wall" x2="0" y2="1"><stop stopColor="#f5e7d2" /><stop offset="1" stopColor="#faf0db" /></linearGradient>
      <linearGradient id="bath-sky" x2=".35" y2="1"><stop stopColor="#b5d8d3" /><stop offset="1" stopColor="#f4e9bf" /></linearGradient>
      <linearGradient id="bath-enamel" x2=".2" y2="1"><stop stopColor="#aed2bf" /><stop offset=".55" stopColor="#94beac" /><stop offset="1" stopColor="#81aa9c" /></linearGradient>
      <linearGradient id="bath-glass" x2="1" y2="1"><stop stopColor="#e6edde" /><stop offset=".58" stopColor="#bdd9d2" /><stop offset="1" stopColor="#d7e4d1" /></linearGradient>
      <pattern id="bath-tiles" width="80" height="48" patternUnits="userSpaceOnUse"><path d="M0 0h80M0 24h80M0 48h80M40 0v24M0 24v24m80-24v24" fill="none" stroke="#f6f7e5" strokeWidth="2" opacity=".5" /></pattern>
      <pattern id="bath-weave" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="9" height="8" fill="#c6a278" /><path d="M0 7h9M4 0v3m4 0v4" stroke="#ad8864" strokeWidth="1.4" /></pattern>
      <pattern id="bath-terrazzo" width="113" height="37" patternUnits="userSpaceOnUse"><path d="m13 14 3-2 3 2-4 1Zm61 12 4-1 1 2-4 1Z" fill="#c2b7a3" /><path d="m46 4 4 1-2 2-4-1Zm56 11 4-2 1 2-3 1Z" fill="#f8eed8" /></pattern>
      <clipPath id="bath-window"><path d="M589 206v-68a86 86 0 0 1 172 0v68Z" /></clipPath>
    </defs>
    <rect width="1520" height="520" fill="url(#bath-wall)" /><path d="M0 20h1520" stroke="#ecdbc1" strokeWidth="7" /><path d="M0 25h1520" stroke="#fff4dd" strokeWidth="2" />
    <rect y="183" width="1520" height="222" fill="#cdded1" /><rect y="183" width="1520" height="222" fill="url(#bath-tiles)" />
    <path d="M0 183h1520" stroke="#a9c2b0" strokeWidth="8" /><path d="M0 180h1520" stroke="#e3ebd5" strokeWidth="3" />
    <rect y="400" width="1520" height="120" fill="#e2d8c6" /><rect y="400" width="1520" height="120" fill="url(#bath-terrazzo)" />
    <path d="M0 400h1520" stroke="#a8b8a7" strokeWidth="6" /><path d="M0 404h1520" stroke="#c9c5b2" strokeWidth="2" />
    <path d="m42 520 161-115m173 115 83-115m288 115 1-115m365 115-88-115m462 115-160-115M0 449h1520" fill="none" stroke="#c9beaa" strokeWidth="1.6" opacity=".65" />
    <LinenCorner /><GardenBath /><StylingVanity /><BeautyCabinet /><ShowerNook />
  </>
}
