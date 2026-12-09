# Spec Delta

## ADDED Requirements

### Requirement: Split a combined name into known foods
If a parsed name matches no food (exactly, by variant or by typo) but its words can be divided into two or three consecutive parts that each match a food in the table, the matcher SHALL return those foods, in the order written. Every part SHALL match; if any part matches nothing, no split is returned.

#### Scenario: Two known foods
- **GIVEN** the table has paneer and roti but no food named "paneer roti"
- **WHEN** the parsed name is "paneer roti"
- **THEN** the matcher returns paneer and roti

#### Scenario: One part unknown
- **WHEN** the parsed name is "paneer blorptex"
- **THEN** no split is returned and the name stays unmatched

### Requirement: Joining words and whole matches
Words that only join foods ("and", "aur", "with", "ke saath", "+", "&") SHALL be ignored at the joints of a split. Single-word names SHALL never be split, and a name that matches a food as a whole SHALL never be split.

#### Scenario: Joining words are ignored
- **WHEN** the parsed name is "dal and rice" and there is no food of that name
- **THEN** the matcher returns dal and white rice

#### Scenario: A whole match wins
- **WHEN** the parsed name is "curd rice"
- **THEN** it matches the curd rice food as one item and is not split into curd and rice

#### Scenario: Single word
- **WHEN** the parsed name is "blorptex"
- **THEN** no split is returned
