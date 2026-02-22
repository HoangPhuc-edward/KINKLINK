const FriendController = require("../controllers/friend.controller");

const express = require("express");
const router = express.Router();

router
  .route("/")
  .get(FriendController.getAllFriends)
  .post(FriendController.createFriend)
  .put(FriendController.updateFriend);

router.get("/search/:attribute/:value", FriendController.getFriendsByAttribute);
router.get("/find/:uid", FriendController.findFriendByUID);
router.get("/sent_requests/:uid", FriendController.findSentRequestByUID);
router.get(
  "/received_requests/:uid",
  FriendController.findReceivedRequestByUID
);
router.get("/user/:uid", FriendController.getFriendByUID);
router.delete("/", FriendController.deleteFriend);

module.exports = router;
