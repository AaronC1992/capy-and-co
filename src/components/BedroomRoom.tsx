import type { ReactNode } from 'react'
import type { Furniture } from './DressUpPanel'

const QUILT_EDGE = 'M558 314q75 4 149 1t148 0'

export function WardrobeDoors({ onOpen }: { onOpen: (furniture: Furniture) => void }) {
  return <div className="bedroom-furniture">
    <button className="wardrobe-door" type="button" aria-label="Open wardrobe" aria-haspopup="dialog"
      style={{ left: `${57 / 1520 * 100}%`, top: `${118 / 520 * 100}%`, width: `${226 / 1520 * 100}%`, height: `${282 / 520 * 100}%` }} onClick={() => onOpen('wardrobe')} />
    <button className="wardrobe-door dresser-door" type="button" aria-label="Open dresser" aria-haspopup="dialog"
      style={{ left: `${319 / 1520 * 100}%`, top: `${133 / 520 * 100}%`, width: `${174 / 1520 * 100}%`, height: `${202 / 520 * 100}%` }} onClick={() => onOpen('dresser')} />
  </div>
}

function BedQuilt() {
  return <g pointerEvents="none">
    <path d="M558 318q72 4 150 1t146 0l13 17v50q0 7-8 7H555q-8 0-8-8v-49Z" fill="url(#bed-quilt)" />
    <path d={`${QUILT_EDGE}l5 11q-73-4-153 0t-155-1Z`} fill="#e2d6e0" />
    <path d="M550 385q150 4 314 0" fill="none" stroke="#e7dbe3" strokeWidth="2" strokeDasharray="4 4" />
  </g>
}

// This window into the room shares the mattress coordinates, so the quilt stays in front of the
// sleeper and their face stays on the pillow even when the room is panned or cropped on resize.
export function TuckedIn({ pillow, children }: { pillow: number; children: ReactNode }) {
  return <svg className="nap-picture" viewBox={`${pillow - 90} 148 180 190`}>
    <g clipPath="url(#bed-above-quilt)">
      <g transform={`translate(${pillow} 282) rotate(-18) scale(.46)`}>
        <g className="nap-settle"><g className="nap-breath">
          <svg x="-250" y="-280" width="500" height="520">{children}</svg>
        </g></g>
      </g>
    </g>
    <g transform={`translate(${pillow} 316)`} pointerEvents="none">
      <path className="nap-fold" d="M-39 3q7-6 15-6Q-2-9 13-6q16 3 26 9-35 8-78 0Z" fill="#e2d6e0" />
    </g>
    <g transform={`translate(${pillow + 35} 235)`} fill="#756581" stroke="#fff4e5" strokeWidth="2" paintOrder="stroke" fontWeight="bold" pointerEvents="none" aria-hidden="true">
      <text className="nap-z" fontSize="12">z</text><text className="nap-z nap-z-later" x="9" y="-10" fontSize="15">Z</text>
    </g>
  </svg>
}

