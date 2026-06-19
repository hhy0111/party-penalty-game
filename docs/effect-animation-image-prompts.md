# Effect Animation Image Prompts

이 문서는 게임 화면 개선 과정에서 추가로 필요한 이펙트/애니메이션 이미지 프롬프트만 분리한 파일이다. 기존 전체 에셋 프롬프트 파일과 중복되지 않도록, 게임 화면에 얹을 효과 리소스만 포함한다.

## 공통 제작 규칙

- 기본 포맷: PNG, transparent background, alpha channel, no background color.
- 컷팅 규칙: 4096x4096 sprite sheet, 4x4 grid, 16 cells, each cell 1024x1024.
- 여백: each effect centered in its cell, at least 180px transparent padding on all sides.
- 분리: one isolated effect per cell, no overlapping effects, no cropped edges.
- 그림자/글로우: all glow, blur, particles, and shadows must stay fully inside the same cell.
- 텍스트: no readable text, letters, Korean, numbers, UI labels, captions, watermarks, or logos.
- 안전: no forced drinking, no alcohol focus, no one-shot cue, no intoxication imagery.
- 스타일: high-contrast neon party arcade, cute casual mobile game FX, readable over dark UI.

## 공통 Negative Prompt

Use this negative prompt with every asset prompt:

```text
text, letters, numbers, Korean text, watermark, logo, brand mark, cropped object, cut off edges, overlapping sprites, shared particles across cells, shared shadows across cells, background scene, white background, gray checkerboard, realistic alcohol bottle, drunk person, forced drinking, one-shot drinking, weapon realism, blood, gore, horror, copyrighted character, commercial toy replica, low resolution, blurry, messy outline, tiny unreadable details
```

## Master Style Prompt

Use this style line at the end of each prompt unless the prompt says otherwise:

```text
Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# 1. Shared Gameplay Motion FX

```text
Create a 4x4 sprite sheet of reusable animated gameplay effects for a mobile party mini-game. Transparent background, alpha channel. Each cell must contain exactly one isolated effect centered in a 1024x1024 cell with at least 180px transparent padding on every side. Keep all glow, blur, particles, and shadows fully inside each cell. Include: expanding neon ring frame 1, expanding neon ring frame 2, expanding neon ring frame 3, compact pulse ring, spiral sweep streak, radial speed burst, small sparkle cluster, medium sparkle cluster, coral flash, mint flash, yellow flash, soft warning pulse, safe success pulse, random selection beam, tap ripple, final pop burst. No text, no numbers, no UI labels, no background scene.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

# 2. Touch Feedback And Press Animation FX

```text
Create a 4x4 sprite sheet of touch feedback animation effects for large mobile game buttons. Transparent background, alpha channel. Each cell is one separate centered effect with at least 180px transparent padding, no overlap, no cropped edges. Include: fingertip tap ripple frame 1, tap ripple frame 2, tap ripple frame 3, pressed glow underlay, safe press sparkle, danger press warning glow, early-tap red flash, correct-tap mint flash, disabled fade overlay, button bounce shadow, touch shockwave, small screen shake lines, success check-shaped sparkle without text, mistake cross-shaped sparkle without text, fast tap streak, cooldown pulse. Effects must be easy to slice as individual PNGs. No letters, no Korean, no numbers, no watermark.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

# 3. Game-Specific Overlay FX Pack

```text
Create a 4x4 transparent PNG sprite sheet of game-specific overlay effects for a Korean party penalty mini-game. Each cell must be a separate isolated effect, centered, with at least 180px transparent padding and no shared particles across cells. Include: roulette spin arc streak, roulette stop spotlight, crocodile snap cloud, crocodile safe tooth sparkle, barrel monster pop burst, barrel safe slot glow, party timer shake lines, harmless confetti pop explosion, mission card flip trail, card reveal shine, reaction "now" flash without text, crown selection rays, balance minority reveal spotlight, truth question reveal glow, finger fold pop sparkle, penalty target result beam. No text, no letters, no numbers, no alcohol, no realistic weapon or explosion.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

# 4. Penalty Reveal Animation Sequence

```text
Create a 4x4 sprite sheet for a penalty target reveal animation in a safe party game app. Transparent background. The 16 cells should read as a frame sequence from quiet anticipation to final reveal, but each cell must remain individually sliceable with at least 180px transparent padding. Frames: dim circular glow, small center sparkle, growing ring, faster ring, spotlight starts, confetti appears, coral burst, mint burst, yellow burst, screen-shake accent lines, result beam, star cluster, ribbon pop, final spotlight, settling sparkle, idle celebration glow. No readable text, no numbers, no people, no alcohol, no forced drinking cue.

Style: premium casual mobile party game asset, cute neon arcade look, dark-mode friendly contrast, coral pink, mint teal, lemon yellow accents, glossy soft 3D illustration, clean silhouette, vector-like readability, polished App Store quality, transparent PNG, isolated object, generous transparent padding.
```

---

# Slicing Checklist

- Every effect has transparent pixels around all sides.
- No effect touches cell borders.
- No particle, glow, blur, or shadow crosses into another cell.
- There is no baked text, watermark, logo, random letters, or random numbers.
- Effects remain readable over the app's dark navy UI.
- Export individual assets as trimmed PNG only after slicing; keep the original full sheet as source.
