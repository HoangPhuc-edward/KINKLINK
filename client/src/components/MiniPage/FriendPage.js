import React, { useCallback, useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faSearch, faTimes } from "@fortawesome/free-solid-svg-icons";
import VolunteerApi from "../../api/volunteerApi";
import OrgApi from "../../api/orgApi";
import useModal from "../../hooks/useModal";
import ProfileModal from "../Modal/ProfileModal";
import { formatFullAddress } from "../../utils/format";
import { getUser } from "../../firebase/auth";
import FriendApi from "../../api/friendApi";
import color from "../../assets/color";
import font from "../../assets/font";

const FriendPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [attributeSearch, setAttributeSearch] = useState("name");
  const [userSearch, setUserSearch] = useState("all");
  const [userList, setUserList] = useState([]);

  const [modalUser, setModalUser] = useState(null);
  const { isShowing, toggle } = useModal();
  const [friendStatus, setFriendStatus] = useState(null);
  const [userType, setUserType] = useState("volunteer");

  const [sentRequestList, setSentRequestList] = useState([]);
  const [receivedRequestList, setReceivedRequestList] = useState([]);

  const [viewMode, setViewMode] = useState("received");

  const attributeSearchOptions = [
    {
      value: "choose",
      label: "Chọn thuộc tính",
    },
    {
      value: "name",
      label: "Tên",
    },
    {
      value: "email",
      label: "Email",
    },
  ];

  const userSearchOptions = [
    { value: "all", label: "Chọn loại tài khoản" },
    { value: "volunteer", label: "Tình nguyện viên" },
    { value: "organization", label: "Tổ chức từ thiện" },
  ];

  const fetchVolunteer = useCallback(async () => {
    try {
      if (attributeSearch === "choose" || searchTerm.trim() === "") {
        return;
      }
      if (attributeSearch === "name") {
        const volunteers = await VolunteerApi.findVolByName(searchTerm);
        console.log("Volunteers found by name:", volunteers);
        setUserList(volunteers);
      } else if (attributeSearch === "email") {
        const volunteers = await VolunteerApi.findVolByEmail(searchTerm);
        console.log("Volunteers found by email:", volunteers);
        setUserList(volunteers);
      }
    } catch (error) {
      console.error("Error fetching volunteers:", error);
    }
  }, [attributeSearch, searchTerm]);

  const fetchOrganization = useCallback(async () => {
    try {
      if (attributeSearch === "choose" || searchTerm.trim() === "") {
        return;
      }
      if (attributeSearch === "name") {
        const orgs = await OrgApi.findOrgByName(searchTerm);
        console.log("Organizations found by name:", orgs);
        setUserList(orgs);
      } else if (attributeSearch === "email") {
        const orgs = await OrgApi.findOrgByEmail(searchTerm);
        console.log("Organizations found by email:", orgs);
        setUserList(orgs);
      }
    } catch (error) {
      console.error("Error fetching organizations:", error);
    }
  }, [attributeSearch, searchTerm]);

  const fetchUser = useCallback(() => {
    if (attributeSearch === "choose" || searchTerm.trim() === "") {
      setUserList([]);
      return;
    }
    if (userSearch === "volunteer") {
      fetchVolunteer();
    } else if (userSearch === "organization") {
      fetchOrganization();
    } else {
      setUserList([]);
    }
  }, [
    userSearch,
    attributeSearch,
    searchTerm,
    fetchVolunteer,
    fetchOrganization,
  ]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleClickUser = (user, type = "none") => {
    const formattedUser = {
      ...user,
      DiaChi: formatFullAddress(user),
    };
    updateFriendStatus(user.UID);
    setModalUser(formattedUser);
    setUserType(type !== "none" ? type : userSearch);
    toggle();
  };

  const fetchRequests = async () => {
    try {
      const currentUser = await getUser();

      const sentRequests = await FriendApi.getFriendSentRequests(
        currentUser.localId
      );
      setSentRequestList(sentRequests);

      const receivedRequests = await FriendApi.getFriendReceivedRequests(
        currentUser.localId
      );
      setReceivedRequestList(receivedRequests);
    } catch (error) {
      console.error("Error fetching friend sentRequests:", error);
    }
  };

  const acceptFriendRequest = async (uid) => {
    try {
      const currentUser = await getUser();
      const result = await FriendApi.acceptFriendRequest(
        currentUser.localId,
        uid
      );
      console.log("Accept friend request result:", result);
      alert("Đã chấp nhận lời mời kết bạn");

      fetchRequests();
    } catch (error) {
      console.error("Error accepting friend request:", error);
    }
  };

  const rejectFriendRequest = async (uid) => {
    try {
      const currentUser = await getUser();
      await FriendApi.rejectFriendRequest(currentUser.localId, uid);
      alert("Đã từ chối lời mời kết bạn");
      fetchRequests();
    } catch (error) {
      console.error("Error rejecting friend request:", error);
    }
  };

  const updateFriendStatus = async (uid2) => {
    try {
      const currentUser = await getUser();
      const uid1 = currentUser.localId;
      const status = await FriendApi.checkFriendStatus(uid1, uid2);
      setFriendStatus(status);
      return status;
    } catch (error) {
      console.error("Error checking friend status:", error);
      return null;
    }
  };

  const friendFunction = async (uid2, action) => {
    try {
      const currentUser = await getUser();
      const uid1 = currentUser.localId;
      if (action === "add") {
        await FriendApi.sendFriendRequest(uid1, uid2);
        alert("Đã gửi lời mời kết bạn");
        fetchRequests();
        updateFriendStatus(uid2);
      }
      if (action === "remove") {
        await FriendApi.rejectFriendRequest(uid1, uid2);
        alert("Đã xóa bạn bè");
        fetchRequests();
        updateFriendStatus(uid2);
      }
    } catch (error) {
      console.error("Error in friendFunction:", error);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="container mt-4">
      <h1
          className="title my-3"
          style={{ fontWeight: "bold", fontFamily: font.monsterrat }}
        >
          TÌM BẠN BÈ
        </h1>
      <ProfileModal
        isShowing={isShowing}
        hide={toggle}
        profile={modalUser}
        type={userType}
        friendStatus={friendStatus}
        friendFunction={friendFunction}
      />

      {/* Search Bar */}
      <div className="row mb-4">
        <div className="col-md-12 d-flex align-items-center">
          <FontAwesomeIcon icon={faSearch} className="me-2" />
          <input
            type="text"
            className="form-control me-2"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="form-select me-2"
            value={attributeSearch}
            onChange={(e) => setAttributeSearch(e.target.value)}
          >
            {attributeSearchOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className="form-select"
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
          >
            {userSearchOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* User List */}
      <div className="row">
        <div className="col-md-6">
          <div
            className="list-group"
            style={{ maxHeight: "400px", overflowY: "auto" }}
          >
            {userList.length > 0 ? (
              userList.map((user, index) => (
                <div
                  key={index}
                  className="list-group-item d-flex align-items-center"
                  onClick={() => handleClickUser(user)}
                  style={{
                    cursor: "pointer",
                    border: `1px solid ${color.lightGray}`,
                    borderRadius: "20px",
                    marginBottom: "10px",
                    height: "4rem",
                    padding: "0rem",
                  }}
                >
                  <div
                    style={{
                      width: "4rem",
                      height: "4rem",
                      flexShrink: 0,
                      overflow: "hidden",
                      borderTopLeftRadius: "20px",
                      borderBottomLeftRadius: "20px",
                    }}
                  >
                    <img
                      src={user.HinhAnh}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </div>
                  <div
                    className="ms-3 text-start"
                    style={{ overflow: "hidden" }}
                  >
                    <p
                      className="mb-1"
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        fontWeight: "bold",
                      }}
                    >
                      {userSearch === "volunteer" ? user.HoTen : user.Ten}
                    </p>
                    <p
                      className="mb-0 text-muted"
                      style={{
                        fontSize: "0.9rem",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.Email}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-muted">Không có kết quả</div>
            )}
          </div>
        </div>

        {/* Invitations Toggle */}
        <div className="col-md-6">
          <div className="mb-3">
            <button
              style={{
                border: "none",
                backgroundColor:
                  viewMode === "received" ? color.primary : color.lightPrimary,
                padding: "0.5rem 1rem",
                marginRight: "10px",
                borderRadius: "10px",
                color: viewMode === "received" ? "white" : "black",
              }}
              onClick={() => setViewMode("received")}
            >
              Lời mời nhận được
            </button>
            <button
              style={{
                border: "none",
                backgroundColor:
                  viewMode === "sent" ? color.primary : color.lightPrimary,
                padding: "0.5rem 1rem",
                marginRight: "10px",
                borderRadius: "10px",
                color: viewMode === "sent" ? "white" : "black",
              }}
              onClick={() => setViewMode("sent")}
            >
              Lời mời đã gửi
            </button>
          </div>

          {viewMode === "received" ? (
            <div
              className="list-group"
              style={{ maxHeight: "400px", overflowY: "auto" }}
            >
              {receivedRequestList.length > 0 ? (
                receivedRequestList.map((request, index) => (
                  <div
                    key={index}
                    className="list-group-item d-flex align-items-center"
                    onClick={async () => {
                      if (request.LoaiTaiKhoan === "tnv") {
                        const volunteer = await VolunteerApi.getVolByUID(
                          request.uid
                        );

                        handleClickUser(volunteer, "volunteer");
                      } else {
                        const org = await OrgApi.getOrgByUID(request.uid);

                        handleClickUser(org, "organization");
                      }
                    }}
                    style={{
                      border: "none",
                      borderRadius: "20px",
                      marginBottom: "10px",
                      backgroundColor: color.veryLighGray,
                    }}
                  >
                    <img
                      src={request.HinhAnh}
                      alt=""
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "50%",
                        marginRight: "10px",
                      }}
                    />
                    <div>
                      <p
                        className="mb-1 text-truncate"
                        style={{ fontWeight: "bold", textOverflow: "ellipsis" }}
                      >
                        {request.Ten}
                      </p>
                      <p
                        className="mb-0 text-truncate"
                        style={{ textOverflow: "ellipsis" }}
                      >
                        {request.Email}
                      </p>
                    </div>
                    <div className="ms-auto">
                      <button
                        className="btn btn-success btn-sm me-2"
                        onClick={() => acceptFriendRequest(request.uid)}
                      >
                        <FontAwesomeIcon icon={faCheck} />
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => rejectFriendRequest(request.uid)}
                      >
                        <FontAwesomeIcon icon={faTimes} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted">Không có lời mời</div>
              )}
            </div>
          ) : (
            <div
              className="list-group"
              style={{ maxHeight: "400px", overflowY: "auto" }}
            >
              {sentRequestList.map((request, index) => (
                <div
                  key={index}
                  className="list-group-item d-flex align-items-center"
                  onClick={async () => {
                    if (request.LoaiTaiKhoan === "tnv") {
                      const volunteer = await VolunteerApi.getVolByUID(
                        request.uid
                      );
                      handleClickUser(volunteer, "volunteer");
                    } else {
                      const org = await OrgApi.getOrgByUID(request.uid);
                      handleClickUser(org, "organization");
                    }
                  }}
                  style={{
                    border: `none`,
                    borderRadius: "20px",
                    marginBottom: "10px",
                    backgroundColor: color.veryLighGray,
                  }}
                >
                  <img
                    src={request.HinhAnh}
                    alt=""
                    style={{
                      width: "50px",
                      height: "50px",
                      borderRadius: "50%",
                      marginRight: "10px",
                    }}
                  />
                  <div>
                    <p
                      className="mb-1 text-truncate"
                      style={{
                        fontWeight: "bold",
                      }}
                    >
                      {request.Ten}
                    </p>
                    <p className="mb-0">{request.Email}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FriendPage;
