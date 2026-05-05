#!/usr/bin/env python3
"""
Transform collectibles.json from Phase 3 format to TypeScript schema format.
"""

import json
import sys
from pathlib import Path

def map_time_of_day(time_of_day):
    """Map timeOfDay string to timeStart/timeEnd hours."""
    mapping = {
        "any": (0, 23),
        "day": (6, 18),
        "night": (19, 5),
        "morning": (6, 11),
        "afternoon": (12, 17),
        "evening": (18, 23),
        "dawn": (5, 7),
        "dusk": (17, 19)
    }
    return mapping.get(time_of_day, (0, 23))

def map_rarity(rarity):
    """Map Phase 3 rarity to TypeScript Rarity enum."""
    # mythical → legendary (TypeScript only has up to legendary)
    if rarity == "mythical":
        return "legendary"
    return rarity

def map_season(season_list):
    """Map season strings to TypeScript Season enum values."""
    season_map = {
        "spring": "spring",
        "summer": "summer",
        "autumn": "autumn",
        "fall": "autumn",  # Normalize fall → autumn
        "winter": "winter"
    }
    return [season_map.get(s.lower(), s) for s in season_list]

def map_weather(weather_list):
    """Map weather strings to TypeScript Weather enum values."""
    weather_map = {
        "any": None,  # any means no restriction
        "clear": "clear",
        "rain": "rain",
        "snow": "snow",
        "storm": "storm",
        "cloudy": "cloudy"
    }

    # Filter out "any" and return None if only "any" was specified
    filtered = [weather_map.get(w.lower()) for w in weather_list if w.lower() != "any"]
    filtered = [w for w in filtered if w is not None]
    return filtered if filtered else None

def calculate_spawn_chance(rarity):
    """Calculate spawn chance from rarity."""
    spawn_chances = {
        "common": 0.5,
        "uncommon": 0.3,
        "rare": 0.15,
        "legendary": 0.05,
        "mythical": 0.01  # In case any slip through
    }
    return spawn_chances.get(rarity, 0.5)

def transform_collectible(item):
    """Transform a single collectible item from Phase 3 to TypeScript format."""

    # Handle availability object or flat fields
    availability = item.get("availability", {})
    seasons = availability.get("seasons", item.get("season", ["spring", "summer", "autumn", "winter"]))
    time_of_day_list = availability.get("timeOfDay", [item.get("timeOfDay", "any")])
    weather_list = availability.get("weather", item.get("weather", ["any"]))

    # Get time range from first timeOfDay (simplification)
    time_of_day = time_of_day_list[0] if time_of_day_list else "any"
    time_start, time_end = map_time_of_day(time_of_day)

    # Build transformed item
    transformed = {
        "id": item["id"],
        "name": item.get("nameEn", item.get("name", "")),  # English name
        "nameJP": item.get("name", ""),  # Japanese name
        "description": item.get("description", ""),
        "category": item.get("category", "fish"),
        "rarity": map_rarity(item.get("rarity", "common")),
        "iconPath": f"assets/icons/{item.get('category', 'fish')}/{item['id']}.png",
        "spritePath": f"assets/sprites/{item.get('category', 'fish')}/{item['id']}.png",
        "spawnConditions": {
            "seasons": map_season(seasons),
            "timeStart": time_start,
            "timeEnd": time_end,
            "locations": [item.get("habitat", "pond")] if isinstance(item.get("habitat"), str) else item.get("habitat", ["pond"])
        },
        "gameSettings": {
            "spawnChance": item.get("spawnChance", calculate_spawn_chance(item.get("rarity", "common"))),
            "catchDifficulty": item.get("catchDifficulty", item.get("difficulty", 1))
        },
        "sellPrice": item.get("sellPrice", item.get("value", 10)),
        "lovedByGods": item.get("lovedByGods", item.get("godPreferences", []))
    }

    # Add weather to spawnConditions if specified
    weather = map_weather(weather_list)
    if weather:
        transformed["spawnConditions"]["weather"] = weather

    # Add size for fish
    if "size" in item:
        transformed["gameSettings"]["size"] = item["size"]

    # Add speed for bugs
    if "speed" in item:
        transformed["gameSettings"]["speed"] = item["speed"]

    return transformed

def main():
    # File paths
    input_file = Path("assets/resources/data/collectibles.json")
    output_file = Path("assets/resources/data/collectibles_transformed.json")
    backup_file = Path("assets/resources/data/collectibles_original_backup.json")

    print(f"Reading {input_file}...")

    # Read original file
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Create backup
    print(f"Creating backup at {backup_file}...")
    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # Transform data
    print("Transforming collectibles...")

    transformed_data = []

    # Handle different data formats
    if isinstance(data, list):
        # Flat array format
        items = data
    elif "collectibles" in data:
        # Object with collectibles array
        items = data["collectibles"]
    elif "fish" in data or "bugs" in data:
        # Object with fish and bugs arrays (Phase 3 format)
        items = data.get("fish", []) + data.get("bugs", [])
    else:
        items = []

    for item in items:
        try:
            transformed = transform_collectible(item)
            transformed_data.append(transformed)
            print(f"  OK Transformed {item['id']}")
        except Exception as e:
            print(f"  ERROR transforming {item.get('id', 'unknown')}: {e}")
            sys.exit(1)

    # Write transformed data
    print(f"\nWriting transformed data to {output_file}...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(transformed_data, f, ensure_ascii=False, indent=2)

    print(f"\nSuccessfully transformed {len(transformed_data)} collectibles!")
    print(f"   Original saved to: {backup_file}")
    print(f"   Transformed saved to: {output_file}")
    print("\nNext step: Review the transformed file, then replace the original if it looks good.")

if __name__ == "__main__":
    main()
