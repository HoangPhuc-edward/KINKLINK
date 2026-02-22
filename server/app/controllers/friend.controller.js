const FriendService = require("../services/friend.service");

class FriendController {
  static async getAllFriends(req, res) {
    try {
      const friends = await FriendService.getAllFriends();
      res.status(200).json(friends);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getFriendsByAttribute(req, res) {
    try {
      const attribute = req.params.attribute;
      const value = req.params.value;
      const friends = await FriendService.getFriendsByAttribute(
        attribute,
        value
      );
      res.status(200).json(friends);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async findFriendByUID(req, res) {
    try {
      const uid = req.params.uid;
      const relation = await FriendService.findFriendByUID(uid);
      res.status(200).json(relation);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async findSentRequestByUID(req, res) {
    try {
      const uid = req.params.uid;
      const requests = await FriendService.findSentRequestByUID(uid);
      res.status(200).json(requests);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async findReceivedRequestByUID(req, res) {
    try {
      const uid = req.params.uid;
      const requests = await FriendService.findReceivedRequestByUID(uid);
      res.status(200).json(requests);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getFriendByUID(req, res) {
    try {
      const uid = req.params.uid;
      const friends = await FriendService.getFriendByUID(uid);
      res.status(200).json(friends);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async createFriend(req, res) {
    try {
      const { UID1, UID2, NguoiGui, NgayTao, TrangThai } = req.body;
      if (!UID1 || !UID2) {
        return res
          .status(400)
          .json({ message: "Missing required fields: UID1 or UID2" });
      }

      const created = await FriendService.createFriend(
        UID1,
        UID2,
        NguoiGui,
        NgayTao ? NgayTao : new Date(),
        typeof TrangThai !== "undefined" ? TrangThai : 0
      );

      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async updateFriend(req, res) {
    try {
      const { UID1, UID2, NgayTao, TrangThai } = req.body;
      if (!UID1 || !UID2) {
        return res
          .status(400)
          .json({ message: "Missing required fields: UID1 or UID2" });
      }

      const updated = await FriendService.updateFriend(
        UID1,
        UID2,
        NgayTao,
        TrangThai
      );
      res.status(200).json(updated);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async deleteFriend(req, res) {
    try {
      const { uid1, uid2 } = req.body;
      const deleted = await FriendService.deleteFriend(uid1, uid2);
      res.status(200).json(deleted);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = FriendController;
