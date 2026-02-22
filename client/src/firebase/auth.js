import {
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../firebase";
import { getValuesFromDB } from "../api/api";

const loginAndGetUid = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    console.log("User signed in:", userCredential.user);
    const token = await userCredential.user.getIdToken();
    localStorage.setItem("token", token);
    return userCredential.user.uid;
  } catch (error) {
    console.error("Error signing in:", error);
    throw error;
  }
}


const handleLogin = (email, password, func) => {
  signInWithEmailAndPassword(auth, email, password)
    .then(async (userCredential) => {
      console.log("User signed in:", userCredential.user);
      const token = await userCredential.user.getIdToken();
      localStorage.setItem("token", token);
      func();
    })
    .catch((error) => {
      console.error("Error signing in:", error);
      alert("Đăng nhập thất bại");
    });
};

const getUser = async () => {
  const token = localStorage.getItem("token");
  if (!token) return null;
  try {
    const response = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyCdZ2nnbaGy5OnTXmdHQZILxRrW4Z_Q-7o",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
      }
    );

    const data = await response.json();
    if (data.users) return data.users[0];
  } catch (error) {
    console.error("Error verifying token:", error);
  }

  return null;
};

const registerUser = async (auth, email, password) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const token = await userCredential.user.getIdToken();
    localStorage.setItem("token", token);
    console.log("User registered:", userCredential.user.uid);
    return userCredential.user.uid;
  } catch (error) {
    throw error;
  }
};

const registerAndVerifyUser = async (
  auth,
  email,
  password,
  continueUrl = "http://localhost:3000/verification?type=success"
) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(cred.user, { url: continueUrl });
  await signOut(auth);
  return cred;
};

const logout = () => {
  signOut(auth)
    .then(() => {
      localStorage.removeItem("token");
      console.log("User logged out");
    })
    .catch((error) => {
      console.error("Error logging out:", error);
    });
};

const forgotPassword = (auth, email) => {
  sendPasswordResetEmail(auth, email)
    .then(() => {
      console.log("Password reset email sent");
    })
    .catch((error) => {
      console.error("Error sending password reset email:", error);
    });
};

const checkEmailExists = async (auth, email) => {
  const volFindList = await getValuesFromDB(
    `volunteers/search/Email/'${email}'`
  );
  const orgFindList = await getValuesFromDB(`orgs/search/Email/'${email}'`);
  return volFindList.length > 0 || orgFindList.length > 0;
};

export {
  handleLogin,
  registerUser,
  getUser,
  logout,
  registerAndVerifyUser,
  forgotPassword,
  checkEmailExists,
  loginAndGetUid,
};
