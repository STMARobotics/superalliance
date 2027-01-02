# SuperAlliance

FRC Team 7028's scouting tool. Scouts record observations about robots at an event, and admins use them to choose alliance partners and plan matches.

## Language

### Scouting

**Scout**:
A signed-in team member who fills in scouting forms.
_Avoid_: User, scouter

**Stand Form**:
One Scout's observations of one team in one match. Two Scouts covering the same team in the same match produce two separate Stand Forms.
_Avoid_: Match form

**Pit Form**:
The description of one team's robot at one event, including a photo. A team has at most one per event.
_Avoid_: Robot form

**Comment Form**:
A Scout's free-text note about a team at an event, not tied to a match.
_Avoid_: Note

### Form lifecycle

**Draft**:
A form the Scout has started but not finished. A Scout has at most one Draft of each form type.
_Avoid_: Partial form, unsaved form

**Pending Form**:
A form the Scout has finished but that SuperAlliance has not confirmed receiving.
_Avoid_: Queued form, unsynced form

**Submitted Form**:
A form that SuperAlliance has confirmed receiving.
_Avoid_: Synced form, uploaded form

**Rejected Form**:
A form that SuperAlliance has permanently refused, such as a second Pit Form for the same team and event. It remains the Scout's until they discard it.
_Avoid_: Failed form, error form
