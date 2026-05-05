#!/usr/bin/env python3
"""
Transform gods.json from Phase 3 format to TypeScript schema format.
"""

import json
import sys
from pathlib import Path

def map_element_to_type(element):
    """Map Phase 3 element to TypeScript GodType enum."""
    mapping = {
        "none": "forest",       # Default to forest for generic spirits
        "nature": "forest",
        "fire": "mountain",     # Mountain gods often associated with fire/volcanoes
        "water": "river",
        "wind": "sky",
        "earth": "earth",
        "celestial": "celestial"
    }
    return mapping.get(element, "forest")

def map_rarity(rarity):
    """Map Phase 3 rarity to TypeScript GodRarity enum."""
    mapping = {
        "common": "common",
        "uncommon": "uncommon",
        "rare": "rare",
        "epic": "epic",
        "legendary": "legendary",
        "mythical": "legendary"  # Map mythical to legendary
    }
    return mapping.get(rarity, "common")

def calculate_visit_cooldown(rarity):
    """Calculate visit cooldown in seconds based on rarity."""
    cooldowns = {
        "common": 1800,      # 30 minutes
        "uncommon": 3600,    # 1 hour
        "rare": 7200,        # 2 hours
        "epic": 14400,       # 4 hours
        "legendary": 28800   # 8 hours
    }
    return cooldowns.get(rarity, 3600)

def calculate_visit_rewards(rarity):
    """Calculate visit rewards based on rarity."""
    rewards = {
        "common": {
            "purificationPoints": 10,
            "divineEssence": 1,
            "possibleResources": []
        },
        "uncommon": {
            "purificationPoints": 20,
            "divineEssence": 2,
            "possibleResources": []
        },
        "rare": {
            "purificationPoints": 50,
            "divineEssence": 5,
            "possibleResources": []
        },
        "epic": {
            "purificationPoints": 100,
            "divineEssence": 10,
            "possibleResources": []
        },
        "legendary": {
            "purificationPoints": 200,
            "divineEssence": 20,
            "possibleResources": []
        }
    }
    return rewards.get(rarity, rewards["common"])

def transform_attraction_requirements(unlock_conditions, god_id):
    """Transform unlockConditions to attractionRequirements."""
    requirements = {
        "minPurityLevel": unlock_conditions.get("gardenPurity", 0),
        "requiredGardenFeatures": unlock_conditions.get("requiredFeatures", []),
        "minPlayerLevel": unlock_conditions.get("playerLevel", 1)
    }

    # Add required offering if specified
    if "requiredOffering" in unlock_conditions:
        requirements["requiredOffering"] = unlock_conditions["requiredOffering"]

    return requirements

def transform_god(god):
    """Transform a single god from Phase 3 to TypeScript format."""

    rarity = map_rarity(god.get("rarity", "common"))

    # Build transformed god
    transformed = {
        "id": god["id"],
        "name": god.get("nameEn", god.get("name", "")),  # English name
        "nameJP": god.get("name", ""),  # Japanese name
        "description": god.get("description", ""),
        "type": map_element_to_type(god.get("element", "none")),
        "rarity": rarity,
        "state": "not_discovered",  # Default state
        "iconPath": f"assets/icons/gods/{god['id']}.png",
        "spritePath": f"assets/sprites/gods/{god['id']}.png",
        "attractionRequirements": transform_attraction_requirements(
            god.get("unlockConditions", {}),
            god["id"]
        ),
        "favoriteOfferings": god.get("favoriteOfferings", []),
        "visitSettings": {
            "visitDuration": god.get("visitDurationMinutes", 60) * 60,  # Convert to seconds
            "visitCooldown": calculate_visit_cooldown(rarity),
            "attractionChance": god.get("baseVisitChance", 0.1)
        },
        "visitRewards": calculate_visit_rewards(rarity),
        "friendshipSettings": {
            "maxFriendship": 100,
            "friendshipPerVisit": 1,
            "friendshipPerOffering": 5
        },
        "storyChapters": []
    }

    # Add title to description if exists
    if "title" in god and god["title"]:
        transformed["description"] = f"{god['title']} - {transformed['description']}"

    return transformed

def extract_dialogues(god):
    """Extract dialogue data from god for separate storage."""
    dialogue_data = {
        "godId": god["id"],
        "dialogues": god.get("dialogue", {})
    }
    return dialogue_data

def main():
    # File paths
    input_file = Path("assets/resources/data/gods.json")
    output_file = Path("assets/resources/data/gods_transformed.json")
    backup_file = Path("assets/resources/data/gods_original_backup.json")
    dialogues_file = Path("assets/resources/data/god_dialogues_extracted.json")

    print(f"Reading {input_file}...")

    # Read original file
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Create backup
    print(f"Creating backup at {backup_file}...")
    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # Transform data
    print("Transforming gods...")

    transformed_gods = []
    extracted_dialogues = []

    # Handle different data formats
    if isinstance(data, list):
        gods = data
    elif "gods" in data:
        gods = data["gods"]
    else:
        gods = []

    for god in gods:
        try:
            # Transform god data
            transformed = transform_god(god)
            transformed_gods.append(transformed)

            # Extract dialogues
            dialogue = extract_dialogues(god)
            extracted_dialogues.append(dialogue)

            print(f"  OK Transformed {god['id']}")
        except Exception as e:
            print(f"  ERROR transforming {god.get('id', 'unknown')}: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)

    # Write transformed gods
    print(f"\nWriting transformed data to {output_file}...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(transformed_gods, f, ensure_ascii=False, indent=2)

    # Write extracted dialogues
    print(f"Writing extracted dialogues to {dialogues_file}...")
    with open(dialogues_file, 'w', encoding='utf-8') as f:
        json.dump(extracted_dialogues, f, ensure_ascii=False, indent=2)

    print(f"\nSuccessfully transformed {len(transformed_gods)} gods!")
    print(f"   Original saved to: {backup_file}")
    print(f"   Transformed saved to: {output_file}")
    print(f"   Dialogues extracted to: {dialogues_file}")
    print("\nNext step: Review the transformed file, then replace the original if it looks good.")

if __name__ == "__main__":
    main()
