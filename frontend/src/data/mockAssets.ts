import type { Asset } from '../types/asset';

export const createProductSvg = (type: string): string => {
    const svgs: Record<string, string> = {
        'laptop-silver': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(10, 12)">
                <!-- Laptop Base Shadow -->
                <ellipse cx="135" cy="175" rx="95" ry="12" fill="#000000" fill-opacity="0.08"/>
                <!-- Screen Lid (3D Angled) -->
                <path d="M35 30 L175 10 L190 125 L55 150 Z" fill="#1E293B" stroke="#94A3B8" stroke-width="2" stroke-linejoin="round"/>
                <!-- Screen Display -->
                <path d="M40 35 L170 16 L184 118 L58 142 Z" fill="url(#win11)"/>
                <!-- Windows Wallpaper Waves -->
                <path d="M75 78 C95 45, 135 45, 150 75 C165 105, 125 125, 95 110 C65 95, 55 111, 75 78 Z" fill="#2563EB" fill-opacity="0.85"/>
                <path d="M88 84 C105 58, 140 62, 148 86 C155 110, 120 120, 100 105 Z" fill="#60A5FA" fill-opacity="0.7"/>
                <path d="M102 88 C115 70, 138 74, 140 92 C142 108, 118 112, 106 100 Z" fill="#93C5FD" fill-opacity="0.65"/>
                <!-- Keyboard Deck (3D Angled Silver) -->
                <path d="M55 150 L190 125 L245 148 L112 180 Z" fill="url(#silverDeck)" stroke="#CBD5E1" stroke-width="1.5" stroke-linejoin="round"/>
                <!-- Base Thickness Edge -->
                <path d="M55 150 L112 180 L245 148 L245 153 L112 186 L55 155 Z" fill="#94A3B8"/>
                <!-- Keyboard Area -->
                <path d="M72 150 L185 129 L215 142 L104 166 Z" fill="#334155"/>
                <!-- Key Rows Grid lines -->
                <line x1="82" y1="153" x2="195" y2="132" stroke="#64748B" stroke-width="1"/>
                <line x1="92" y1="158" x2="205" y2="137" stroke="#64748B" stroke-width="1"/>
                <!-- Trackpad -->
                <path d="M138 161 L176 153 L192 160 L154 169 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="0.8"/>
            </g>
            <defs>
                <linearGradient id="win11" x1="40" y1="16" x2="184" y2="142" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#0B1528"/>
                    <stop offset="50%" stop-color="#0F2952"/>
                    <stop offset="100%" stop-color="#071124"/>
                </linearGradient>
                <linearGradient id="silverDeck" x1="55" y1="125" x2="245" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#E2E8F0"/>
                    <stop offset="50%" stop-color="#F1F5F9"/>
                    <stop offset="100%" stop-color="#CBD5E1"/>
                </linearGradient>
            </defs>
        </svg>`,

        'tablet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(55, 22)">
                <!-- Back Tablet (Silver Back) -->
                <rect x="12" y="8" width="95" height="148" rx="10" fill="url(#ipadBack)" stroke="#94A3B8" stroke-width="1.5"/>
                <!-- Camera Bump -->
                <rect x="18" y="14" width="20" height="22" rx="5" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1"/>
                <circle cx="24" cy="20" r="3" fill="#1E293B"/>
                <circle cx="24" cy="29" r="3" fill="#1E293B"/>
                <circle cx="32" cy="24.5" r="2" fill="#475569"/>
                <!-- Front Tablet Display -->
                <rect x="44" y="8" width="112" height="148" rx="10" fill="#090D16" stroke="#334155" stroke-width="2"/>
                <!-- Abstract Ribbon Wallpaper -->
                <rect x="50" y="14" width="100" height="136" rx="6" fill="#05070B"/>
                <path d="M58 40 C58 26, 142 26, 142 40 C142 54, 58 54, 58 40 Z" stroke="url(#ipadGlow1)" stroke-width="7" fill="none"/>
                <path d="M56 82 C56 66, 144 66, 144 82 C144 98, 56 98, 56 82 Z" stroke="url(#ipadGlow2)" stroke-width="8" fill="none"/>
                <path d="M58 124 C58 110, 142 110, 142 124 C142 138, 58 138, 58 124 Z" stroke="url(#ipadGlow1)" stroke-width="7" fill="none"/>
            </g>
            <defs>
                <linearGradient id="ipadBack" x1="12" y1="8" x2="107" y2="156" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#E2E8F0"/>
                    <stop offset="100%" stop-color="#94A3B8"/>
                </linearGradient>
                <linearGradient id="ipadGlow1" x1="55" y1="25" x2="145" y2="140" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#38BDF8"/>
                    <stop offset="45%" stop-color="#FACC15"/>
                    <stop offset="100%" stop-color="#FB7185"/>
                </linearGradient>
                <linearGradient id="ipadGlow2" x1="55" y1="65" x2="145" y2="100" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#A855F7"/>
                    <stop offset="50%" stop-color="#38BDF8"/>
                    <stop offset="100%" stop-color="#4ADE80"/>
                </linearGradient>
            </defs>
        </svg>`,

        'monitor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(18, 18)">
                <!-- Stand Base -->
                <path d="M90 165 Q122 146 160 165" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round" fill="none"/>
                <!-- Stand Neck -->
                <rect x="119" y="122" width="10" height="34" rx="2" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1"/>
                <!-- Curved Monitor Frame -->
                <path d="M12 12 Q122 30 232 10 L232 112 Q122 126 12 128 Z" fill="#18181B" stroke="#27272A" stroke-width="2"/>
                <!-- Curved Screen Content -->
                <path d="M16 17 Q122 34 228 15 L228 107 Q122 121 16 123 Z" fill="url(#monGrad)"/>
                <!-- Smart Monitor UI Tiles -->
                <text x="26" y="42" fill="#FFFFFF" font-family="Inter, sans-serif" font-weight="700" font-size="13">LG MyView</text>
                <text x="26" y="55" fill="#E2E8F0" font-family="Inter, sans-serif" font-weight="600" font-size="11">Smart Monitor</text>
                <!-- Content Tiles row -->
                <rect x="26" y="78" width="26" height="16" rx="2" fill="#2563EB"/>
                <rect x="56" y="78" width="26" height="16" rx="2" fill="#DC2626"/>
                <rect x="86" y="78" width="26" height="16" rx="2" fill="#16A34A"/>
                <rect x="116" y="78" width="26" height="16" rx="2" fill="#9333EA"/>
                <rect x="146" y="78" width="26" height="16" rx="2" fill="#EA580C"/>
                <rect x="176" y="78" width="26" height="16" rx="2" fill="#0284C7"/>
            </g>
            <defs>
                <linearGradient id="monGrad" x1="16" y1="15" x2="228" y2="123" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#1E1B4B"/>
                    <stop offset="45%" stop-color="#7C2D12"/>
                    <stop offset="75%" stop-color="#BE123C"/>
                    <stop offset="100%" stop-color="#0F172A"/>
                </linearGradient>
            </defs>
        </svg>`,

        'router': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(80, 26)">
                <!-- Yellow MTN 5G Box -->
                <path d="M12 14 Q60 6 108 14 L108 142 Q60 150 12 142 Z" fill="url(#mtnYellow)" stroke="#EAB308" stroke-width="1.5"/>
                <!-- Top Highlight -->
                <ellipse cx="60" cy="14" rx="48" ry="5" fill="#FEF08A"/>
                <!-- MTN Oval Logo -->
                <ellipse cx="60" cy="48" rx="19" ry="10" fill="none" stroke="#1E293B" stroke-width="2"/>
                <text x="60" y="52" text-anchor="middle" fill="#1E293B" font-family="Inter, sans-serif" font-weight="800" font-size="10">MTN</text>
                <!-- 5G Label -->
                <text x="60" y="84" text-anchor="middle" fill="#1E293B" font-family="Inter, sans-serif" font-weight="800" font-size="17">5G</text>
                <!-- Bottom vents / LED dots -->
                <circle cx="48" cy="138" r="1.3" fill="#713F12"/>
                <circle cx="56" cy="138" r="1.3" fill="#713F12"/>
                <circle cx="64" cy="138" r="1.3" fill="#713F12"/>
                <circle cx="72" cy="138" r="1.3" fill="#713F12"/>
            </g>
            <defs>
                <linearGradient id="mtnYellow" x1="12" y1="14" x2="108" y2="145" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#FACC15"/>
                    <stop offset="55%" stop-color="#EAB308"/>
                    <stop offset="100%" stop-color="#CA8A04"/>
                </linearGradient>
            </defs>
        </svg>`,

        'keyboard': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(10, 62)">
                <!-- Keyboard Chassis -->
                <rect x="4" y="6" width="252" height="76" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="1.5"/>
                <!-- Function Row -->
                <rect x="10" y="12" width="12" height="7" rx="1" fill="#334155"/>
                <rect x="28" y="12" width="44" height="7" rx="1" fill="#334155"/>
                <rect x="76" y="12" width="44" height="7" rx="1" fill="#334155"/>
                <rect x="124" y="12" width="44" height="7" rx="1" fill="#334155"/>
                <rect x="174" y="12" width="32" height="7" rx="1" fill="#334155"/>
                <!-- Main Alphanumeric Block -->
                <rect x="10" y="24" width="158" height="40" rx="2" fill="#0F172A"/>
                <!-- Individual Keycaps simulation -->
                <path d="M12 28 H166 M12 36 H166 M12 44 H166 M12 52 H166 M12 60 H166" stroke="#334155" stroke-width="4" stroke-dasharray="9 3"/>
                <!-- Spacebar Row -->
                <rect x="10" y="66" width="36" height="9" rx="1" fill="#334155"/>
                <rect x="49" y="66" width="76" height="9" rx="1" fill="#334155"/>
                <rect x="128" y="66" width="40" height="9" rx="1" fill="#334155"/>
                <!-- Nav Cluster -->
                <rect x="174" y="24" width="32" height="22" rx="1.5" fill="#334155"/>
                <!-- Arrow Keys -->
                <rect x="185" y="56" width="10" height="8" rx="1" fill="#334155"/>
                <rect x="174" y="66" width="32" height="9" rx="1" fill="#334155"/>
                <!-- Numpad Block -->
                <rect x="212" y="24" width="38" height="51" rx="2" fill="#0F172A"/>
                <path d="M214 29 H248 M214 38 H248 M214 47 H248 M214 56 H248 M214 66 H248" stroke="#334155" stroke-width="5" stroke-dasharray="8 3"/>
            </g>
        </svg>`,

        'desktop': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(22, 16)">
                <!-- All-in-One Stand -->
                <ellipse cx="105" cy="144" rx="34" ry="8" fill="#475569"/>
                <path d="M98 108 L94 143 L116 143 L112 108 Z" fill="#64748B"/>
                <!-- Monitor Screen (3D Angled) -->
                <path d="M25 14 L172 30 L185 114 L38 104 Z" fill="#0F172A" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
                <!-- Top Webcam -->
                <rect x="92" y="17" width="18" height="5" rx="2" fill="#1E293B"/>
                <!-- Screen Display -->
                <path d="M30 20 L167 34 L179 107 L42 98 Z" fill="url(#aioWin)"/>
                <!-- Windows Bloom -->
                <path d="M80 58 C95 36, 130 38, 138 62 C145 84, 115 95, 92 82 C70 70, 65 80, 80 58 Z" fill="#2563EB" fill-opacity="0.9"/>
                <path d="M92 62 C105 46, 128 48, 132 65 C135 80, 112 86, 98 76 Z" fill="#60A5FA" fill-opacity="0.8"/>
                <!-- Angled Keyboard in Front -->
                <path d="M88 158 L208 134 L224 144 L104 170 Z" fill="#1E293B" stroke="#334155" stroke-width="1"/>
                <path d="M94 160 L206 138" stroke="#475569" stroke-width="2" stroke-dasharray="6 2"/>
                <path d="M100 164 L212 142" stroke="#475569" stroke-width="2" stroke-dasharray="6 2"/>
                <!-- Mouse on Left -->
                <ellipse cx="64" cy="162" rx="13" ry="8" transform="rotate(-15 64 162)" fill="#1E293B" stroke="#475569" stroke-width="1"/>
            </g>
            <defs>
                <linearGradient id="aioWin" x1="30" y1="20" x2="179" y2="107" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#061024"/>
                    <stop offset="50%" stop-color="#0D254C"/>
                    <stop offset="100%" stop-color="#040B18"/>
                </linearGradient>
            </defs>
        </svg>`,

        'laptop-scenic': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(10, 16)">
                <!-- Shadow -->
                <ellipse cx="132" cy="168" rx="98" ry="12" fill="#000000" fill-opacity="0.08"/>
                <!-- Screen Lid -->
                <path d="M18 26 L154 44 L172 138 L36 126 Z" fill="#1E293B" stroke="#64748B" stroke-width="2" stroke-linejoin="round"/>
                <!-- Scenic Wallpaper Display -->
                <path d="M23 32 L149 48 L166 132 L40 120 Z" fill="url(#skyGrad)"/>
                <!-- Mountains & Lake in screen -->
                <path d="M32 92 L66 64 L96 86 L126 60 L158 96 L166 132 L40 120 Z" fill="#334155"/>
                <path d="M36 102 L162 114 L166 132 L40 120 Z" fill="#38BDF8" fill-opacity="0.7"/>
                <!-- Keyboard Base -->
                <path d="M36 126 L172 138 L244 118 L112 108 Z" fill="#94A3B8" stroke="#64748B" stroke-width="1.5" stroke-linejoin="round"/>
                <path d="M36 126 L172 138 L244 118 L244 123 L172 144 L36 131 Z" fill="#64748B"/>
                <!-- Keyboard Keys -->
                <path d="M58 123 L168 132 L212 120 L106 112 Z" fill="#1E293B"/>
            </g>
            <defs>
                <linearGradient id="skyGrad" x1="23" y1="32" x2="166" y2="132" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#E0F2FE"/>
                    <stop offset="50%" stop-color="#7DD3FC"/>
                    <stop offset="100%" stop-color="#0284C7"/>
                </linearGradient>
            </defs>
        </svg>`,

        'laptop-dark': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(18, 10)">
                <!-- Shadow -->
                <ellipse cx="122" cy="172" rx="85" ry="14" fill="#000000" fill-opacity="0.1"/>
                <!-- ThinkPad Lid (Angled Black) -->
                <path d="M22 24 L156 6 L178 108 L46 132 Z" fill="#18181B" stroke="#3F3F46" stroke-width="2" stroke-linejoin="round"/>
                <!-- Screen Display -->
                <path d="M28 30 L151 13 L171 102 L50 124 Z" fill="#090D16"/>
                <!-- ThinkPad Colorful Wave Wallpaper -->
                <path d="M62 78 C75 45, 118 38, 134 65 C148 92, 112 108, 86 92 C60 76, 50 100, 62 78 Z" fill="url(#tpWave)"/>
                <!-- ThinkPad Keyboard Base -->
                <path d="M46 132 L178 108 L234 144 L104 176 Z" fill="#27272A" stroke="#3F3F46" stroke-width="1.5" stroke-linejoin="round"/>
                <!-- Keyboard Well -->
                <path d="M62 134 L174 114 L206 135 L94 159 Z" fill="#18181B"/>
                <!-- Red TrackPoint Dot -->
                <circle cx="134" cy="136" r="2.5" fill="#EF4444"/>
                <!-- Trackpad -->
                <path d="M126 152 L162 143 L180 154 L144 164 Z" fill="#27272A" stroke="#3F3F46" stroke-width="1"/>
            </g>
            <defs>
                <linearGradient id="tpWave" x1="60" y1="40" x2="145" y2="105" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#06B6D4"/>
                    <stop offset="50%" stop-color="#8B5CF6"/>
                    <stop offset="100%" stop-color="#F43F5E"/>
                </linearGradient>
            </defs>
        </svg>`,

        'printer': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(36, 16)">
                <!-- Main Printer Body (3D Isometric White/Grey) -->
                <path d="M22 62 L116 42 L192 66 L192 142 L98 168 L22 138 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5" stroke-linejoin="round"/>
                <!-- Front Left Face -->
                <path d="M22 62 L98 90 L98 168 L22 138 Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2"/>
                <!-- Front Right Face -->
                <path d="M98 90 L192 66 L192 142 L98 168 Z" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.2"/>
                <!-- Scanner Top Assembly / ADF -->
                <path d="M18 52 L116 30 L196 54 L100 78 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
                <path d="M46 38 L122 22 L172 38 L96 56 Z" fill="#334155"/>
                <path d="M55 24 L135 12 L168 24 L92 38 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
                <!-- Paper Output Cavity -->
                <path d="M106 96 L176 78 L176 102 L106 122 Z" fill="#334155"/>
                <!-- Control Touch Panel -->
                <path d="M62 68 L92 60 L98 76 L68 84 Z" fill="#1E293B" stroke="#475569" stroke-width="1.5"/>
                <rect x="70" y="67" width="16" height="9" rx="1" transform="rotate(-14 70 67)" fill="#38BDF8"/>
                <!-- Bottom Tray Line -->
                <line x1="98" y1="142" x2="192" y2="116" stroke="#94A3B8" stroke-width="1.2"/>
                <!-- HP Circle Mark -->
                <circle cx="148" cy="140" r="5" fill="#94A3B8"/>
            </g>
        </svg>`,

        'projector': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(22, 48)">
                <!-- Shadow -->
                <ellipse cx="120" cy="96" rx="100" ry="12" fill="#000000" fill-opacity="0.08"/>
                <!-- Projector Top Body -->
                <path d="M16 34 L128 12 L222 32 L110 58 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
                <!-- Projector Left Side -->
                <path d="M16 34 L110 58 L110 92 L16 66 Z" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="1.5"/>
                <!-- Projector Front Right Side -->
                <path d="M110 58 L222 32 L222 66 L110 92 Z" fill="#334155" stroke="#1E293B" stroke-width="1.5"/>
                <!-- Front Vents -->
                <path d="M116 64 L166 52 M116 70 L166 58 M116 76 L166 64 M116 82 L166 70" stroke="#64748B" stroke-width="2"/>
                <!-- Projector Lens Housing -->
                <ellipse cx="192" cy="54" rx="16" ry="13" fill="#0F172A" stroke="#475569" stroke-width="2"/>
                <ellipse cx="192" cy="54" rx="10" ry="8" fill="#1E3A8A"/>
                <circle cx="189" cy="51" r="3" fill="#93C5FD" fill-opacity="0.7"/>
            </g>
        </svg>`,

        'switch': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(20, 46)">
                <!-- Switch Top Surface -->
                <path d="M16 26 L138 6 L224 34 L102 58 Z" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.5"/>
                <!-- Switch Left Side -->
                <path d="M16 26 L102 58 L102 84 L16 50 Z" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.5"/>
                <!-- Switch Front Panel (Ports) -->
                <path d="M102 58 L224 34 L224 60 L102 84 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
                <!-- RJ45 Port Banks -->
                <g fill="#1E293B">
                    <rect x="112" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="122" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="136" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="146" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="160" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="170" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="184" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="194" y="61" width="8" height="6" transform="skewY(-11)"/>
                    <!-- Bottom row ports -->
                    <rect x="136" y="69" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="146" y="69" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="160" y="69" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="170" y="69" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="184" y="69" width="8" height="6" transform="skewY(-11)"/>
                    <rect x="194" y="69" width="8" height="6" transform="skewY(-11)"/>
                </g>
            </g>
        </svg>`,

        'mouse': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(88, 22)">
                <!-- Mouse Body -->
                <rect x="12" y="10" width="80" height="145" rx="40" fill="url(#mouseBody)" stroke="#18181B" stroke-width="2"/>
                <!-- Button Split Line -->
                <line x1="52" y1="10" x2="52" y2="72" stroke="#090D16" stroke-width="2"/>
                <path d="M13 72 Q52 78 91 72" stroke="#27272A" stroke-width="1.5" fill="none"/>
                <!-- Scroll Wheel -->
                <rect x="47" y="28" width="10" height="26" rx="5" fill="#090D16" stroke="#3F3F46" stroke-width="1.5"/>
                <!-- DPI Button -->
                <rect x="49" y="58" width="6" height="8" rx="2" fill="#27272A"/>
                <!-- logi label -->
                <text x="52" y="114" text-anchor="middle" fill="#A1A1AA" font-family="Inter, sans-serif" font-weight="600" font-size="9">logi</text>
            </g>
            <defs>
                <linearGradient id="mouseBody" x1="12" y1="10" x2="92" y2="155" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#3F3F46"/>
                    <stop offset="50%" stop-color="#27272A"/>
                    <stop offset="100%" stop-color="#18181B"/>
                </linearGradient>
            </defs>
        </svg>`,

        'ups': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(76, 20)">
                <!-- UPS Tower -->
                <path d="M20 22 L72 10 L108 22 L108 148 L56 164 L20 148 Z" fill="#18181B" stroke="#3F3F46" stroke-width="1.5"/>
                <!-- Front Face -->
                <path d="M20 22 L56 34 L56 164 L20 148 Z" fill="#27272A" stroke="#3F3F46" stroke-width="1.5"/>
                <!-- LCD Display -->
                <path d="M27 42 L49 49 L49 69 L27 62 Z" fill="#0284C7"/>
                <!-- Vents on Side -->
                <path d="M66 48 L98 38 M66 58 L98 48 M66 68 L98 58 M66 78 L98 68" stroke="#3F3F46" stroke-width="3"/>
            </g>
        </svg>`,

        'scanner': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(46, 32)">
                <!-- Scanner Base -->
                <path d="M24 84 L126 64 L168 88 L66 112 Z" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
                <path d="M24 84 L66 112 L66 132 L24 102 Z" fill="#0F172A"/>
                <path d="M66 112 L168 88 L168 108 L66 132 Z" fill="#334155"/>
                <!-- Document Feeder Tray -->
                <path d="M46 18 L128 6 L142 72 L60 88 Z" fill="#475569" stroke="#64748B" stroke-width="1.5"/>
                <!-- White Paper Sheet in Feeder -->
                <path d="M60 26 L118 16 L128 74 L70 86 Z" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
            </g>
        </svg>`,

        'radio': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 210" fill="none">
            <g transform="translate(64, 16)">
                <!-- Left Walkie Talkie (Front View) -->
                <rect x="20" y="6" width="6" height="48" rx="3" fill="#27272A"/>
                <rect x="44" y="34" width="8" height="18" rx="2" fill="#3F3F46"/>
                <rect x="14" y="48" width="46" height="118" rx="7" fill="#27272A" stroke="#18181B" stroke-width="2"/>
                <!-- Speaker Grille -->
                <line x1="22" y1="58" x2="52" y2="58" stroke="#52525B" stroke-width="2" stroke-linecap="round"/>
                <line x1="22" y1="63" x2="52" y2="63" stroke="#52525B" stroke-width="2" stroke-linecap="round"/>
                <line x1="22" y1="68" x2="52" y2="68" stroke="#52525B" stroke-width="2" stroke-linecap="round"/>
                <!-- Blue LCD Screen -->
                <rect x="22" y="76" width="30" height="34" rx="3" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.5"/>
                <line x1="26" y1="84" x2="48" y2="84" stroke="#0369A1" stroke-width="2"/>
                <line x1="26" y1="92" x2="44" y2="92" stroke="#0284C7" stroke-width="1.5"/>
                <line x1="26" y1="100" x2="40" y2="100" stroke="#0284C7" stroke-width="1.5"/>
                <!-- Keypad Buttons -->
                <g fill="#52525B">
                    <rect x="21" y="118" width="9" height="6" rx="1"/>
                    <rect x="32.5" y="118" width="9" height="6" rx="1"/>
                    <rect x="44" y="118" width="9" height="6" rx="1"/>
                    <rect x="21" y="128" width="9" height="6" rx="1"/>
                    <rect x="32.5" y="128" width="9" height="6" rx="1"/>
                    <rect x="44" y="128" width="9" height="6" rx="1"/>
                    <rect x="21" y="138" width="9" height="6" rx="1"/>
                    <rect x="32.5" y="138" width="9" height="6" rx="1"/>
                    <rect x="44" y="138" width="9" height="6" rx="1"/>
                    <rect x="21" y="148" width="9" height="6" rx="1"/>
                    <rect x="32.5" y="148" width="9" height="6" rx="1"/>
                    <rect x="44" y="148" width="9" height="6" rx="1"/>
                </g>

                <!-- Right Walkie Talkie (Back View) -->
                <rect x="86" y="6" width="6" height="48" rx="3" fill="#27272A"/>
                <rect x="110" y="34" width="8" height="18" rx="2" fill="#3F3F46"/>
                <rect x="80" y="48" width="46" height="118" rx="7" fill="#27272A" stroke="#18181B" stroke-width="2"/>
                <!-- Belt Clip / Battery Pack -->
                <rect x="87" y="64" width="32" height="86" rx="4" fill="#18181B" stroke="#3F3F46" stroke-width="1"/>
                <rect x="96" y="72" width="14" height="46" rx="3" fill="#27272A"/>
            </g>
        </svg>`,
    };

    const svg = svgs[type] || svgs['laptop-silver'];
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const TOTAL_ASSETS_COUNT = 13696;
export const TOTAL_PAGES_COUNT = 14;

export const mockAssets: Asset[] = [
    {
        id: 1,
        assetId: 'SVA00JQ3',
        serialNo: 'QITYE987690W2',
        name: 'HP ProBook G10',
        gridName: 'HP ProBook 450 G10',
        category: 'Laptop',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Kimberly Bernard',
            initials: 'KB',
            avatarColor: '#FF2D87',
        },
        location: 'Help Desk, LGW',
        lastUpdated: 'Oct 13, 2026',
        updatedAtOrder: 17,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('laptop-silver'),
    },
    {
        id: 2,
        assetId: 'SVA11H56',
        serialNo: '67RUE98871102',
        name: 'Ipad Pro 13”',
        category: 'Tablet',
        status: 'In Use',
        assignedTo: {
            type: 'department',
            name: 'Flight Ops Dept.',
        },
        location: 'Concord Station, Lagos',
        lastUpdated: 'Oct 13, 2026',
        updatedAtOrder: 16,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('tablet'),
    },
    {
        id: 3,
        assetId: 'SVX889YT',
        serialNo: '877JJFK9987218',
        name: 'LG UltraWide 34”',
        gridName: 'LG Ultrawide 34”',
        category: 'Monitor',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Henry Promise',
            initials: 'HP',
            avatarColor: '#0E7A0D',
        },
        location: 'SV Lounge, MMIA',
        lastUpdated: 'Oct 12, 2026',
        updatedAtOrder: 15,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('monitor'),
    },
    {
        id: 4,
        assetId: 'SV57890E',
        serialNo: 'BVC8789922101',
        name: 'MTN 5G M331',
        category: 'Router',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Favour Nwanko',
            initials: 'FN',
            avatarColor: '#F5B800',
        },
        location: 'SM Office, MMIA',
        lastUpdated: 'Oct 12,2026',
        updatedAtOrder: 14,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('router'),
    },
    {
        id: 5,
        assetId: 'SVA003JJ',
        serialNo: 'TR5678900921Y',
        name: 'PCS Aura C20',
        category: 'Keyboard',
        status: 'Unassigned',
        assignedTo: null,
        location: 'GS Store, LGW',
        lastUpdated: 'Oct 12, 2026',
        updatedAtOrder: 13,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('keyboard'),
    },
    {
        id: 6,
        assetId: 'SVX7766K',
        serialNo: 'HG7756993675',
        name: 'HP Pro G7',
        category: 'Desktop',
        status: 'Maintenance',
        assignedTo: {
            type: 'employee',
            name: 'Taiwo Adebayo',
            initials: 'TA',
            avatarColor: '#00A3E0',
        },
        location: 'Call Centre II, Lagos',
        lastUpdated: 'Oct 12, 2026',
        updatedAtOrder: 12,
        warranty: 'Expired',
        condition: 'Bad',
        imageUrl: createProductSvg('desktop'),
    },
    {
        id: 7,
        assetId: 'SVA00SG9',
        serialNo: 'AZX477580912P',
        name: 'Dell Latitude 5540',
        category: 'Laptop',
        status: 'In Transit',
        assignedTo: {
            type: 'employee',
            name: 'Mubarak Lawan',
            initials: 'ML',
            avatarColor: '#F97316',
        },
        location: 'MCC, Concord station',
        gridLocation: 'MCC, Concord Station',
        lastUpdated: 'Oct 12, 2026',
        updatedAtOrder: 11,
        warranty: 'Active',
        condition: 'Good',
        imageUrl: createProductSvg('laptop-scenic'),
    },
    {
        id: 8,
        assetId: 'SVT23123',
        serialNo: 'WQ77884020010',
        name: 'Lenovo ThinkPad T14s',
        category: 'Laptop',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Sabrina Parker',
            initials: 'SP',
            avatarColor: '#7C3AED',
        },
        location: 'Engineering, NAF Wing, MMIA',
        lastUpdated: 'Oct 11, 2026',
        updatedAtOrder: 10,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('laptop-dark'),
    },
    {
        id: 9,
        assetId: 'SVA44567',
        serialNo: 'LP999877563211',
        name: 'HP LaserJet Pro M331',
        gridName: 'HP LaserJet Pro',
        category: 'Printer',
        gridCategory: 'Laptop',
        status: 'EOL',
        assignedTo: {
            type: 'department',
            name: 'Accounting Dept.',
        },
        location: 'Accounting, Minimah Estate',
        lastUpdated: 'Oct 11,2026',
        updatedAtOrder: 9,
        warranty: 'Expired',
        condition: 'Bad',
        imageUrl: createProductSvg('printer'),
    },
    {
        id: 10,
        assetId: 'SVX56788',
        serialNo: 'K8773VX9887121',
        name: 'Epson Projector M3',
        category: 'Projector',
        status: 'Unassigned',
        assignedTo: null,
        location: 'IT Store, HQ',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 8,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('projector'),
    },
    {
        id: 11,
        assetId: 'SVBNN002',
        serialNo: '78ASD988777301',
        name: 'Cisco Catalyst Switch',
        gridName: 'Cisco Catalyst Swtich',
        category: 'Switch',
        status: 'Unassigned',
        assignedTo: null,
        location: 'IT Store, HQ',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 7,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('switch'),
    },
    {
        id: 12,
        assetId: 'SVA11346',
        serialNo: 'LZ1245678U8998',
        name: 'HP Pro G6',
        category: 'Desktop',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Aliyu Babangida',
            initials: 'AB',
            avatarColor: '#84CC16',
        },
        location: 'Call Centre I, Ikeja',
        gridLocation: 'Call Centre I, Lagos',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 6,
        warranty: 'Expired',
        condition: 'Excellent',
        imageUrl: createProductSvg('desktop'),
    },
    {
        id: 13,
        assetId: 'SVR4679P',
        serialNo: 'JJY76859009128',
        name: 'APC Smart-UPS 1500',
        category: 'UPS',
        status: 'Maintenance',
        assignedTo: {
            type: 'employee',
            name: 'Julius Onyedikachi',
            initials: 'JO',
            avatarColor: '#0284C7',
        },
        location: 'Safety, Minimah Estate',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 5,
        warranty: 'Expiring',
        condition: 'Damaged',
        imageUrl: createProductSvg('ups'),
    },
    {
        id: 14,
        assetId: 'SV4ER569',
        serialNo: '56478901293299',
        name: 'Anker S3 Lite',
        category: 'Scanner',
        status: 'Unassigned',
        assignedTo: null,
        location: 'GS Store, LGW',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 4,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('scanner'),
    },
    {
        id: 15,
        assetId: 'SVK17G98',
        serialNo: 'M576994992010',
        name: 'VidTronix NMap V6',
        category: 'Printer',
        status: 'In Transit',
        assignedTo: {
            type: 'department',
            name: 'Ground Ops Dept.',
        },
        location: 'Check In, MMIA',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 3,
        warranty: 'Expired',
        condition: 'Good',
        imageUrl: createProductSvg('printer'),
    },
    {
        id: 16,
        assetId: 'SV3LK002',
        serialNo: 'RS567CK9800013',
        name: 'HP LaserJet Pro M188',
        category: 'Printer',
        status: 'In Use',
        assignedTo: {
            type: 'department',
            name: 'Ground Ops Dept.',
        },
        location: 'SM Office, MMIA',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 2,
        warranty: 'Expired',
        condition: 'Good',
        imageUrl: createProductSvg('printer'),
    },
    {
        id: 17,
        assetId: 'SVC97P00',
        serialNo: 'AF987V7774Y233',
        name: 'Logitech Q277567 SE',
        category: 'Mouse',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Ridwan Olarenwaju',
            initials: 'RO',
            avatarColor: '#10B981',
        },
        location: 'Audit Office, HQ',
        lastUpdated: 'Oct 10, 2026',
        updatedAtOrder: 1,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('mouse'),
    },
    // Page 2 demonstration records for interactive pagination
    {
        id: 18,
        assetId: 'SVA8821K',
        serialNo: 'CND345198201X',
        name: 'HP EliteBook 840 G9',
        category: 'Laptop',
        status: 'In Use',
        assignedTo: {
            type: 'employee',
            name: 'Chidinma Okafor',
            initials: 'CO',
            avatarColor: '#6366F1',
        },
        location: 'HR Office, HQ',
        lastUpdated: 'Oct 09, 2026',
        updatedAtOrder: 0,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('laptop-silver'),
    },
    {
        id: 19,
        assetId: 'SVX4410M',
        serialNo: 'DL9920183471Z',
        name: 'Dell UltraSharp 27”',
        category: 'Monitor',
        status: 'Unassigned',
        assignedTo: null,
        location: 'IT Store, HQ',
        lastUpdated: 'Oct 09, 2026',
        updatedAtOrder: -1,
        warranty: 'Active',
        condition: 'Good',
        imageUrl: createProductSvg('monitor'),
    },
    {
        id: 20,
        assetId: 'SVB9012C',
        serialNo: 'CSC883920112A',
        name: 'Cisco Meraki MX68',
        category: 'Router',
        status: 'In Use',
        assignedTo: {
            type: 'department',
            name: 'Flight Ops Dept.',
        },
        location: 'Dispatch, MMIA',
        lastUpdated: 'Oct 08, 2026',
        updatedAtOrder: -2,
        warranty: 'Active',
        condition: 'Excellent',
        imageUrl: createProductSvg('router'),
    },
    {
        id: 21,
        assetId: 'SVR1109U',
        serialNo: 'APC774839201B',
        name: 'APC Back-UPS Pro 1000',
        category: 'UPS',
        status: 'In Transit',
        assignedTo: {
            type: 'department',
            name: 'Ground Ops Dept.',
        },
        location: 'Terminal 2, Abuja',
        lastUpdated: 'Oct 08, 2026',
        updatedAtOrder: -3,
        warranty: 'Expiring',
        condition: 'Good',
        imageUrl: createProductSvg('ups'),
    },
    {
        id: 22,
        assetId: 'SVA6532L',
        serialNo: 'LNV884736291P',
        name: 'Lenovo ThinkPad X1 Carbon',
        category: 'Laptop',
        status: 'Maintenance',
        assignedTo: {
            type: 'employee',
            name: 'Emeka Nwachukwu',
            initials: 'EN',
            avatarColor: '#0EA5E9',
        },
        location: 'Avionics, MMIA',
        lastUpdated: 'Oct 07, 2026',
        updatedAtOrder: -4,
        warranty: 'Expired',
        condition: 'Bad',
        imageUrl: createProductSvg('laptop-dark'),
    },
];
