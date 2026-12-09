import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    collection,
    addDoc,
    doc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    where,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// FACULTY LOGIN
window.facultyLogin = async function () {
    const email = document.getElementById("facultyEmail").value;
    const password = document.getElementById("facultyPassword").value;
    const message = document.getElementById("loginMessage");

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const adminSnap = await getDoc(doc(db, "admins", result.user.uid));

        if (!adminSnap.exists() || adminSnap.data().role !== "admin") {
            await signOut(auth);
            message.textContent = "Access denied. Faculty only.";
            return;
        }

        document.getElementById("loginSection").style.display = "none";
        document.getElementById("adminSection").style.display = "block";
        loadNotices();
        loadEvents();
        loadLostFound();
        loadEventRegistrations();
        loadFeedback();

    } catch (error) {
        message.textContent = "Login failed: " + error.message;
    }
};

// CHECK LOGIN
onAuthStateChanged(auth, async (user) => {
    if (!user) return;

    const adminSnap = await getDoc(doc(db, "admins", user.uid));

    if (adminSnap.exists() && adminSnap.data().role === "admin") {
        document.getElementById("loginSection").style.display = "none";
        document.getElementById("adminSection").style.display = "block";
        loadNotices();
        loadEvents();
        loadLostFound();
        loadEventRegistrations();
        loadFeedback();
    }
});

// LOGOUT
window.facultyLogout = async function () {
    await signOut(auth);
    location.reload();
};

// ADD NOTICE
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
        loadNotices();

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
};

// ADD EVENT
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

