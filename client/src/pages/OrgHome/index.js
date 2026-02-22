import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import EventApi from "../../api/eventApi";
import AddressApi from "../../api/addressApi";
import { useNavigate, useParams } from "react-router-dom";
import useModal from "../../hooks/useModal";
import EventModal from "../../components/Modal/EventModal";
import LocationApi from "../../api/locationApi";
import {
  formatAddress,
  formatDateTime,
  formatFullAddress,
  formatProvince,
} from "../../utils/format";
import OrgApi from "../../api/orgApi";
import "../../assets/css/Text.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faCity,
  faCoins,
  faGear,
  faHome,
  faMessage,
  faMoneyBill,
  faPaperclip,
  faPlus,
  faSignOut,
  faUser,
  faUserFriends,
} from "@fortawesome/free-solid-svg-icons";
import color from "../../assets/color";
import font from "../../assets/font";
import "../../assets/css/Sidebar.css";
import EnrollApi from "../../api/enrollApi";
import { getUser, logout } from "../../firebase/auth";
import EventHomePage from "../../components/MiniPage/EventHomePage";
import AppFooter from "../../components/AppFooter";
import OrgAboutPage from "../../components/MiniPage/OrgAboutPage";
import AddEventFormPage from "../../components/MiniPage/AddEventFormPage";
import EventListPage from "../../components/MiniPage/EventListPage";
import AnalyzeOrgPage from "../../components/MiniPage/AnalyzeOrgPage";
import ChatPage from "../../components/MiniPage/ChatPage";
import PaymentPage from "../../components/MiniPage/PaymentPage";
import EvaluationPage from "../../components/MiniPage/EvaluationPage";
import OrgDonationPage from "../../components/MiniPage/OrgDonationPage";
import FriendPage from "../../components/MiniPage/FriendPage";
import ChatApi from "../../api/chatApi";
import { set } from "firebase/database";
import FriendApi from "../../api/friendApi";

const SideBarElement = ({
  content,
  icon,
  name,
  showName,
  handleClick,
  isRead = false,
  isHaveRequest = false,
}) => {
  return (
    <button
      type="button"
      className={`sidebar-item ${content === name ? "active" : ""}`}
      onClick={() => handleClick(name)}
      style={{
        cursor: "pointer",
        border: "none",
        borderRadius: "1rem",
        marginTop: "1rem",
      }}
    >
      <FontAwesomeIcon icon={icon} style={{ marginRight: "0.5rem" }} />
      <span className="ms-2">{showName}</span>
      {showName === "Nhắn tin" && isRead && (
        <span
          style={{
            display: "inline-block",
            width: "8px",
            height: "8px",
            backgroundColor: "red",
            borderRadius: "50%",
            marginLeft: "2rem",
          }}
        ></span>
      )}
      
        {showName === "Bạn bè" && isHaveRequest && (
        <span
          style={{
            display: "inline-block",
            width: "8px",
            height: "8px",
            backgroundColor: "red",
            borderRadius: "50%",
            marginLeft: "2rem",
          }}
        ></span>
      )}
      
    </button>
  );
};

