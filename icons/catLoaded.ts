
export const catLoader = `
<svg class="loading-cat" viewBox="0 0 160 120">
  <ellipse cx="80" cy="110" rx="65" ry="5" fill="#eee"/>

  <!-- Tail -->
  <path class="cat-tail"
    d="M47 87 Q13 95 20 66 Q23 54 31 60"
    fill="none" stroke="#e9a04d"
    stroke-width="12" stroke-linecap="round"/>

  <!-- Body -->
  <ellipse cx="76" cy="82" rx="35" ry="28" fill="#f3b65f"/>

  <!-- Ears -->
  <path d="M45 38 L43 9 Q43 5 48 9 L67 25
           M91 25 L112 8 Q116 6 115 12 L113 43"
    fill="#e9a04d" stroke="#c9873c" stroke-width="2"/>

  <path d="M49 15 L51 33 L63 27
           M108 16 L96 28 L109 34" fill="#f5b3a5"/>

  <!-- Head -->
  <rect x="41" y="23" width="76" height="53"
    rx="25" fill="#ffc773"/>

  <!-- Stripes -->
  <path d="M72 24 L76 36 M83 24 L83 34 M94 26 L90 35"
    stroke="#dc9343" stroke-width="4" stroke-linecap="round"/>

  <!-- Eyes -->
  <g class="cat-eyes" fill="#352b28">
    <ellipse cx="62" cy="48" rx="3.5" ry="5"/>
    <ellipse cx="97" cy="48" rx="3.5" ry="5"/>
  </g>

  <!-- Mouth and nose -->
  <ellipse cx="79" cy="60" rx="16" ry="10" fill="#ffe6ba"/>
  <path d="M75 55 Q79 53 83 55 L79 59Z" fill="#b56f64"/>
  <path d="M79 59 Q75 65 71 61 M79 59 Q83 65 87 61"
    fill="none" stroke="#825644" stroke-width="1.5"/>

  <!-- Cheeks -->
  <ellipse cx="52" cy="59" rx="6" ry="3" fill="#f5a49a"/>
  <ellipse cx="106" cy="59" rx="6" ry="3" fill="#f5a49a"/>

  <!-- Animated paws -->
  <ellipse class="cat-paw1" cx="58" cy="91"
    rx="13" ry="8" fill="#ffe0a8" stroke="#d99b52"/>

  <ellipse class="cat-paw2" cx="90" cy="91"
    rx="13" ry="8" fill="#ffe0a8" stroke="#d99b52"/>

  <!-- Laptop -->
  <path d="M61 75 L135 75 Q140 75 139 81
           L131 106 L55 106 L60 79Z"
    fill="#788596" stroke="#596575" stroke-width="2"/>

  <rect x="43" y="105" width="90" height="5"
    rx="2" fill="#596575"/>

  <circle cx="98" cy="91" r="5" fill="#cbd5df"/>
</svg>
`;
