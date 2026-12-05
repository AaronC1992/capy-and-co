function HerbPot({ x, y, color = '#c78165' }: { x: number; y: number; color?: string }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0-12q-1-18 6-36m-7 32q-4-10-13-17" fill="none" stroke="#698663" strokeWidth="2.5" />
    <path d="M2-32q-14 0-13-13 13-1 13 13Zm2-6q1-15 13-16 2 12-13 16ZM-7-25q-14 1-16-11 12-3 16 11Z" fill="#809d73" />
    <path d="M1-23q4-14 18-12-2 12-18 12ZM-9-28q-8-7-5-16 10 3 5 16Z" fill="#a2b984" />
    <path d="M-15-17h30L11-2q-10 4-22 0Z" fill={color} /><rect x="-17" y="-20" width="34" height="6" rx="2" fill={color} />
    <path d="M-12-13h24" stroke="#745845" strokeWidth="2" opacity=".36" />
  </g>
}

function CabinetDoor({ x, width }: { x: number; width: number }) {
  return <g transform={`translate(${x} 317)`}>
    <rect width={width} height="84" rx="4" fill="#92a995" stroke="#748e7f" strokeWidth="2" />
    <rect x="7" y="7" width={width - 14} height="70" rx="2" fill="#a7bba3" />
    <path d={`M${width / 2 - 9} 19h18`} stroke="#9b7750" strokeWidth="5" strokeLinecap="round" />
  </g>
}

