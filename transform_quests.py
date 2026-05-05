#!/usr/bin/env python3
"""
Transform quests.json from Phase 3 format to TypeScript schema format.
"""

import json
import sys
from pathlib import Path

def map_quest_type(quest_type, quest_id):
    """Map Phase 3 questType to TypeScript QuestType enum."""
    mapping = {
        "tutorial": "story",
        "main": "story",
        "side": "story",
        "daily": "daily",
        "god_request": "god_request",
        "god": "god_request",
        "achievement": "achievement"
    }
    return mapping.get(quest_type, "story")

def map_objective_type(obj_type):
    """Map Phase 3 objective type to TypeScript QuestObjectiveType enum."""
    mapping = {
        "catch_fish": "catch_fish",
        "catch_bug": "catch_bug",
        "collect": "collect_item",
        "collect_item": "collect_item",
        "craft": "craft_item",
        "craft_item": "craft_item",
        "place_decoration": "place_decoration",
        "place": "place_decoration",
        "talk": "talk_to_god",
        "talk_to_god": "talk_to_god",
        "give_offering": "give_offering",
        "offering": "give_offering",
        "friendship": "reach_friendship",
        "reach_friendship": "reach_friendship",
        # Additional mappings
        "plant_seed": "collect_item",
        "water_plant": "collect_item",
        "harvest": "collect_item",
        "purify": "collect_item",
        "visit_god": "talk_to_god"
    }
    return mapping.get(obj_type, "collect_item")

def transform_objective(objective):
    """Transform a single objective."""
    obj_type = map_objective_type(objective.get("type", "collect_item"))

    transformed = {
        "type": obj_type,
        "targetAmount": objective.get("targetAmount", 1),
        "currentAmount": objective.get("currentAmount", 0),
        "description": objective.get("descriptionEn", objective.get("description", "")),
        "descriptionJP": objective.get("description", "")
    }

    # Add targetId if present
    if "targetId" in objective:
        transformed["targetId"] = objective["targetId"]
    elif "id" in objective and objective["id"] != objective.get("type"):
        # Use objective ID if it's not just the type
        pass  # Don't add targetId from objective.id

    return transformed

def transform_rewards(rewards):
    """Transform rewards object."""
    transformed = {}

    if "coins" in rewards:
        transformed["coins"] = rewards["coins"]

    if "experience" in rewards:
        transformed["experience"] = rewards["experience"]

    if "divineEssence" in rewards:
        transformed["divineEssence"] = rewards["divineEssence"]

    # Transform items array
    if "items" in rewards and rewards["items"]:
        transformed["items"] = [
            {
                "itemId": item.get("id", item.get("itemId", "")),
                "amount": item.get("amount", 1)
            }
            for item in rewards["items"]
        ]

    if "friendship" in rewards:
        transformed["friendship"] = rewards["friendship"]

    if "recipe" in rewards:
        transformed["recipe"] = rewards["recipe"]

    return transformed

def transform_unlock_conditions(requirements):
    """Transform requirements to unlockConditions."""
    conditions = {}

    if "playerLevel" in requirements:
        conditions["minLevel"] = requirements["playerLevel"]

    if "requiredQuest" in requirements or "prerequisiteQuest" in requirements:
        conditions["requiredQuest"] = requirements.get("requiredQuest", requirements.get("prerequisiteQuest"))

    if "minFriendship" in requirements:
        conditions["minFriendship"] = requirements["minFriendship"]

    return conditions

def transform_quest(quest):
    """Transform a single quest from Phase 3 to TypeScript format."""

    quest_type = map_quest_type(quest.get("questType", "story"), quest["id"])

    # Build transformed quest
    transformed = {
        "id": quest["id"],
        "name": quest.get("titleEn", quest.get("title", "")),  # English name
        "nameJP": quest.get("title", ""),  # Japanese name
        "description": quest.get("descriptionEn", quest.get("description", "")),  # English
        "descriptionJP": quest.get("description", ""),  # Japanese
        "type": quest_type,
        "status": "not_started",  # Default status
        "objectives": [transform_objective(obj) for obj in quest.get("objectives", [])],
        "rewards": transform_rewards(quest.get("rewards", {})),
        "unlockConditions": transform_unlock_conditions(quest.get("requirements", {}))
    }

    # Add requestedByGod if present
    if "godId" in quest or "requestedBy" in quest:
        transformed["requestedByGod"] = quest.get("godId", quest.get("requestedBy"))

    # Add expiresAt for daily quests (set to null, will be managed by game logic)
    if quest_type == "daily":
        # Don't add expiresAt - it will be managed at runtime
        pass

    return transformed

def main():
    # File paths
    input_file = Path("assets/resources/data/quests.json")
    output_file = Path("assets/resources/data/quests_transformed.json")
    backup_file = Path("assets/resources/data/quests_original_backup.json")

    print(f"Reading {input_file}...")

    # Read original file
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Create backup
    print(f"Creating backup at {backup_file}...")
    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # Transform data
    print("Transforming quests...")

    transformed_quests = []

    # Handle different data formats
    if isinstance(data, list):
        quests = data
    elif "quests" in data:
        quests = data["quests"]
    else:
        quests = []

    for quest in quests:
        try:
            transformed = transform_quest(quest)
            transformed_quests.append(transformed)
            print(f"  OK Transformed {quest['id']}")
        except Exception as e:
            print(f"  ERROR transforming {quest.get('id', 'unknown')}: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)

    # Write transformed quests
    print(f"\nWriting transformed data to {output_file}...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(transformed_quests, f, ensure_ascii=False, indent=2)

    print(f"\nSuccessfully transformed {len(transformed_quests)} quests!")
    print(f"   Original saved to: {backup_file}")
    print(f"   Transformed saved to: {output_file}")
    print("\nNext step: Review the transformed file, then replace the original if it looks good.")

if __name__ == "__main__":
    main()
