const pool = require("../utils/mysql.util");

class FriendService {
  static async getAllFriends() {
    try {
      const [rows] = await pool.query("SELECT * FROM my_database.BAN_BE;");
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async getFriendsByAttribute(attribute, value) {
    try {
      const query = `SELECT * FROM my_database.BAN_BE WHERE ${attribute} = ${value};`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async createFriend(UID1, UID2, NguoiGui, NgayTao, TrangThai) {
    try {
      const [first_uid, second_uid] = UID1 < UID2 ? [UID1, UID2] : [UID2, UID1];
      const UID = first_uid + second_uid;

      const query = `INSERT INTO BAN_BE
	                (UID, UID1, UID2, NguoiGui, NgayTao, TrangThai)
	                VALUES (${UID}, ${first_uid}, ${second_uid}, ${NguoiGui}, '${NgayTao}', ${TrangThai});`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async updateFriend(UID1, UID2, NgayTao, TrangThai) {
    try {
      const [first_uid, second_uid] = UID1 < UID2 ? [UID1, UID2] : [UID2, UID1];
      const UID = first_uid + second_uid;
      const query = `UPDATE my_database.BAN_BE
                     SET UID1 = ${first_uid}, UID2 = ${second_uid}, NgayTao = '${NgayTao}', TrangThai = ${TrangThai}
                     WHERE UID = ${UID};`;

      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async deleteFriend(uid1, uid2) {
    try {
      const [first_uid, second_uid] = uid1 < uid2 ? [uid1, uid2] : [uid2, uid1];
      const UID = first_uid + second_uid;
      const query = `DELETE FROM my_database.BAN_BE WHERE UID = ${UID};`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async findFriendByUID(uid) {
    try {
      const query = `SELECT CASE
          WHEN tnv.HoTen IS NOT NULL THEN tnv.HoTen
          ELSE tc.Ten
        END AS Ten, 
        CASE
          WHEN tnv.Email IS NOT NULL THEN tnv.Email
          ELSE tc.Email
        END AS Email,
         CASE
          WHEN tnv.HinhAnh IS NOT NULL THEN tnv.HinhAnh
          ELSE tc.HinhAnh
        END AS HinhAnh,
        CASE
          WHEN tnv.Email IS NOT NULL THEN 'tnv'
          ELSE 'tc'
        END AS LoaiTaiKhoan,
        f.UID AS uid
        FROM (SELECT CASE 
          WHEN UID1 = ${uid} THEN UID2
          WHEN UID2 = ${uid} THEN UID1
        END AS UID
        FROM BAN_BE
        WHERE TrangThai = 1 AND (UID1 = ${uid} OR UID2 = ${uid})) AS f
        LEFT JOIN TINH_NGUYEN_VIEN tnv ON f.UID = tnv.UID
        LEFT JOIN TO_CHUC tc ON f.UID = tc.UID;`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async findSentRequestByUID(uid) {
    try {
      const query = `SELECT CASE
          WHEN tnv.HoTen IS NOT NULL THEN tnv.HoTen
          ELSE tc.Ten
        END AS Ten, 
        CASE
          WHEN tnv.Email IS NOT NULL THEN tnv.Email
          ELSE tc.Email
        END AS Email,
         CASE
          WHEN tnv.HinhAnh IS NOT NULL THEN tnv.HinhAnh
          ELSE tc.HinhAnh
        END AS HinhAnh,
        CASE
          WHEN tnv.Email IS NOT NULL THEN 'tnv'
          ELSE 'tc'
        END AS LoaiTaiKhoan,
        f.UID AS uid
        FROM (SELECT CASE 
          WHEN UID1 = ${uid} THEN UID2
          WHEN UID2 = ${uid} THEN UID1
        END AS UID
        FROM BAN_BE
        WHERE NguoiGui = ${uid} AND TrangThai = 0 AND (UID1 = ${uid} OR UID2 = ${uid})) AS f
        LEFT JOIN TINH_NGUYEN_VIEN tnv ON f.UID = tnv.UID
        LEFT JOIN TO_CHUC tc ON f.UID = tc.UID;`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async findReceivedRequestByUID(uid) {
    try {
      const query = `SELECT CASE
          WHEN tnv.HoTen IS NOT NULL THEN tnv.HoTen
          ELSE tc.Ten
        END AS Ten, 
        CASE
          WHEN tnv.Email IS NOT NULL THEN tnv.Email
          ELSE tc.Email
        END AS Email,
        CASE
          WHEN tnv.HinhAnh IS NOT NULL THEN tnv.HinhAnh
          ELSE tc.HinhAnh
        END AS HinhAnh,
        CASE
          WHEN tnv.Email IS NOT NULL THEN 'tnv'
          ELSE 'tc'
        END AS LoaiTaiKhoan,
        f.UID AS uid
        FROM (SELECT CASE 
          WHEN UID1 = ${uid} THEN UID2
          WHEN UID2 = ${uid} THEN UID1
        END AS UID
        FROM BAN_BE
        WHERE NguoiGui != ${uid} AND TrangThai = 0 AND (UID1 = ${uid} OR UID2 = ${uid})) AS f
        LEFT JOIN TINH_NGUYEN_VIEN tnv ON f.UID = tnv.UID
        LEFT JOIN TO_CHUC tc ON f.UID = tc.UID;`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  static async getFriendByUID(uid) {
    try {
      const query = `SELECT 
      COALESCE(tnv.HoTen, tc.Ten) AS Ten,
      COALESCE(tnv.Email, tc.Email) AS Email,
      COALESCE(tnv.HinhAnh, tc.HinhAnh) AS HinhAnh,
      CASE WHEN tnv.Email IS NOT NULL THEN 'tnv' ELSE 'tc' END AS LoaiTaiKhoan,
      f.UID AS uid
    FROM (
      SELECT 
        CASE 
          WHEN UID1 = ${uid} THEN UID2
          ELSE UID1
        END AS UID
      FROM BAN_BE
      WHERE TrangThai = 1
        AND (UID1 = ${uid} OR UID2 = ${uid})
    ) AS f
    LEFT JOIN TINH_NGUYEN_VIEN tnv ON f.UID = tnv.UID
    LEFT JOIN TO_CHUC tc ON f.UID = tc.UID;`;

      const [rows] = await pool.query(query);
      return rows;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }
}

module.exports = FriendService;