function StoveCorner() {
  return <>
    <ellipse cx="145" cy="419" rx="99" ry="7" fill="#70624f" opacity=".14" />
    <rect x="76" y="400" width="132" height="16" rx="4" fill="#766957" />
    <rect x="61" y="118" width="162" height="291" rx="23" fill="url(#k-fridge)" stroke="#819b8d" strokeWidth="3" />
    <path d="M71 151q0-24 22-24h98" fill="none" stroke="#f2f4dc" strokeWidth="4" strokeLinecap="round" />
    <path d="M62 226h160" stroke="#769485" strokeWidth="4" /><path d="M64 230h156" stroke="#d8e6cc" strokeWidth="2" />
    {[175, 249].map(y => <g key={y} transform={`translate(196 ${y})`}><rect x="-1" y="1" width="10" height="39" rx="5" fill="#82978a" />
      <rect width="7" height="36" rx="3.5" fill="#e1c89d" stroke="#9a8463" strokeWidth="1.5" /></g>)}
    <g transform="translate(88 259) rotate(-7 32 28)">
      <rect x="1" y="2" width="65" height="54" rx="2" fill="#8fa69a" /><rect width="65" height="54" rx="2" fill="#fff6e2" />
      <rect x="5" y="5" width="55" height="38" rx="1" fill="#c6dfd8" /><path d="M5 32q14-14 28-4t27-2v17H5Z" fill="#afc594" />
      <path d="M13 40q0-15 13-15 5-12 15-6l6 7q9 0 9 7 0 7-13 7Z" fill="#b68e64" /><circle cx="34" cy="19" r="4" fill="#aa805b" /><circle cx="44" cy="26" r="1.6" fill="#69543e" />
      <path d="M23 48h20" stroke="#cead88" strokeWidth="2" /><circle cx="30" cy="2" r="5" fill="#cb7968" />
    </g>
    <path d="M85 386h32m-32 5h32" stroke="#8ba497" strokeWidth="2" strokeLinecap="round" />
    <path d="M103 89q0-24 19-24t19 24" fill="none" stroke="#b48b64" strokeWidth="4" />
    <path d="M86 89h75l-5 27q-31 4-65 0Z" fill="#d2af80" />
    <path d="M90 99h68m-66 8h64" stroke="#b9956c" strokeWidth="2" /><rect x="83" y="86" width="81" height="6" rx="3" fill="#c19b70" />
    <path d="M128 85q9-4 20 0l-2 17-11-3-7 2Z" fill="url(#k-gingham)" />

    <circle cx="312" cy="153" r="34" fill="#ccae8c" /><circle cx="312" cy="150" r="33" fill="#fff7df" stroke="#ae815e" strokeWidth="5" />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d="M312 123v3" transform={`rotate(${i * 30} 312 150)`} stroke="#bca37d" strokeWidth="2" />)}
    <path d="M312 132v18l13 8" fill="none" stroke="#6b7567" strokeWidth="4" strokeLinecap="round" />
    <path className="clock-second-hand" d="M312 150v-24" stroke="#ca826d" strokeWidth="2" /><circle cx="312" cy="150" r="3" fill="#97704f" />

    <rect x="234" y="220" width="169" height="6" rx="3" fill="#a58963" />
    <g fill="none" stroke="#a58963" strokeWidth="3" strokeLinecap="round"><path d="M255 220q-5 12 3 12v18m32-30q-5 12 3 12v18m33-30q-5 12 3 12v18" /></g>
    <ellipse cx="258" cy="255" rx="6" ry="9" fill="#bb9370" /><path d="M286 247h14v14q-7 6-14 0Z" fill="#c19d78" />
    <path d="M324 249h10m-5-4v8" stroke="#918b76" strokeWidth="3" /><circle cx="329" cy="265" r="14" fill="#b8785d" /><circle cx="329" cy="265" r="10" fill="#cc9070" />

    <path d="M244 304h384v105H244Z" fill="#829888" /><path d="M251 407h370v6H251Z" fill="#797667" />
    <rect x="247" y="309" width="143" height="95" rx="5" fill="#d69a7f" />
    {[265, 283, 354, 372].map(x => <circle key={x} cx={x} cy="322" r="4.5" fill="#fff0d5" stroke="#a47c60" strokeWidth="1.5" />)}
    <rect x="260" y="337" width="116" height="56" rx="8" fill="#b97e65" /><rect x="268" y="344" width="100" height="41" rx="6" fill="#686f65" />
    <path d="M281 377l24-27h13l-24 27Zm22 0 23-26h6l-24 26Z" fill="#90988a" /><path d="M267 339h102" stroke="#f8dfba" strokeWidth="5" strokeLinecap="round" />
    <CabinetDoor x={399} width={104} /><CabinetDoor x={511} width={108} />
    <rect x="239" y="299" width="395" height="11" rx="4" fill="#b18c6c" /><rect x="239" y="296" width="395" height="7" rx="3" fill="#f3dcc0" />
    <path d="M259 295h31m30 0h46" stroke="#746f61" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M267 281q-6-21 7-21t11 18" fill="none" stroke="#798470" strokeWidth="4" />
    <path d="M286 282q7-2 11-9l5 1q-3 13-13 15Zm-22 8q2-18 10-19h5q9 0 13 19-1 6-14 6t-14-6Z" fill="#e9b65f" stroke="#bc955b" strokeWidth="2" />
    <path d="M269 272h16" stroke="#9e875f" strokeWidth="3" /><circle cx="277" cy="269" r="2.5" fill="#7e846d" />
    <g transform="translate(569 296) rotate(-5)">
      <path d="M-16-2v-23q0-5 6-5h4v-6a5 5 0 0 1 10 0v6h6q5 0 5 5v23Z" fill="#dbb78b" stroke="#b99772" strokeWidth="1.5" />
      <circle cx="-1" cy="-35" r="2" fill="#f3e7d0" /><path d="m-9-13 8-9m-4 15 11-13" stroke="#caa579" strokeWidth="2" />
    </g>
    <rect x="585" y="274" width="22" height="22" rx="4" fill="#f9f1da" stroke="#bdad91" strokeWidth="1.5" />
    <rect x="584" y="270" width="24" height="6" rx="2" fill="#ae8965" /><path d="M591 285h10" stroke="#a9b79a" strokeWidth="3" />

    <rect x="426" y="144" width="239" height="103" rx="9" fill="#d5bc98" />
    <rect x="432" y="149" width="227" height="91" rx="5" fill="#fff2d6" />
    <path d="M442 162h207" stroke="#ead5ad" strokeWidth="2" />
    <path d="M440 247v23l26-23m178 0v23l-26-23" fill="#bd946d" />
    <rect x="422" y="238" width="247" height="11" rx="4" fill="url(#k-oak)" />
    <path d="M428 239h235" stroke="#f2d8af" strokeWidth="2" />
  </>
}

