const pool = require("../utils/mysql.util");

class VolunteerService {
  static async getVolunteers() {
    try {
      const [rows] = await pool.query(
        "SELECT * FROM my_database.TINH_NGUYEN_VIEN;"
      );
      return rows;
    } catch (error) {
      console.error("Error VolunteerService.getVolunteers", error);
      throw error;
    }
  }

  static async getVolunteersByAttribute(attribute, value) {
    try {
      const [rows] = await pool.query(
        `USE my_database;
        SELECT
            tnv.*,
            px.Ten as PhuongXa,
            qh.Ten as QuanHuyen,
            tt.Ten as TinhThanh,
            px.DonVi as DonViPhuongXa,
            qh.DonVi as DonViQuanHuyen,
            tt.DonVi as DonViTinhThanh
        FROM
            TINH_NGUYEN_VIEN tnv
            JOIN PHUONG_XA px ON tnv.MaPhuongXa = px.MaSo
            JOIN QUAN_HUYEN qh ON px.MaQuanHuyen = qh.MaSo
            JOIN TINH_THANH tt ON qh.MaTinhThanh = tt.MaSo
        WHERE
            tnv.${attribute} = ${value};`
      );
      return rows[1];
    } catch (error) {
      console.error("Error VolunteerService.getVolunteersByAttribute", error);
      throw error;
    }
  }

  static async findVolunteerByEmail(email) {
    try {
      const [rows] = await pool.query(
        `USE my_database;
        SELECT
            tnv.*,
            px.Ten as PhuongXa,
            qh.Ten as QuanHuyen,
            tt.Ten as TinhThanh,
            px.DonVi as DonViPhuongXa,
            qh.DonVi as DonViQuanHuyen,
            tt.DonVi as DonViTinhThanh
        FROM
            TINH_NGUYEN_VIEN tnv
            JOIN PHUONG_XA px ON tnv.MaPhuongXa = px.MaSo
            JOIN QUAN_HUYEN qh ON px.MaQuanHuyen = qh.MaSo
            JOIN TINH_THANH tt ON qh.MaTinhThanh = tt.MaSo
        WHERE
            tnv.Email like '%${email}%';`
      );
      return rows[1];
    } catch (err) {
      console.error("Error VolunteerService.findVolunteerByEmail", err);
      throw err;
    }
  }

  static async findVolunteerByName(name) {
    try {
      const [rows] = await pool.query(
        `USE my_database;
        SELECT
            tnv.*,
            px.Ten as PhuongXa,
            qh.Ten as QuanHuyen,
            tt.Ten as TinhThanh,
            px.DonVi as DonViPhuongXa,
            qh.DonVi as DonViQuanHuyen,
            tt.DonVi as DonViTinhThanh
        FROM
            TINH_NGUYEN_VIEN tnv
            JOIN PHUONG_XA px ON tnv.MaPhuongXa = px.MaSo
            JOIN QUAN_HUYEN qh ON px.MaQuanHuyen = qh.MaSo
            JOIN TINH_THANH tt ON qh.MaTinhThanh = tt.MaSo
        WHERE
            tnv.HoTen like '%${name}%';`
      );
      return rows[1];
    } catch (err) {
      console.error("Error VolunteerService.findVolunteerByName", err);
      throw err;
    }
  }

  static async insertVolunteer(
    HoTen,
    NgaySinh,
    SDT,
    GioiTinh,
    MaDiaChi,
    Email,
    HinhAnh,
    SoNha,
    TenDuong,
    KhuVuc,
    MaPhuongXa
  ) {
    try {
      const [rows] = await pool.execute(
        `INSERT INTO my_database.TINH_NGUYEN_VIEN (HoTen, NgaySinh, SDT, GioiTinh, MaDiaChi,Email, HinhAnh, SoNha, TenDuong, KhuVuc, MaPhuongXa) VALUES ('${HoTen}', '${NgaySinh}', '${SDT}', '${GioiTinh}', ${MaDiaChi}, '${Email}', '${HinhAnh}', '${SoNha}', '${TenDuong}', '${KhuVuc}', ${MaPhuongXa});`
      );
      return rows;
    } catch (err) {
      console.error("Error VolunteerService.insertVolunteer", err);
      throw err;
    }
  }
}

module.exports = VolunteerService;
