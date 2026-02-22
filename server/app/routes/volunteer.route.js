const VolunteerController = require("../controllers/volunteer.controller");

const express = require("express");

const router = express.Router();

router
  .route("/")
  .get(VolunteerController.getAllVolunteers)
  .post(VolunteerController.createVolunteer);

router.route("/:id").get(VolunteerController.getVolunteerById);

router
  .route("/find/email/:email")
  .get(VolunteerController.findVolunteerByEmail);
router.route("/find/name/:name").get(VolunteerController.findVolunteerByName);
router
  .route("/search/:attribute/:value")
  .get(VolunteerController.getVolunteersByAttribute);

module.exports = router;
