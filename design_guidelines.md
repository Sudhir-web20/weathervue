# Weather App Design Guidelines

## Design Approach
**Reference-Based with Custom Visual System**: Drawing inspiration from modern weather apps (Weather.com, Apple Weather) combined with Indian-inspired aesthetics and glass-morphism design trends.

## Core Design Principles
1. **Atmospheric Immersion**: Dynamic backgrounds that reflect real-time weather conditions
2. **Glass-morphism First**: Translucent cards with backdrop blur create depth and modern feel
3. **Cultural Vibrancy**: Indian-inspired color palette brings warmth and energy
4. **Information Clarity**: Large, scannable typography ensures instant weather comprehension

---

## Typography System

**Primary Font**: Inter or Poppins (Google Fonts)
- Hero Temperature: 5xl to 7xl (72-96px), font-bold
- Weather Condition: 2xl (24px), font-medium
- Section Headers: xl (20px), font-semibold
- Data Labels: sm (14px), font-medium, uppercase tracking
- Body Text: base (16px), font-normal

**Hierarchy**: Temperature dominates, condition text secondary, detailed metrics tertiary

---

## Layout & Spacing System

**Spacing Units**: Tailwind units of 3, 4, 6, 8, 12, 16, 20
- Card padding: p-6 to p-8
- Section gaps: gap-6
- Component margins: mb-8 to mb-12
- Icon-text spacing: gap-3

**Container Strategy**:
- Max-width: max-w-6xl centered
- Mobile: px-4, Tablet: px-6, Desktop: px-8
- Cards use rounded-2xl to rounded-3xl

**Grid System**:
- Desktop: 3-4 column grid for weather details
- Tablet: 2 column
- Mobile: Single column stack

---

## Color & Visual Treatment

**Light Mode Palette**:
- Sky Blues: #0EA5E9, #0284C7, #38BDF8
- Sunny Oranges: #F97316, #FB923C, #FDBA74
- Neutrals: #FFFFFF, #F8FAFC, #E2E8F0
- Text: #1E293B, #475569

**Dark Mode Palette**:
- Deep Blues: #0C4A6E, #075985
- Warm Oranges: #C2410C, #EA580C
- Neutrals: #0F172A, #1E293B, #334155
- Text: #F1F5F9, #CBD5E1

**Dynamic Gradients** (background based on weather):
- Clear: Sky blue (#0EA5E9) → Light blue (#38BDF8)
- Cloudy: Gray (#64748B) → Light gray (#94A3B8)
- Rain: Dark blue (#1E40AF) → Slate (#475569)
- Sunny: Orange (#F97316) → Yellow (#FCD34D)
- Night: Deep purple (#4C1D95) → Dark blue (#1E3A8A)

**Glass-morphism Treatment**:
- Background: backdrop-blur-lg with bg-white/20 (light) or bg-slate-900/30 (dark)
- Borders: border border-white/30
- Shadows: shadow-2xl with subtle glow effect
- Transparency: All cards maintain 20-30% transparency

---

## Component Library

### Search Bar
- Prominent position at top with backdrop blur
- Large input field (h-14) with search icon
- Autocomplete dropdown with glass effect
- Country flag (24x24px) displayed next to city name in results

### Weather Card (Primary)
- Hero section with current temperature centered
- Weather condition text with corresponding icon (48px)
- Waving country flag animation (32x32px) next to city name
- Gradient background matching current weather
- Glass card overlay for readability

### Details Grid
- 4-card grid displaying: Humidity, Wind Speed, Feels Like, Visibility
- Each card: Icon (top), Value (large), Label (small, muted)
- Consistent glass-morphism styling

### Theme Toggle
- Sun/Moon icon toggle switch (top-right corner)
- Smooth transition between modes (300ms)
- Persistent preference via localStorage

### Country Flag Animation
- CSS keyframe waving motion
- Subtle 3D transform effect
- Continuous loop, 3-second duration
- Positioned inline with city name

---

## Animations & Interactions

**Transitions**: 300ms ease-in-out for all state changes
**Weather Changes**: Fade transition (500ms) when switching cities
**Card Hover**: Subtle scale (1.02) with increased shadow
**Flag Wave**: Continuous CSS animation with perspective transform
**Theme Switch**: Cross-fade between color schemes
**Loading States**: Skeleton screens with shimmer effect

**No Scroll Animations**: Keep interactions simple and performant

---

## Responsive Breakpoints

**Mobile** (< 768px):
- Single column layout
- Stacked weather details (2 per row)
- Full-width search bar
- Larger touch targets (min 44px)

**Tablet** (768px - 1024px):
- 2-column detail grid
- Increased card padding

**Desktop** (> 1024px):
- 4-column detail grid
- Max container width enforced
- Generous spacing throughout

---

## Images

**No hero images required** - Dynamic gradient backgrounds provide the visual impact
**Weather Icons**: Use animated Lottie weather icons or Heroicons for conditions
**Flag Images**: Country flags from CDN (flagcdn.com) sized 32x32px with wave animation

---

## Accessibility

- Minimum contrast ratio 4.5:1 maintained in both themes
- Focus states: 3px outline with theme-appropriate color
- ARIA labels for all interactive elements
- Keyboard navigation fully supported
- Screen reader announcements for weather updates
- Large touch targets (minimum 44px) for mobile