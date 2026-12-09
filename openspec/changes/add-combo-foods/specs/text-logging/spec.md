# Spec Delta

## ADDED Requirements

### Requirement: Split unknown combined names
An item whose name matches no food in the table SHALL first be split into known foods when its name is made of them. Each part SHALL be shown on the confirm list with a note that it was split from the original words, with the same amount as the original item in the part's own usual unit, and SHALL be editable and removable like any item.

#### Scenario: Combined name split into foods
- **GIVEN** the table has paneer and roti but no food named "paneer roti"
- **WHEN** the reply includes the item "paneer roti" with amount 2
- **THEN** the confirm list shows paneer and roti, each with amount 2 in its own usual unit and the note "Split from “paneer roti”", and nothing is marked Not found

#### Scenario: Editing a split item
- **WHEN** the user changes the roti part of a split item to 1 and removes the paneer part
- **THEN** only 1 roti is logged

#### Scenario: Combined dish that is in the table
- **WHEN** the reply includes the item "chole bhature"
- **THEN** it matches the chole bhature plate as one item and is not split

## MODIFIED Requirements

### Requirement: Unmatched items
An item that matches no food in the table and cannot be split into known foods SHALL be shown as "Not found" with a search to pick the right food manually, and SHALL NOT be logged until a food is picked or the item is removed.

#### Scenario: Unknown food
- **WHEN** the reply includes an item that matches nothing in the table and cannot be split
- **THEN** it is shown as Not found with a pick-food button and the Log button ignores it until resolved