function DressingCorner() {
  return <>
    <ellipse cx="166" cy="414" rx="117" ry="7" fill="#aa8f87" opacity=".22" />
    <path d="M66 388h210l-5 24h-12l-2-12H86l-2 12H71Z" fill="#967967" />
    <rect x="57" y="126" width="226" height="273" rx="9" fill="#c7a38b" stroke="#ad8875" strokeWidth="2.5" />
    <path d="M51 132v-9q0-5 6-5h55q13 0 25-8 12-9 33-9t33 9q12 8 25 8h55q6 0 6 5v9Z" fill="url(#bed-wood)" />
    <rect x="67" y="143" width="78" height="239" rx="5" fill="#e2c2a8" />
    <path d="M75 366V190a30 30 0 0 1 61 0v176Z" fill="none" stroke="#cda78e" strokeWidth="2.5" />
    <path d="M95 218q10-2 19-25m-13 18q-12-3-12-13 11 2 12 13Zm7-9q0-10 10-14 3 10-10 14Z" fill="#ba997e" stroke="#ba997e" strokeWidth="1.5" />
    <circle cx="133" cy="272" r="4.5" fill="#aa845f" />
    <rect x="154" y="143" width="118" height="175" rx="3" fill="#af907e" />
    <path d="M159 164h108" stroke="#e8cd9d" strokeWidth="4" strokeLinecap="round" />
    <g fill="none" stroke="#e4c7a6" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M181 165q-3-8 3-7t2 8l-1 6-17 10h34l-17-10" /><path d="M226 165q-3-8 3-7t2 8l-1 6-17 10h34l-17-10" />
    </g>
    <path d="m177 177-15 9-5 22 12 4 6-14-2 71q15 4 32-1l-4-70 5 13 10-5-8-23-15-6q-8 8-16 0Z" fill="#99afab" /><path d="M182 188v74m-8-55 2-17" stroke="#819b98" strokeWidth="2" />
    <path d="m220 177-12 8 4 18 5-2q3 19-3 32l-12 42q22 9 53-1l-13-41q-6-15-4-33l6 2 6-17-13-8q-8 10-17 0Z" fill="#dbacb1" />
    <path d="M216 223q12 4 25-1m-21 17-6 28m17-28 1 29" fill="none" stroke="#c28e9a" strokeWidth="2.5" />
    <rect x="156" y="322" width="114" height="60" rx="4" fill="#e2c2a8" /><path d="M201 343q12 7 24 0" fill="none" stroke="#a5805e" strokeWidth="4" strokeLinecap="round" />
    <rect x="172" y="303" width="51" height="12" rx="5" fill="#ecd7bb" /><rect x="174" y="293" width="47" height="11" rx="5" fill="#bab1ca" />

    <ellipse cx="408" cy="415" rx="87" ry="5" fill="#aa8f87" opacity=".2" />
    <path d="M354 272v-88a51 51 0 0 1 102 0v88Z" fill="#cfae88" stroke="#b8997b" strokeWidth="2.5" />
    <path d="M361 265v-81a44 44 0 0 1 88 0v81Z" fill="url(#bed-glass)" />
    <path d="m370 221 52-67m-51 88 63-80" stroke="#fffcf4" strokeWidth="5" opacity=".55" strokeLinecap="round" />
    <path d="M329 309h11l-4 101h-8Zm143 0h11l1 101h-8Z" fill="#ad8977" />
    <rect x="327" y="299" width="158" height="36" rx="5" fill="#d2af99" /><rect x="341" y="305" width="130" height="23" rx="3" fill="#e6c6ab" />
    <circle cx="406" cy="316" r="3" fill="#aa845f" /><rect x="319" y="291" width="174" height="12" rx="5" fill="url(#bed-wood)" />
    <ellipse cx="453" cy="288" rx="26" ry="4" fill="#ad9d98" /><ellipse cx="453" cy="286" rx="25" ry="4" fill="#f3dcc3" />
    <path d="M439 281q12 9 22-1" fill="none" stroke="#fff4dd" strokeWidth="4" strokeDasharray="1 3" strokeLinecap="round" /><rect x="331" y="278" width="28" height="13" rx="4" fill="#b492ab" /><path d="M330 280h30" stroke="#ddc3cd" strokeWidth="3" />
    <path d="M335 277q-5-7 0-8 7 0 11 8 3-9 10-9 7 3-1 9l-9-2Z" fill="#dca8b0" /><circle cx="346" cy="275" r="2.5" fill="#c694a0" />
    <path d="M381 375h8l-4 38h-7Zm44 0h8l4 38h-7Z" fill="#ae8c79" />
    <rect x="372" y="360" width="68" height="19" rx="9" fill="#b899aa" /><path d="M376 367q28-7 60 0" fill="none" stroke="#d3b6c1" strokeWidth="2" />
    {[0, 1].map(i => <g key={i} transform={`translate(${300 + i * 19} ${423 + i * 5}) rotate(${i ? 12 : -8})`}>
      <ellipse cy="2" rx="9" ry="15" fill="#b79b97" /><ellipse rx="9" ry="14" fill="#e1c2bc" /><ellipse cy="-4" rx="5.5" ry="7" fill="#bba0a2" />
      <path d="M-9 2q8-10 18 0v5q-7 14-17 1Z" fill="#edcfc8" /><circle cy="1" r="3" fill="#fff1d9" />
    </g>)}
  </>
}

