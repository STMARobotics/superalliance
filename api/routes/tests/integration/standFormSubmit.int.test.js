jest.mock('@clerk/express', () => ({
  clerkMiddleware: () => (req, res, next) => next(),
  getAuth: () => ({ userId: 'test-user', sessionClaims: { public_metadata: { role: 'admin' } } }),
}));

const os = require('node:os');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const app = require('../../../index');
const StandFormSchema = require('../../../models/StandFormSchema');

const FORM_ID = '6774f0a0c3b2a19081726354';
const OTHER_FORM_ID = '6774f0a1ffeeddccbbaa9988';

// Every field the submit endpoint saves. Each value differs from what would be
// stored if the field were dropped.
const COMPLETE_FORM = {
  usersName: 'Sam Scout',
  event: 'mndu',
  teamNumber: 2052,
  matchNumber: 12,
  auto: true,
  autoFuel: 3,
  autoClimb: true,
  teleFuel: 41,
  shotsMissed: 7,
  shotPosition: 'Multiple Places',
  intakePosition: ['Ground', 'Human Player Station'],
  bump: true,
  trench: true,
  didClimb: true,
  climbPosition: 'side',
  climbLevel: 'two',
  backClimb: true,
  centerClimbLevelOne: true,
  sideClimbLevelOne: true,
  centerClimbLevelTwo: true,
  sideClimbLevelTwo: true,
  centerClimbLevelThree: true,
  sideClimbLevelThree: true,
  criticals: ['Robot Tipped', 'Red Card'],
  comments: 'Fast',
  strategy: 'Shoots from the corner',
  rpEarned: 4,
  defendedAgainst: true,
  defense: true,
  shuttle: true,
  moveWhileShoot: true,
  win: true,
  filledInAt: '2027-03-05T15:04:05.000Z',
};

const submit = (form) => request(app).post('/api/form/stand/submit').send(form);

async function savedForms() {
  const res = await request(app).get('/api/forms/stand/mndu');
  expect(res.status).toBe(200);
  return res.body;
}

describe('submitting a Stand Form', () => {
  let database;

  // The first run downloads MongoDB, which can take a while.
  beforeAll(async () => {
    database = await MongoMemoryServer.create();
    // By default the driver loads `os` with import(), which Jest doesn't support.
    await mongoose.connect(database.getUri(), { runtimeAdapters: { os } });
  }, 300_000);

  afterEach(async () => {
    await mongoose.connection.dropDatabase();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await database?.stop();
  });

  test('saves every field', async () => {
    const res = await submit({ ...COMPLETE_FORM, id: FORM_ID });

    expect(res.status).toBe(200);
    const [saved, ...others] = await savedForms();
    expect(others).toEqual([]);
    expect(saved).toMatchObject({ ...COMPLETE_FORM, _id: FORM_ID });
  });

  test('the "every field" test covers the whole Stand Form', () => {
    const managedByDatabase = ['_id', '__v', 'createdAt', 'updatedAt'];
    const fields = Object.keys(StandFormSchema.schema.paths).filter(
      (field) => !managedByDatabase.includes(field)
    );

    expect(Object.keys(COMPLETE_FORM).sort()).toEqual(fields.sort());
  });

  test('saves a form that is sent again only once, as first received', async () => {
    await submit({ ...COMPLETE_FORM, id: FORM_ID });
    const retry = await submit({ ...COMPLETE_FORM, id: FORM_ID, comments: 'Changed' });

    expect(retry.status).toBe(200);
    const forms = await savedForms();
    expect(forms).toHaveLength(1);
    expect(forms[0].comments).toBe('Fast');
  });

  test('saves one copy when the same form arrives several times at once', async () => {
    const responses = await Promise.all(
      Array.from({ length: 10 }, () => submit({ ...COMPLETE_FORM, id: FORM_ID }))
    );

    expect(responses.map((res) => res.status)).toEqual(Array(10).fill(200));
    expect(await savedForms()).toHaveLength(1);
  });

  test("keeps two Scouts' forms for the same team and match", async () => {
    await submit({ ...COMPLETE_FORM, id: FORM_ID, usersName: 'Sam Scout' });
    await submit({ ...COMPLETE_FORM, id: OTHER_FORM_ID, usersName: 'Alex Scout' });

    const names = (await savedForms()).map((form) => form.usersName);
    expect(names.sort()).toEqual(['Alex Scout', 'Sam Scout']);
  });

  test('saves every form sent without an ID or a time', async () => {
    const { filledInAt, ...form } = COMPLETE_FORM;
    for (let i = 0; i < 3; i++) {
      expect((await submit(form)).status).toBe(200);
    }

    expect(await savedForms()).toHaveLength(3);
  });

  test.each([
    ['an ID', { id: 'not-an-id' }],
    ['a time', { filledInAt: 'yesterday' }],
    ['a field', { autoFuel: 'lots' }],
  ])('refuses a form with %s that is not valid', async (_, invalid) => {
    const res = await submit({ ...COMPLETE_FORM, id: FORM_ID, ...invalid });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Invalid Stand Form');
    expect(await savedForms()).toEqual([]);
  });

  test('reports one error when saving fails, and a retry then succeeds', async () => {
    const collection = StandFormSchema.collection.name;
    const { db } = mongoose.connection;
    await db.createCollection(collection, { validator: { event: 'nowhere' } });

    const failed = await submit({ ...COMPLETE_FORM, id: FORM_ID });

    expect(failed.status).toBe(500);
    expect(failed.body).toEqual({ error: 'The form could not be saved' });
    expect(await savedForms()).toEqual([]);

    await db.command({ collMod: collection, validator: {} });
    expect((await submit({ ...COMPLETE_FORM, id: FORM_ID })).status).toBe(200);
    expect(await savedForms()).toHaveLength(1);
  });
});
