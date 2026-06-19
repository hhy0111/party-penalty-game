# Release Visual Promptbook

이 문서는 파티 벌칙 미니게임 앱의 출시 수준 시각자료를 만들기 위한 단일 프롬프트북이다. 기존 `asset-image-prompts.md`, `effect-animation-image-prompts.md`, `action-state-image-prompts.md`의 방향을 통합하고, 10개 게임 전체의 오브젝트, 상태, 애니메이션 프레임, 이펙트, 배경 제작 범위를 한 파일에서 관리한다.

## 0. Release Visual Goal

- 게임 화면은 텍스트 버튼보다 실제 오브젝트 조작이 먼저 보여야 한다.
- 사용자는 `룰렛을 누른다`, `악어 이빨을 누른다`, `통 홈에 칼을 꽂는다`, `폭탄을 넘긴다`, `카드를 뒤집는다`처럼 행동을 직관적으로 이해해야 한다.
- 현재 차례 번호와 벌칙 대상 번호는 항상 가장 높은 시각 우선순위를 가진다.
- 이미지는 게임 오브젝트와 이펙트를 강화해야 하며, 번호/문구를 가리면 안 된다.
- 술을 강제하는 느낌, 원샷, 과음, 취함 묘사는 금지한다. 벌칙은 음료/물/미션으로 대체 가능한 안전한 파티 게임 톤을 유지한다.

## 1. Production Rules

### 1-1. Sprite Sheet Format

- Default sprite sheet: `4096x4096 PNG`, `4x4 grid`, `16 cells`, each cell `1024x1024`.
- Background must be real transparent alpha, not gray checkerboard pixels.
- Each cell contains exactly one sprite, centered with `180-240px transparent padding`.
- No overlap between sprites. No glow, shadow, particles, or motion blur may cross cell boundaries.
- No cropped edges. Full object must stay inside its cell.
- Do not generate text, letters, Korean, numbers, labels, UI captions, logos, watermarks, or brand marks.
- App will render all numbers and Korean text separately.

### 1-2. Full Screen Background Format

- Portrait backgrounds: `1440x2560 PNG`.
- Keep center 65-75% visually calm for large Korean UI and participant numbers.
- No baked text, no people, no alcohol bottle focus, no brand marks.

### 1-3. Negative Prompt

Use this negative prompt with every prompt in this document.

```text
text, letters, numbers, Korean text, watermark, logo, brand mark, cropped object, cut off edges, overlapping sprites, shared particles across cells, shared shadows across cells, baked background, white background, gray checkerboard, realistic alcohol bottle, drinking pressure, forced drinking, one-shot drinking, intoxicated person, weapon realism, realistic explosion, blood, gore, horror, copyrighted character, commercial toy replica, low resolution, blurry, muddy outline, tiny unreadable details, cluttered composition
```

### 1-4. Master Style Line

Append this style line to every transparent sprite prompt unless the prompt says otherwise.

