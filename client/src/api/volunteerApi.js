import { getImageURL } from "../firebase/storage";
import { addValuesToDB, getValuesFromDB, updateValuesToDB } from "./api";

class VolunteerApi {
  static async addVolunteer(data) {
    const volunteerData = {
      HoTen: data.HoTen,
      NgaySinh: data.NgaySinh,
      SDT: data.SDT,
      GioiTinh: data.GioiTinh,
      MaDiaChi: parseInt(data.MaDiaChi, 10),
      Email: data.Email,
      HinhAnh: data.HinhAnh || "https://firebasestorage.googleapis.com/v0/b/open-heart-31eb3.firebasestorage.app/o/images%2Fadmin.png?alt=media&token=59caf6f1-209e-4c7f-8a13-af659314ce36",
      SoNha: data.SoNha || "Không",
      TenDuong: data.TenDuong || "Không",
      KhuVuc: data.KhuVuc || "Không",
      MaPhuongXa: data.MaPhuongXa || "Không",
    };

    return await addValuesToDB("volunteers", JSON.stringify(volunteerData));
  }

  static async getVolById(id) {
    const vol = await getValuesFromDB(`volunteers/search/MaSo/${id}`);
    return vol[0];
  }

  static async getVolByEmail(email) {
    const vol = await getValuesFromDB(`volunteers/search/Email/'${email}'`);
    return vol[0];
  }

  static async getVolByUID(uid) {
    const vol = await getValuesFromDB(`volunteers/search/UID/'${uid}'`);
    return vol[0];
  }

  static async getVolIdByEmail(email) {
    const vol = await getValuesFromDB(`volunteers/search/Email/'${email}'`);
    console.log(vol);
    if (vol.length > 0) {
      return vol[0].MaSo;
    }
    return null;
  }

  static async getVolByAttribute(attribute, value) {
    const vol = await getValuesFromDB(
      `volunteers/search/${attribute}/${value}`
    );
    return vol;
  }

  static async findVolByEmail(email) {
    const vol = await getValuesFromDB(`volunteers/find/Email/${email}`);
    return vol;
  }

  static async findVolByName(name) {
    const vol = await getValuesFromDB(`volunteers/find/name/${name}`);
    return vol;
  }

  static async addUIDToVol(email, uid) {
    const result = await updateValuesToDB(
      `auth/update-volunteer-uid`,
      JSON.stringify({
        email: email,
        uid: uid,
      })
    );
    return result;
  }
}

export default VolunteerApi;
