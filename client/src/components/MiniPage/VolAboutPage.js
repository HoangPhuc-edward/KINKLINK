import {
  faIdCard,
  faLock,
  faMailBulk,
  faPerson,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import color from "../../assets/color";
import font from "../../assets/font";
import { formatDateTime } from "../../utils/format";

const VolAboutPage = ({
  vol,
  type = "normal",
  friendStatus,
  friendFunction,
}) => {
  return (
    <div className="container">
      {type === "normal" && (
        <h1
          className="title my-3"
          style={{ fontWeight: "bold", fontFamily: font.monsterrat }}
        >
          THÔNG TIN TÌNH NGUYỆN VIÊN
        </h1>
      )}
      <div className="row">
        <div className="col-md-12 d-flex flex-column align-items-center justify-content-center">
          <div
            style={{
              backgroundImage: `url(${vol?.HinhAnh})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              width: "4rem",
              height: "4rem",
              borderRadius: "50%",
            }}
          ></div>
          <h4
            className="mt-3"
            style={{
              fontWeight: "bold",
              fontFamily: font.monsterrat,
            }}
          >
            {vol?.HoTen}
          </h4>
          {type === "normal" && <h6>Chào mừng tình nguyện viên</h6>}
        </div>
      </div>
      <div className="row mt-4">
        <div className="col-md-8 border p-4" style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              top: 30,
              right: 30,
            }}
          >
            <FontAwesomeIcon
              icon={faIdCard}
              style={{ fontSize: "2rem" }}
              color={color.primary}
            />
          </div>

          <h5 style={{ fontWeight: "bold" }}>Ngày Sinh</h5>
          <span>{formatDateTime(vol.NgaySinh)}</span>

          <h5 className="mt-4" style={{ fontWeight: "bold" }}>
            Số điện thoại
          </h5>
          <span>{vol?.SDT}</span>

          <h5 className="mt-4" style={{ fontWeight: "bold" }}>
            Giới tính
          </h5>
          <span>{vol?.GioiTinh}</span>

          <h5 className="mt-4" style={{ fontWeight: "bold" }}>
            Địa chỉ
          </h5>
          <span>{vol?.DiaChi}</span>
        </div>
        <div className="col-md-4">
          <div className="border p-4" style={{ position: "relative" }}>
            <div
              style={{
                position: "absolute",
                top: 30,
                right: 30,
              }}
            >
              <FontAwesomeIcon
                icon={faMailBulk}
                style={{ fontSize: "2rem" }}
                color={color.primary}
              />
            </div>

            <h5 style={{ fontWeight: "bold" }}>Email</h5>
            <span>{vol?.Email}</span>
          </div>

          {(type === "normal" || friendStatus === "self") && (
            <div
              className="border p-4"
              style={{
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 30,
                  right: 30,
                }}
              >
                <FontAwesomeIcon
                  icon={faLock}
                  style={{ fontSize: "2rem" }}
                  color={color.primary}
                />
              </div>

              <h5 style={{ fontWeight: "bold" }}>Mật khẩu</h5>
              <span>*******</span>
            </div>
          )}

          {type !== "normal" && friendStatus !== "self" && (
            <div
              className="border p-4"
              style={{
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 30,
                  right: 30,
                }}
              >
                <FontAwesomeIcon
                  icon={faPerson}
                  style={{ fontSize: "2rem" }}
                  color={color.primary}
                />
              </div>

              <h5 style={{ fontWeight: "bold" }}>Bạn bè</h5>

              {friendStatus === null && <span>Đang kiểm tra...</span>}
              {friendStatus === "friend" && (
                <div>
                  <h6 style={{ fontStyle: "italic", color: "gray" }}>
                    Các bạn đang là bạn bè
                  </h6>
                  <button
                    onClick={() => friendFunction(vol?.UID, "remove")}
                    style={{
                      backgroundColor: color.primary,
                      border: "none",
                      color: "white",
                      padding: "0.5rem 1rem",
                      borderRadius: "0.5rem",
                      marginTop: "10px",
                      cursor: "pointer",
                    }}
                  >
                    Hủy kết bạn
                  </button>
                </div>
              )}
              {friendStatus === "not_friend" && (
                <button
                  className="btn btn-primary"
                  style={{ backgroundColor: color.primary, border: "none" }}
                  onClick={() => friendFunction(vol?.UID, "add")}
                >
                  Thêm bạn bè
                </button>
              )}
              {friendStatus === "pending" && <span>Đang chờ xác nhận...</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolAboutPage;
