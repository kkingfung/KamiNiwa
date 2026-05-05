#!/usr/bin/env python3
"""
Transform offering recipes from recipes.json to TypeScript schema format.
"""

import json
import sys
from pathlib import Path

def categorize_offering(offering_id, name_en, description):
    """Categorize offering based on its ID, name, and description."""
    id_lower = offering_id.lower()
    name_lower = name_en.lower()
    desc_lower = description.lower()

    # Incense and spiritual items
    if "incense" in id_lower or "香" in description:
        return "incense"

    # Drinks
    if any(word in id_lower for word in ["tea", "sake", "wine", "water"]) or \
       any(word in name_lower for word in ["tea", "sake", "wine", "water"]):
        return "drinks"

    # Nature items (flowers, leaves, natural materials)
    if any(word in id_lower for word in ["flower", "crown", "leaf", "branch", "stone"]) or \
       "花" in description or "葉" in description:
        return "nature"

    # Seasonal items
    if any(word in id_lower for word in ["moon", "snow", "cherry", "autumn"]) or \
       any(word in desc_lower for word in ["festival", "season"]):
        return "seasonal"

    # Japanese sweets (default for food items)
    return "japanese_sweets"

def calculate_effects(friendship_bonus, level_requirement):
    """Calculate offering effects based on friendship bonus and level."""
    # Base attraction boost increases with level requirement
    attraction_boost = min(0.05 + (level_requirement * 0.01), 0.3)

    # Purification bonus for higher level offerings
    purification_bonus = None
    if level_requirement >= 10:
        purification_bonus = level_requirement * 5

    effects = {
        "friendshipBonus": friendship_bonus,
        "attractionBoost": attraction_boost
    }

    if purification_bonus:
        effects["purificationBonus"] = purification_bonus

    return effects

def transform_offering(recipe):
    """Transform a single offering recipe from Phase 3 to TypeScript format."""

    category = categorize_offering(
        recipe["id"],
        recipe.get("nameEn", ""),
        recipe.get("description", "")
    )

    # Build transformed offering
    transformed = {
        "id": recipe["resultItemId"],  # Use resultItemId as the offering ID
        "name": recipe.get("nameEn", recipe.get("name", "")),  # English name
        "nameJP": recipe.get("name", ""),  # Japanese name
        "description": recipe.get("description", ""),
        "category": category,
        "iconPath": f"assets/icons/offerings/{recipe['resultItemId']}.png",
        "craftingRecipe": {
            "resources": recipe.get("resources", []),
            "craftTime": recipe.get("craftTime", 0),
            "unlockedAtLevel": recipe.get("requiredLevel", 1)
        },
        "effects": calculate_effects(
            recipe.get("friendshipBonus", 5),
            recipe.get("requiredLevel", 1)
        ),
        "lovedByGods": recipe.get("preferredGods", [])
    }

    return transformed

def main():
    # File paths
    input_file = Path("assets/resources/data/recipes.json")
    output_file = Path("assets/resources/data/offerings_transformed.json")
    backup_file = Path("assets/resources/data/offerings_original_backup.json")

    print(f"Reading {input_file}...")

    # Read original file
    with open(input_file, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # Extract offering recipes
    offering_recipes = data.get("offeringRecipes", [])

    # Create backup of offering recipes
    print(f"Creating backup at {backup_file}...")
    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(offering_recipes, f, ensure_ascii=False, indent=2)

    # Transform data
    print("Transforming offering recipes...")

    transformed_offerings = []

    for recipe in offering_recipes:
        try:
            transformed = transform_offering(recipe)
            transformed_offerings.append(transformed)
            print(f"  OK Transformed {recipe['id']} -> {recipe['resultItemId']}")
        except Exception as e:
            print(f"  ERROR transforming {recipe.get('id', 'unknown')}: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)

    # Write transformed offerings
    print(f"\nWriting transformed data to {output_file}...")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(transformed_offerings, f, ensure_ascii=False, indent=2)

    print(f"\nSuccessfully transformed {len(transformed_offerings)} offerings!")
    print(f"   Original saved to: {backup_file}")
    print(f"   Transformed saved to: {output_file}")
    print("\nNext step: Review the transformed file, then create offerings.json if it looks good.")

if __name__ == "__main__":
    main()
