import type { ReactNode } from 'react'

// A five-pointed star 20 units across, centered on 0 0.
const STAR = 'M0-10 2.9-4 9.5-3.1 4.7 1.5 5.9 8.1 0 5-5.9 8.1-4.7 1.5-9.5-3.1-2.9-4Z'

type Book = [width: number, height: number, color: string]

// Upright books side by side, standing on `base` and starting at `x`.
function Books({ x, base, books }: { x: number; base: number; books: Book[] }) {
  const spines = books.reduce<{ at: number; book: Book }[]>((placed, book) => {
    const last = placed[placed.length - 1]
    return [...placed, { at: last ? last.at + last.book[0] + 1 : x, book }]
  }, [])
  return <g>{spines.map(({ at, book: [width, height, color] }) => <g key={at}>
    <rect x={at} y={base - height} width={width} height={height} rx="1.5" fill={color} />
    <path d={`M${at + 1.5} ${base - height + 7}h${width - 3}M${at + 1.5} ${base - 9}h${width - 3}`} stroke="#fff6e4" strokeWidth="1.6" opacity=".65" />
  </g>)}</g>
}

function Frame({ x, y, width, height, children }: { x: number; y: number; width: number; height: number; children: ReactNode }) {
  return <g>
    <rect x={x + 2} y={y + 3} width={width} height={height} rx="3" fill="#8f735f" opacity=".16" />
    <rect x={x} y={y} width={width} height={height} rx="3" fill="#c6a981" stroke="#a98a66" strokeWidth="1.5" />
    <rect x={x + 5} y={y + 5} width={width - 10} height={height - 10} rx="1.5" fill="#f9f2e4" />
    {children}
  </g>
}

function Backdrop() {
  const joints = [[413, 438, 0], [438, 466, 115], [466, 497, 40], [497, 520, 155]]
    .flatMap(([top, bottom, shift]) => Array.from({ length: 7 }, (_, i) => `M${shift + i * 230 + 20} ${top}V${bottom}`)).join('')
  return <>
    <rect width="1520" height="413" fill="url(#liv-wall)" />
    <rect width="1520" height="296" fill="url(#liv-stripe)" />
    <rect width="1520" height="15" fill="#efe1d0" /><path d="M0 15h1520" stroke="#d6c0aa" strokeWidth="3" /><path d="M0 19h1520" stroke="#fff" strokeWidth="2" opacity=".4" />
    <rect y="296" width="1520" height="100" fill="#ecdccb" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={12 + i * 95} y="320" width="76" height="62" rx="3" fill="none" stroke="#d3bca5" strokeWidth="2" />)}
    <rect y="294" width="1520" height="11" fill="url(#liv-wood)" /><path d="M0 305h1520" stroke="#a98066" strokeWidth="2" opacity=".4" />
    <rect y="396" width="1520" height="17" fill="#e4d0ba" /><path d="M0 396h1520" stroke="#cbb299" strokeWidth="2.5" />
    <rect y="413" width="1520" height="107" fill="url(#liv-floor)" />
    <path d="M0 413h1520" stroke="#b99a7b" strokeWidth="3" opacity=".6" />
    <rect y="413" width="1520" height="16" fill="url(#liv-edge)" />
    <path d="M0 438h1520M0 466h1520M0 497h1520" stroke="#c9ad8c" strokeWidth="1.6" opacity=".6" />
    <path d={joints} stroke="#c9ad8c" strokeWidth="1.4" opacity=".5" />
  </>
}

function FairyLights() {
  const arcs = 8, span = 190, sag = 34
  const wire = `M0 20${'q95 34 190 0'.repeat(arcs)}`
  const bulbs = Array.from({ length: arcs }, (_, i) => [0.3, 0.7].map(t => ({
    x: i * span + 2 * (1 - t) * t * (span / 2) + t * t * span,
    y: 20 + 2 * (1 - t) * t * sag,
  }))).flat()
  return <g className="fairy-lights">
    <path d={wire} fill="none" stroke="#b9a187" strokeWidth="2" />
    {bulbs.map(({ x, y }, i) => <circle key={i} cx={x} cy={y + 4} r="3.8" fill="#ffe2a6" style={{ animationDelay: `${-(i * 0.37 % 2.4)}s` }} />)}
  </g>
}

