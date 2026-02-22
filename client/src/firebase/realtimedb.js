import { get, onChildAdded, onValue, ref, set } from "firebase/database";
import { database } from "../firebase";

const writeData = async (url, data) => {
  await set(ref(database, url), data);
};

const readData = async (url) => {
  const dbRef = ref(database, url);
  const snapshot = await get(dbRef);
  return snapshot.exists() ? snapshot.val() : null;
};

const listenChildAdded = (url, callback) => {
  const dbRef = ref(database, url);
  return onChildAdded(dbRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    }
  });
};

const listenOnValue = (url, callback) => {
  const dbRef = ref(database, url);
  return onValue(dbRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    }
  });
};

const isExistedInDatabase = async (data_path) => {
  const dbRef = ref(database, data_path);
  const snapshot = await get(dbRef);
  return snapshot.exists();
};

export {
  writeData,
  readData,
  listenChildAdded,
  listenOnValue,
  isExistedInDatabase,
};
