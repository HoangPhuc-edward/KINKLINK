import React from "react";
import ReactDOM from "react-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faX } from "@fortawesome/free-solid-svg-icons";
import color from "../../assets/color";
import OrgAboutPage from "../MiniPage/OrgAboutPage";
import VolAboutPage from "../MiniPage/VolAboutPage";

const sampleProfile = {
  HoTen: "Nguyen Van A",
  Ten: "To Chuc Tu Thien ABC",
  Email: "nguyenvana@example.com",
  NgaySinh: "1990-01-01",
  GioiTinh: "Nam",
  SDT: "0123456789",
  DiaChi: "123 Le Loi, Quan 1, TP HCM",
};

const ProfileModal = ({
  isShowing,
  hide,
  profile = sampleProfile,
  type,
  friendStatus,
  friendFunction,
}) => {
  return isShowing
    ? ReactDOM.createPortal(
        <React.Fragment>
          <div className="modal-overlay" onClick={() => hide()} />
          <div
            className="modal-wrapper"
            aria-modal
            aria-hidden
            tabIndex={-1}
            role="dialog"
          >
            <div
              className="w-100 d-flex flex-row align-items-center justify-content-between p-4"
              style={{
                padding: "2rem 2rem 0rem",
                backgroundColor: color.lightPrimary,
              }}
            >
              <h4 className="mb-0" style={{ fontWeight: "bold" }}>
                Thông tin người dùng
              </h4>
              <div
                onClick={() => hide()}
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <FontAwesomeIcon icon={faX} />
              </div>
            </div>
            <div className="p-4">
              {type === "volunteer" ? (
                <VolAboutPage
                  vol={profile}
                  type="modal"
                  friendStatus={friendStatus}
                  friendFunction={friendFunction}
                />
              ) : (
                <OrgAboutPage
                  org={profile}
                  type="modal"
                  friendStatus={friendStatus}
                  friendFunction={friendFunction}
                />
              )}
            </div>
          </div>
        </React.Fragment>,
        document.body
      )
    : null;
};

export default ProfileModal;