function Rug() {
  return <>
    <ellipse cx="770" cy="480" rx="372" ry="33" fill="#8f735f" opacity=".16" />
    <ellipse cx="770" cy="474" rx="364" ry="31" fill="#cba3a8" stroke="#b78b92" strokeWidth="2" />
    <ellipse cx="770" cy="474" rx="344" ry="27" fill="none" stroke="#f4e3d9" strokeWidth="2.5" strokeDasharray="10 7" />
    <ellipse cx="770" cy="474" rx="320" ry="23" fill="#ecd9cf" />
    <ellipse cx="770" cy="474" rx="236" ry="15" fill="none" stroke="#c9a3a8" strokeWidth="2" />
    {Array.from({ length: 11 }, (_, i) => {
      const x = 560 + i * 42
      return <path key={i} d={`M${x - 8} 474l8-5 8 5-8 5Z`} fill={i % 2 ? '#a9bd96' : '#d7a1a7'} />
    })}
    <ellipse cx="1322" cy="490" rx="122" ry="14" fill="#8f735f" opacity=".14" />
    <ellipse cx="1322" cy="487" rx="116" ry="12" fill="#b6c3a3" stroke="#9fae8c" strokeWidth="1.5" />
    <ellipse cx="1322" cy="487" rx="96" ry="8.5" fill="none" stroke="#e7efdb" strokeWidth="2" strokeDasharray="7 5" />
    <path d="M1208 488h-8m8 5h-9m11 5h-9m142-10h8m-8 5h9m-11 5h9" stroke="#b6c3a3" strokeWidth="2" strokeLinecap="round" />
    <path d="M436 420 650 420 744 514 522 514Z" fill="#fffbe6" opacity=".3" />
  </>
}

