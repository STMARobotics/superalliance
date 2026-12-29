# Save every form on the device before sending it

Venue connections are unreliable, and a form that fails to send today can be lost. Every finished form is therefore saved on the device as a Pending Form and then sent, even when the connection is good. We chose this over falling back to device storage only when a send fails, because a single path is exercised every day instead of first being tested at an event.

## Consequences

- Each form carries a unique ID created on the device, and the API ignores an ID it has already saved, so retries cannot create duplicates.
- New app versions must be able to read Pending Forms saved by older versions.
- Admins may not see a form until the Scout's device reconnects.