function CanopyBed() {
  return <>
    <ellipse cx="711" cy="455" rx="204" ry="25" fill="#bdadb9" />
    <ellipse cx="711" cy="455" rx="193" ry="20" fill="none" stroke="#e7d6d3" strokeWidth="2.5" strokeDasharray="6 4" />
    <ellipse cx="711" cy="434" rx="162" ry="8" fill="#8f7877" opacity=".18" />
    <path d="M535 115q84-28 165-71h14q85 51 170 71-171 31-349 0Z" fill="#c8b7ce" />
    <path d="M573 114q71-30 130-65m51 68q-19-40-43-68m129 66q-77-35-126-66" fill="none" stroke="#dfcfdf" strokeWidth="3" />
    <rect x="696" y="40" width="22" height="7" rx="3" fill="#b18c70" /><path d="M707 40V24" stroke="#ae957b" strokeWidth="3" /><circle cx="707" cy="23" r="5" fill="#d9b786" />
    <path d="M536 111h60q-7 79-42 130l10 78q-17 13-38 4l16-82q-14-67-6-130Zm347 0h-60q7 79 42 130l-10 78q17 13 38 4l-16-82q14-67 6-130Z" fill="#d9c6d6" />
    <path d="M551 118q2 67-4 119m26-117q-2 60-22 118m316-120q-2 67 4 119m-26-117q2 60 22 118" fill="none" stroke="#bdabc3" strokeWidth="2.5" />
    <path d="m538 238 17 4m308 0 17-4" stroke="#d2ab76" strokeWidth="5" strokeLinecap="round" />
    <g className="fairy-lights">
      <path d="M535 111q88 50 174 0 88 50 175 0" fill="none" stroke="#9e8a94" strokeWidth="2.5" />
      {[[555, 121], [590, 133], [630, 136], [671, 128], [746, 128], [788, 136], [829, 133], [864, 121]].map(([x, y]) =>
        <circle key={x} cx={x} cy={y + 3} r="4.5" fill="#ffe2a6" />)}
    </g>
    <path d="M564 332v-66q0-14 14-14h28q13 0 21-10 22-28 80-28t81 28q8 10 21 10h27q14 0 14 14v66Z" fill="url(#bed-wood)" stroke="#ae8a78" strokeWidth="2.5" />
    <path d="M576 311v-43q0-4 5-4h28q17 0 27-13 21-24 71-24t71 24q9 13 28 13h29q4 0 4 4v43Z" fill="#d5adb4" />
    {[652, 708, 764].map(x => <circle key={x} cx={x} cy="247" r="2.5" fill="#bd959f" />)}
    <path d="M562 400h15l-4 32h-10Zm278 0h14l-2 32h-10Z" fill="#a58473" />
    <rect x="548" y="325" width="319" height="85" rx="15" fill="url(#bed-wood)" />
    <path d="m572 294 273 1q8 0 12 10l10 31H548l14-33q3-9 10-9Z" fill="#f6e8df" stroke="#cdafa6" strokeWidth="2" />
    <g transform="rotate(-5 639 293)"><rect x="583" y="269" width="113" height="47" rx="15" fill="#fff2df" stroke="#dec8ba" strokeWidth="2" /><rect x="590" y="275" width="99" height="35" rx="11" fill="none" stroke="#e7d3c4" strokeDasharray="3 3" /></g>
    <g transform="rotate(4 773 293)"><rect x="719" y="268" width="112" height="49" rx="15" fill="#efdbd5" stroke="#d6b8b2" strokeWidth="2" /><path d="M731 277q8-5 16-3m67 28 6-4" fill="none" stroke="#e2c5bd" strokeWidth="2" /></g>
    <BedQuilt />
    <rect data-nap-surface="" x="548" y="264" width="319" height="130" fill="none" pointerEvents="none" />

    <ellipse cx="946" cy="414" rx="56" ry="5" fill="#aa8f87" opacity=".2" />
    <path d="M899 378h11l-2 34h-10Zm85 0h11v34h-9Z" fill="#b18b78" /><rect x="897" y="313" width="100" height="73" rx="6" fill="#c8a58d" />
    <rect x="905" y="321" width="84" height="23" rx="3" fill="#dfbda5" /><circle cx="947" cy="332" r="3" fill="#aa845f" />
    <rect x="905" y="350" width="84" height="27" rx="2" fill="#a78b7e" /><path d="M913 372h43m-39-6h44" stroke="#c7beb8" strokeWidth="5" />
    <rect x="892" y="306" width="111" height="10" rx="4" fill="url(#bed-wood)" />
  </>
}

