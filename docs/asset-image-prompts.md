# Party Penalty Game Image Prompts

이 문서는 출시용 이미지 에셋 제작을 위한 프롬프트 모음이다. 모든 프롬프트는 앱의 핵심 방향인 "밝고 캐주얼한 파티 벌칙 게임", "번호 참가자 중심", "술 강요 없는 안전한 분위기"를 기준으로 작성했다.

## 공통 제작 규칙

- 기본 포맷: PNG, transparent background, alpha channel, no background color.
- 컷팅 규칙: sprite sheet는 4096x4096, 4x4 grid, 16 cells, each cell 1024x1024.
- 여백: each asset centered in its cell, at least 120px transparent padding on all sides.
- 분리: no overlapping objects, no cropped edges, no shadows crossing cell boundaries.
- 그림자: soft shadow allowed only if fully contained inside the same cell.
- 텍스트: do not generate readable text, letters, Korean, numbers, UI labels, captions, watermarks, or logos inside images. App text will be rendered by React Native.
- 브랜드: no real brand marks, no copyrighted characters, no recognizable commercial toy design.
- 안전: no forced drinking, no alcohol bottle focus, no one-shot cue, no intoxication imagery. If a party cup appears, it must read as generic juice/soda/water.
- 스타일: high-contrast neon party arcade, cute mascot, polished mobile game asset, clean silhouette, readable at small size, rounded but not overly childish.
- 조명: dark app UI friendly, bright rim light, saturated coral/mint/yellow accents.

## 공통 Negative Prompt

Use this negative prompt with every asset prompt:

```text
text, letters, numbers, Korean text, watermark, logo, brand mark, cropped object, cut off edges, overlapping sprites, shared shadows across cells, background scene, white background, gray checkerboard, realistic alcohol bottle, drunk person, forced drinking, one-shot drinking, weapon realism, blood, gore, horror, copyrighted character, commercial toy replica, low resolution, blurry, messy outline, tiny unreadable details
```

## Master Style Prompt

Use this style line at the end of each prompt unless the prompt says otherwise:

```text
Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# 1. App Icon And Brand Assets

## 1-1. App Icon Mascot

```text
Create one centered app icon mascot for a Korean party penalty mini-game app. A cute round neon monster host holding a small roulette pointer and a mission card, smiling playfully, friendly and safe, no alcohol focus. The mascot should feel like a party game referee, not a drinking mascot. Transparent background, single isolated object, 2048x2048, at least 220px transparent padding, no text, no logo, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 1-2. Small Mascot Reaction Set

```text
Create a 4x4 sprite sheet of a cute neon party monster mascot reactions for a mobile party penalty game. Transparent background. Each cell contains exactly one full-body mascot pose, centered with at least 120px transparent padding, no overlap. Poses: idle smile, excited, surprised, pointing left, pointing right, holding card, holding crown, warning gesture, celebrating, dizzy but cute, sleepy, holding timer, jumping, clapping, thumbs up, neutral. No text, no numbers, no alcohol.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# 2. Game Object Sprite Sheets

## 2-1. 운명의 룰렛

```text
Create a 4x4 sprite sheet of original roulette wheel assets for a casual party penalty mini-game. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: full roulette wheel front view, angled roulette wheel, spinning blur wheel, pointer arrow, glowing wheel center, empty segmented wheel, wheel with removable blank color segments, small sparkle burst, stopped wheel with pointer, celebratory wheel, compact wheel icon, wheel base, highlight ring, confetti burst, neon rim, result spotlight. No readable text or numbers on the wheel.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-2. 악어 덥석

```text
Create a 4x4 sprite sheet of an original cute crocodile-like snap monster for a party mini-game. It must not resemble any existing commercial crocodile toy. Transparent background. Each cell contains one separated asset with at least 120px padding. Include: open mouth monster, half-closed mouth, closed mouth snap pose, upper jaw, lower jaw, individual tooth button, safe pressed tooth, danger tooth glow, eye pair, cheek blush, warning sparkle, mouth hinge, happy idle face, surprised face, bite effect cloud, small snap icon. Friendly cartoon style, no horror, no blood, no scary realism, no text.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-3. 술통 몬스터

```text
Create a 4x4 sprite sheet of an original party barrel monster object. It should look like a fantasy party crate or toy barrel, not a real alcohol barrel and not a commercial toy replica. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: closed cute barrel crate, barrel with slot holes, safe slot plug, glowing danger slot, monster popping out, monster head only, surprise burst, slot button, decorative strap, neon rim, closed lid, open lid, cute monster arms, star burst, compact icon, result pop effect. No alcohol labels, no brand, no readable text.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-4. 폭탄 돌리기

