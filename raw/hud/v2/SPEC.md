# The Last House: UI spec v2, "Stone, Parchment and Bronze" (approved by Idan, Dec 17)

Idan approved this version as it is. He'll send small changes later. Build it **exactly** like the renders in `renders/`.
Hard rule from Idan: never hand-draw UI art (CSS or SVG icons, drawn medallions). Use only the cut Gemini assets in `assets/`. Our own drawings looked "childish" to him.

## Files
- `renders/M-*.jpg`: approved screens, 844×390 @2x, landscape phone.
- `mockups/M-*.html`: the same screens as plain HTML. Exact positions and fonts are here. Open them from this folder.
- `assets/*.png`: Gemini UI pieces with the English text removed. Sizes are in `assets/_sizes.txt`.
- `ref/`: the original Gemini images used as map art and mockup backgrounds. Originals are in Drive under The Last House/gemini-assets/ui/final_judean_ui_design.
- `assets/g06c.jpg` and `assets/g01c.jpg`: Gemini scenes with the HUD text removed. They're **mockup backgrounds only**. In the game the live 3D world sits behind the UI.

## Tokens
Stone #1E1B18 · parchment #EDE2CC · muted parchment #CBBBA0 · bronze #9B7F54 · gold #C8A252 · tekhelet #264B73 · pomegranate #8E2F2A · olive-gold #A68B45 · ochre #B87B32.
Fonts (Google Fonts): Frank Ruhl Libre 700/900 for titles, buttons and labels; David Libre for dialogue and descriptions; Heebo 500–800 for numbers, small labels and subtitles.
Everything is Hebrew, `dir="rtl"`. Text on the 3D world gets the shadow `0 1px 2px rgba(0,0,0,.95), 0 0 10px rgba(0,0,0,.6)`. Distances are in אמה.
Touch rule: the joystick stays bottom-left and the actions stay bottom-right, whatever the language.

