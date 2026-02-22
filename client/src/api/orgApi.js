import { getImageURL } from "../firebase/storage";
import { addValuesToDB, getValuesFromDB, updateValuesToDB } from "./api";

class OrgApi {
  static async addOrg(data) {
    const orgData = {
      Ten: data.Ten,
      MieuTa: data.MieuTa,
      SDT: data.SDT,
      MaDiaChi: parseInt(data.MaDiaChi, 10) || 1,
      Email: data.Email,
      HinhAnh: data.HinhAnh || "https://firebasestorage.googleapis.com/v0/b/open-heart-31eb3.firebasestorage.app/o/images%2Fadmin.png?alt=media&token=59caf6f1-209e-4c7f-8a13-af659314ce36",
      SoNha: data.SoNha || "Không",
      TenDuong: data.TenDuong || "Không",
      KhuVuc: data.KhuVuc || "Không",
      MaPhuongXa: data.MaPhuongXa || "Không",
    };

    return await addValuesToDB("orgs", JSON.stringify(orgData));
  }

  static async getOrgById(id) {
    const org = await getValuesFromDB(`orgs/search/MaSo/${id}`);
    let newOrg = org[0];
    return newOrg;
  }

  static async findOrgByEmail(email) {
    const org = await getValuesFromDB(`orgs/find/email/${email}`);
    return org;
  }

  static async findOrgByName(name) {
    const org = await getValuesFromDB(`orgs/find/name/${name}`);
    return org;
  }

  static async getOrgIdByEmail(email) {
    return await getValuesFromDB("orgs")
      .then((org) => {
        const orgFind = org.find((org) => {
          return org.Email === email;
        });

        return orgFind ? orgFind.MaSo : null;
      })
      .catch((error) => {
        console.error("Error:", error);
        return null;
      });
  }

  static async getOrgByEmail(email) {
    const org = await getValuesFromDB(`orgs/search/Email/'${email}'`);
    return org[0];
  }

  static async getOrgByUID(uid) {
    const org = await getValuesFromDB(`orgs/search/UID/'${uid}'`);
    return org[0];
  }

  static async addUIDToOrg(email, uid) {
    const result = await updateValuesToDB(
      `auth/update-org-uid`,
      JSON.stringify({
        email: email,
        uid: uid,
      })
    );
    return result;
  }
}

export default OrgApi;