```text
Create a 4x4 sprite sheet of a cute party timer bomb object for a mobile game. It should feel like a playful party timer, not a realistic weapon. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: round party timer bomb idle, ticking pose, shaking pose, fuse sparkle, timer dial, warning glow, harmless pop explosion, smoke puff, confetti explosion, passed-to-next arrow icon, hot potato timer variant, cracked timer after pop, countdown glow, small timer icon, vibration lines, result burst. No text, no numbers, no realistic explosive details.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-5. 랜덤 미션 카드

```text
Create a 4x4 sprite sheet of mission card assets for a casual party penalty mini-game. Transparent background. Each cell contains one isolated card or card effect with at least 120px padding. Include: card back, card front blank, flipped card mid-animation, stacked cards, glowing draw card, mystery card with symbol only, pick-one card icon without text, exempt card icon without text, redraw card icon without text, rock-paper-scissors icon card, sparkle frame, card shadow contained inside cell, card fan, card burst, card reveal glow, compact card icon. No readable text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-6. 반응속도 터치

```text
Create a 4x4 sprite sheet of reaction touch game assets. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: glowing touch button blank, pressed button, waiting status symbol, now status burst without text, speed lines, tap finger icon, reaction flash, early tap warning icon, success tap ring, missed tap icon, pulse circle, timer spark, hand tap silhouette, neon ripple, compact reaction icon, result flash. No text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-7. 왕 뽑기

```text
Create a 4x4 sprite sheet of king draw assets for a casual party penalty game. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: cute crown, glowing crown, crown on cushion, mystery crown card, command card blank, royal sparkle, king spotlight, crown selection burst, crown badge, duel icon without weapons, pointing hand icon, random selection dice without numbers, crown confetti, compact crown icon, winner halo, crown pop animation frame. No readable text, no numbers, no brand.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-8. 밸런스 소수결

```text
Create a 4x4 sprite sheet of balance minority choice game assets. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: two-choice scale without letters, split decision token, left choice token blank, right choice token blank, minority spotlight, tie sparkle, group tokens, random selector beam, balance scale neon, voting chip, selected chip, unselected chip, compact balance icon, split path arrows without text, reveal burst, result spotlight. No readable text, no letters, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-9. 진실 혹은 벌칙

```text
Create a 4x4 sprite sheet of truth-or-penalty question game assets. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: question card blank, gentle question bubble without text, choice card pair without text, mild intensity chili-free cute icon, normal intensity sparkle icon, spicy intensity cute flame icon, refusal button symbol without text, truth spotlight, penalty spotlight, safe mission scroll, mystery question mark symbol, card reveal effect, compact question icon, talking bubble, decision coin without letters, result glow. Keep it friendly, non-explicit, no uncomfortable or adult imagery, no text.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 2-10. 손가락 접기

```text
Create a 4x4 sprite sheet of finger-fold game assets. Transparent background. Each cell contains one isolated object with at least 120px padding. Include: cute hand with five fingers, hand with four fingers, hand with three fingers, hand with two fingers, hand with one finger, closed fist, question card blank, finger counter token, tap hand icon, safe fold sparkle, warning fold glow, compact hand icon, next question arrow without text, participant token blank, result burst, progress ring. No readable text, no numbers, no realistic skin detail, use inclusive stylized neutral hand colors.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# 3. UI Effects And Shared Assets

## 3-1. Result Celebration Effects

```text
Create a 4x4 sprite sheet of result celebration effects for a mobile party penalty game. Transparent background. Each cell contains one isolated effect with at least 120px padding. Include: coral spotlight, mint spotlight, yellow spotlight, confetti burst, star burst, ribbon burst, circular glow ring, result podium glow, safe party pop, sparkle cluster, number badge blank, trophy-like party badge, soft radial flash, animated pop frame, neon outline frame, compact result icon. No text, no numbers, no alcohol.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 3-2. Menu And Settings Icons