function StoryNook() {
  return <>
    <rect x="1057" y="96" width="242" height="151" rx="8" fill="#ba9e97" /><rect x="1065" y="104" width="226" height="135" rx="3" fill="url(#bed-sky)" />
    <path d="M1065 214q32-32 64-12t76-4q46-29 86-5v46h-226Z" fill="#9b9fb3" /><path d="M1065 226q46-20 90-7t85-5q23-9 51-3v28h-226Z" fill="#858fa7" />
    <path d="M1227 123a19 19 0 1 0 21 24q-25 2-21-24Z" fill="#ffebbc" />
    <path d="m1116 142 2-5 2 5 5 2-5 2-2 5-2-5-4-2Zm83 17 2-5 2 5 4 2-4 2-2 4-2-4-4-2Z" fill="#f9e5d0" />
    <path d="M1178 104v134m-112-62h224" stroke="#ebdbce" strokeWidth="5" /><rect x="1049" y="239" width="258" height="9" rx="3" fill="url(#bed-wood)" />
    <path d="M1047 91h51q0 52-28 73l11 59q-17 7-34 2Zm261 0h-51q0 52 28 73l-11 59q17 7 34 2Z" fill="#d8b5bc" />
    <path d="M1063 95q4 35-2 64m20-63q-1 31-15 60m226-61q-4 35 2 64m-20-63q1 31 15 60" fill="none" stroke="#c69eac" strokeWidth="2" />
    <path d="m1049 163 22 2m213 0 22-2" stroke="#ddbf91" strokeWidth="4" /><path d="M1040 91h275" stroke="#ae8e77" strokeWidth="5" strokeLinecap="round" />
    <path d="M1052 384h12l-3 27h-10Zm244 0h12v27h-10Z" fill="#a98774" /><rect x="1046" y="328" width="268" height="67" rx="7" fill="#cfad96" />
    {[1055, 1141, 1227].map(x => <g key={x}><rect x={x} y="344" width="77" height="43" rx="3" fill="#e4c9ad" /><path d={`M${x + 29} 355h19`} stroke="#b39373" strokeWidth="3.5" strokeLinecap="round" /></g>)}
    <rect x="1044" y="317" width="272" height="21" rx="10" fill="#9eb4ab" /><path d="M1052 332h255" stroke="#819f98" strokeWidth="2" />
    <rect x="1060" y="277" width="61" height="40" rx="10" transform="rotate(-6 1090 298)" fill="#e5c99f" />
    <path d="m1089 282 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#f7e6bd" />
    <path d="M1261 315h33l3 44-5 3-5-3-5 3-5-3-5 3-8-3Z" fill="#bdacbe" /><path d="m1266 347 26-1m-25 6 26-1" stroke="#e4d7df" strokeWidth="2" />
    <path d="M1142 310q14-6 32 0 14-9 31-8l9 12q-19-1-39 6-14-6-37-4Z" fill="#ad8c83" />
    <path d="M1143 307q17-6 31 1 17-11 30-10l7 13q-19 0-36 7-14-8-36-5Z" fill="#fff1d7" /><path d="m1174 308 1 9m-29-8q11-3 20 1m16 0q8-5 17-5" fill="none" stroke="#d4bda1" strokeWidth="1.5" />

    <path d="M1351 387h127l-3 24h-10l-2-11h-99l-3 11h-9Z" fill="#ae8b77" /><rect x="1345" y="238" width="138" height="158" rx="5" fill="#c3a08a" />
    <rect x="1354" y="248" width="120" height="66" rx="2" fill="#a98c80" /><rect x="1354" y="324" width="120" height="63" rx="2" fill="#b39786" />
    {['#aabbb0', '#dfb9aa', '#d2bd96', '#c4b8cb'].map((color, i) => <g key={color} transform={`translate(${1362 + i * 18} 314) rotate(${i === 3 ? -12 : 0})`}>
      <rect y={-45 - i % 2 * 7} width="14" height={45 + i % 2 * 7} rx="2" fill={color} /><path d="M3-36h8m-8 27h8" stroke="#faf0dc" strokeWidth="2" /></g>)}
    <rect x="1367" y="352" width="92" height="35" rx="6" fill="#dcbda0" /><path d="M1371 363h84m-82 10h80" stroke="#cda98e" strokeWidth="2" /><rect x="1401" y="354" width="23" height="9" rx="4" fill="#ac8e7a" />
    <rect x="1341" y="233" width="146" height="9" rx="4" fill="url(#bed-wood)" />
    <path d="m1383 118 26-23 26 23" fill="none" stroke="#b09a90" strokeWidth="1.5" /><circle cx="1409" cy="95" r="2.5" fill="#b39377" />
    <rect x="1377" y="114" width="64" height="41" rx="3" fill="#c6a68c" /><rect x="1382" y="119" width="54" height="31" rx="1" fill="#f5e8d8" />
    <path d="m1388 133 12-6 10 12 15-10" fill="none" stroke="#b5acbc" strokeWidth="1.5" />
    {[[1388, 133], [1400, 127], [1410, 139], [1425, 129]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" fill="#c2a678" />)}
    <path d="M1407 207q1-19-9-35m10 30q10-15 18-21" fill="none" stroke="#829686" strokeWidth="2.5" />
    <path d="M1406 194q-18-1-20-14 15 1 20 14Zm-4-12q-2-18-15-20-2 12 15 20Zm8 16q2-16 19-17-2 14-19 17Z" fill="#9aae94" />
    <path d="M1393 203h31l-4 27q-11 6-23 0Z" fill="#c9988a" /><path d="M1392 206h33" stroke="#d8af9e" strokeWidth="4" />
  </>
}

export function BedroomRoom() {
  return <>
    <defs>
      <linearGradient id="bed-wall" x2="0" y2="1"><stop stopColor="#e4dbe6" /><stop offset="1" stopColor="#f4e8e3" /></linearGradient>
      <linearGradient id="bed-wood" x2="0" y2="1"><stop stopColor="#e2c4a8" /><stop offset=".52" stopColor="#d2ad92" /><stop offset="1" stopColor="#bb957e" /></linearGradient>
      <linearGradient id="bed-glass" x2="1" y2="1"><stop stopColor="#bfd0d4" /><stop offset=".6" stopColor="#e8e7e5" /><stop offset="1" stopColor="#d0c8d6" /></linearGradient>
      <linearGradient id="bed-sky" x2="0" y2="1"><stop stopColor="#898fac" /><stop offset=".7" stopColor="#c8b9cf" /><stop offset="1" stopColor="#edcfc1" /></linearGradient>
      <clipPath id="bed-above-quilt"><path d={`${QUILT_EDGE}V0H558Z`} /></clipPath>
      <pattern id="bed-panel" width="75" height="110" patternUnits="userSpaceOnUse"><rect width="75" height="110" fill="#d6c9d2" /><path d="M4 0v110" stroke="#cbbdc8" strokeWidth="2" /><path d="M7 0v110" stroke="#e2d6dc" strokeWidth="2" /></pattern>
      <pattern id="bed-quilt" width="52" height="42" patternUnits="userSpaceOnUse">
        <rect width="52" height="42" fill="#ad9fbe" /><path d="M0 21 26 0l26 21-26 21Z" fill="#b9aac6" stroke="#d8cbdc" strokeWidth="1" strokeDasharray="3 2" />
        <path d="m26 15 1.5 4.5L32 21l-4.5 1.5L26 27l-1.5-4.5L20 21l4.5-1.5Z" fill="#eddec6" />
      </pattern>
    </defs>
    <rect width="1520" height="413" fill="url(#bed-wall)" />
    <rect y="294" width="1520" height="119" fill="url(#bed-panel)" /><path d="M0 293h1520" stroke="#e8dcdd" strokeWidth="7" />
    <rect y="413" width="1520" height="107" fill="#dbcab9" /><path d="M0 411h1520" stroke="#baaa9f" strokeWidth="7" />
    <path d="M0 440h1520M0 482h1520M88 415l-18 25m306-25-10 25m387-25v25m337-25 9 25m309-25 15 25M206 440l-21 42m425-42-5 42m355-42 7 42m307-42 16 42M43 482l-21 38m380-38-11 38m364-38v38m367-38 11 38m312-38 22 38" fill="none" stroke="#c7b6a7" strokeWidth="1.7" />
    <DressingCorner /><CanopyBed /><StoryNook />
  </>
}
