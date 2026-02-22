import {
  writeData,
  readData,
  isExistedInDatabase,
} from "../firebase/realtimedb";
import { sortStrings } from "../utils/utils";
import { ref, query, limitToLast, get } from "firebase/database";
import { database } from "../firebase";

class ChatApi {
  static async createPrivateConversation(uid1, uid2) {
    const url = "private_messages";
    const [first_uid, second_uid] = sortStrings(uid1, uid2);
    const id_conversation = `${first_uid}_${second_uid}`;
    await writeData(`${url}/${id_conversation}/users/${first_uid}`, {
      uid: first_uid,
      last_read: 0,
    });
    await writeData(`${url}/${id_conversation}/users/${second_uid}`, {
      uid: second_uid,
      last_read: 0,
    });
    return id_conversation;
  }

  static async createGroupConversation(group_id, member_uids) {
    const url = "group_messages";
    const payload = {
      members: member_uids.reduce((acc, uid) => {
        acc[uid] = {
          last_message: "",
          last_read: 0,
        };
        return acc;
      }, {}),
      created_at: Date.now(),
    };
    await writeData(`${url}/${group_id}/members`, payload);
    return payload;
  }

  static async sendPrivateMessage(sender_uid, receiver_uid, message) {
    const url = "private_messages";
    const timestamp = Date.now();

    const [first_uid, second_uid] = sortStrings(sender_uid, receiver_uid);
    const id_conversation = `${first_uid}_${second_uid}`;

    if (!(await isExistedInDatabase(`${url}/${id_conversation}/users`))) {
      await this.createPrivateConversation(sender_uid, receiver_uid);
    }

    const id_message = `${timestamp}`;

    const payload = {
      sender_uid: sender_uid,
      receiver_uid: receiver_uid,
      message: message,
      timestamp: timestamp,
    };
    writeData(`${url}/${id_conversation}/messages/${id_message}`, payload);
    return payload;
  }

  static async sendGroupMessage(sender_uid, group_id, message) {
    const url = "group_messages";
    const timestamp = Date.now();
    const id_message = `${timestamp}`;
    const payload = {
      sender_uid: sender_uid,
      message: message,
      timestamp: timestamp,
    };
    await writeData(`${url}/${group_id}/messages/${id_message}`, payload);
    await writeData(`${url}/${group_id}/members/${sender_uid}`, {
      last_message: message,
      last_read: timestamp,
    });
    return payload;
  }

  static async fetchGuestUIDList(my_uid) {
    const url = "private_messages";
    const snapshot = await readData(url);
    if (!snapshot) return [];
    const id_conversations = Object.keys(snapshot);
    const guest_list = id_conversations.map((id) => {
      const [first_uid, second_uid] = id.split("_");
      const guest_uid = first_uid === my_uid ? second_uid : first_uid;
      return guest_uid;
    });

    return guest_list;
  }

  static async fetchMessagesBetweenUsers(uid1, uid2) {
    const url = "private_messages";
    const [first_uid, second_uid] = sortStrings(uid1, uid2);
    const id_conversation = `${first_uid}_${second_uid}`;
    const snapshot = await readData(`${url}/${id_conversation}/messages`);
    if (!snapshot) return [];
    const messages = Object.values(snapshot);
    return messages;
  }

  static async fetchGroupMessages(group_id) {
    const url = "group_messages";
    const snapshot = await readData(`${url}/${group_id}/messages`);
    if (!snapshot) return [];
    const messages = Object.values(snapshot);
    return messages;
  }

  static async updateLastReadPrivateMessage(conversation_id, uid, timestamp) {
    const url = "private_messages";
    await writeData(`${url}/${conversation_id}/users/${uid}`, {
      last_read: timestamp,
    });
  }

  static async updateLastReadGroupMessage(group_id, uid, timestamp) {
    const url = "group_messages";
    await writeData(`${url}/${group_id}/members/${uid}`, {
      last_read: timestamp,
    });
  }

  static async checkPrivateConversationStatus(conversation_id, uid) {
    const url = "private_messages";
    const snapshot = await readData(`${url}/${conversation_id}/users/${uid}`);
    if (!snapshot) return 1;

    const lastMessage = async (path) => {
      const q = query(ref(database, path), limitToLast(1));
      const snapshot = await get(q);
      return snapshot.exists() ? Object.values(snapshot.val())[0] : null;
    };

    const last_msg = await lastMessage(`${url}/${conversation_id}/messages`);

    return snapshot.last_read >= (last_msg ? last_msg.timestamp : 0);
  }

  static async checkGroupConversationStatus(group_id, uid) {
    const url = "group_messages";
    const snapshot = await readData(`${url}/${group_id}/members/${uid}`);
    if (!snapshot) return 1;
    const lastMessage = async (path) => {
      const q = query(ref(database, path), limitToLast(1));
      const snapshot = await get(q);
      return snapshot.exists() ? Object.values(snapshot.val())[0] : null;
    };

    const last_msg = await lastMessage(`${url}/${group_id}/messages`);
    
    return snapshot.last_read >= (last_msg ? last_msg.timestamp : 0);
  }

  static async isAnyUnreadMessage(uid) {
    const guestUIDList = await this.fetchGuestUIDList(uid);
    for (let i = 0; i < guestUIDList.length; i++) {
      const [first_uid, second_uid] = sortStrings(uid, guestUIDList[i]);
      const conversation_id = `${first_uid}_${second_uid}`;
      const isRead = await this.checkPrivateConversationStatus(
        conversation_id,
        uid
      );
      if (!isRead) {
        
        return true;
      }
    }

    const allGroupSnapshot = await readData(`group_messages`);
    if (allGroupSnapshot) {
      const groupIDs = Object.keys(allGroupSnapshot);
      for (let i = 0; i < groupIDs.length; i++) {
       
      
          const isRead = await this.checkGroupConversationStatus(
            groupIDs[i],
            uid
          );
          
          if (!isRead) {
            return true;
          }
        
      }
    }

    return false;
  }

}

export default ChatApi;
