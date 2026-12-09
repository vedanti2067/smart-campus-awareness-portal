import { auth, db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
function studentLogin() {
    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    const students = [
        { name: "Vedanti", id: "SC2026-001", password: "1234" },
        { name: "Student2", id: "SC2026-002", password: "1234" },
        { name: "Student3", id: "SC2026-003", password: "1234" }
    ];

    const student = students.find(s =>
        s.name.toLowerCase() === name.toLowerCase() &&
        s.id === id &&
        s.password === password
    );

    if (student) {
        localStorage.setItem("studentName", student.name);
        localStorage.setItem("studentId", student.id);
        window.location.href = "dashboard.html";
    } else {
        message.textContent = "Invalid Student Name, ID or Password.";
        message.style.color = "#b42318";
    }
}

function registerEvent(eventName) {
    const message = document.getElementById("eventMessage");

    message.innerHTML = `
        <div class="card">
            <h2>🎉 Event Registration</h2>
            <h3>${eventName}</h3>

            <form id="eventRegistrationForm">
                <label>Student Name</label>
                <input type="text" id="regName" required>

                <label>Department</label>
                <input type="text" id="regDepartment" required>

                <label>Year</label>
                <select id="regYear" required>
                    <option value="">Select Year</option>
                    <option>First Year</option>
                    <option>Second Year</option>
                    <option>Third Year</option>
                    <option>Final Year</option>
                </select>

                <button type="submit">Submit Registration</button>
            </form>

            <p id="registrationMessage"></p>
        </div>
    };

    document.getElementById("eventRegistrationForm")
        .addEventListener("submit", async function(e) {
            e.preventDefault();

            try {
                await addDoc(collection(db, "event_registrations"), {
                    eventName: eventName,
                    name: document.getElementById("regName").value,
                    department: document.getElementById("regDepartment").value,
                    year: document.getElementById("regYear").value,
                    date: new Date().toLocaleString()
                });

                document.getElementById("registrationMessage").textContent =
                    "✅ Registration submitted successfully!";

                this.reset();

            } catch (error) {
                document.getElementById("registrationMessage").textContent =
                    "Error: " + error.message;
            }
        });
}
window.registerEvent = registerEvent;

const lostFoundForm = document.getElementById("lostFoundForm");

if (lostFoundForm) {

    const reportedItems = document.getElementById("reportedItems");

  async function displayReports() {
    try {
        const snapshot = await getDocs(collection(db, "lost_found"));
        reportedItems.innerHTML = "";

        if (snapshot.empty) {
            reportedItems.textContent = "No reports submitted yet.";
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
                " | Description: " + report.description +
                " | Contact: " + report.contact;

            const date = document.createElement("p");
            date.textContent = "Reported on: " + report.date;

            card.append(title, details, date);
            reportedItems.appendChild(card);
        });
    } catch (error) {
        reportedItems.textContent = "Error loading reports: " + error.message;
    }
}


lostFoundForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const status = document.getElementById("itemStatus").value;
    const itemName = document.getElementById("itemName").value.trim();
    const location = document.getElementById("itemLocation").value.trim();
    const description = document.getElementById("itemDescription").value.trim();
    const contact = document.getElementById("contactNumber").value.trim();
    const message = document.getElementById("lostFoundMessage");

    const newReport = {
        status,
        itemName,
        location,
        description,
        contact,
        date: new Date().toLocaleString()
    };

    try {
        await addDoc(collection(db, "lost_found"), newReport);

        message.textContent = "✅ Report submitted successfully!";
        lostFoundForm.reset();
        displayReports();

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
});


    displayReports();
}
function showTour(place) {
    const message = document.getElementById("tourMessage");
    message.textContent = "📍 " + place + " selected. More campus information will be displayed here.";
}
const feedbackForm = document.getElementById("feedbackForm");

if (feedbackForm) {
    feedbackForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("feedbackName").value.trim();
        const type = document.getElementById("feedbackType").value;
        const feedback = document.getElementById("feedbackText").value.trim();
        const message = document.getElementById("feedbackMessage");

        try {
            await addDoc(collection(db, "feedback"), {
                name: name,
                type: type,
                message: feedback,
                date: new Date().toLocaleString()
            });

            message.textContent = "✅ Feedback submitted successfully!";
            feedbackForm.reset();

        } catch (error) {
            message.textContent = "Error: " + error.message;
        }
    });
}
}
const surveyForm = document.getElementById("surveyForm");

if (surveyForm) {
    surveyForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const message = document.getElementById("surveyMessage");

        message.textContent =
            "✅ Thank you! Your survey response has been recorded successfully.";

        surveyForm.reset();
    });
}
function showCulturalRegistration() {
    const form = document.getElementById("culturalRegistration");

    if (form) {
        form.style.display = "block";
    }
}

const culturalForm = document.getElementById("culturalForm");

if (culturalForm) {

    const culturalMessage =
        document.getElementById("culturalMessage");

    culturalForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name =
            document.getElementById("culturalName").value.trim();

        const department =
            document.getElementById("culturalDepartment").value.trim();

        const contact =
            document.getElementById("culturalContact").value.trim();

        const registrations =
            JSON.parse(
                localStorage.getItem("culturalRegistrations")
            ) || [];

        const newRegistration = {
            name: name,
            department: department,
            contact: contact,
            date: new Date().toLocaleString()
        };

        registrations.unshift(newRegistration);

        localStorage.setItem(
            "culturalRegistrations",
            JSON.stringify(registrations)
        );

        culturalMessage.textContent =
            "✅ Registration submitted successfully!";

        culturalForm.reset();

        displayCulturalRegistrations();
    });
}
function displayCulturalRegistrations() {

    const list =
        document.getElementById("culturalRegistrations");

    if (!list) {
        return;
    }

    const registrations =
        JSON.parse(
            localStorage.getItem("culturalRegistrations")
        ) || [];

    list.innerHTML = "";

    if (registrations.length === 0) {
        list.innerHTML =
            '<p class="small">No students registered yet.</p>';
        return;
    }

    registrations.forEach(function(registration, index) {

        const card = document.createElement("div");

        card.className = "card";

        card.innerHTML = `
            <h4>👤 ${registration.name}</h4>
            <p><strong>Department:</strong> ${registration.department}</p>
            <p class="small">
                Registered on: ${registration.date}
            </p>
        `;

        list.appendChild(card);
    });
}

displayCulturalRegistrations();

window.studentLogin = studentLogin;
window.registerEvent = registerEvent;
window.showTour = showTour;
window.showCulturalRegistration = showCulturalRegistration;

    registrations.forEach(function(registration, index) {

        const card = document.createElement("div");

        card.className = "card";

        card.innerHTML = `
            <h4>👤 ${registration.name}</h4>
            <p><strong>Department:</strong> ${registration.department}</p>
            <p class="small">
                Registered on: ${registration.date}
            </p>
        `;

        list.appendChild(card);