function BreakfastIsland() {
  return <>
    <path d="M673 237V151a68 68 0 0 1 136 0v86Z" fill="#fff4dd" stroke="#bb9773" strokeWidth="4" />
    <g clipPath="url(#k-window)">
      <rect x="680" y="90" width="122" height="142" fill="url(#k-sky)" /><circle cx="773" cy="131" r="15" fill="#ffe5aa" />
      <path d="M675 191q38-43 80-19t55-3v66H675Z" fill="#b5cda9" /><path d="M675 207q30 10 64-12t71 0v40H675Z" fill="#93b299" />
      <path d="M676 213q53-9 79 4t56-5v25H676Z" fill="#c8d1a2" />
      <path d="M741 87v145m-62-71h124" stroke="#fff4dd" strokeWidth="5" />
    </g>
    <rect x="665" y="232" width="152" height="9" rx="3" fill="url(#k-oak)" />
    <HerbPot x={785} y={232} />

    <ellipse cx="739" cy="442" rx="126" ry="8" fill="#897764" opacity=".15" />
    <path d="M636 346h13l-3 92h-9Zm192 0h13l-2 92h-9Z" fill="#ac8462" />
    <path d="M647 406h184v7H647Z" fill="#bf9871" />
    <rect x="634" y="344" width="207" height="21" rx="4" fill="#c79b70" /><path d="M642 358h189" stroke="#b88c64" strokeWidth="2" />
    <path d="M623 340l7-12h217l7 12Z" fill="#edcba2" /><rect x="623" y="339" width="231" height="10" rx="4" fill="url(#k-oak)" />
    <path d="M704 328h68l2 27q-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0-4 5-8 0l-7 1Z" fill="url(#k-gingham)" />
  </>
}

function DrinkHutch() {
  return <>
    <ellipse cx="958" cy="415" rx="124" ry="6" fill="#746852" opacity=".13" />
    <path d="M853 401h211v13h-11l-3-7H867l-3 7h-11Z" fill="#998065" />
    <path d="M844 404V143q0-12 12-12h34q22 0 34-12 12-11 34-11t34 11q12 12 34 12h34q12 0 12 12v261Z" fill="#c49d76" stroke="#ac8867" strokeWidth="2.5" />
    <rect x="853" y="151" width="210" height="158" rx="6" fill="#faecd3" />
    <path d="M861 156h193" stroke="#e4d3b6" strokeWidth="3" />
    <path d="M940 133q18 5 36-8m-21 7q-10-2-9-11 9 1 9 11Zm6-1q1-9 11-11-1 10-11 11Z" fill="#718e75" stroke="#718e75" strokeWidth="1.5" />
    <rect x="847" y="246" width="222" height="10" rx="3" fill="url(#k-oak)" />
    <g fill="#e4e6cc" stroke="#9baa94" strokeWidth="2">
      {[0, 1, 2, 3].map(i => <ellipse key={i} cx={881 + i * 14} cy="289" rx="8" ry="18" transform={`rotate(12 ${881 + i * 14} 289)`} />)}
    </g>
    <path d="M868 298h72" stroke="#bc9875" strokeWidth="5" strokeLinecap="round" />
    {[0, 1, 2].map(i => <path key={i} d={`M974 ${301 - i * 6}h63q-4 8-14 8h-35q-12 0-14-8Z`} fill="#fff6e1" stroke="#c5a68b" strokeWidth="1.5" />)}
    <path d="M843 309h230" stroke="#ac8461" strokeWidth="8" strokeLinecap="round" />
    {[854, 961].map(x => <g key={x}><rect x={x} y="321" width="101" height="73" rx="4" fill="#dfbd93" />
      <rect x={x + 7} y="328" width="87" height="59" rx="3" fill="none" stroke="#c6a37c" strokeWidth="2" />
      <circle cx={x === 854 ? 939 : 977} cy="345" r="4" fill="#977b55" /></g>)}
  </>
}

