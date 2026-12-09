import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Faculty Login
window.facultyLogin = async function () {
    const email = document.getElementById("facultyEmail").value;
    const password = document.getElementById("facultyPassword").value;
    const message = document.getElementById("loginMessage");

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);

        const adminRef = doc(db, "admins", result.user.uid);
        const adminSnap = await getDoc(adminRef);

        if (!adminSnap.exists() || adminSnap.data().role !== "admin") {
            await signOut(auth);
            message.textContent = "Access denied. Faculty only.";
            return;
        }

        document.getElementById("loginSection").style.display = "none";
        document.getElementById("adminSection").style.display = "block";

    } catch (error) {
        message.textContent = "Login failed: " + error.message;
    }
};

// Faculty Logout
window.facultyLogout = async function () {
    await signOut(auth);
    location.reload();
};

// Add Notice
window.addNotice = async function () {
    const message = document.getElementById("noticeMessage");

    try {
        await addDoc(collection(db, "notices"), {
            title: document.getElementById("noticeTitle").value,
            description: document.getElementById("noticeDescription").value,
            date: document.getElementById("noticeDate").value,
            category: document.getElementById("noticeCategory").value,
            status: "published"
        });

        message.textContent = "Notice published successfully!";

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
};

// Add Event
window.addEvent = async function () {
    const message = document.getElementById("eventMessage");

    try {
        await addDoc(collection(db, "events"), {
            title: document.getElementById("eventTitle").value,
            description: document.getElementById("eventDescription").value,
            date: document.getElementById("eventDate").value,
            venue: document.getElementById("eventVenue").value,
            status: "published"
        });

        message.textContent = "Event published successfully!";

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
};
