import { useState } from "react";
import axios from "axios";
import { readData, writeData } from "../../firebase/realtimedb";
import ChatApi from "../../api/chatApi";
import { getUser } from "../../firebase/auth";
import VolunteerApi from "../../api/volunteerApi";
import ProfileModal from "../../components/Modal/ProfileModal";
import useModal from "../../hooks/useModal";
import LocationApi from "../../api/locationApi";
import { formatFullAddress } from "../../utils/format";
import FriendApi from "../../api/friendApi";

const IP_WEBCAM_URL = "http://192.168.1.10:8080/shot.jpg"; // đổi theo IP bạn

const CaptureFromIPWebcam = () => {
  const [senderUid, setSenderUid] = useState(getUser().uid);
  const [eventId, setEventId] = useState("");

  const sendGroupMessage = async () => {
    const groupId = eventId;
    const message = `Tin nhắn từ ${senderUid} tại sự kiện ${eventId}`;
    try {
      await ChatApi.sendGroupMessage(senderUid, groupId, message);
      console.log("Đã gửi tin nhắn nhóm thành công");
    } catch (error) {
      console.error("Lỗi gửi tin nhắn nhóm:", error);
    }
  };

  const checkMessagesFromSender = async () => {
    const groupId = eventId;
    try {
      const messages = await ChatApi.checkGroupConversationStatus(
        groupId,
        senderUid
      );
      if (messages) {
        console.log("Có tin nhắn từ senderUid");
      } else {
        console.log("Không có tin nhắn từ senderUid");
      }
    } catch (error) {
      console.error("Lỗi kiểm tra tin nhắn:", error);
    }
  };

  const fetchGroupMessages = async () => {
    const groupId = eventId;
    try {
      const messages = await ChatApi.fetchGroupMessages(groupId);
      console.log("Danh sách tin nhắn nhóm:", messages);
    } catch (error) {
      console.error("Lỗi lấy danh sách tin nhắn nhóm:", error);
    }
  };

  return (
    <div>
      <h5>Nhập uid</h5>
      <input
        type="text"
        value={senderUid}
        onChange={(e) => setSenderUid(e.target.value)}
      />
      <h5>Nhập sự kiện</h5>
      <input
        type="text"
        value={eventId}
        onChange={(e) => setEventId(e.target.value)}
      />
      <button onClick={sendGroupMessage}>Gửi tin nhắn nhóm</button>

      <button onClick={checkMessagesFromSender}>
        Check xem có tin nhắn từ senderUid
      </button>

      <button onClick={fetchGroupMessages}>Lấy danh sách tin nhắn</button>
    </div>
  );
};

export default CaptureFromIPWebcam;