```text
Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

## 2. Asset Production Plan

### Phase 1. Core Action Games

Produce these first because they define the app's tactile quality.

- `roulette`: wheel base, spin blur, pointer, selected glow, result burst.
- `crocodile`: open mouth, closing mouth frames, tooth states, snap effects.
- `barrel-monster`: barrel, slot states, dagger insertion, monster pop frames.
- `bomb-pass`: party timer bomb, warning states, pass streak, harmless pop.

### Phase 2. Card And Choice Games

Produce after Phase 1 so all non-action games still feel animated.

- `mission-card`: card backs/fronts, flip frames, reveal shine, card result icons.
- `reaction`: touch pads, waiting/ready states, early tap, late tap, speed FX.
- `king`: crown draw, command cards, king spotlight, duel/result icons.
- `balance`: A/B choice panels as blank tokens, minority reveal, tie reveal.
- `truth`: question cards, intensity symbols, truth/penalty choice FX.
- `finger`: hand count states, fold tap pop, question card, zero-finger reveal.

### Phase 3. Shared Polish

- Global tap FX, safe FX, danger FX, result reveal sequence.
- Screen backgrounds, settings icons, banner/ad rest screen art.
- Store hero and marketing object collage after in-game visuals are locked.

## 3. Naming And Slicing Targets

Recommended export folders after slicing:

```text
assets/generated/release/backgrounds/
assets/generated/release/common-fx/
assets/generated/release/ui/
assets/generated/release/games/roulette/
assets/generated/release/games/crocodile/
assets/generated/release/games/barrel-monster/
assets/generated/release/games/bomb-pass/
assets/generated/release/games/mission-card/
assets/generated/release/games/reaction/
assets/generated/release/games/king/
assets/generated/release/games/balance/
assets/generated/release/games/truth/
assets/generated/release/games/finger/
assets/generated/release/store/
```

Use state names such as:

```text
idle, pressed, safe, danger, warning, reveal, result, frame-01, frame-02
```

## 4. Common Sprite Prompts

### 4-1. Shared Gameplay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of reusable gameplay FX for a Korean mobile party penalty mini-game. Each 1024x1024 cell contains exactly one isolated effect centered with 180-240px transparent padding. Include these 16 separated sprites: tap ripple frame 1, tap ripple frame 2, tap ripple frame 3, soft pressed glow, safe mint sparkle, danger coral flash, yellow random-selection ring, speed streak, screen shake accent lines, small confetti pop, large confetti pop, result spotlight beam, circular neon pulse, selected target halo, warning pulse ring, final celebration burst. Effects must work over a dark navy UI and must not cover large participant numbers. No text, no numbers, no letters, no logos, no gray checkerboard.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 4-2. Penalty Result Reveal Sequence

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet for a penalty target reveal animation sequence in a safe party game app. The 16 cells should read as animation frames from anticipation to final reveal, while every frame remains individually sliceable with 180-240px transparent padding. Frames: dim center glow, small sparkle, growing ring, faster ring, spotlight opens, vertical beam starts, coral burst, mint burst, yellow burst, screen-shake accent, confetti starts, confetti peak, star cluster, ribbon pop, final spotlight halo, settling sparkle. Leave the center clear enough for the app to render a huge participant number over it. No text, no numbers, no people, no alcohol, no forced drinking cue.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 4-3. UI Icon Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of clean mobile UI icons for a cute neon party game. Each 1024x1024 cell contains one centered icon with at least 220px transparent padding. Include: settings gear, sound on, sound off, vibration on, vibration off, ad removal ticket, safety notice shield, participant count icon, game list icon, replay icon, home icon, close icon, caution icon, card pack icon, party mode icon, help icon. No text, no letters, no numbers, no brand marks.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

## 5. Game Prompt Sets

Each game has three production prompts:

- `Object State Sheet`: object pieces and static states.
- `Animation Frame Sheet`: frame-by-frame motion states.
- `Overlay FX Sheet`: effects that sit above or behind the object.

### 5-1. 운명의 룰렛

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of original roulette wheel assets for a Korean party penalty mini-game. Each cell contains one isolated sprite centered with 180-240px transparent padding. Include: front-facing blank roulette wheel with clear color segments but no numbers, angled roulette wheel, empty wheel base, removable blank segment wedge, center button, pointer marker, pointer glow, selected segment glow, wheel rim lights, stopped wheel pose, compact wheel icon, wheel shadow patch contained in cell, celebratory wheel pose, result spotlight ring, neon rim, calm idle wheel. No readable text, no numbers baked into the wheel, no logos.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of roulette spin animation frames. Each cell is one centered wheel frame with transparent padding and no cropped edges. Frames should progress: idle wheel, touch press squash, spin start blur, fast spin blur 1, fast spin blur 2, fast spin blur 3, medium spin blur, slow spin frame, pointer bounce frame 1, pointer bounce frame 2, selected segment glow start, selected segment glow peak, result sparkle start, result sparkle peak, final stopped pose, idle after result. No text, no numbers, no UI labels. Keep center and segment boundaries clean so app-rendered participant numbers can sit on top.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of roulette overlay effects. Each cell contains one isolated effect with 180-240px transparent padding. Include: circular spin trail frame 1, circular spin trail frame 2, circular spin trail frame 3, pointer tap sparkle, selected wedge halo, wheel stop flash, radial speed burst, random selection beam, rim light sweep, small confetti ring, final result burst, safe idle glow, suspense pulse, center button shine, edge sparkle, post-result settling sparkles. No text, no numbers, no background scene.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-2. 악어 덥석

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of an original cute crocodile snap monster for a party mini-game. It must not resemble any existing commercial crocodile toy. Each cell contains one isolated sprite with 180-240px transparent padding. Include: open mouth head, half-closed mouth, closed mouth snap pose, upper jaw, lower jaw, individual tooth button, pressed tooth, danger tooth glow, safe tooth sparkle, eye pair, cheek blush, mouth hinge, happy idle face, surprised face, compact crocodile icon, calm open-mouth pose. Friendly cartoon style, no horror, no blood, no scary realism, no text.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of crocodile snap animation frames. Each cell is one centered full crocodile head pose with transparent padding. Frames: open mouth idle, tooth tap anticipation, safe tooth pressed frame, safe sparkle frame, mouth wobble frame 1, mouth wobble frame 2, danger tooth glow, eyes widen, jaw starts closing, half snap, closed snap impact, snap bounce, danger cloud peak, closed mouth settle, open mouth reset, idle open mouth. No text, no numbers, no horror, no blood. Keep tooth area clear enough for app hit zones.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of crocodile game overlay effects. Each cell contains one isolated effect with generous transparent padding. Include: tooth tap ripple, safe mint sparkle, tiny tooth press shine, danger tooth warning pulse, snap cloud frame 1, snap cloud frame 2, snap cloud frame 3, jaw impact lines, friendly surprise burst, small star pop, mouth close shadow, reset sparkle, selected tooth halo, danger flash, result beam, calm idle glow. No text, no numbers, no background.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-3. 술통 몬스터

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of an original fantasy party barrel monster object. It should look like a toy party crate or magical barrel, not a real alcohol barrel and not a commercial toy replica. Each cell contains one isolated sprite with 180-240px transparent padding. Include: closed barrel crate, barrel with ten visible slot holes, open lid, closed lid, empty slot hole, safe slot glow, danger slot glow, toy dagger side view, toy dagger inserted left angle, toy dagger inserted right angle, toy dagger inserted front angle, cute monster head, monster arms, monster popping out, compact barrel icon, calm idle barrel. No alcohol labels, no brand, no readable text.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of barrel monster action animation frames. Each cell contains one centered barrel or monster frame with transparent padding. Frames: idle barrel, slot hover glow, dagger approaching slot, dagger inserted safe frame, safe sparkle, barrel tiny wobble 1, barrel tiny wobble 2, danger slot glow, barrel shake 1, barrel shake 2, lid popping open, monster emerging frame 1, monster emerging frame 2, monster full pop, confetti burst, settle pose. No text, no numbers, no realistic weapon, no alcohol branding.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of barrel monster overlay effects. Each cell contains one isolated effect with 180-240px transparent padding. Include: slot tap ripple, safe slot mint glow, inserted dagger sparkle, danger slot coral pulse, barrel shake lines, lid pop burst, monster pop cloud, harmless star explosion, confetti pop, tiny smoke puff, selected slot halo, result beam, reset sparkle, edge flash, suspense pulse ring, final celebration sparkle. No text, no numbers, no alcohol, no realistic blade violence.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-4. 폭탄 돌리기

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of a cute party timer bomb object for a mobile game. It must feel like a playful hot-potato party timer, not a realistic weapon. Each cell contains one isolated sprite with 180-240px transparent padding. Include: idle round party timer, ticking timer, warning timer glow, fast warning timer, timer dial close-up, fuse sparkle, pass motion variant, harmless confetti pop, smoke puff, cracked-after-pop cute timer, reset timer, compact timer icon, vibration lines, countdown glow, danger but friendly timer, calm idle icon. No text, no numbers, no realistic explosive details.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of party timer bomb pass animation frames. Each cell contains one centered timer object with transparent padding. Frames: idle timer, tap squash, pass stretch left, pass stretch right, settle after pass, slow pulse, medium pulse, fast pulse, warning shake frame 1, warning shake frame 2, warning shake frame 3, final anticipation, harmless pop start, confetti pop peak, smoke settle, reset idle. No text, no numbers, no realistic explosion, no violence.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of bomb pass overlay effects for a safe party game. Each cell contains one isolated effect with transparent padding. Include: tap ring, pass streak left, pass streak right, ticking pulse ring, warning coral ring, fast yellow ring, vibration lines, timer shine, harmless pop cloud, confetti burst, smoke puff, screen shake accent, danger flash, selected holder halo, result beam, calm idle glow. No text, no numbers, no realistic explosion.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-5. 랜덤 미션 카드

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of mission card assets for a casual party penalty mini-game. Each cell contains one isolated card or card object with 180-240px transparent padding. Include: card back, blank card front, card stack, card fan, mystery card with symbol only, pick-one symbol card without text, left-target symbol card without text, right-target symbol card without text, exempt symbol card without text, redraw symbol card without text, rock-paper-scissors symbol card, blank result card, glowing draw card, compact card icon, safe mission scroll, card frame. No readable text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of card draw and flip animation frames. Each cell contains one isolated card animation frame centered with transparent padding. Frames: card stack idle, top card lifts, card moves forward, card tilt left, card tilt right, flip 25 percent, flip 50 percent edge, flip 75 percent, card front reveal, reveal glow start, reveal glow peak, card bounce settle, redraw spin frame, exempt sparkle frame, selection prompt glow, final card result pose. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of mission card overlay effects. Each cell contains one isolated effect with generous transparent padding. Include: card draw sparkle, flip trail, card reveal shine, mystery pulse, redraw swirl, exempt mint glow, pick target spotlight, rock-paper-scissors burst without hand text, card result beam, safe sparkle, danger pulse, card shadow patch, selected card halo, small confetti, final pop, idle glow. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-6. 반응속도 터치

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of reaction touch game assets. Each cell contains one isolated sprite with 180-240px transparent padding. Include: large blank touch pad idle, pressed touch pad, disabled touch pad, waiting status symbol without text, ready burst symbol without text, early tap warning icon, late tap icon, success tap ring, missed tap icon, tap finger icon, speed meter without numbers, pulse circle, timer spark, compact reaction icon, participant pad glow, calm idle pad. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of reaction touch animation frames. Each cell contains one isolated touch pad or status frame with transparent padding. Frames: waiting pad idle, waiting pulse frame 1, waiting pulse frame 2, sudden ready flash frame, ready flash peak, tap press frame, tap bounce frame, success tap sparkle, early tap warning frame, mistake flash frame, late tap dim frame, all pads active frame, final slow participant spotlight, result warning beam, reset fade, idle pad. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of reaction game overlay effects. Each cell contains one isolated effect with 180-240px transparent padding. Include: waiting shimmer, sudden ready flash, tap ripple, correct tap mint burst, early tap coral flash, late tap dim cloud, speed line burst, participant spotlight, disabled overlay, quick pulse ring, countdown anticipation glow without numbers, result beam, screen flash, pad hover glow, reset sparkle, final pop. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-7. 왕 뽑기

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of king draw assets for a casual party penalty game. Each cell contains one isolated object centered with 180-240px transparent padding. Include: cute crown, glowing crown, crown on cushion, mystery crown card, blank command card, royal sparkle, king spotlight object, crown badge, pointing hand icon, random selection dice without numbers, duel icon without weapons, winner halo, crown confetti, compact crown icon, command card stack, calm idle crown. No readable text, no numbers, no brand.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of crown draw animation frames. Each cell contains one isolated crown or command card frame with transparent padding. Frames: crown idle, crown hidden glow, crown rises frame 1, crown rises frame 2, crown bounce, crown shine, king spotlight start, king spotlight peak, command cards appear, command card fan, command card selected, random target beam, duel challenge icon flash, result crown burst, confetti settle, idle crown after reveal. No text, no numbers, no weapons.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of king draw overlay effects. Each cell contains one isolated effect with generous transparent padding. Include: crown rays, royal sparkle cluster, king spotlight, command card glow, selected command halo, target selection beam, duel sparkle, random swirl, crown pop burst, confetti crown burst, participant halo, safe glow, result beam, reset sparkle, idle crown aura, final celebration flash. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-8. 밸런스 소수결

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of balance minority choice game assets. Each cell contains one isolated sprite with 180-240px transparent padding. Include: two-choice scale without letters, split decision token, left blank choice token, right blank choice token, minority spotlight token, tie sparkle token, group token cluster, random selector beam object, neon balance scale, voting chip, selected chip, unselected chip, compact balance icon, split path arrows without text, reveal badge blank, calm idle scale. No readable text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of balance minority reveal animation frames. Each cell contains one isolated choice token or balance object frame with transparent padding. Frames: choice tokens idle, left token hover, right token hover, selected token press, selection stored sparkle, all choices locked, balance scale wiggle left, balance scale wiggle right, minority group glow start, minority group glow peak, tie reveal sparkle, random selection sweep, selected participant halo, result beam, confetti settle, reset idle. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of balance choice overlay effects. Each cell contains one isolated effect with 180-240px transparent padding. Include: selected choice glow, locked choice sparkle, minority reveal spotlight, tie reveal flash, random target beam, scale wobble lines, left choice halo, right choice halo, group pulse, result beam, safe mint sparkle, danger coral pulse, yellow selection ring, reset shimmer, small confetti, idle aura. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-9. 진실 혹은 벌칙

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of truth-or-penalty question game assets. Each cell contains one isolated sprite with 180-240px transparent padding. Include: blank question card, gentle question bubble without text, choice card pair without text, mild intensity cute leaf icon, normal intensity sparkle icon, spicy intensity cute flame icon, refusal symbol without text, truth spotlight object, penalty spotlight object, safe mission scroll, mystery question symbol, blank answer card, compact question icon, talking bubble, decision coin without letters, calm idle question card. Keep it friendly, non-explicit, no uncomfortable or adult imagery, no text.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of truth-or-penalty card animation frames. Each cell contains one isolated question card or choice frame with transparent padding. Frames: current player spotlight idle, choice cards appear, truth card hover, penalty card hover, truth selected press, penalty selected press, question card lifts, question reveal glow start, question reveal glow peak, answer waiting pulse, refusal warning pulse, penalty choice coral pulse, safe response sparkle, result beam, card settle, reset idle. No text, no letters, no numbers, no adult imagery.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of truth-or-penalty overlay effects. Each cell contains one isolated effect with generous transparent padding. Include: question reveal glow, truth mint pulse, penalty coral pulse, answer waiting shimmer, refusal warning flash, intensity sparkle mild, intensity sparkle normal, intensity sparkle spicy, current player spotlight, choice hover halo, card shine, mystery shimmer, result beam, reset sparkle, safe glow, final pop. No text, no letters, no numbers, no explicit imagery.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 5-10. 손가락 접기

#### Object State Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of finger-fold game assets. Each cell contains one isolated sprite with 180-240px transparent padding. Include: stylized neutral hand with five fingers, four fingers, three fingers, two fingers, one finger, closed fist, blank question card, finger counter token, tap hand icon, safe fold sparkle object, warning fold glow object, compact hand icon, next question arrow without text, blank participant token, progress ring, calm idle hand. No readable text, no numbers, no realistic skin detail, use inclusive stylized neutral hand colors.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Animation Frame Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of finger-fold animation frames. Each cell contains one isolated hand or question card frame with transparent padding. Frames: five-finger idle, question card appears, participant tap frame, finger folds from five to four, fold sparkle, four-finger idle, finger folds to three, three-finger idle, finger folds to two, two-finger idle, finger folds to one, one-finger warning pulse, final fold to fist, zero reached result burst, result beam, reset five-finger idle. No text, no numbers, no realistic skin, no unpleasant imagery.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

#### Overlay FX Sheet

```text
Create a 4096x4096 transparent PNG 4x4 sprite sheet of finger-fold overlay effects. Each cell contains one isolated effect with generous transparent padding. Include: question card glow, participant tap ripple, finger fold pop sparkle, safe fold mint sparkle, low-count warning coral pulse, zero-count result beam, progress ring flash, next question shimmer, selected participant halo, hand tap shine, reset sparkle, small confetti, calm idle aura, danger pulse, final pop, result spotlight. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