const OrgHome = () => {
  const [content, setContent] = useState("Home");
  const [events, setEvents] = useState([]);

  const { isShowing, toggle } = useModal();

  const [user, setUser] = useState(null);
  const [eventDetail, setEventDetail] = useState(null);
  const [address, setAddress] = useState(null);
  const [org, setOrg] = useState(null);
  const [isRead, setIsRead] = useState(false);
  const [isHaveRequest, setIsHaveRequest] = useState(false);
  const navigate = useNavigate();

  const contentList = [
    {
      icon: faHome,
      content: "Home",
      name: "Trang chủ",
    },
    {
      icon: faPlus,
      content: "AddEvent",
      name: "Thêm sự kiện",
    },
    {
      icon: faCity,
      content: "About",
      name: "Thông tin tổ chức",
    },
    {
      icon: faUserFriends,
      content: "Friends",
      name: "Bạn bè",
    },
    {
      icon: faBell,
      content: "Events",
      name: "Sự kiện của bạn",
    },
    {
      icon: faCoins,
      content: "Donations",
      name: "Quyên góp",
    },
    {
      icon: faGear,
      content: "Analytics",
      name: "Thống kê",
    },
    {
      icon: faMoneyBill,
      content: "Payments",
      name: "Thu chi sự kiện",
    },
    {
      icon: faPaperclip,
      content: "Evaluate",
      name: "Đánh giá sự kiện",
    },
    {
      icon: faMessage,
      content: "Chats",
      name: "Nhắn tin",
    },
  ];

  const handleNavClick = async (section) => {
    
    setContent(section);
    if (!user) return;
    const checkUnreadMessages = await ChatApi.isAnyUnreadMessage(user.localId);

    setIsRead(checkUnreadMessages);
  };

  const handleEventClick = (event) => {
    setEventDetail(event);
    toggle();
  };

  const fetchUser = async () => {
    const newUser = await getUser();
    if (newUser === null) {
      alert("Bạn cần đăng nhập để sử dụng chức năng này");
      navigate("/login");
    }

    const checkUnreadMessages = await ChatApi.isAnyUnreadMessage(
      newUser.localId
    );
    setIsRead(checkUnreadMessages);

    const receivedRequests = await FriendApi.getFriendReceivedRequests(newUser.localId);
    setIsHaveRequest(receivedRequests.length > 0);

    setUser(newUser);
  };

  const fetchOrg = async (user) => {
    if (!user) return;

    const my_id = await OrgApi.getOrgIdByEmail(user.email);
    if (!my_id) {
      alert("Không tìm thấy thông tin tài khoản");
      navigate("/login");
      return;
    }

    const myOrg = await OrgApi.getOrgById(my_id);
    myOrg.DiaChi = formatFullAddress(myOrg);
    setOrg(myOrg);
  };

  const fetchData = async (searchTerm) => {
    const events = await EventApi.getAllEvents();
    const updatedEvents = await Promise.all(
      events.map(async (event) => {
        const tochuc = await OrgApi.getOrgById(event.MaToChuc);
        const address = await AddressApi.getAddressById(event.MaDiaDiem);
        const location = await LocationApi.getLocationByWardId(
          address.MaPhuongXa
        );
        const updatedNgayBatDau = formatDateTime(event.NgayBatDau);
        const updatedNgayKetThuc = formatDateTime(event.NgayKetThuc);
        const soLuong = await EnrollApi.countEnrolls(event.MaSuKien);

        return {
          ...event,
          ToChuc: tochuc.Ten,
          HinhToChuc: tochuc.HinhAnh,
          ThanhPho: formatProvince(location),
          DiaDiem: formatAddress(location),
          NgayBatDau: updatedNgayBatDau,
          NgayKetThuc: updatedNgayKetThuc,
          SoLuong: soLuong,
        };
      })
    );
    const filteredEvents = updatedEvents.filter((event) =>
      event.TenSuKien.toLowerCase().includes(searchTerm)
    );

    setEvents(filteredEvents);
  };

  useEffect(() => {
    fetchUser();
    fetchData("");
  }, []);

  useEffect(() => {
    fetchOrg(user);
  }, [user]);

  return (
    <div style={{ position: "relative", minHeight: "150vh" }}>
      <div className="container mt-5">
        <EventModal isShowing={isShowing} hide={toggle} event={eventDetail} />

        <div className="row">
          <div className="col-md-3">
            <div className="list-group">
              <div className="box p-3 mb-3">
                <h1
                  className="text-center"
                  style={{
                    fontWeight: "bold",
                    color: color.primary,
                    fontFamily: font.monsterrat,
                  }}
                >
                  KINDLINK
                </h1>
                <h5
                  className="text-center"
                  style={{
                    fontWeight: "bold",
                    font: font.roboto,
                    color: "black",
                  }}
                >
                  Kết nối yêu thương
                </h5>
              </div>

              <div>
                <div className="d-flex flex-row align-items-center justify-content-center mb-4 ">
                  <div
                    style={{
                      backgroundImage: `url(${org?.HinhAnh})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      width: "4rem",
                      height: "4rem",
                      borderRadius: "50%",
                    }}
                  ></div>
                  <div className="ms-3">
                    <h6
                      className="mt-2 text-truncate"
                      style={{ fontWeight: "bold", maxWidth: "8rem" }}
                    >
                      {org?.Ten}
                    </h6>
                    <span
                      className="text-truncate"
                      style={{ maxWidth: "3rem" }}
                    >
                      {" "}
                      {org?.Email}
                    </span>
                  </div>
                </div>
                <div
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="ms-3 p-2 d-flex flex-row justify-content-center align-items-center"
                  style={{
                    fontWeight: "bold",
                    backgroundColor: "#EBEBEB",
                    borderRadius: "0.5rem",
                  }}
                >
                  <FontAwesomeIcon icon={faSignOut} />
                  <span className="ms-2">Đăng xuất</span>
                </div>
              </div>

              {contentList.map((item, index) => (
                <SideBarElement
                  key={index}
                  content={content}
                  icon={item.icon}
                  name={item.content}
                  showName={item.name}
                  handleClick={handleNavClick}
                  isRead={isRead}
                  isHaveRequest={isHaveRequest}
                />
              ))}
            </div>
          </div>
          <div className="col-md-9">
            <div className="content">
              {content === "Home" && (
                <EventHomePage handleEventClick={handleEventClick} />
              )}
              {content === "About" && <OrgAboutPage org={org} />}
              {content === "Friends" && <FriendPage />}
              {content === "Events" && (
                <EventListPage
                  handleEventClick={handleEventClick}
                  type={"org"}
                />
              )}
              {content === "Analytics" && <AnalyzeOrgPage />}
              {content === "AddEvent" && <AddEventFormPage org={org} />}
              {content === "Chats" && <ChatPage type={"org"} />}
              {content === "Evaluate" && <EvaluationPage org={org} />}
              {content === "Payments" && <PaymentPage org={org} />}
              {content === "Donations" && <OrgDonationPage org={org} />}
            </div>
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default OrgHome;
