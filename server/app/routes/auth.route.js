const express = require("express");
const {
  getUidByEmail,
  updateVolunteerUid,
  updateOrgUid,
} = require("../services/auth.service");
const router = express.Router();

router.get("/uid-by-email", async (req, res) => {
  const email = req.query.email;
  if (!email) return res.status(400).send("Missing email");
  try {
    const uid = await getUidByEmail(email);
    if (!uid) return res.status(404).send("User not found");
    res.json({ uid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/update-volunteer-uid", async (req, res) => {
  const { email, uid } = req.body;
  if (!email || !uid) return res.status(400).send("Missing email or uid");
  try {
    const result = await updateVolunteerUid(email, uid);
    res.json({ message: "UID updated successfully", result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/update-org-uid", async (req, res) => {
  const { email, uid } = req.body;
  if (!email || !uid) return res.status(400).send("Missing email or uid");
  try {
    const result = await updateOrgUid(email, uid);
    res.json({ message: "UID updated successfully", result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