// LOAD EXISTING NOTICES
async function loadNotices() {
    const container = document.getElementById("manageNotices");
    if (!container) return;

    container.innerHTML = "Loading notices...";

    try {
        const q = await getDocs(
            collection(db, "notices")
        );

        container.innerHTML = "";

        if (q.empty) {
            container.textContent = "No notices available.";
            return;
        }

        q.forEach((item) => {
            const notice = item.data();

            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = notice.title || "Untitled Notice";

            const description = document.createElement("p");
            description.textContent = notice.description || "";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editNotice(item.id, notice);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteNotice(item.id);

            card.append(title, description, editButton, deleteButton);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Unable to load notices: " + error.message;
    }
}

// EDIT NOTICE
window.editNotice = async function (id, notice) {
    const title = prompt("Enter notice title:", notice.title || "");
    if (title === null) return;

    const description = prompt(
        "Enter notice description:",
        notice.description || ""
    );
    if (description === null) return;

    try {
        await updateDoc(doc(db, "notices", id), {
            title: title,
            description: description
        });

        alert("Notice updated successfully!");
        loadNotices();

    } catch (error) {
        alert("Unable to update notice: " + error.message);
    }
};

// DELETE NOTICE
window.deleteNotice = async function (id) {
    if (!confirm("Are you sure you want to delete this notice?")) return;

    try {
        await deleteDoc(doc(db, "notices", id));
        alert("Notice deleted successfully!");
        loadNotices();

    } catch (error) {
        alert("Unable to delete notice: " + error.message);
    }
};
// LOAD EXISTING EVENTS
async function loadEvents() {
    const container = document.getElementById("manageEvents");
    if (!container) return;

    try {
        const q = query(collection(db, "events"), where("status", "==", "published"));
const snapshot = await getDocs(q);
        container.innerHTML = "";

        if (snapshot.empty) {
            container.textContent = "No events available.";
            return;
        }

        snapshot.forEach((eventDoc) => {
            const event = eventDoc.data();

            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = event.title || "Campus Event";

            const description = document.createElement("p");
            description.textContent = event.description || "";

            const date = document.createElement("p");
            date.textContent = "Date: " + (event.date || "Not specified");

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.onclick = () => editEvent(eventDoc.id, event);

            const del = document.createElement("button");
            del.textContent = "Delete";
            del.onclick = () => deleteEvent(eventDoc.id);

            card.append(title, description, date, edit, del);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Unable to load events: " + error.message;
    }
}

window.editEvent = async function(id, event) {
    const title = prompt("Enter event title:", event.title || "");
    if (title === null) return;

    const description = prompt("Enter description:", event.description || "");
    if (description === null) return;

    const date = prompt("Enter event date:", event.date || "");
    if (date === null) return;

    try {
        await updateDoc(doc(db, "events", id), {
            title,
            description,
            date
        });
        alert("Event updated!");
        loadEvents();
    } catch (error) {
        alert(error.message);
    }
};

window.deleteEvent = async function(id) {
    if (!confirm("Delete this event?")) return;

    try {
        await deleteDoc(doc(db, "events", id));
        alert("Event deleted!");
        loadEvents();
    } catch (error) {
        alert(error.message);
    }
};
// LOAD LOST AND FOUND REPORTS
window.loadLostFound = async function() {
    const container = document.getElementById("manageLostFound");

    if (!container) return;

    try {
        const snapshot = await getDocs(collection(db, "lost_found"));

        container.innerHTML = "";

        if (snapshot.empty) {
            container.textContent = "No reports available.";
            return;
        }

        snapshot.forEach((reportDoc) => {
            const report = reportDoc.data();

            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = report.status + " - " + report.itemName;

            const details = document.createElement("p");
            details.textContent =
                "Location: " + report.location +
                " | Description: " + report.description;

            const contact = document.createElement("p");
            contact.textContent = "Contact: " + report.contact;

            card.append(title, details, contact);
            const editBtn = document.createElement("button");
editBtn.textContent = "Edit";

editBtn.onclick = async function () {
    const newDescription = prompt("Enter updated description:", report.description);

    if (newDescription === null) return;

    await updateDoc(doc(db, "lost_found", reportDoc.id), {
        description: newDescription
    });

    loadLostFound();
};

const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";

deleteBtn.onclick = async function () {
    if (confirm("Delete this report?")) {
        await deleteDoc(doc(db, "lost_found", reportDoc.id));
        loadLostFound();
    }
};

card.append(editBtn, deleteBtn);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Error loading reports: " + error.message;
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) loadEvents();
});
// LOAD EVENT REGISTRATIONS
window.loadEventRegistrations = async function() {
    const container = document.getElementById("manageEventRegistrations");

    if (!container) return;

    try {
        const snapshot = await getDocs(collection(db, "event_registrations"));

        container.innerHTML = "";

        if (snapshot.empty) {
            container.textContent = "No event registrations yet.";
            return;
        }

        snapshot.forEach((registrationDoc) => {
            const registration = registrationDoc.data();

            const card = document.createElement("div");
            card.className = "card";

            card.innerHTML = `
                <h3>${registration.eventName}</h3>
                <p>Name: ${registration.name}</p>
                <p>Department: ${registration.department}</p>
                <p>Year: ${registration.year}</p>
                <p>Registered on: ${registration.date}</p>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Error loading registrations: " + error.message;
    }
};
<!-- Manage Student Feedback -->
<div class="card">
    <h2>💬 Manage Student Feedback</h2>
    <div id="manageFeedback">
        <p>Loading feedback...</p>
    </div>
</div>
// LOAD STUDENT FEEDBACK
window.loadFeedback = async function() {
    const container = document.getElementById("manageFeedback");
    if (!container) return;

    try {
        const snapshot = await getDocs(collection(db, "feedback"));
        container.innerHTML = "";

        if (snapshot.empty) {
            container.textContent = "No feedback submitted yet.";
            return;
        }

        snapshot.forEach((feedbackDoc) => {
            const feedback = feedbackDoc.data();

            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = feedback.type || "Feedback";

            const details = document.createElement("p");
            details.textContent =
                "Name: " + (feedback.name || "Anonymous") +
                " | Message: " + (feedback.message || "");

            const date = document.createElement("p");
            date.textContent = "Submitted on: " + (feedback.date || "");

            card.append(title, details, date);
            container.appendChild(card);
        });
    } catch (error) {
        container.textContent = "Error loading feedback: " + error.message;
    }
};
