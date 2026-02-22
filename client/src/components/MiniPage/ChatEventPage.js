import { use, useEffect, useRef, useState, useCallback } from "react";
import EventApi from "../../api/eventApi";
import EnrollApi from "../../api/enrollApi";
import { getUser } from "../../firebase/auth";
import OrgApi from "../../api/orgApi";
import VolunteerApi from "../../api/volunteerApi";
import { listenOnValue } from "../../firebase/realtimedb";

import ChatApi from "../../api/chatApi";  

import { formatDateTime } from "../../utils/format";
import {
  faArrowRight,
  faLessThanEqual,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import font from "../../assets/font";
import color from "../../assets/color";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { set } from "firebase/database";

const ChatEventPage = ({ type }) => {
  const [eventList, setEventList] = useState([]);
  const [event, setEvent] = useState(null);
 
  const [currentMessage, setCurrentMessage] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [imageLoadingStates, setImageLoadingStates] = useState({});

  const messageEndRef = useRef(null);
  const [textMessage, setTextMessage] = useState("");

  const fetchUser = useCallback(async () => {
    const myUser = await getUser();
    if (!myUser) return;

    if (type === "volunteer") {
      const vol = await VolunteerApi.getVolByEmail(myUser.email);
      setUser(vol);
    } else {
      const org = await OrgApi.getOrgByEmail(myUser.email);
      setUser(org);
    }
  }, [type]);

  const fetchEvent = useCallback(async () => {
  if (!user) return;
  setIsLoading(true);

  if (type === "volunteer") {
    const enrolls = await EnrollApi.getEnrollByVolunteerId(user.MaSo);
    const events = [];

    for (let i = 0; i < enrolls.length; i++) {
      const eventDetail = await EventApi.getEventDetailById(enrolls[i].MaSuKien);
      if (!eventDetail || !eventDetail[0]) continue;

      const currentEvent = eventDetail[0];

      // Kiểm tra xem event đã tồn tại trong danh sách chưa để tránh trùng lặp
      if (!events.some((item) => item.MaSuKien === currentEvent.MaSuKien)) {
        // Gọi API song song để tối ưu thời gian (Org Info và Chat Status)
        const [org, isRead] = await Promise.all([
          OrgApi.getOrgById(currentEvent.MaToChuc),
          ChatApi.checkGroupConversationStatus(currentEvent.MaSuKien, user.UID)
        ]);

        events.push({ 
          ...currentEvent, 
          TenTC: org ? org.Ten : "Tổ chức",
          isRead: isRead // Thêm thuộc tính isRead ở đây
        });
      }
    }
    setEventList(events);
  } else {
    // Trường hợp là Organization
    const rawEvents = await EventApi.getEventByOrgId(user.MaSo);
    
    // Sử dụng Promise.all để fetch trạng thái isRead cho tất cả event cùng lúc (nhanh hơn forEach)
    const eventsWithStatus = await Promise.all(
      rawEvents.map(async (e) => {
        const isRead = await ChatApi.checkGroupConversationStatus(e.MaSuKien, user.UID);
        return { 
          ...e, 
          TenTC: user.Ten,
          isRead: isRead 
        };
      })
    );
    setEventList(eventsWithStatus);
  }
  setIsLoading(false);
}, [user, type]);

  const fetchCurrentMessage = useCallback(async () => {
    if (!event) return;

    let myMessages = [];

    myMessages = await ChatApi.fetchGroupMessages(event.MaSuKien);

    myMessages.sort((a, b) => a.timestamp - b.timestamp);

    let currentList = [];
    let groupedMessages = [];
    let currentDate = "";

    for (let i = 0; i < myMessages.length; i++) {
      const message = myMessages[i];
      const date = new Date(message.timestamp);

      const ngayThang = date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const gioPhut = date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (ngayThang !== currentDate) {
        if (currentList.length > 0) {
          groupedMessages.push({ date: currentDate, mess: currentList });
        }
        currentDate = ngayThang;
        currentList = [];
      }

      let TenNguoiGui = "";
      if (message.sender_uid !== user.UID && type === "volunteer") {
        const orgSender = await OrgApi.getOrgByUID(message.sender_uid);
        TenNguoiGui = orgSender ? orgSender.Ten : "Tổ chức";
      } else if (message.sender_uid !== user.UID && type === "org") {
        const volSender = await VolunteerApi.getVolByUID(message.sender_uid);
        TenNguoiGui = volSender ? volSender.HoTen : "Tình nguyện viên";
      }

      currentList.push({
        id: message.timestamp,
        message: message.message,
        TenNguoiGui: TenNguoiGui,
        time: gioPhut,
        sender: message.sender_uid,
        isSender: message.sender_uid === user.UID,
      });
    };

    const ngayThangHomNay = new Date().toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

    if (currentList.length > 0) {
      groupedMessages.push({
        date: currentDate === ngayThangHomNay ? "Hôm nay" : currentDate,
        mess: currentList,
      });
    }

    setCurrentMessage(groupedMessages);
  }, [event]);

  const changeCurrentConversation = async (event) => {
    await ChatApi.updateLastReadGroupMessage(event.MaSuKien, user.UID, Date.now());
    await fetchCurrentMessage();
    setEvent(event);
  };

  const sendMessage = async () => {
    if (!textMessage) return;
      await ChatApi.sendGroupMessage(user.UID, event.MaSuKien, textMessage);
      setTextMessage("");
      fetchEvent();
      fetchCurrentMessage();
  };

 useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  useEffect(() => {
    fetchCurrentMessage();
  }, [fetchCurrentMessage]);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollTop = messageEndRef.current.scrollHeight;
    }
  }, [currentMessage]);

  useEffect(() => {
    if (event !== "") {
      listenOnValue(`group_messages/${event?.MaSuKien}`, (data) => {
        fetchCurrentMessage();
      });
    }
  }, [event, fetchCurrentMessage]);

  return (
    <div className="row">
      <div className="col-md-4">
        <ul
          className="list-group"
          style={{ maxHeight: "600px", overflowY: "auto" }}
        >
          {eventList.map((e) => (
            <li
              key={e?.MaSuKien}
              className="list-group-item d-flex align-items-center"
              style={{
                cursor: "pointer",
                backgroundColor:
                  e?.MaSuKien === event?.MaSuKien
                    ? color.lightPrimary
                    : "white",
              }}
              onClick={() => changeCurrentConversation(e)}
            >
              <div
                className="me-3"
                style={{
                  backgroundImage: e.HinhAnh !== "event.jpg" ? `url(${e.HinhAnh})` : `url(https://via.placeholder.com/150)`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  width: "3rem",
                  height: "3rem",
                  flexShrink: 0, // Đảm bảo hình ảnh không bị bóp méo khi chữ quá dài
                  borderRadius: "50%",
                }}
              ></div>

              {/* THÊM overflow-hidden VÀO ĐÂY */}
              <div className="overflow-hidden" style={{ minWidth: 0 }}>
                <h6 className="mb-0 text-truncate">{e.TenSuKien}</h6>
                <small className="text-muted text-truncate d-block">{e.TenTC}</small>
              </div>
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: e.isRead ? "transparent" : "red",
                  position: "absolute",
                  right: "15px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              ></div>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-md-8">
        <div
          className="border rounded p-3 mb-3"
          style={{ height: "400px", overflowY: "auto" }}
          ref={messageEndRef}
        >
          {currentMessage.map((message) => (
            <div key={message.date}>
              <div className="d-flex align-items-center my-3">
                <hr style={{ flexGrow: 1, borderTop: "1px solid gray" }} />
                <span
                  style={{
                    color: "gray",
                    fontSize: "0.9rem",
                    margin: "0 10px",
                    backgroundColor: "white",
                    padding: "0 5px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {message.date}
                </span>
                <hr style={{ flexGrow: 1, borderTop: "1px solid gray" }} />
              </div>

              {message.mess.map((mess) => (
                <div
                  key={mess.id}
                  className={`d-flex ${
                    mess.isSender ? "justify-content-end" : ""
                  } mb-2`}
                >
                  <div style={{ maxWidth: "70%" }}>
                    <h6 style={{ fontSize: "0.6rem" }}>{mess.TenNguoiGui}</h6>
                    <div
                      className={`p-2 rounded`}
                      style={{
                        backgroundColor: mess.isSender
                          ? color.primary
                          : "#EDEDED",
                        color: mess.isSender ? "white" : "black",
                        fontSize: "1rem",
                        fontWeight: "bold",
                      }}
                    >
                      {mess.message}
                      <div className="text-end">
                        <small
                          style={{
                            fontSize: "0.8rem",
                            fontWeight: "lighter",
                          }}
                        >
                          {mess.time}
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder="Nhập tin nhắn..."
            value={textMessage}
            onChange={(e) => setTextMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />
          <button
            className="btn"
            style={{ backgroundColor: color.primary }}
            onClick={() => {
              sendMessage();
            }}
          >
            <FontAwesomeIcon icon={faArrowRight} color="white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatEventPage;
