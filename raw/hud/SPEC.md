# ממשק "עיר" — מפרט ליישום במשחק

Idan picked concept E "עיר" (GTA 6 inspired: principles only, not its look). Replace the whole UI around the 3D world: HUD, big map, menus. Idan wants structure and behavior as close to GTA 6 as possible (own colors, font, icons). NO phone or handheld device: there were no phones in 66 CE. Keep the 3D world as is.
Mockups: `mockups/E-*.html` (plain HTML, open in a browser; backgrounds in `images/`, renders of each screen also in `images/E-*.jpg`).
Gallery: (a private document of the owner)  Canvas: (a private document of the owner)

## Tokens
- Night `#121230` (panels at 82–88% opacity + backdrop blur 10–12px), deep violet `#2A2A5E` (lines, tiles), coral `#FF5E57` (accent, route, active), amber `#FFB547` (distance, speaker names, focus), white `#FFFFFF`, muted `#A9ABD4`.
- Font: Heebo (Google Fonts) 400/500/700/900. Numbers and titles 900. RTL everywhere.
- Radius: panels 16–22px, buttons 12–14px, chips 20px pill. Text on world gets `text-shadow: 0 1px 3px rgba(0,0,0,.9)`.
- Touch targets ≥ 44px.

## HUD (in play)
- Default is clean. One press (tap minimap area / D-pad down / key) reveals vitals, money, minimap for ~6 s.
- Phone: minimap top-left 136×100 rounded 16, route line coral, player arrow white in dark circle, distance in amber bottom-left. Under it 3 thin bars (5px): health coral + heart, stamina white + bolt, focus amber + eye.
- Desktop: bars top-left (220 wide, 6px), minimap bottom-left 280×180 rounded 22.
- Top-right: money big (30px phone / 44px desktop, 900) + "דינר"; under it suspicion level: 5 diamonds (filled coral = level), and a line "השומרים יודעים: פנים · בגדים".
- Toast for new quest: coral pill, centered (phone y≈214, desktop top 34), auto-hide 4 s.
- Interaction prompt at the object/person in world space: white circle with icon (phone) or white keycap "E" (desktop) + bold word ("דבר", "קנה").
- Subtitles bottom-center on dark 72% pill, speaker name amber bold.
- Objective line under the subtitles, bold white with shadow, key name in amber: "לך אל יוסף בשוק העליון."
- Phone controls: joystick ghost ring 104px bottom-left; interact 76px ring button bottom-right; run 52px.

## Big map (pause → map)
- Full screen. Base = Judea relief (`/mnt/project-files/regions/relief_judea_samaria.jpg`, bounds in its .json) with `filter: saturate(.55) brightness(.72) contrast(1.1)`.
- Fog of war: radial darkness outside explored areas (dark `rgba(12,12,32,.8)`); unexplored places show as dashed "?" circles.
- Top bar: title "ארץ יהודה", tabs מפה / תדריך / התקדמות / הדמות / צילום (GTA 6 order: map, brief, progress, character) (active = white pill with night text), segmented העיר | הארץ (active coral).
- Pins: player = arrow in night circle with coral ring; quest = coral teardrop; town = white dot + bold label.
- Route to destination = dotted coral line. Roads = dashed white 35%.
- Selection card (phone: bottom sheet; desktop: bottom-left 340 wide): name 26/900, distance + walking time amber, one-line note, buttons "סמן יעד" (coral, primary), "מקרא"/"משימות כאן", "3D".
- Legend (desktop bottom-right 220 wide; phone: "מקרא" button): משימה פעילה, ערים וכפרים, שווקים, מעיינות, דרכים, טרם נחקר.
- Phone left column of 44px filter buttons: ערים, משימות, שווקים, מעיינות.
- Desktop left edge: index column of 48px icon buttons (משימות, ערים, שווקים, מעיינות, אנשים, סיכות) that filter and jump.
- Desktop key bar bottom: Enter סמן יעד · Space סיכה · Tab מבט 3D · Esc חזרה.

## Pause menu
- Panel `#191940`, rows 20px with dividers `#2A2A5E`: המשך (coral, 900, "Esc" hint), מפה, משחק, סטודיו צילום, עזרה, הגדרות. Primary button coral, secondary outlined white 50%.

## Character and camera
- Phone portrait: character centered, feet at ~65% of screen height (today ~73%, inside the joystick zone): raise and pull the camera back a little.
- Desktop: ~43% from left, feet ~80% (already close).
- Camera pulls back when running, moves over the shoulder near NPCs, closes in automatically in narrow alleys.