function WashStation() {
  return <>
    <rect x="1123" y="101" width="200" height="86" rx="4" fill="#c5a37f" /><rect x="1129" y="106" width="188" height="76" rx="3" fill="#f2e3c9" />
    {[1160, 1216, 1272].map((x, i) => <g key={x}><circle cx={x} cy="148" r="23" fill="#fff7de" stroke="#c8b094" strokeWidth="2" />
      <circle cx={x} cy="148" r="17" fill="none" stroke={i === 1 ? '#c99376' : '#93aa94'} strokeWidth="2" />
      <path d={`M${x - 6} 155q-2-14 12-18 2 14-12 18Z`} fill={i === 1 ? '#d9ac8c' : '#b2c1a0'} /></g>)}
    <path d="M1128 165h190" stroke="#bda27e" strokeWidth="4" /><rect x="1117" y="180" width="213" height="8" rx="3" fill="url(#k-oak)" />

    <rect x="1101" y="299" width="363" height="110" rx="5" fill="#839c8b" /><path d="M1109 409h347v5h-347Z" fill="#777667" />
    <CabinetDoor x={1110} width={78} /><CabinetDoor x={1195} width={87} /><CabinetDoor x={1289} width={78} /><CabinetDoor x={1374} width={81} />
    <rect x="1095" y="295" width="374" height="13" rx="4" fill="#bd9b7c" /><rect x="1095" y="292" width="374" height="8" rx="4" fill="#f6e2c6" />
    <path d="M1184 296h141v30q0 12-13 12h-115q-13 0-13-12Z" fill="#f9f4e3" stroke="#c4c6b3" strokeWidth="2" />
    <rect x="1193" y="291" width="125" height="7" rx="3.5" fill="#b2c1b2" /><path d="M1194 329h120" stroke="#e1dfca" strokeWidth="3" />
    <path d="M1288 290v-25q0-12-12-12t-12 12v4" fill="none" stroke="#ac8b61" strokeWidth="7" strokeLinecap="round" />
    <path d="M1288 288v-8h12" fill="none" stroke="#b9996e" strokeWidth="4" strokeLinecap="round" />
    <rect x="1332" y="273" width="16" height="19" rx="4" fill="#a0b7a3" /><path d="M1340 273v-6h7" fill="none" stroke="#a08869" strokeWidth="3" />
    <path d="M1398 318h47" stroke="#977f63" strokeWidth="4" strokeLinecap="round" /><path d="M1402 316h32l3 55q-14 5-33 0Z" fill="url(#k-gingham)" />
    <HerbPot x={1435} y={291} color="#dfa377" />

    <rect x="1365" y="103" width="92" height="110" rx="3" fill="#b99371" /><rect x="1371" y="109" width="80" height="98" fill="#fff1d9" />
    <path d="M1389 176q14-4 28-35" fill="none" stroke="#859879" strokeWidth="3" />
    <path d="M1405 157q-16-2-15-15 14 2 15 15Zm9-12q0-15 15-17-1 13-15 17Z" fill="#94aa84" />
    <circle cx="1412" cy="164" r="9" fill="#db9b68" /><circle cx="1397" cy="174" r="8" fill="#edb87b" />
    <path d="M1395 191h32" stroke="#d0b894" strokeWidth="2" />
  </>
}

// Drawn in the stock overlay's 1520 x 520 coordinates; shelf and island tops meet the bases in KitchenItems.
export function KitchenRoom() {
  return <>
    <defs>
      <linearGradient id="k-wall" x2="0" y2="1"><stop stopColor="#f4e4cb" /><stop offset="1" stopColor="#fff3db" /></linearGradient>
      <linearGradient id="k-sky" x2="0" y2="1"><stop stopColor="#bedddc" /><stop offset="1" stopColor="#fff1c9" /></linearGradient>
      <linearGradient id="k-oak" x2="0" y2="1"><stop stopColor="#d8b287" /><stop offset=".45" stopColor="#cba078" /><stop offset="1" stopColor="#b28b68" /></linearGradient>
      <linearGradient id="k-fridge"><stop stopColor="#b3c9b3" /><stop offset=".28" stopColor="#cfdebf" /><stop offset=".91" stopColor="#bfd3ba" /><stop offset="1" stopColor="#acc3ad" /></linearGradient>
      <pattern id="k-tiles" width="68" height="40" patternUnits="userSpaceOnUse"><rect width="68" height="40" fill="#eee7d7" />
        <path d="M0 0h68M0 20h68M34 0v20M0 20v20" fill="none" stroke="#fff8e9" strokeWidth="2" /></pattern>
      <pattern id="k-floor" width="136" height="42" patternUnits="userSpaceOnUse"><rect width="136" height="42" fill="#e5d7c2" /><path d="m0 21 68-21 68 21-68 21Z" fill="#d7c7b1" /></pattern>
      <pattern id="k-gingham" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff2db" /><path d="M2 0v8M0 2h8" stroke="#d9967e" strokeWidth="4" opacity=".62" /></pattern>
      <clipPath id="k-window"><path d="M680 232v-81a61 61 0 0 1 122 0v81Z" /></clipPath>
    </defs>
    <rect width="1520" height="415" fill="url(#k-wall)" />
    <rect y="205" width="1520" height="111" fill="url(#k-tiles)" /><path d="M0 203h1520M0 317h1520" stroke="#ddc9aa" strokeWidth="4" />
    <rect y="411" width="1520" height="109" fill="url(#k-floor)" /><path d="M0 407h1520" stroke="#c0ab91" strokeWidth="8" />
    <ellipse cx="1268" cy="461" rx="184" ry="17" fill="#c99f85" /><ellipse cx="1268" cy="461" rx="167" ry="12" fill="none" stroke="#ead2b1" strokeWidth="2" />
    <path d="M1128 461h280" stroke="#b78e75" strokeWidth="2" strokeDasharray="4 4" />
    <StoveCorner /><DrinkHutch /><WashStation /><BreakfastIsland />
  </>
}