function Bookcase() {
  return <>
    <ellipse cx="156" cy="414" rx="140" ry="7" fill="#8f735f" opacity=".2" />
    <Frame x={58} y={58} width={78} height={52}>
      <rect x="64" y="64" width="66" height="40" fill="#e8f0e4" /><circle cx="110" cy="76" r="6.5" fill="#f2cf85" />
      <path d="M64 104V88q18-14 34-4t32-6v26Z" fill="#a5bd92" />
    </Frame>
    <Frame x={150} y={52} width={42} height={58}>
      <path d="M171 100V74m0 14q-12-3-12-14 11 1 12 14Zm0-4q10-4 10-14-10 2-10 14Z" fill="none" stroke="#7f9d7a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Frame>
    <rect x="30" y="126" width="252" height="287" rx="6" fill="#c19a7c" stroke="#a67f63" strokeWidth="2.5" />
    <rect x="24" y="116" width="264" height="13" rx="4" fill="url(#liv-wood)" stroke="#a67f63" strokeWidth="1.5" />
    <rect x="42" y="138" width="228" height="80" fill="#e6d1b7" /><rect x="42" y="228" width="228" height="80" fill="#e6d1b7" />
    <rect x="42" y="138" width="228" height="9" fill="#8f735f" opacity=".1" /><rect x="42" y="228" width="228" height="9" fill="#8f735f" opacity=".1" />
    <rect x="38" y="218" width="236" height="10" rx="2" fill="url(#liv-wood)" /><rect x="38" y="308" width="236" height="10" rx="2" fill="url(#liv-wood)" />

    <Books x={46} base={218} books={[[11, 62, '#d79a9e'], [13, 70, '#95b585'], [10, 56, '#e2bb79'], [12, 66, '#a9c2d6'], [9, 50, '#c8a9b0']]} />
    <rect x="106" y="156" width="11" height="62" rx="1.5" fill="#7f9d90" transform="rotate(16 106 218)" />
    <path d="M151 204h26l-3 14h-20Z" fill="#ca967c" /><path d="M164 204c-14-4-14-22 0-30 14 8 14 26 0 30Zm0 0c-10-14 6-26 20-22-2 12-8 20-20 22Z" fill="#86a877" />
    <path d="M204 218l12-22 12 22Z" fill="#b08f6b" /><rect x="192" y="176" width="34" height="42" rx="2" fill="#c6a981" /><rect x="197" y="181" width="24" height="32" rx="1" fill="#f9f2e4" />
    <path d="M209 205c-9-7-12-14-6-17 4-2 6 1 6 4 0-3 2-6 6-4 6 3 3 10-6 17Z" fill="#dc9b9d" />
    <path d="M241 218v-24q-4-11 10-11t10 11v24Z" fill="#a9c2d6" /><path d="M251 183q-6-28-14-32m14 32q0-30 4-38m-4 38q10-24 18-28" fill="none" stroke="#c9a577" strokeWidth="2" strokeLinecap="round" />

    <rect x="46" y="292" width="54" height="16" rx="2" fill="#c8a9b0" /><rect x="50" y="278" width="46" height="14" rx="2" fill="#95b585" /><rect x="48" y="266" width="44" height="12" rx="2" fill="#e2bb79" />
    <path d="M60 266v-10h16v10Z" fill="#f4e8d8" /><path d="M76 259q6 0 6 5t-6 4" fill="none" stroke="#f4e8d8" strokeWidth="2.2" />
    <Books x={112} base={308} books={[[12, 60, '#dc9b9d'], [10, 66, '#a9c2d6'], [13, 54, '#d9b8a4'], [11, 68, '#95b585'], [9, 58, '#e2bb79']]} />
    <path d="M197 308v-12m-10 12h20" stroke="#b08f6b" strokeWidth="4" strokeLinecap="round" /><circle cx="197" cy="276" r="21" fill="#f7f1e3" stroke="#c6a981" strokeWidth="3" />
    <path d="M197 264v12l8 5" fill="none" stroke="#7d6a58" strokeWidth="2.2" strokeLinecap="round" /><circle cx="197" cy="276" r="1.8" fill="#7d6a58" />
    <path d="M232 308l-2-30h38l-2 30Z" fill="#d1b185" /><rect x="228" y="274" width="42" height="8" rx="3" fill="#b99565" /><path d="M232 292h34m-33 8h32" stroke="#b99565" strokeWidth="2" />
    <path d="M240 274q-6-14 2-22 6 8 2 22Zm14 0q0-16 10-20 2 12-6 20Z" fill="#86a877" />

    <rect x="44" y="322" width="110" height="68" rx="3" fill="#d3b08f" stroke="#b08e73" strokeWidth="1.5" /><rect x="158" y="322" width="110" height="68" rx="3" fill="#d3b08f" stroke="#b08e73" strokeWidth="1.5" />
    <rect x="54" y="332" width="90" height="48" rx="2" fill="#dcbd9f" stroke="#bf9b7c" strokeWidth="1.5" /><rect x="168" y="332" width="90" height="48" rx="2" fill="#dcbd9f" stroke="#bf9b7c" strokeWidth="1.5" />
    <circle cx="146" cy="356" r="3.5" fill="#aa845f" /><circle cx="166" cy="356" r="3.5" fill="#aa845f" />
    <rect x="36" y="394" width="240" height="19" rx="2" fill="#a98066" />
    <path d="M285 122q7 26 0 52m-7-52q4 20 1 38m15-38q5 18 2 30" fill="none" stroke="#86a877" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M285 174l4-4 4 4-4 4Zm-6-14 4-4 4 4-4 4Zm17-8 4-4 4 4-4 4Z" fill="#86a877" />
    <path d="M234 116h38l-4-20h-30Z" fill="#c9988a" /><rect x="231" y="92" width="44" height="8" rx="3" fill="#dbb5a4" />
    <path d="M253 96q-14-6-12-22 12 4 12 22Zm0 0q14-6 12-22-12 4-12 22Z" fill="#8db07f" />
  </>
}

