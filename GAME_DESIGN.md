# Divine Garden Sanctuary - Game Design Document

## Game Concept

A relaxing life simulation game inspired by **神の庭付き楠木邸** and **どうぶつの森** (Animal Crossing). Players manage a sacred garden sanctuary where various gods and spirits visit. Build relationships with divine beings, collect spiritual items, decorate your sanctuary, and enjoy a peaceful daily routine in a world of gentle Japanese folklore.

## Core Pillars

1. **Peaceful Daily Routine**: Relaxing activities with no time pressure
2. **Divine Encounters**: Meet and befriend various gods and spirits
3. **Collection & Discovery**: Catch creatures, find artifacts, complete collections
4. **Creative Expression**: Freely decorate and customize your sanctuary
5. **Character Relationships**: Deep bonds with visiting deities

## Core Gameplay Loop

```
Wake Up → Daily Activities (fish, forage, collect) → Meet Visiting Gods →
Complete Requests → Decorate Garden → Shop for Items → Donate to Museum →
Build Relationships → Sleep → (New Day)
```

## Game Systems

### 1. Time System

**Real-Time or Accelerated Time**
- Day/Night cycle (6:00 AM - 11:59 PM active play, midnight auto-save)
- 4 Seasons: Spring, Summer, Autumn, Winter (each 7-14 real days)
- Weather system: Sunny, Cloudy, Rain, Snow
- Special events on certain dates

**Time-Based Mechanics:**
- Different gods visit at different times
- Creatures appear at specific times/seasons
- Shops open/close at set hours
- Plants grow over time
- Special events on weekends/holidays

### 2. Collection Activities

#### Spirit Fishing (霊魚釣り)
- **Divine Pond**: Catch spirit fish of various rarities
- **Tools**: Bamboo fishing rod (upgradeable)
- **Fish Types**:
  - Koi spirits (common)
  - Golden carp (uncommon)
  - Dragon fish (rare)
  - Phoenix fish (legendary)
- **Mechanics**: AC-style timing minigame
- **Rewards**: Sell to shops, donate to museum, gift to gods

#### Divine Bug Catching (神虫採集)
- **Garden & Forest**: Catch spiritual butterflies, fireflies, beetles
- **Tools**: Spirit net (upgradeable)
- **Bug Types**:
  - Moonlight butterflies (night only)
  - Sacred beetles (summer)
  - Firefly spirits (rainy nights)
  - Phoenix butterflies (rare, all seasons)
- **Mechanics**: Approach slowly, swing net
- **Rewards**: Museum, gifts, crafting materials

#### Foraging & Gathering (採集)
- **Flowers**: Pick seasonal flowers for offerings
- **Herbs**: Gather spiritual herbs for crafting
- **Fruit Trees**: Shake trees for divine fruits
- **Fossils/Artifacts**: Dig up ancient relics
- **Stones**: Gather sacred stones and crystals

### 3. Garden Decoration System

**Free-Form Placement**
- Place furniture, decorations, paths anywhere in garden
- Grid-based or free rotation
- Indoor decoration for your house
- Outdoor theming (Japanese, modern, mystical, natural)

**Item Categories:**
- **Furniture**: Benches, tables, lanterns, statues
- **Nature**: Trees, flowers, rocks, ponds
- **Sacred Objects**: Torii gates, shrines, offering plates
- **Paths**: Stone, dirt, wooden, mystical glow
- **Fencing**: Bamboo, stone walls, hedges
- **Lighting**: Lanterns, torches, spirit lights
- **Seasonal**: Cherry blossoms, autumn leaves, snow decorations

**Customization:**
- Patterns for paths and furniture
- Color variations
- DIY crafting for unique items

### 4. Character System - Visiting Gods

**God Personalities**
Each god has:
- **Personality Type**: Gentle, Playful, Wise, Mischievous, Shy, Noble
- **Favorite Items**: Specific offerings, furniture, fish/bugs
- **Schedule**: Visit certain days/times
- **Friendship Level**: 0-100 (Hearts: 1-5)

