# Spec Delta

## ADDED Requirements

### Requirement: Common combined dishes
The bundled food table SHALL also contain common combined dishes eaten as one plate: chole bhature, chole kulche, rajma chawal, dal chawal, chole chawal, kadhi chawal, sambar chawal, idli sambar and puri sabzi. Each SHALL be counted in plates and SHALL have the usual aliases for its name.

#### Scenario: Aliases find the plate
- **WHEN** a user searches or types "dal rice"
- **THEN** the dal chawal plate is found, with no network connection

### Requirement: Combined dish values come from their parts
The weight, kcal and protein of a combined dish SHALL be calculated from foods already in the table and the amount of each in one plate, never typed in separately.

#### Scenario: Chole bhature
- **WHEN** the food "chole bhature" is read from the table
- **THEN** one plate weighs the combined weight of 1 katori chole and 2 bhatura, and its kcal and protein per 100 g equal the totals of those parts divided by that weight

#### Scenario: Values follow the parts
- **GIVEN** the kcal of the roti, rice or any other part of a combined dish is corrected in a later catalog version
- **WHEN** the combined dish is built for that version
- **THEN** its values change with the part, with no separate edit

### Requirement: Combined dishes keep a valid diet category
A combined dish SHALL have the most restrictive diet category of its parts (non-veg over egg over veg over vegan), and SHALL pass the same catalog checks as every other food (no duplicate names or aliases, plausible kcal and protein).

#### Scenario: Category from the parts
- **WHEN** a combined dish is made only of veg and vegan foods
- **THEN** its category is veg if any part is veg, otherwise vegan