function WindowNook() {
  const drape = <>
    <path d="M384 76H448Q442 140 432 196Q448 270 454 396H382Q392 270 400 196Q386 140 384 76Z" fill="#b6c5a4" stroke="#9fb08c" strokeWidth="2" />
    <path d="M396 80q-2 60 6 116m20-120q-4 56 6 116" fill="none" stroke="#a4b592" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M396 204q-2 90-8 186m22-186q2 96 0 186m22-190q2 96 6 190" fill="none" stroke="#a0b18e" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M400 192q17 10 32 0" fill="none" stroke="#d2a870" strokeWidth="6" strokeLinecap="round" />
    <circle cx="403" cy="207" r="4" fill="#d2a870" /><path d="M403 211v8" stroke="#d2a870" strokeWidth="2.5" />
    <path d="M382 396h72" stroke="#98aa86" strokeWidth="4" strokeLinecap="round" />
  </>
  return <>
    <rect x="414" y="84" width="232" height="188" rx="8" fill="#cfae86" stroke="#b6946d" strokeWidth="2.5" />
    <rect x="426" y="96" width="208" height="164" rx="4" fill="url(#liv-sky)" />
    <circle cx="594" cy="132" r="15" fill="#fff3c4" /><circle cx="594" cy="132" r="24" fill="#fff3c4" opacity=".3" />
    <ellipse cx="478" cy="126" rx="24" ry="8" fill="#fff" opacity=".8" /><ellipse cx="496" cy="120" rx="16" ry="8" fill="#fff" opacity=".8" /><ellipse cx="566" cy="170" rx="20" ry="6" fill="#fff" opacity=".7" />
    <path d="M426 226q54-38 104-16t104-14v64H426Z" fill="#b5cba3" /><path d="M426 244q66-26 120-8t88-8v32H426Z" fill="#9db98e" />
    <rect x="466" y="204" width="5" height="40" fill="#8f735f" /><circle cx="468" cy="198" r="17" fill="#86a877" /><circle cx="458" cy="206" r="11" fill="#7ca06e" /><circle cx="480" cy="207" r="11" fill="#7ca06e" />
    <path d="M530 97v163M427 178h207" stroke="#fffaf0" strokeWidth="7" />
    <path d="m446 258 52-156m-30 158 62-158" stroke="#fff" strokeWidth="6" opacity=".32" strokeLinecap="round" />
    <path d="M404 268h252" stroke="#b6946d" strokeWidth="2" opacity=".5" />
    <rect x="404" y="268" width="252" height="13" rx="5" fill="url(#liv-wood)" /><path d="M412 281h236l-8 12H420Z" fill="#c8a589" />
    <path d="M440 268v-14h22v14Z" fill="#d9b8a4" /><path d="M451 254c-10-2-12-16 0-22 12 6 10 20 0 22Z" fill="#86a877" /><path d="M438 252h26" stroke="#e8cdbc" strokeWidth="3" strokeLinecap="round" />
    <path d="M604 268v-12h24v12Z" fill="#ca967c" /><path d="M616 256v-14m-2 6q-8-2-8-9m10 3q8-2 8-10" fill="none" stroke="#7f9d7a" strokeWidth="4" strokeLinecap="round" />
    <rect x="380" y="67" width="300" height="7" rx="3.5" fill="#a98262" /><circle cx="380" cy="70" r="7" fill="#d2a870" /><circle cx="680" cy="70" r="7" fill="#d2a870" />
    {drape}
    <g transform="translate(1060 0) scale(-1 1)">{drape}</g>
  </>
}

function WindowSeat() {
  return <>
    <ellipse cx="530" cy="414" rx="134" ry="6" fill="#8f735f" opacity=".22" />
    <rect x="414" y="346" width="232" height="62" rx="5" fill="url(#liv-wood)" stroke="#b08e73" strokeWidth="2" />
    <rect x="428" y="358" width="98" height="40" rx="3" fill="#d9bb9f" stroke="#bf9b7c" strokeWidth="1.5" /><rect x="534" y="358" width="98" height="40" rx="3" fill="#d9bb9f" stroke="#bf9b7c" strokeWidth="1.5" />
    <circle cx="477" cy="371" r="3.2" fill="#aa845f" /><circle cx="583" cy="371" r="3.2" fill="#aa845f" />
    <path d="M422 406h16l-2 8h-12Zm186 0h16l-2 8h-12Z" fill="#a98066" />
    <rect x="408" y="330" width="244" height="21" rx="9" fill="#e7c4b0" stroke="#cda190" strokeWidth="1.5" /><path d="M418 340h224" stroke="#f3dccb" strokeWidth="2" strokeDasharray="5 4" />
    <g transform="translate(446 312) rotate(-9)"><rect x="-27" y="-24" width="54" height="48" rx="14" fill="#b4c5a1" stroke="#97a984" strokeWidth="1.5" /><path d="M-18-16q18 7 36 0" fill="none" stroke="#d2dec3" strokeWidth="2" strokeDasharray="3 3" /></g>
    <g transform="translate(616 315) rotate(8)"><rect x="-26" y="-23" width="52" height="46" rx="14" fill="#f3e3c8" stroke="#d9c39c" strokeWidth="1.5" />
      <path d="M0 8c-10-7-14-15-8-19 4-2 8 0 8 4 0-4 4-6 8-4 6 4 2 12-8 19Z" fill="#dc9b9d" /></g>
  </>
}

