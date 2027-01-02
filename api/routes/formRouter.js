const { Router } = require("express");

const formRouter = Router();

const StandFormSchema = require("../models/StandFormSchema");
const mongoose = require("mongoose");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { formIdSchema, eventCodeSchema, standFormSubmitSchema } = require("../validation/paramValidators");

formRouter.get("/api/form/stand/:formId", requireAuth, async (req, res) => {
  const validated = formIdSchema.safeParse(req.params.formId);
  if (!validated.success) {
    return res.status(400).json({
      error: "Invalid formId",
      details: validated.error.issues.map((e) => e.message)
    });
  }

  const formId = validated.data;
  const data = await StandFormSchema.find({
    _id: formId,
  }).catch((err) => null);
  if (!data) return res.status(404).json({ error: "Form not found" });
  return res.send(data[0]);
});

formRouter.delete("/api/form/stand/:formId", requireAdmin, async (req, res) => {
  const validated = formIdSchema.safeParse(req.params.formId);
  if (!validated.success) {
    return res.status(400).json({
      error: "Invalid formId",
      details: validated.error.issues.map((e) => e.message)
    });
  }

  const formId = validated.data;
  await StandFormSchema.deleteOne({
    _id: formId,
  })
    .then(() => {
      return res.send("Form deleted successfully.");
    })
    .catch((err) => res.status(500).json({ error: err.message }));
});

formRouter.get("/api/forms/stand/:eventCode", requireAuth, async (req, res) => {
  const validated = eventCodeSchema.safeParse(req.params.eventCode);
  if (!validated.success) {
    return res.status(400).json({
      error: "Invalid event code",
      details: validated.error.issues.map((e) => e.message)
    });
  }

  const eventCode = validated.data;

  const forms = await StandFormSchema.find({ event: eventCode }).sort({
    _id: -1,
  });
  return res.send(forms);
});

const DUPLICATE_KEY = 11000;

const isAlreadySaved = (err) =>
  err.code === DUPLICATE_KEY && err.keyPattern?._id === 1;

formRouter.post("/api/form/stand/submit", requireAuth, async (req, res) => {
  const validated = standFormSubmitSchema.safeParse(req.body);
  if (!validated.success) {
    return res.status(400).json({
      error: "Invalid Stand Form",
      details: validated.error.issues.map((e) => e.message)
    });
  }

  const data = validated.data;
  const form = new StandFormSchema({
    // The device's ID is used as the _id, so MongoDB itself refuses a second
    // copy, even when retries arrive at the same moment.
    _id: data.id ?? new mongoose.Types.ObjectId(),
    filledInAt: data.filledInAt,
    autoClimb: data.autoClimb,
    win: data.win,
    event: data.event,
    teamNumber: data.teamNumber,
    matchNumber: data.matchNumber,
    usersName: data.usersName,
    auto: data.auto,
    autoFuel: data.autoFuel,
    teleFuel: data.teleFuel,
    shotsMissed: data.shotsMissed,
    shotPosition: data.shotPosition,
    intakePosition: data.intakePosition,
    didClimb: data.didClimb,
    climbPosition: data.climbPosition,
    climbLevel: data.climbLevel,
    backClimb: data.backClimb,
    criticals: data.criticals,
    comments: data.comments,
    strategy: data.strategy,
    rpEarned: data.rpEarned,
    defendedAgainst: data.defendedAgainst,
    defense: data.defense,
    shuttle: data.shuttle,
    moveWhileShoot: data.moveWhileShoot,
    bump: data.bump,
    trench: data.trench,
    centerClimbLevelOne: data.centerClimbLevelOne,
    sideClimbLevelOne: data.sideClimbLevelOne,
    centerClimbLevelTwo: data.centerClimbLevelTwo,
    sideClimbLevelTwo: data.sideClimbLevelTwo,
    centerClimbLevelThree: data.centerClimbLevelThree,
    sideClimbLevelThree: data.sideClimbLevelThree,
  });

  try {
    await form.save();
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        error: "Invalid Stand Form",
        details: Object.values(err.errors).map((e) => e.message)
      });
    }
    if (!isAlreadySaved(err)) {
      console.error("Stand Form could not be saved:", err);
      return res.status(500).json({ error: "The form could not be saved" });
    }
  }

  return res.send("Submitted Form!");
});

module.exports = formRouter;
