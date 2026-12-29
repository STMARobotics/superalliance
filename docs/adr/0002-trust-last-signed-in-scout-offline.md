# Trust the last signed-in Scout when offline

Clerk cannot confirm a sign-in without a connection, which would keep Scouts out of the forms at a venue with no signal. When offline, the app opens the scouting forms for the last Scout who signed in on that device, without checking with Clerk. We accept that someone holding the device could fill in a form under that Scout's name.

## Consequences

- Sending still requires a real sign-in, and a Pending Form is sent only while the Scout who wrote it is signed in.
- Admin pages stay unavailable offline.
- Each device must have been opened online and signed in at least once beforehand.