**Interaction System:**
- **Daily Dialogue**: Multiple conversations per day
- **Requests/Quests**: "Can you catch me a X?" "I'd love to see a Y in your garden"
- **Gifts**: Give items to increase friendship
- **Letters**: Receive letters from gods who visited
- **Photos**: At max friendship, receive god's portrait

**Example Gods:**
1. **Shirogane (白銀)** - Mountain God (White Wolf)
   - Personality: Gentle, Wise
   - Loves: Dango, mochi, stargazing at night
   - Schedule: Evening visits, more frequent in winter

2. **Mizuki (瑞希)** - River Goddess (Kappa-like)
   - Personality: Playful, Mischievous
   - Loves: Cucumbers, fishing contests, rain
   - Schedule: Morning visits near pond, summer

3. **Hanabi (華火)** - Sky Spirit (Bird)
   - Personality: Shy, Artistic
   - Loves: Flowers, butterflies, music
   - Schedule: Afternoon visits, spring

4. **Kuro (玄)** - Forest Elder (Deer)
   - Personality: Noble, Mysterious
   - Loves: Ancient artifacts, meditation, autumn
   - Schedule: Late afternoon, autumn frequent

5. **Chibi Spirits (ちび精霊)** - Small Creatures
   - Personality: Varies
   - Loves: Varies
   - Schedule: Random, multiple can visit

### 5. Museum System (神殿 - Sacred Temple)

**Collection Categories:**
- **Fish**: All spirit fish species
- **Bugs**: All divine insects
- **Fossils**: Ancient divine artifacts and bones
- **Art**: Paintings and sculptures (some may be fake!)
- **Gods**: Album of all discovered gods with info

**Museum Features:**
- Beautiful display rooms for each category
- Detailed descriptions and lore for each item
- Completion rewards (special furniture, titles)
- Curator NPC who gives fun facts

### 6. Shop & Economy

**Traveling Merchant (行商)**
- Visits 2-3 times per week
- Sells: Furniture, seeds, tools, rare items
- Rotating inventory
- Special items each season

**Crafting Shop**
- Always available
- Sell caught items for coins
- Buy crafting materials
- Upgrade tools

**Currency:**
- **Coins (銭)**: Main currency from selling items
- **Divine Bells (神鈴)**: Premium currency from god gifts/achievements

**Tool Upgrades:**
- Fishing Rod: Wooden → Bamboo → Spirit → Divine
- Net: Basic → Swift → Spirit → Mystic
- Shovel: Flimsy → Iron → Golden
- Watering Can: Basic → Copper → Silver → Gold
- Axe: Stone → Iron → Golden

### 7. Crafting & DIY System

**DIY Recipes:**
- Learn recipes from:
  - Gods (as gifts)
  - Message bottles (find randomly)
  - Seasonal events
  - Achievement rewards

**Craftable Items:**
- Furniture and decorations
- Tools
- Offerings for gods
- Garden improvements
- Clothing/accessories (for player character)

**Materials:**
- Wood (from trees)
- Stone (from rocks)
- Clay (from ground)
- Flowers and herbs
- Fish/bug parts
- Divine essences (from god visits)

### 8. Quest & Request System

**Daily Tasks:**
- "Catch 3 fish today"
- "Water 5 flowers"
- "Talk to a visiting god"
- Rewards: Coins, materials, DIY recipes

**God Requests:**
- Personal quests from specific gods
- "I want to see cherry blossoms in your garden"
- "Can you catch a golden carp for me?"
- "Please craft a stone lantern"
- Rewards: Friendship increase, special items, letters

**Bulletin Board:**
- Weekly goals
- Community events
- Special visitors announcements

### 9. Player Customization

**Character:**
- Gender options
- Face, hair, eyes
- Skin tone
- Clothing (tops, bottoms, dresses, accessories)
- Earn new clothes from shops and events

**House:**
- Upgrade size (start small, expand to 6 rooms)
- Interior decoration
- Exterior customization
- Roof, walls, door colors

### 10. Seasonal Events

**Spring:**
- Cherry Blossom Festival (catch sakura petals, special DIY)
- Spring Equinox (special god visits)

**Summer:**
- Firefly Night (catch special fireflies)
- Summer Solstice Festival
- Fireworks shows

