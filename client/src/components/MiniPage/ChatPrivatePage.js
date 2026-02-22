import { useCallback, useEffect, useRef, useState } from "react";
import VolunteerApi from "../../api/volunteerApi";
import { getUser } from "../../firebase/auth";
import OrgApi from "../../api/orgApi";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import "bootstrap/dist/css/bootstrap.min.css";
import color from "../../assets/color";
import ChatApi from "../../api/chatApi";
import { sortStrings } from "../../utils/utils";
import { listenOnValue } from "../../firebase/realtimedb";
import FriendAPi from "../../api/friendApi";

const ChatPrivatePage = ({ type }) => {
  const [user, setUser] = useState(null);
  const [guestList, setGuestList] = useState([]);
  const [guess, setGuess] = useState(null);
  const [currentMessage, setCurrentMessage] = useState([]);
  const [textMessage, setTextMessage] = useState("");
  const [id_conversation, setIdConversation] = useState("");

  const messageEndRef = useRef(null);

  const fetchUser = useCallback(async () => {
    const myUser = await getUser();
    if (!myUser) return;

    if (type === "volunteer") {
      const vol = await VolunteerApi.getVolByEmail(myUser.email);
      setUser(vol);
    } else if (type === "org") {
      const org = await OrgApi.getOrgByEmail(myUser.email);
      setUser(org);
    }
  }, [type]);

  const changeCurrentConversation = async (guess_uid) => {
    const [first_uid, second_uid] = sortStrings(user.UID, guess_uid);
    const id_conversation = `${first_uid}_${second_uid}`;
    const currentTimestamp = Date.now();
    await ChatApi.updateLastReadPrivateMessage(
      id_conversation,
      user.UID,
      currentTimestamp
    );
    await fetchGuessList();
    setIdConversation(id_conversation);
    setGuess(guess_uid);
  };

  const fetchGuessList = useCallback(async () => {
    if (!user) return;

    const guessFetchList = await FriendAPi.getFriendsOfUser(user.UID);

    const guessList = [];
    for (let i = 0; i < guessFetchList.length; i++) {
      const conversation_id = sortStrings(user.UID, guessFetchList[i].uid).join(
        "_"
      );
      const isRead = await ChatApi.checkPrivateConversationStatus(
        conversation_id,
        user.UID
      );
      guessList.push({
        uid: guessFetchList[i].uid,
        name: guessFetchList[i].Ten,
        photo: guessFetchList[i].HinhAnh,
        email: guessFetchList[i].Email,
        isRead: isRead,
      });
    }
    setGuestList(guessList);

    // const guessUIDList = await ChatApi.fetchGuestUIDList(user.UID);
    // const guessList = [];
    // for (let i = 0; i < guessUIDList.length; i++) {
    //   const guess = {
    //     uid: guessUIDList[i],
    //     name: "",
    //     photo: "",
    //     email: "",
    //   };
    //   let profile = await VolunteerApi.getVolByUID(guessUIDList[i]);

    //   if (!profile) {
    //     profile = await OrgApi.getOrgByUID(guessUIDList[i].toString());
    //     guess.name = profile.Ten;
    //   } else {
    //     guess.name = profile.HoTen;
    //   }
    //   guess.photo = profile.HinhAnh;
    //   guess.email = profile.Email;
    //   guessList.push(guess);
    // }
    // setGuestList(guessList);
  }, [user]);

  const fetchCurrentMessage = useCallback(async () => {
    if (!guess) return;
    let myMessages = [];

    myMessages = await ChatApi.fetchMessagesBetweenUsers(user.UID, guess);

    myMessages.sort((a, b) => a.timestamp - b.timestamp);

    let currentList = [];
    let groupedMessages = [];
    let currentDate = "";

    myMessages.forEach((message) => {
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

      currentList.push({
        id: message.timestamp,
        message: message.message,
        time: gioPhut,
        sender: message.sender_uid,
        receiver: message.receiver_uid,
      });
    });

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
  }, [guess, user]);

  const sendMessage = async () => {
    if (!textMessage) return;
    await ChatApi.sendPrivateMessage(user.UID, guess, textMessage);
    setTextMessage("");
  };

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    fetchGuessList();
  }, [fetchGuessList]);

  useEffect(() => {
    fetchCurrentMessage();
  }, [fetchCurrentMessage]);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollTop = messageEndRef.current.scrollHeight;
    }
  }, [currentMessage]);

  useEffect(() => {
    if (id_conversation !== "") {
      listenOnValue(`private_messages/${id_conversation}`, (data) => {
        fetchCurrentMessage();
      });
    }
  }, [id_conversation, fetchCurrentMessage]);

  return (
    <div className="row">
      <div className="col-md-4">
        <ul
          className="list-group"
          style={{ maxHeight: "600px", overflowY: "auto" }}
        >
          {guestList.map((e) => (
            <li
              key={e.uid}
              className="list-group-item d-flex align-items-center"
              style={{
                cursor: "pointer",
                backgroundColor: guess === e.uid ? color.lightPrimary : "white",
              }}
              onClick={() => changeCurrentConversation(e.uid)}
            >
              <div
                className="me-3"
                style={{
                  backgroundImage: `url(${e.photo})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  width: "3rem",
                  height: "3rem",
                  borderRadius: "50%",
                }}
              ></div>
              <div>
                <h6 className="mb-0 text-truncate">{e.name}</h6>
                <small className="text-muted text-truncate">{e.email}</small>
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
                    mess.sender === user.UID ? "justify-content-end" : ""
                  } mb-2`}
                >
                  <div
                    className={`p-2 rounded`}
                    style={{
                      maxWidth: "70%",
                      minWidth: "20%",
                      backgroundColor:
                        mess.sender === user.UID
                          ? color.primary
                          : color.veryLighGray,
                      color: mess.sender === user.UID ? "white" : "black",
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

export default ChatPrivatePage;
