// the parry arm: an original drawing of a heavy mechanical forearm and fist, pointing left.
// the fist's front face sits at x=0, y=90 so it can be aimed precisely.
export const ARM_W = 980, ARM_H = 180;

export const ARM_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ARM_W} ${ARM_H}" width="${ARM_W}" height="${ARM_H}">
  <defs>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fa6c4"/><stop offset=".35" stop-color="#5d7493"/>
      <stop offset=".7" stop-color="#34445c"/><stop offset="1" stop-color="#1c2533"/>
    </linearGradient>
    <linearGradient id="steel-dark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6b819f"/><stop offset="1" stop-color="#141b26"/>
    </linearGradient>
    <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#cfe9ff"/><stop offset="1" stop-color="#5fb4ff"/>
    </linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <!-- forearm: long tapered housing running off to the right -->
  <path d="M190 52 L980 24 L980 164 L190 132 Z" fill="url(#steel)" stroke="#0b0f16" stroke-width="3"/>
  <path d="M260 62 L980 40 M260 122 L980 146" stroke="#a9bfdc" stroke-opacity=".35" stroke-width="2"/>
  <!-- armour plates with seams and bolts -->
  <path d="M330 56 L520 49 L520 137 L330 128 Z" fill="url(#steel-dark)" stroke="#0b0f16" stroke-width="3"/>
  <path d="M560 47 L760 40 L760 148 L560 139 Z" fill="url(#steel-dark)" stroke="#0b0f16" stroke-width="3"/>
  <g fill="#c8d6ea" stroke="#0b0f16" stroke-width="1.5">
    <circle cx="345" cy="66" r="4"/><circle cx="345" cy="118" r="4"/><circle cx="505" cy="61" r="4"/><circle cx="505" cy="125" r="4"/>
    <circle cx="575" cy="59" r="4"/><circle cx="575" cy="128" r="4"/><circle cx="745" cy="53" r="4"/><circle cx="745" cy="135" r="4"/>
  </g>
  <path d="M800 38 L980 30 M800 150 L980 158" stroke="#0b0f16" stroke-width="3"/>
  <!-- wrist cuff with a glowing strip -->
  <rect x="168" y="40" width="44" height="104" rx="6" fill="#2a3648" stroke="#0b0f16" stroke-width="3"/>
  <rect x="182" y="48" width="12" height="88" rx="4" fill="url(#glow)"/>
  <rect x="178" y="44" width="20" height="96" rx="6" fill="#7fc4ff" opacity=".45" filter="url(#soft)"/>
  <!-- fist: palm block, four knuckle plates, wrapped thumb -->
  <path d="M40 40 Q30 40 30 52 L30 132 Q30 146 44 146 L172 146 L172 38 Z" fill="url(#steel)" stroke="#0b0f16" stroke-width="3"/>
  <g stroke="#0b0f16" stroke-width="3" fill="url(#steel-dark)">
    <rect x="2" y="38" width="44" height="26" rx="7"/>
    <rect x="0" y="64" width="46" height="26" rx="7"/>
    <rect x="0" y="90" width="46" height="26" rx="7"/>
    <rect x="2" y="116" width="44" height="26" rx="7"/>
  </g>
  <g fill="#b9cbe4" opacity=".8"><rect x="8" y="44" width="26" height="4" rx="2"/><rect x="6" y="70" width="28" height="4" rx="2"/><rect x="6" y="96" width="28" height="4" rx="2"/><rect x="8" y="122" width="26" height="4" rx="2"/></g>
  <path d="M60 118 Q70 150 118 150 L150 150 Q160 150 160 138 L160 120 Q120 128 92 112 Z" fill="#46597a" stroke="#0b0f16" stroke-width="3"/>
  <path d="M64 46 L150 46 M64 132 L120 132" stroke="#a9bfdc" stroke-opacity=".45" stroke-width="2"/>
</svg>`;