**Autumn:**
- Harvest Moon Festival
- Leaf Collection Event
- Autumn Equinox

**Winter:**
- Snow Festival
- New Year's Shrine Visit
- Winter Solstice

**Special Days:**
- Specific god birthdays
- Player birthday (surprise party from gods)
- Monthly full moon events

## Progression Systems

### Player Progression
- **Levels**: Unlock new areas, tools, DIY recipes
- **Achievements**: 100+ achievements for various tasks
- **Collection Completion**: Museum donations
- **Garden Rating**: Based on decoration quality
- **Relationships**: Max friendship with all gods

### Unlocks
- **Week 1**: Basic tools, small garden, 2-3 gods
- **Month 1**: Tool upgrades, museum unlocked, 5-7 gods
- **Month 2**: House expansion, more garden space, 10+ gods
- **Month 3+**: Golden tools, rare gods, all features unlocked

## UI/UX Design

### Main Screen
- **Top HUD**: Time, date, weather, coins
- **Garden View**: Isometric or top-down camera
- **Bottom Menu**:
  - Inventory
  - Map
  - Collection Book
  - Relationships
  - Settings

### Art Style
- **Cute Japanese Aesthetic**: Soft colors, chibi characters
- **Nature Themes**: Lots of greens, warm earth tones
- **Seasonal Palettes**: Cherry pink (spring), bright blue (summer), orange/red (autumn), white/blue (winter)
- **UI**: Traditional Japanese patterns, rounded corners, calligraphy fonts

### Audio
- **BGM**: Peaceful traditional Japanese instruments
  - Koto, shakuhachi, taiko drums
  - Dynamic music (changes with time/season/weather)
- **SFX**:
  - Nature sounds (birds, wind, water)
  - Gentle chimes for interactions
  - Cute sounds for catching/collecting
- **Voice**: Optional text-to-speech or "Animalese" style voices

## Technical Features

### Save System
- Auto-save when sleeping
- Manual save option
- Cloud save support (optional)

### Social Features (Optional)
- Visit friends' gardens
- Trade items
- Send letters/gifts
- Share garden designs

### Accessibility
- Text size options
- Colorblind modes
- Rebindable controls
- Tutorial system

## Monetization

**Free-to-Play with Optional IAP:**
- **Base Game**: Completely free, all content accessible
- **Premium Currency**: Divine Bells (can be earned or purchased)
  - Speed up crafting/construction
  - Expand inventory
  - Cosmetic items
- **Season Pass**: Optional, offers exclusive seasonal items
- **No Pay-to-Win**: All gameplay items earnable for free

## Development Roadmap

### Phase 1: Core Prototype (Current)
- [ ] Time system (day/night, seasons)
- [ ] Basic garden with free-form placement
- [ ] Fishing mechanic
- [ ] 2-3 gods with basic dialogue
- [ ] Simple inventory and crafting

### Phase 2: Content Expansion
- [ ] Bug catching mechanic
- [ ] Foraging and gathering
- [ ] Museum system
- [ ] 8-10 gods with full dialogue trees
- [ ] Shop system
- [ ] More DIY recipes

### Phase 3: Depth & Polish
- [ ] Quest system
- [ ] Relationship system (friendship levels, photos)
- [ ] Seasonal events
- [ ] House customization
- [ ] Character customization
- [ ] Achievement system

### Phase 4: Complete Features
- [ ] All planned gods (15-20)
- [ ] Full collection (100+ fish/bugs/fossils)
- [ ] Advanced garden tools
- [ ] Music player system
- [ ] Photo mode

### Phase 5: Launch & Post-Launch
- [ ] Balance testing
- [ ] Bug fixes
- [ ] Localization (EN/JP)
- [ ] Web and mobile builds
- [ ] Seasonal content updates

## Inspirations & References

- **神の庭付き楠木邸**: Divine visitor concept, peaceful sanctuary setting
- **どうぶつの森 (Animal Crossing)**: All core gameplay mechanics
- **牧場物語 (Story of Seasons)**: Daily routine, relationships
- **Stardew Valley**: Crafting, collection, progression
- **Neko Atsume**: Simple charm, collectible characters

---

**Last Updated**: 2026-04-05
