// The hero. One drawing, moved by CSS: breathing, blinking and grooming at rest, wings beating under .fly.
// Colours come from CSS variables so every player in a swarm gets their own mantis.
window.mantis = () => `
<svg class="mantis" viewBox="0 0 260 220" aria-hidden="true">
  <ellipse class="shade" cx="104" cy="205" rx="88" ry="8" fill="#0c2a1f" opacity=".22"/>
  <g class="legs" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="var(--md)" stroke-width="6">
      <path d="M112 128 L92 96 L66 196 L56 199"/>
      <path d="M126 122 L146 100 L160 194 L172 197"/>
    </g>
    <g stroke="var(--m)" stroke-width="7">
      <path d="M104 132 L70 104 L34 200 L22 203"/>
      <path d="M124 128 L128 96 L118 200 L130 204"/>
    </g>
    <g stroke="var(--ml)" stroke-width="2.4" opacity=".8">
      <path d="M69 108 L38 190"/><path d="M126 102 L117 190"/>
    </g>
  </g>
  <g class="body">
    <g class="wings">
      <g class="hind">
        <path fill="var(--w)" d="M120 118 C96 60 40 22 6 30 C2 62 22 104 60 124 C84 134 106 130 120 118Z"/>
        <path fill="none" stroke="var(--ml)" stroke-width="3" stroke-linecap="round" d="M114 116 C90 78 56 50 18 40 M112 118 C84 92 50 74 18 66 M108 121 C84 108 60 100 36 98"/>
      </g>
      <g class="fore">
        <path fill="var(--m)" d="M126 116 C122 66 94 20 62 4 C52 36 68 92 104 120Z"/>
        <path fill="none" stroke="var(--md)" stroke-width="3" stroke-linecap="round" d="M118 112 C108 72 90 40 70 18 M112 114 C98 86 82 60 68 40"/>
      </g>
    </g>
    <path fill="var(--md)" d="M132 112 C108 104 62 116 14 158 C10 164 16 168 24 167 C70 168 116 150 134 128Z"/>
    <path fill="var(--ml)" d="M100 146 C76 158 48 164 26 165 C46 152 70 142 98 138Z"/>
    <path fill="none" stroke="var(--md)" stroke-width="2" opacity=".7" d="M86 141 Q88 148 86 153 M68 148 Q70 155 67 159 M50 154 Q52 159 49 163"/>
    <g class="cover">
      <path fill="var(--m)" d="M136 106 C108 96 54 108 4 156 C46 146 104 146 134 126Z"/>
      <path fill="none" stroke="var(--md)" stroke-width="2.5" stroke-linecap="round" d="M126 114 C94 112 56 124 26 144 M128 121 C102 122 80 128 60 136"/>
      <path fill="none" stroke="var(--ml)" stroke-width="3" stroke-linecap="round" opacity=".9" d="M124 106 C96 102 60 114 34 134"/>
    </g>
    <g class="front">
      <g class="far" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path stroke="var(--md)" stroke-width="9" d="M168 82 L196 108"/>
        <path stroke="var(--md)" stroke-width="13" d="M196 108 L222 70"/>
        <path stroke="var(--md)" stroke-width="6" d="M222 70 L212 104 L218 110"/>
      </g>
      <path fill="var(--m)" d="M120 112 C134 100 152 80 164 58 C168 50 182 54 180 64 C174 88 154 116 138 128 C126 134 112 124 120 112Z"/>
      <path fill="var(--ml)" d="M136 126 C154 112 172 88 178 66 C172 82 154 106 132 120Z"/>
      <path fill="var(--w)" d="M156 66 C166 72 178 74 186 71 C188 77 186 82 182 84 C170 85 158 80 151 74Z"/>
      <path class="scarf" fill="var(--w)" d="M156 74 C146 80 138 92 126 92 C130 98 134 99 140 98 C138 103 137 106 134 110 C148 106 158 92 164 80Z"/>
      <g class="near" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path stroke="var(--m)" stroke-width="10" d="M158 92 L182 124"/>
        <path stroke="var(--m)" stroke-width="15" d="M182 124 L212 86"/>
        <path stroke="var(--ml)" stroke-width="4" d="M181 119 L206 87"/>
        <path fill="var(--ink)" stroke="none" d="M194 119 l9 4 l-3 -11Z M203 108 l9 4 l-3 -11Z"/>
        <path stroke="var(--md)" stroke-width="7" d="M212 86 L205 124 L212 132"/>
      </g>
      <g class="head">
        <path class="ant" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" d="M176 26 C176 6 158 -2 142 8 M186 26 C192 4 214 0 230 14"/>
        <path fill="var(--m)" d="M150 30 C160 20 204 20 214 32 C214 46 196 74 184 76 C172 74 150 46 150 30Z"/>
        <path fill="var(--ml)" d="M170 28 C180 24 192 26 198 29 C194 38 174 38 170 28Z"/>
        <path fill="var(--md)" opacity=".5" d="M214 34 C212 48 196 74 184 76 C190 66 200 52 204 38Z"/>
        <g class="eyes">
          <ellipse cx="156" cy="33" rx="13" ry="17" transform="rotate(-24 156 33)" fill="var(--eye)"/>
          <ellipse cx="208" cy="34" rx="13" ry="17" transform="rotate(24 208 34)" fill="var(--eye)"/>
          <ellipse cx="160" cy="36" rx="5.5" ry="7.5" fill="var(--ink)"/>
          <ellipse cx="206" cy="37" rx="5.5" ry="7.5" fill="var(--ink)"/>
          <circle cx="158" cy="32" r="2.4" fill="#fff"/><circle cx="204" cy="33" r="2.4" fill="#fff"/>
        </g>
        <path class="grin" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" d="M177 62 C181 67 188 67 192 61"/>
        <path class="wow" fill="var(--ink)" d="M178 60 C182 58 188 58 191 60 C191 70 179 70 178 60Z"/>
      </g>
    </g>
  </g>
</svg>`;
