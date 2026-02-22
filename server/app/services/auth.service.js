const admin = require("firebase-admin");
const pool = require("../utils/mysql.util");
const serviceAccount = require("../serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

async function getUidByEmail(email) {
  try {
    const userRecord = await admin.auth().getUserByEmail(email);
    return userRecord.uid;
  } catch (err) {
    if (err.code === "auth/user-not-found") {
      return null;
    }
    throw err;
  }
}

async function updateVolunteerUid(email, uid) {
  try {
    const query = `UPDATE my_database.TINH_NGUYEN_VIEN SET UID = '${uid}' WHERE Email = '${email}';`;
    const [rows] = await pool.execute(query);
    return rows;
  } catch (err) {
    console.error("Error fetching data from MySQL:", err);
    throw err;
  }
}

async function updateOrgUid(email, uid) {
  try {
    const query = `UPDATE my_database.TO_CHUC SET UID = '${uid}' WHERE Email = '${email}';`;
    const [rows] = await pool.execute(query);
    return rows;
  } catch (err) {
    console.error("Error fetching data from MySQL:", err);
    throw err;
  }
}

module.exports = { getUidByEmail, updateVolunteerUid, updateOrgUid };