function Plant() {
  const leaves: [number, number, number, number][] = [
    [702, 246, 0, 1.05], [679, 270, -38, 1], [726, 272, 36, 1], [674, 306, -58, .95], [731, 308, 54, .95], [690, 292, -18, .9], [716, 294, 20, .9], [688, 338, -72, .8], [718, 340, 70, .8],
  ]
  return <>
    <ellipse cx="702" cy="414" rx="36" ry="6" fill="#8f735f" opacity=".22" />
    <g className="room-plant">
      <path d="M702 372V250m0 100-18-60m18 60 18-62m-18 38-14-30m14 30 14-30" fill="none" stroke="#6f8f63" strokeWidth="4" strokeLinecap="round" />
      {leaves.map(([x, y, rotation, scale], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>
        <ellipse rx="16" ry="26" fill={i % 2 ? '#7fa271' : '#8db07f'} /><path d="M0-24V24M0-8l9-8M0 4l-10-8M0 14l9-8" fill="none" stroke="#6b8d5f" strokeWidth="1.5" strokeLinecap="round" />
      </g>)}
    </g>
    <path d="M677 372h50l-6 41h-38Z" fill="#e3cdb4" stroke="#c9ad8c" strokeWidth="1.5" /><rect x="672" y="366" width="60" height="11" rx="4" fill="#efe0cd" stroke="#c9ad8c" strokeWidth="1.5" />
    <path d="M686 384v22m16-22v22m16-22v22" stroke="#d2b898" strokeWidth="2" />
  </>
}

function GalleryWall() {
  return <>
    <Frame x={850} y={86} width={120} height={86}>
      <rect x="859" y="95" width="102" height="68" fill="#e8f0e4" /><circle cx="935" cy="116" r="9" fill="#f2cf85" />
      <path d="M859 163v-26q22-20 44-6t58-10v42Z" fill="#a5bd92" /><path d="M859 163v-12q26-14 52-4t50-6v22Z" fill="#7f9d7a" />
    </Frame>
    <Frame x={792} y={98} width={46} height={62}>
      <path d="M815 143c-12-9-17-19-9-24 5-3 9 1 9 5 0-4 4-8 9-5 8 5 3 15-9 24Z" fill="#dc9b9d" />
    </Frame>
    <Frame x={984} y={98} width={50} height={50}>
      <path d="M994 140a15 15 0 0 1 30 0" fill="none" stroke="#dc9b9d" strokeWidth="4" /><path d="M999 140a10 10 0 0 1 20 0" fill="none" stroke="#e2bb79" strokeWidth="4" /><path d="M1004 140a5 5 0 0 1 10 0" fill="none" stroke="#95b585" strokeWidth="4" />
    </Frame>
    <Frame x={804} y={186} width={40} height={34}>
      <path d="M824 212v-18m0 12q-12-6-9-17 12 2 9 17Zm0-3q11-5 9-16-11 1-9 16Z" fill="#95b585" stroke="#7f9d7a" strokeWidth="1.2" strokeLinejoin="round" />
    </Frame>
    <Frame x={908} y={186} width={36} height={34}>
      <circle cx="926" cy="203" r="8" fill="#e2bb79" /><path d="M926 188v4m0 22v4m-15-15h4m22 0h4" stroke="#e2bb79" strokeWidth="2" strokeLinecap="round" />
    </Frame>
    <circle cx="992" cy="205" r="21" fill="#8f735f" opacity=".16" /><circle cx="990" cy="203" r="21" fill="#c6a981" stroke="#a98a66" strokeWidth="1.5" /><circle cx="990" cy="203" r="15.5" fill="#f9f2e4" />
    <path d={STAR} transform="translate(990 203) scale(.8)" fill="#a9c2d6" />
  </>
}

function Sofa() {
  return <>
    <ellipse cx="910" cy="414" rx="192" ry="8" fill="#8f735f" opacity=".22" />
    <path d="M770 392l-3 21h14l2-21Zm280 0 3 21h-14l-2-21Z" fill="#8f735f" />
    <rect x="758" y="262" width="304" height="112" rx="38" fill="url(#liv-sofa)" stroke="#a97b70" strokeWidth="2" />
    <rect x="782" y="280" width="132" height="78" rx="26" fill="#dcb4a6" stroke="#c99a8c" strokeWidth="1.5" /><rect x="906" y="280" width="132" height="78" rx="26" fill="#dcb4a6" stroke="#c99a8c" strokeWidth="1.5" />
    <path d="M796 297q36-7 104 0m24 0q36-7 100 0" fill="none" stroke="#ebcfc3" strokeWidth="3" strokeLinecap="round" />
    <circle cx="848" cy="322" r="3" fill="#b98577" /><circle cx="972" cy="322" r="3" fill="#b98577" />
    <rect x="750" y="338" width="320" height="56" rx="24" fill="url(#liv-sofa)" stroke="#a97b70" strokeWidth="2" />
    <rect x="780" y="340" width="136" height="38" rx="15" fill="#e6c0b2" stroke="#c99a8c" strokeWidth="1.5" /><rect x="904" y="340" width="136" height="38" rx="15" fill="#e6c0b2" stroke="#c99a8c" strokeWidth="1.5" />
    <path d="M790 346q50-5 116 0m26 0q50-5 100 0" fill="none" stroke="#f1d8cb" strokeWidth="2" strokeLinecap="round" />
    <rect x="738" y="304" width="52" height="94" rx="22" fill="#c9998c" stroke="#a97b70" strokeWidth="2" /><rect x="1030" y="304" width="52" height="94" rx="22" fill="#c9998c" stroke="#a97b70" strokeWidth="2" />
    <rect x="746" y="310" width="36" height="14" rx="7" fill="#d9b0a3" /><rect x="1038" y="310" width="36" height="14" rx="7" fill="#d9b0a3" />
    <g transform="translate(822 318) rotate(-11)"><rect x="-27" y="-27" width="54" height="54" rx="15" fill="#b4c5a1" stroke="#97a984" strokeWidth="1.5" /><path d="M-18-18q18 8 36 0M-18 18q18-8 36 0" fill="none" stroke="#d2dec3" strokeWidth="2" strokeDasharray="3 3" /></g>
    <g transform="translate(884 330) rotate(6)"><rect x="-22" y="-17" width="44" height="34" rx="12" fill="#e8c27a" stroke="#cda55d" strokeWidth="1.5" /><path d="M-14 0h28" stroke="#f3dca5" strokeWidth="2" strokeDasharray="3 3" /></g>
    <g transform="translate(992 322) rotate(9)"><rect x="-27" y="-27" width="54" height="54" rx="15" fill="#f4e6cd" stroke="#d9c39c" strokeWidth="1.5" /><path d={STAR} transform="scale(1.1)" fill="#e2bb79" /></g>
    <path d="M1030 316q24-8 42 2l9 68q-22 9-45 2Z" fill="#f2e2c3" stroke="#d9c39c" strokeWidth="1.5" />
    <path d="M1034 334q20-6 42 2M1036 352q20-6 42 2M1038 370q20-6 42 2" fill="none" stroke="#d9a9a9" strokeWidth="3" strokeLinecap="round" />
    <path d="M1041 389v8m7-8v9m7-9v8m7-9v9m7-9v8" stroke="#e5d3b0" strokeWidth="2" strokeLinecap="round" />
  </>
}

function SideTable() {
  return <>
    <ellipse cx="1134" cy="414" rx="48" ry="5" fill="#8f735f" opacity=".24" />
    <path d="M1108 334l-8 78m68-78 8 78" stroke="#9b7c66" strokeWidth="7" strokeLinecap="round" />
    <rect x="1104" y="382" width="60" height="8" rx="3" fill="url(#liv-wood)" /><rect x="1112" y="372" width="40" height="10" rx="2" fill="#c8a9b0" /><rect x="1116" y="363" width="34" height="9" rx="2" fill="#95b585" />
    <rect x="1094" y="322" width="80" height="13" rx="6" fill="url(#liv-wood)" stroke="#b08e73" strokeWidth="1.5" />
    <path d="M1158 322v-9h10v9Z" fill="#f4e8d8" stroke="#d9c39c" strokeWidth="1.2" /><path d="M1168 315q5 0 5 4t-5 3" fill="none" stroke="#d9c39c" strokeWidth="1.8" />
  </>
}

function Fireplace() {
  // A teardrop flame centered on x whose base sits on the logs.
  const flame = (x: number, height: number, width: number) => {
    const top = 392 - height
    return `M${x - width} 392C${x - width} ${392 - height * .4} ${x - width * .2} ${top + height * .3} ${x} ${top}C${x + width * .1} ${top + height * .4} ${x + width} ${392 - height * .4} ${x + width} 392Z`
  }
  return <>
    <rect x="1212" y="15" width="216" height="382" fill="#efe0cf" stroke="#d6c0aa" strokeWidth="2" />
    <path d="M1212 15v382" stroke="#fff" strokeWidth="5" opacity=".35" /><path d="M1428 15v382" stroke="#b79d84" strokeWidth="5" opacity=".18" />
    <rect x="1236" y="38" width="168" height="182" rx="4" fill="none" stroke="#d9c4ad" strokeWidth="2.5" />
    <circle cx="1322" cy="134" r="56" fill="#8f735f" opacity=".14" />
    <circle cx="1320" cy="130" r="56" fill="#d2ac76" stroke="#b98f5a" strokeWidth="2" /><circle cx="1320" cy="130" r="48" fill="url(#liv-glass)" />
    <path d="m1292 168 44-72m-24 80 40-66" stroke="#fff" strokeWidth="6" opacity=".5" strokeLinecap="round" />
    <path d="M1320 74V58m-5 0h10" stroke="#b98f5a" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="1196" y="232" width="248" height="16" rx="4" fill="url(#liv-wood)" stroke="#b08e73" strokeWidth="1.5" /><path d="M1202 248h236l-8 8h-220Z" fill="#8f735f" opacity=".18" />
    <rect x="1226" y="248" width="188" height="150" fill="#d9c6b2" stroke="#c4ad96" strokeWidth="2" />
    <path d="M1226 280h188m-188 30h188m-188 30h188m-188 30h188M1270 248v32m50 0v30m-72 0v30m96 0v30m-48 0v30m-72 0v30" stroke="#c4ad96" strokeWidth="1.6" opacity=".7" />
    <path d="M1250 397V308a70 28 0 0 1 140 0v89Z" fill="#4a3b3a" /><path d="M1254 397V308a66 25 0 0 1 132 0v89Z" fill="#5b4845" />
    <ellipse className="room-lamp-glow" cx="1320" cy="362" rx="64" ry="42" fill="url(#liv-glow)" />
    <rect x="1262" y="378" width="96" height="13" rx="6.5" fill="#8a6045" /><rect x="1274" y="368" width="72" height="12" rx="6" fill="#a2745a" transform="rotate(-4 1310 374)" />
    <circle cx="1262" cy="384.5" r="6" fill="#c9a07c" /><circle cx="1358" cy="384.5" r="6" fill="#c9a07c" />
    <g className="room-fire">
      <path d={flame(1318, 78, 26)} fill="#f4a259" /><path d={flame(1318, 56, 17)} fill="#ffc470" /><path d="M1318 390c-8-4-9-14-3-22 3 4 6 4 5 0 6 6 9 16 6 22Z" fill="#ffe9a8" />
      <path d={flame(1346, 46, 14)} fill="#f4a259" /><path d={flame(1292, 40, 12)} fill="#f4a259" />
    </g>
    <rect x="1206" y="396" width="228" height="17" rx="3" fill="#c9b29b" stroke="#b09883" strokeWidth="1.5" /><path d="M1212 399h216" stroke="#ddc9b4" strokeWidth="2" />
    <ellipse className="room-lamp-glow" cx="1322" cy="452" rx="136" ry="20" fill="url(#liv-glow)" opacity=".5" />

    <rect x="1304" y="206" width="8" height="26" rx="2" fill="#f5e6c4" /><path d="M1308 206v-6" stroke="#c97b5a" strokeWidth="2" strokeLinecap="round" /><ellipse cx="1308" cy="196" rx="2.4" ry="4.5" fill="#f4b45e" />
    <rect x="1298" y="228" width="20" height="4" rx="2" fill="#d2a870" />
    <path d="M1332 232v-14q-6-6 0-12h14q6 6 0 12v14Z" fill="#a9c2d6" /><path d="M1339 206q-8-12-14-14m14 14q2-14 6-20m-6 20q10-10 18-12" fill="none" stroke="#dc9b9d" strokeWidth="2" strokeLinecap="round" />
    <circle cx="1325" cy="191" r="3" fill="#e8c27a" /><circle cx="1345" cy="186" r="3" fill="#dc9b9d" /><circle cx="1357" cy="193" r="3" fill="#f3e6e8" />
    <rect x="1362" y="206" width="8" height="26" rx="2" fill="#f5e6c4" /><path d="M1366 206v-6" stroke="#c97b5a" strokeWidth="2" strokeLinecap="round" /><ellipse cx="1366" cy="196" rx="2.4" ry="4.5" fill="#f4b45e" />
    <rect x="1356" y="228" width="20" height="4" rx="2" fill="#d2a870" />
    <Frame x={1388} y={192} width={42} height={40}>
      <circle cx="1409" cy="209" r="6" fill="#d6b18c" /><path d="M1396 226q13-14 26 0Z" fill="#dc9b9d" />
    </Frame>
  </>
}

function ToyCorner() {
  return <>
    <Frame x={1462} y={112} width={42} height={70}>
      <path d="M1483 170v-44m0 20q-14-4-14-18 12 2 14 18Zm0 6q12-5 12-18-12 2-12 18Z" fill="#95b585" stroke="#7f9d7a" strokeWidth="1.2" strokeLinejoin="round" />
    </Frame>
    <ellipse cx="1482" cy="414" rx="40" ry="5" fill="#8f735f" opacity=".24" />
    <circle cx="1466" cy="360" r="14" fill="#e2bb79" stroke="#c99f55" strokeWidth="1.5" /><path d="M1454 354q12 8 24 0" fill="none" stroke="#dc9b9d" strokeWidth="4" />
    <path d="M1450 370h64l-7 43h-50Z" fill="#cfac7e" stroke="#b08f5b" strokeWidth="1.5" /><rect x="1446" y="364" width="72" height="10" rx="5" fill="#dbbb8e" stroke="#b08f5b" strokeWidth="1.5" />
    <path d="M1454 384h56m-54 11h52m-14-21v39m-16-39v39m-16-39v39" stroke="#b99565" strokeWidth="2" />
  </>
}

export function LivingRoom() {
  return <>
    <defs>
      <linearGradient id="liv-wall" x2="0" y2="1"><stop stopColor="#f8eee3" /><stop offset="1" stopColor="#f0e3d4" /></linearGradient>
      <pattern id="liv-stripe" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="20" height="40" fill="#fff" fillOpacity=".3" /></pattern>
      <linearGradient id="liv-wood" x2="0" y2="1"><stop stopColor="#e2c4a8" /><stop offset=".52" stopColor="#d2ad92" /><stop offset="1" stopColor="#bb957e" /></linearGradient>
      <linearGradient id="liv-floor" x2="0" y2="1"><stop stopColor="#ead6bc" /><stop offset="1" stopColor="#ddc3a2" /></linearGradient>
      <linearGradient id="liv-edge" x2="0" y2="1"><stop stopColor="#8f735f" stopOpacity=".22" /><stop offset="1" stopColor="#8f735f" stopOpacity="0" /></linearGradient>
      <linearGradient id="liv-sofa" x2="0" y2="1"><stop stopColor="#d6ad9e" /><stop offset="1" stopColor="#bd8f82" /></linearGradient>
      <linearGradient id="liv-sky" x2="0" y2="1"><stop stopColor="#cfe4ea" /><stop offset=".7" stopColor="#f3f1dc" /><stop offset="1" stopColor="#f7e7c9" /></linearGradient>
      <linearGradient id="liv-glass" x2="1" y2="1"><stop stopColor="#e8f0ec" /><stop offset=".6" stopColor="#f4efe6" /><stop offset="1" stopColor="#d9e4e4" /></linearGradient>
      <radialGradient id="liv-glow"><stop stopColor="#ffc873" stopOpacity=".85" /><stop offset="1" stopColor="#ffb86b" stopOpacity="0" /></radialGradient>
    </defs>
    <Backdrop /><Rug />
    <Bookcase /><WindowNook /><WindowSeat /><Plant />
    <GalleryWall /><Sofa /><SideTable /><Fireplace /><ToyCorner />
    <FairyLights />
  </>
}
