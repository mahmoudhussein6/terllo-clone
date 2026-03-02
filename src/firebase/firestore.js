import { db } from "./config";
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    onSnapshot,
    serverTimestamp,
    orderBy,
    getDocs,
    setDoc,
    arrayUnion
} from "firebase/firestore";

export const boardsCollection = collection(db, "boards");
export const usersCollection = collection(db, "users");
export const invitationsCollection = collection(db, "invitations");

// --- User Helpers ---
export const createUserProfile = async (userId, email) => {
    return setDoc(doc(db, "users", userId), {
        email,
        userId,
        createdAt: serverTimestamp(),
    });
};

export const getUserByEmail = async (email) => {
    const q = query(usersCollection, where("email", "==", email));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

export const getBoardMembers = async (memberIds) => {
    if (!memberIds || memberIds.length === 0) return [];
    const q = query(usersCollection, where("userId", "in", memberIds));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// --- Board Helpers ---
export const createBoard = async (userId, title) => {
    const docRef = await addDoc(boardsCollection, {
        title,
        ownerId: userId,
        members: [userId],
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

export const addMemberToBoard = async (boardId, userId) => {
    const boardRef = doc(db, "boards", boardId);
    return updateDoc(boardRef, {
        members: arrayUnion(userId)
    });
};

export const deleteBoard = async (boardId) => {
    return deleteDoc(doc(db, "boards", boardId));
};

export const subscribeToUserBoards = (userId, onUpdate) => {
    const q = query(boardsCollection, where("members", "array-contains", userId));
    return onSnapshot(q, (snapshot) => {
        const boards = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        onUpdate(boards);
    });
};

export const subscribeToBoard = (boardId, onUpdate) => {
    return onSnapshot(doc(db, "boards", boardId), (doc) => {
        if (doc.exists()) {
            onUpdate({ id: doc.id, ...doc.data() });
        }
    });
};

// --- Invitation Helpers ---
export const sendInvitation = async (boardId, boardTitle, senderEmail, receiverId) => {
    return addDoc(invitationsCollection, {
        boardId,
        boardTitle,
        senderEmail,
        receiverId,
        status: 'pending',
        createdAt: serverTimestamp(),
    });
};

export const subscribeToUserInvitations = (userId, onUpdate) => {
    const q = query(invitationsCollection, where("receiverId", "==", userId), where("status", "==", "pending"));
    return onSnapshot(q, (snapshot) => {
        const invites = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        onUpdate(invites);
    });
};

export const acceptInvitation = async (inviteId, boardId, userId) => {
    const inviteRef = doc(db, "invitations", inviteId);
    await updateDoc(inviteRef, { status: 'accepted' });
    return addMemberToBoard(boardId, userId);
};

export const declineInvitation = async (inviteId) => {
    const inviteRef = doc(db, "invitations", inviteId);
    return updateDoc(inviteRef, { status: 'declined' });
};

// --- Column Helpers ---
export const getColumnsRef = (boardId) => collection(db, "boards", boardId, "columns");

export const createColumn = async (boardId, title) => {
    const colRef = getColumnsRef(boardId);
    return addDoc(colRef, {
        title,
        createdAt: serverTimestamp(),
        order: Date.now(),
    });
};

export const deleteColumn = async (boardId, columnId) => {
    // Also delete tasks in this column to be clean
    const tasksRef = getTasksRef(boardId);
    const q = query(tasksRef, where("columnId", "==", columnId));
    const snapshot = await getDocs(q);

    // Manual deletion of associated tasks
    const deletePromises = snapshot.docs.map(tDoc => deleteDoc(tDoc.ref));
    await Promise.all(deletePromises);

    return deleteDoc(doc(db, "boards", boardId, "columns", columnId));
};

export const deleteTask = async (boardId, taskId) => {
    return deleteDoc(doc(db, "boards", boardId, "tasks", taskId));
};


export const subscribeToColumns = (boardId, onUpdate) => {
    const q = query(getColumnsRef(boardId), orderBy("order", "asc"));
    return onSnapshot(q, (snapshot) => {
        const columns = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        onUpdate(columns);
    });
};

// --- Task Helpers ---
export const getTasksRef = (boardId) => collection(db, "boards", boardId, "tasks");

export const createTask = async (boardId, columnId, title, status = "Not Selected") => {
    const tasksRef = getTasksRef(boardId);
    return addDoc(tasksRef, {
        title,
        columnId,
        status,
        assignedTo: null,
        createdAt: serverTimestamp(),
        order: Date.now(),
    });
};

export const subscribeToTasks = (boardId, onUpdate) => {
    const q = query(getTasksRef(boardId), orderBy("order", "asc"));
    return onSnapshot(q, (snapshot) => {
        const tasks = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        onUpdate(tasks);
    });
};

export const updateTask = async (boardId, taskId, updates, userId, userName) => {
    const taskRef = doc(db, "boards", boardId, "tasks", taskId);

    // If status changed, log an activity
    if (updates.status) {
        await addDoc(collection(db, "boards", boardId, "activities"), {
            taskId,
            type: 'status_change',
            newStatus: updates.status,
            userId,
            userName: userName || 'Someone',
            timestamp: serverTimestamp(),
        });
    }

    return updateDoc(taskRef, updates);
};

export const subscribeToBoardActivity = (boardId, onUpdate) => {
    const q = query(
        collection(db, "boards", boardId, "activities"),
        orderBy("timestamp", "desc")
    );
    return onSnapshot(q, (snapshot) => {
        const activities = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        onUpdate(activities);
    });
};

export const boardRef = (boardId) => doc(db, "boards", boardId);
export const columnRef = (boardId, columnId) => doc(db, "boards", boardId, "columns", columnId);