## 1. HUD (M-HUD), landscape phone
- **Top center:** compass ribbon `compass.png` (~312×42, edges faded with a mask). Hebrew direction letters on it. Distance under the rosette ("220 אמה").
- **Top right:** quest title (Frank Ruhl 21px/900, #F3E3BE) with the step under it ("— חצה את נחל קדרון"). A row of `m_map.png`, `m_scroll3.png` and `m_pause.png` (32px) below and to its left.
- **Top left:** 5 eagles `eagle0..4.png` (29px) for the Roman pursuit level. `eagle0` is lit red; lit ones fill from the right end. Below that: `coin.png` + "240 שקלים", the place name and time in gold, then the vitals `bar_hp_m.png` (128w), `bar_st_m.png` (113w) and `bar_fo_m.png` (96w). The bars are already mirrored, with the icon on the right. Drive the fill with a mask or clip over the bar image.
- **Bottom left:** `minimap_m.png` (~150px), whose red arc is health and blue arc stamina. Then `joy.png` (~78px).
- **Bottom right, context medallions** with Hebrew labels under each (Heebo 800 10px): riding shows דרבן `m_spur`, ירידה מהסוס `m_dismount` and שריקה `m_whistle`; always shown are מיקוד `m_focus`, נר שמן `m_lamp` and שיחה `m_hand` (the big one, ~65px). The others are ~48px. Positions are as in the render.
- **Subtitle:** bottom center between the joystick and the actions, on rgba(20,17,14,.55). The speaker name is gold Frank Ruhl.
- The adaptive touch idea comes from Gemini: the buttons change between walking and riding. There's also a show/hide HUD toggle.

## 2. Radial wheel (M-Wheel)
The world is blurred (blur 3px, brightness .5) and the time slows. Use `wheel_m.png` (316px, centered), which has 8 cells: lamp, flask, sling, dagger, scroll, hood, whistle and coins. Over the hole sits a dark center disc (radial #2b2622→#1a1714, bronze inset ring) with the selected name and its description. The selected cell has the glow baked in. Swap the lit cell when the selection changes, or add a warm glow overlay. The eagles, coins and vitals stay visible.

## 3. Dialogue (M-Dialog)
`dlg_b.png` sits bottom center, ~512×170. The speaker name goes in the top plaque (gold, Frank Ruhl). The line is David Libre 16px, parchment. There are 3 choices: the first sits on the parchment bar with the blue bookmark (dark text) and the others are on dark bars. Top right has `toast_b.png` "נפתח בקודקס: …" and `skip_b.png` "דלג ‹".

## 4. Map (M-Map)
- Top: `tabbar_b.png` full width, **mirrored with scaleX(-1)** so the title plaque is on the right and close is on the left. `plaque_b.png` goes over the plaque with "הבית האחרון / ירושלים · 66 לספירה". The tabs from the right are עולם (active, blue), משימות, ציוד and קודקס.
- Map art: the city from `ref/g12.jpg`, with Hebrew parchment ribbons over the English labels: הר הבית, מצודת אנטוניה, העיר העליונה, מסתור, אורוות, העיר התחתונה, עמק קדרון, בריכת השילוח, גיא בן הינום, and "הבית האחרון / סיפור ראשי" next to the M pin. The ribbon CSS (`.rb`) is in the mockup.
- Right: `card_b.png` place card (title, distance, divider, description), with `btn_blue_b.png` "סמן מסלול" and `btn_gold_b.png` "רכיבה מהירה" on top of its baked buttons.
- Bottom left: `m_index.png` אינדקס, `m_3d.png` 2D/3D and `m_center.png` מרכז.
- Pins are baked into the art. Live pins would need cutting from `ref/g12.jpg`, or new assets from Gemini.

## 5. Main menu (M-Menu)
`menu_b.png` on the left (228×370). "המשך" sits on the parchment row with the blue ribbon, and the subline "פרק ב׳ · הבית השרוף · 42%" goes under it. The rows are משחק חדש, טעינה, קודקס ומקורות, הגדרות and סטודיו צילום. On the right is the Hebrew logo "הבית האחרון" (Frank Ruhl 900, 52px, #7a5a2c with a light glow), the baked ornament (or `ornament.png`) and "ירושלים · 66 לספירה". Behind it in the game is a live camera on the city. In the mockup it's `g01c.jpg`.

## Not yet designed
Inventory, codex, investigation, stats, settings, photo studio, and chapters and saves. Gemini has references for all of them in the same Drive folder. When they're needed, design them the same way, cut from those images.

## Button mapping (suggested; Idan only approved the look)
- שיחה `m_hand`: the context action (talk, pick up, open), shown at the object. Keyboard E.
- מיקוד `m_focus`: highlight people and clues nearby for a few seconds. Q.
- נר שמן `m_lamp`: light toggle, for night and cisterns. L.
- שריקה `m_whistle`: call the horse. H.
- דרבן `m_spur`: gallop, only while riding. Shift.
- ירידה מהסוס `m_dismount`: mount or dismount (when near the horse it shows as mount). F.
- `m_map` opens the map. `m_scroll3` opens the journal (משימות tab). `m_pause` opens pause, which is the main menu panel without "משחק חדש". M, J and Esc.
- Wheel: a long press on נר שמן (or Tab) opens it. Drag or point to pick, release to equip. Time slows to about 0.3. On desktop the mouse picks and the wheel equips 1–8.
- Map: the tabs switch panels. Tapping a pin opens the card. סמן מסלול sets the blue route used by the minimap and compass. רכיבה מהירה travels only to discovered places. אינדקס lists places, 2D/3D switches the map view, and מרכז centers on the player.

## Adapting to other screens (keep the same assets and look)
- **Phone landscape (main):** as the renders, with safe-area insets.
- **Phone portrait:** the compass goes at top center, under a top row. That row has the quest at the right, the eagles at the left, and coins and vitals under the eagles. The minimap goes bottom-left above the joystick (minimap ~110, joystick ~90). The medallions form a 2×3 cluster bottom-right. The subtitle sits above the controls at full width minus 24px. Dialogue is full width at the bottom. The map card becomes a bottom sheet over the map, and the tabs scroll sideways.
- **Tablet:** the landscape layout with all sizes ×1.25, as in Gemini's 08 tablet image. The minimap may switch to the square Gemini style later.
- **Desktop:** no joystick and no medallions. Show key hints instead, small and bottom-right ("[E] שיחה [M] מפה [Tab] גלגל", Gemini 10 style). The vitals are larger (×1.4). The minimap is bottom-left at ~170px. The map card and the index column go side by side, as in Gemini 04.
