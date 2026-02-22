const {
  addValuesToDB,
  getValuesFromDB,
  deleteValuesFromDB,
  updateValuesToDB,
} = require("./api");

class FriendApi {
  static async getFriends(UID) {
    return await getValuesFromDB(`friends/find/'${UID}'`);
  }

  static async getFriendSentRequests(UID) {
    return await getValuesFromDB(`friends/sent_requests/'${UID}'`);
  }

  static async getFriendReceivedRequests(UID) {
    return await getValuesFromDB(`friends/received_requests/'${UID}'`);
  }

  static async getFriendsOfUser(UID) {
    return await getValuesFromDB(`friends/user/'${UID}'`);
  }

  static async sendFriendRequest(uid1, uid2) {
    const friendData = {
      UID1: `'${uid1}'`,
      UID2: `'${uid2}'`,
      NguoiGui: `'${uid1}'`,
      NgayTao: new Date().toISOString().split("T")[0],
      TrangThai: 0,
    };
    return await addValuesToDB("friends", JSON.stringify(friendData));
  }

  static async acceptFriendRequest(uid1, uid2) {
    const friendData = {
      UID1: `'${uid1}'`,
      UID2: `'${uid2}'`,
      NgayTao: new Date().toISOString().split("T")[0],
      TrangThai: 1,
    };
    return await updateValuesToDB("friends", JSON.stringify(friendData));
  }

  static async rejectFriendRequest(uid1, uid2) {
    return await deleteValuesFromDB(`friends`, {
      uid1: `'${uid1}'`,
      uid2: `'${uid2}'`,
    });
  }

  static async checkFriendStatus(uid1, uid2) {
    if (uid1 === uid2) {
      return "self";
    }
    const [first_uid, second_uid] = uid1 < uid2 ? [uid1, uid2] : [uid2, uid1];
    const friends = await getValuesFromDB(
      `friends/search/UID/"${first_uid}'${second_uid}"`
    );

    if (friends.length === 0) {
      return "not_friend";
    } else if (friends[0].TrangThai === 0) {
      return "pending";
    } else if (friends[0].TrangThai === 1) {
      return "friend";
    }
  }
}

export default FriendApi;
