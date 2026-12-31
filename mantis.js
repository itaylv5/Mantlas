// The hero, drawn like an old printed cartoon: ink outlines, flat colour, goggles, striped scarf and little boots.
// Moved by CSS: breathing, blinking and grooming at rest. Under .fly the wings pop out and beat.
// Colours come from CSS variables so every player in a swarm gets their own mantis.
window.mantis = (() => {
  // A limb is a thick ink line with a thinner coloured line on top
  const limb = (d, w, c) => `<path d="${d}" stroke="var(--ink)" stroke-width="${w + 5}"/><path d="${d}" stroke="var(--${c})" stroke-width="${w}"/>`;
  const boot = (x, y) => `<path fill="var(--w)" stroke="var(--ink)" stroke-width="3" d="M${x - 6} ${y - 13}H${x + 6}V${y - 4}Q${x + 17} ${y - 4} ${x + 17} ${y + 5}H${x - 7}Z"/><path stroke="#fff3d6" stroke-width="2.6" d="M${x - 4} ${y - 9}H${x + 4}"/>`;
  // One wing: three printed bands from tip to root, then veins
  const wing = (name, tip, mid, root, veins) => `<g class="${name}"><path fill="#f3a712" d="${tip}"/><path fill="#ee6c2b" stroke="none" d="${mid}"/><path fill="#c8372d" stroke="none" d="${root}"/><path fill="none" stroke-width="2.4" d="${veins}"/><path fill="none" d="${tip}"/></g>`;
  const svg = `
<svg class="mantis" viewBox="0 0 260 220" aria-hidden="true">
  <ellipse class="shade" cx="100" cy="208" rx="92" ry="7" fill="var(--ink)" opacity=".25"/>
  <g class="legs" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${limb('M112 128L92 96L64 190', 6, 'md')}${limb('M126 122L146 100L160 188', 6, 'md')}${boot(62, 200)}${boot(161, 199)}
    ${limb('M104 132L70 104L32 193', 7, 'm')}${limb('M124 128L128 96L118 194', 7, 'm')}${boot(30, 204)}${boot(117, 205)}
  </g>
  <g class="body" stroke="var(--ink)" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <g class="wings">
      ${wing('hind', 'M116 116C92 74 46 52 14 62C8 88 34 118 70 124C92 128 108 126 116 116Z', 'M116 116C96 84 62 68 36 72C34 94 54 114 78 120C96 124 110 122 116 116Z', 'M116 116C102 96 82 86 64 88C66 102 78 112 92 116C104 119 112 118 116 116Z', 'M112 115C90 94 58 78 26 74M110 118C88 108 60 100 38 102')}
      ${wing('fore', 'M124 114C122 70 98 28 66 14C52 44 66 92 102 118C112 122 122 122 124 114Z', 'M124 114C120 82 102 54 80 42C72 64 82 96 106 116C114 120 122 120 124 114Z', 'M124 114C120 96 110 80 96 72C92 86 100 102 112 114C118 118 123 118 124 114Z', 'M119 110C112 78 96 48 74 28M114 114C98 92 84 72 76 52')}
    </g>
    <path fill="var(--md)" d="M132 112C108 104 62 116 14 158C10 164 16 168 24 167C70 168 116 150 134 128Z"/>
    <path fill="var(--ml)" stroke="none" d="M100 146C76 158 48 163 28 163C48 152 70 142 98 138Z"/>
    <path fill="none" stroke-width="2.2" d="M88 141Q91 148 88 154M69 148Q72 155 69 160M50 154Q53 159 50 163"/>
    <g class="cover">
      <path fill="var(--m)" d="M136 106C108 96 54 108 4 156C46 146 104 146 134 126Z"/>
      <path fill="none" stroke="var(--ml)" stroke-width="4" d="M122 107C96 104 64 114 40 131"/>
      <path fill="none" stroke-width="2.2" d="M126 115C96 114 60 126 30 144M127 122C104 122 84 128 62 136"/>
    </g>
    <g class="front">
      <g class="far" fill="none">${limb('M168 82L196 108', 8, 'md')}${limb('M196 108L222 70', 12, 'md')}${limb('M222 70L212 104L218 110', 5, 'md')}</g>
      <path fill="var(--m)" d="M120 112C134 100 152 80 164 58C168 50 182 54 180 64C174 88 154 116 138 128C126 134 112 124 120 112Z"/>
      <path fill="var(--ml)" stroke="none" d="M137 124C154 111 170 89 176 69C170 84 153 105 133 118Z"/>
      <g class="scarf">
        <path fill="var(--w)" d="M158 74C142 78 128 88 104 84C108 92 114 95 122 95C116 101 108 105 98 106C122 114 152 100 166 82Z"/>
        <path fill="none" stroke="#fff3d6" stroke-width="4" d="M137 87L141 99M120 88L124 104"/>
      </g>
      <path fill="var(--w)" d="M154 65C166 72 178 74 187 70C190 78 188 84 183 86C170 87 157 82 149 75Z"/>
      <path fill="none" stroke="#fff3d6" stroke-width="4" d="M165 73L163 82M177 75L176 84"/>
      <g class="near" fill="none">${limb('M158 92L182 124', 9, 'm')}${limb('M182 124L212 86', 14, 'm')}<path stroke="var(--ml)" stroke-width="4" d="M182 117L205 89"/>
        <path fill="var(--ink)" stroke="none" d="M195 121l10 4l-3 -12ZM205 109l10 4l-3 -12Z"/>${limb('M212 86L205 124L212 132', 6, 'md')}</g>
      <g class="head">
        <path class="ant" fill="none" stroke-width="4" d="M176 24C176 6 158 -2 142 8M186 24C192 4 214 0 230 14"/>
        <circle class="ant" cx="142" cy="8" r="4.500" fill="#f3a712"/><circle class="ant" cx="230" cy="14" r="4.500" fill="#f3a712"/>
        <path fill="var(--m)" d="M150 30C160 20 204 20 214 32C214 46 196 74 184 76C172 74 150 46 150 30Z"/>
        <path fill="var(--md)" stroke="none" opacity=".55" d="M212 36C209 50 195 72 184 74C190 66 199 52 202 40Z"/>
        <path fill="none" stroke-width="7" d="M150 27C164 17 200 17 214 28"/><path fill="none" stroke="#c8372d" stroke-width="3" d="M151 27C165 18 199 18 213 28"/>
        <g class="eyes">
          <g stroke="none"><ellipse cx="157" cy="35" rx="13" ry="16" transform="rotate(-20 157 35)" fill="var(--eye)"/><ellipse cx="207" cy="36" rx="13" ry="16" transform="rotate(20 207 36)" fill="var(--eye)"/>
          <ellipse cx="161" cy="38" rx="5.500" ry="7.500" fill="var(--ink)"/><ellipse cx="205" cy="39" rx="5.500" ry="7.500" fill="var(--ink)"/><circle cx="159" cy="34" r="2.400" fill="#fff"/><circle cx="203" cy="35" r="2.400" fill="#fff"/></g>
        </g>
        <g class="goggles" fill="none"><ellipse class="lens" stroke="none" cx="157" cy="35" rx="15" ry="18" transform="rotate(-20 157 35)" fill="#2a9d8f"/><ellipse class="lens" stroke="none" cx="207" cy="36" rx="15" ry="18" transform="rotate(20 207 36)" fill="#2a9d8f"/>
          <g stroke-width="10"><ellipse cx="157" cy="35" rx="15" ry="18" transform="rotate(-20 157 35)"/><ellipse cx="207" cy="36" rx="15" ry="18" transform="rotate(20 207 36)"/></g>
          <g stroke="#f3a712" stroke-width="4.500"><ellipse cx="157" cy="35" rx="15" ry="18" transform="rotate(-20 157 35)"/><ellipse cx="207" cy="36" rx="15" ry="18" transform="rotate(20 207 36)"/></g>
          <path class="glint" stroke="#fff" stroke-width="3" d="M150 27L156 21M199 27L205 21"/></g>
        <path class="grin" fill="none" stroke-width="3.400" d="M176 62C181 68 188 68 193 61"/>
        <path class="wow" fill="#c8372d" d="M175 60C181 57 189 57 194 60C194 73 176 73 175 60Z"/>
      </g>
    </g>
  </g>
</svg>`;
  return () => svg;
})();
