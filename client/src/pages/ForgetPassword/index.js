import React from "react";
import { checkEmailExists, forgotPassword } from "../../firebase/auth";
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";
import color from "../../assets/color";
import registerImg from "../../assets/img/register.png";
import font from "../../assets/font";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const auth = getAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const email = event.target.email.value;
    const result = await checkEmailExists(auth, email);
    if (result) {
      forgotPassword(auth, email);
      alert("Đã gửi email đặt lại mật khẩu!");
      navigate("/login");
    } else {
      alert("Email không tồn tại trong hệ thống!");
    }
  };

  return (
    <div>
      <div className="container-fluid vh-100">
        <div className="row h-100">
          <div className="col-12 col-md-6 d-flex flex-column justify-content-center align-items-center px-5">
            <button
              className="btn btn-light mb-3 rounded-pill shadow-sm"
              onClick={() => navigate(-1)}
              aria-label="Quay lại"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="me-2" /> Quay lại
            </button>
            <h1
              style={{
                color: color.primary,
                fontSize: "2.4rem",
                fontWeight: "800",
                textAlign: "left",
                fontFamily: font.monsterrat,
                marginBottom: "1rem",
              }}
            >
              Trang quên mật khẩu
            </h1>

            <form
              onSubmit={handleSubmit}
              style={{ width: "90%", maxWidth: 420 }}
            >
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control shadow-sm"
                  id="email"
                  placeholder="Nhập địa chỉ email của bạn"
                  required
                />
              </div>
              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{
                    backgroundColor: color.primary,
                    borderColor: color.primary,
                  }}
                >
                  Gửi yêu cầu
                </button>
              </div>
            </form>
          </div>

          <div
            className="col-12 col-md-6 d-flex align-items-center justify-content-center"
            style={{ backgroundColor: color.lightGray, overflow: "hidden" }}
          >
            <img
              src={registerImg}
              alt="register"
              className="img-fluid"
              style={{ objectFit: "cover", transform: "scale(1.6)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