## 6. Screen Background Prompts

### 6-1. Main Background

```text
Create a portrait 1440x2560 mobile game background for a bright casual Korean party penalty mini-game app. Dark navy base, high contrast, subtle neon confetti near edges, soft abstract party lights, no people, no alcohol bottles, no readable text, no UI buttons. Leave the center 70 percent visually calm for large Korean UI text and participant numbers. Premium polished mobile game quality, coral pink, mint teal, lemon yellow accents.
```

### 6-2. Game Intro Background

```text
Create a portrait 1440x2560 mobile game intro background. Dark clean party arcade atmosphere, soft spotlight from top center, abstract confetti at edges, no characters blocking center, no readable text, no alcohol, no brand. Keep central area calm and high contrast for large white Korean title text. Premium casual mobile game quality.
```

### 6-3. Gameplay Stage Background

```text
Create a portrait 1440x2560 gameplay background for a mobile party mini-game. Dark navy base with subtle radial stage lighting, faint neon rings, tiny confetti near edges, and a calm central action zone. No text, no characters, no alcohol bottles, no brand. The lower 55 percent should support bright game objects without visual clutter, and the top 35 percent should stay readable for current turn text.
```

### 6-4. Result Background

```text
Create a portrait 1440x2560 result screen background for a mobile party penalty game. Dark navy base with a strong central spotlight, coral and yellow celebration glow around edges, subtle confetti, no text, no people, no alcohol. Center must stay clear for a very large participant number. Premium casual game finish screen mood, energetic but readable.
```