```text
Create a 4x4 sprite sheet of clean mobile UI icons for a party game. Transparent background. Each cell contains one isolated icon with at least 160px padding, centered and not cropped. Include: settings gear, sound on, sound off, vibration on, vibration off, ad removal ticket, safety notice shield, participant count icon, game list icon, replay icon, home icon, close icon, caution icon, card pack icon, party mode icon, help icon. No text, no numbers, no brand marks.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

## 3-3. Button And Token Decorative Assets

```text
Create a 4x4 sprite sheet of decorative UI tokens for a neon party mobile game. Transparent background. Each cell contains one isolated asset with at least 120px padding. Include: blank participant token, blank round token, blank choice token, glowing border, pressed state glow, disabled token overlay, safe token, danger token, selected token, random token, next token arrow without text, restart token arrow without text, soft shadow patch contained in cell, ring highlight, small confetti corner, divider sparkle. No text, no numbers.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# 4. Full-Screen Backgrounds

Full-screen backgrounds are not for slicing. Use them as static screen backgrounds or marketing images. Generate at 1440x2560 portrait.

## 4-1. Main App Background

```text
Create a portrait 1440x2560 mobile game background for a bright casual party penalty app. Dark navy base, high contrast but not busy, subtle neon confetti, soft abstract table-top party lights, no people, no alcohol bottles, no readable text, no UI buttons. Leave the center 70 percent visually calm for large Korean UI text. Polished App Store quality, dark-mode friendly, coral pink, mint teal, lemon yellow accents.
```

## 4-2. Game Intro Background

```text
Create a portrait 1440x2560 mobile game intro background. Dark clean party arcade atmosphere, subtle spotlight from top center, tiny abstract confetti at edges, no characters blocking center, no readable text, no alcohol, no brand. Keep central area calm and high contrast for large white Korean title text. Polished casual mobile game quality.
```

## 4-3. Result Screen Background

```text
Create a portrait 1440x2560 result screen background for a mobile party penalty game. Dark navy base with a strong central spotlight, coral and yellow celebration glow around edges, subtle confetti, no text, no people, no alcohol. Center must stay clear for very large result number. Premium casual game finish screen mood, energetic but readable.
```

---

# 5. Store Listing And Marketing Images

## 5-1. Store Hero Image

```text
Create a 2796x1290 App Store / Play Store hero image for a Korean mobile party penalty mini-game app. Show the cute neon mascot host, roulette wheel, card, crown, party timer, and playful monster objects arranged with strong spacing. No readable text, no phone UI mockup unless blank, no alcohol bottles, no forced drinking cue. Bright safe party atmosphere, premium casual mobile game art, dark navy background, coral/mint/yellow accents, polished launch-quality composition.
```

## 5-2. Feature Collage With Isolated Objects

```text
Create a 4096x4096 transparent-background feature collage sheet containing isolated game objects for marketing composition. Place objects in a loose 4x4 grid with very large transparent spacing so each item can be cut out separately. Objects: mascot, roulette, crocodile snap monster, barrel monster, party timer bomb, mission card, crown, balance scale, question card, hand icon, confetti burst, settings gear, result spotlight, participant token, sparkle ring, safety shield. No text, no numbers, no overlapping, no cropped edges, no alcohol.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# 6. Slicing Checklist

Before accepting generated images:

- Every object has transparent pixels around all sides.
- No object touches cell borders.
- Drop shadows stay inside their own cell.
- There is no baked text, watermark, or random letters.
- Game objects are visually distinct from real commercial toys.
- Barrel assets do not look like real alcohol branding.
- Bomb assets look like party timers, not realistic weapons.
- Question/truth assets are safe and non-explicit.
- Crocodile and monster assets are cute, not scary.
- Objects remain readable at 64x64 and polished at 512x512.
- Export individual assets as trimmed PNG only after slicing; keep original full sheet as source.
