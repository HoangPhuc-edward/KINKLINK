const pool = require("../utils/mysql.util");

class OrgService {
  static async getOrgs() {
    try {
      const [rows] = await pool.execute("SELECT * FROM my_database.TO_CHUC;");
      return rows;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  static async getOrgsByAttribute(attribute, value) {
    try {
      const query = `USE my_database;
      SELECT
          tc.*,
          px.Ten as PhuongXa,
          qh.Ten as QuanHuyen,
          tt.Ten as TinhThanh,
          px.DonVi as DonViPhuongXa,
          qh.DonVi as DonViQuanHuyen,
          tt.DonVi as DonViTinhThanh
      FROM
          TO_CHUC tc
          JOIN PHUONG_XA px ON tc.MaPhuongXa = px.MaSo
          JOIN QUAN_HUYEN qh ON px.MaQuanHuyen = qh.MaSo
          JOIN TINH_THANH tt ON qh.MaTinhThanh = tt.MaSo
      WHERE
          tc.${attribute} = ${value};`;
      const [rows] = await pool.query(query);
      return rows[1];
    } catch (err) {
      console.error("Error fetching data from MySQL:", err);
      throw err;
    }
  }

  static async findOrgByEmail(email) {
    try {
      const query = `USE my_database;
      SELECT
          tc.*,
          px.Ten as PhuongXa,
          qh.Ten as QuanHuyen,
          tt.Ten as TinhThanh,
          px.DonVi as DonViPhuongXa,
          qh.DonVi as DonViQuanHuyen,
          tt.DonVi as DonViTinhThanh
      FROM
          TO_CHUC tc
          JOIN PHUONG_XA px ON tc.MaPhuongXa = px.MaSo
          JOIN QUAN_HUYEN qh ON px.MaQuanHuyen = qh.MaSo
          JOIN TINH_THANH tt ON qh.MaTinhThanh = tt.MaSo
      WHERE
          tc.Email like '${email}';`;
      const [rows] = await pool.query(query);
      return rows[1];
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  static async findOrgByName(name) {
    try {
      const query = `USE my_database;
      SELECT
          tc.*,
          px.Ten as PhuongXa,
          qh.Ten as QuanHuyen,
          tt.Ten as TinhThanh,
          px.DonVi as DonViPhuongXa,
          qh.DonVi as DonViQuanHuyen,
          tt.DonVi as DonViTinhThanh
      FROM
          TO_CHUC tc
          JOIN PHUONG_XA px ON tc.MaPhuongXa = px.MaSo
          JOIN QUAN_HUYEN qh ON px.MaQuanHuyen = qh.MaSo
          JOIN TINH_THANH tt ON qh.MaTinhThanh = tt.MaSo
      WHERE
          tc.Ten like '%${name}%';`;
      const [rows] = await pool.query(query);
      return rows[1];
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  static async insertOrg(
    Ten,
    MieuTa,
    SDT,
    MaDiaChi,
    Email,
    HinhAnh,
    SoNha,
    TenDuong,
    KhuVuc,
    MaPhuongXa
  ) {
    try {
      const query = `INSERT INTO my_database.TO_CHUC (Ten, MieuTa, SDT, MaDiaChi, Email, HinhAnh, SoNha, TenDuong, KhuVuc, MaPhuongXa) VALUES ('${Ten}', '${MieuTa}', '${SDT}', ${MaDiaChi}, '${Email}', '${HinhAnh}', '${SoNha}', '${TenDuong}', '${KhuVuc}', ${MaPhuongXa});`;
      const [rows] = await pool.execute(query);
      return rows;
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}

module.exports = OrgService;