### 6-5. Ad Break Rest Background

```text
Create a portrait 1440x2560 rest break background for a mobile party game ad break screen. Friendly calm party pause mood, dark navy base, soft mint and yellow glow, small confetti resting at edges, no text, no alcohol, no people, no brand. Center should be calm for Korean rest message and button.
```

### 6-6. Settings Background

```text
Create a portrait 1440x2560 settings screen background for a cute neon party game. Dark navy base, subtle geometric party shapes, low visual noise, no text, no people, no alcohol, no brand. Keep list areas readable and calm, with faint coral, mint, and yellow accents at edges.
```

## 7. Store And Marketing Prompts

### 7-1. App Icon

```text
Create one centered app icon mascot for a Korean party penalty mini-game app. A cute round neon monster host holding a small roulette pointer and a mission card, smiling playfully, friendly and safe, no alcohol focus. The mascot should feel like a party game referee, not a drinking mascot. Transparent background, single isolated object, 2048x2048, at least 220px transparent padding, no text, no logo, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

### 7-2. Store Hero Image

```text
Create a 2796x1290 App Store and Play Store hero image for a Korean mobile party penalty mini-game app. Show a cute neon mascot host, roulette wheel, crocodile snap monster, barrel monster, party timer, mission card, crown, balance token, and hand icon arranged with strong spacing. Dark navy party background, coral pink, mint teal, lemon yellow accents. No readable text, no phone UI mockup unless blank, no alcohol bottles, no forced drinking cue. Bright safe party atmosphere, premium launch-quality casual mobile game art.
```

### 7-3. Marketing Object Collage

```text
Create a 4096x4096 transparent PNG feature collage sheet containing isolated game objects for marketing composition. Arrange objects in a loose 4x4 grid with very large transparent spacing so each item can be cut out separately. Objects: mascot, roulette, crocodile snap monster, barrel monster, party timer bomb, mission card, crown, balance scale, question card, hand icon, confetti burst, settings gear, result spotlight, participant token, sparkle ring, safety shield. No text, no numbers, no overlapping, no cropped edges, no alcohol.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, readable at 64px and polished at 512px, App Store quality, transparent PNG, isolated sprite, generous transparent padding.
```

## 8. Acceptance Checklist

Before accepting any generated image:

- Transparent assets have real alpha transparency.
- No gray checkerboard is baked into the image.
- Every sprite has transparent padding on all sides.
- No sprite, glow, particle, or shadow crosses its cell boundary.
- No text, letters, random numbers, watermark, or logo appears inside art.
- Objects are readable at 64x64 and polished at 512x512.
- Game objects do not resemble copyrighted characters or commercial toys.
- The barrel does not look like real alcohol branding.
- The bomb reads as a toy party timer, not a realistic weapon.
- Truth/question assets are friendly and non-explicit.
- Effects do not obscure the current turn or result number.
- Touch-critical games have effects that can be rendered with `pointerEvents="none"`.
- Keep original sprite sheets as source files, then export sliced trimmed PNGs.

## 9. Implementation Mapping Notes

- `roulette`: use wheel frames for press/spin/stop; overlay selected segment glow under app-rendered participant labels.
- `crocodile`: use open/closing/closed frames; position invisible tooth hit zones over generated tooth art.
- `barrel-monster`: use slot state sprites or overlay slots; keep dagger insertion frames aligned to slot hit zones.
- `bomb-pass`: use timer object frames; increase pulse/warning frame speed as remaining passes decrease.
- `mission-card`: render Korean mission text in app, not in image; use blank card front/back and flip frames.
- `reaction`: render `아직!` and `지금!` in app; use ready flash and tap pad FX behind text.
- `king`: render king number in app; use crown, spotlight, command-card blank art.
- `balance`: render A/B option text in app; use blank choice panels and reveal FX.
- `truth`: render question text in app; use blank question cards and intensity icons only.
- `finger`: render question and counts in app; use hand count states and fold pop FX.
- `result`: render `벌칙 대상` and participant number in app above all FX layers.

