
import { db } from "./firebase-config.js";

import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ======================================
// 1. HTML ELEMENTS
// ======================================

const teamList = document.getElementById("teamList");

const totalCount = document.getElementById("totalCount");

const availableCount =
    document.getElementById("availableCount");

const busyCount =
    document.getElementById("busyCount");

const searchInput =
    document.getElementById("searchInput");

const modal =
    document.getElementById("memberModal");

const memberForm =
    document.getElementById("memberForm");

const toast =
    document.getElementById("toast");

const connectionDot =
    document.getElementById("connectionDot");

const connectionText =
    document.getElementById("connectionText");

const submitMemberBtn =
    document.getElementById("submitMemberBtn");


// ======================================
// 2. FIREBASE COLLECTION
// ======================================

const membersCollection = collection(db, "teamMembers");

let members = [];

let isConnected = false;

let toastTimer;


// ======================================
// 3. NOTIFICATION
// ======================================

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// ======================================
// 4. CONNECTION STATUS
// ======================================

function setConnectionStatus(connected, message) {

    isConnected = connected;

    connectionDot.className = "connection-dot";

    if (connected) {

        connectionDot.classList.add("connected");

    } else {

        connectionDot.classList.add("error");

    }

    connectionText.textContent = message;

}


// ======================================
// 5. DISPLAY CURRENT DATE
// ======================================

function displayDate() {

    const date = new Date();

    document.getElementById("currentDate")
        .textContent = date.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

}


// ======================================
// 6. INITIAL SAMPLE DATA
// ======================================

const sampleMembers = [

    {
        name: "Alex Rivers",
        role: "Senior Developer",
        available: true
    },

    {
        name: "Samantha Chen",
        role: "UX Designer",
        available: false
    },

    {
        name: "Jordan Taylor",
        role: "Project Manager",
        available: true
    },

    {
        name: "Maria Garcia",
        role: "Marketing Lead",
        available: false
    },

    {
        name: "David Wilson",
        role: "Frontend Developer",
        available: true
    },

    {
        name: "Emily Johnson",
        role: "Backend Developer",
        available: false
    }

];


// Add sample data only if collection is empty.

async function initializeSampleData() {

    if (members.length !== 0) return;

    if (!isConnected) return;

    try {

        const promises = sampleMembers.map(member => {

            return addDoc(membersCollection, {
                ...member,
                createdAt: serverTimestamp()
            });

        });

        await Promise.all(promises);

        showToast("Sample team members added!");

    } catch (error) {

        console.error("Sample data error:", error);

        showToast("Unable to create sample data.");

    }

}


// ======================================
// 7. REAL-TIME DATABASE LISTENER
// ======================================

function listenToMembers() {

    const membersQuery = query(
        membersCollection,
        orderBy("createdAt", "asc")
    );

    onSnapshot(
        membersQuery,

        async snapshot => {

            const wasEmpty = members.length === 0;

            members = snapshot.docs.map(item => ({
                id: item.id,
                ...item.data()
            }));

            setConnectionStatus(
                true,
                "Connected to Firebase Firestore"
            );

            renderMembers();

            updateStatistics();

            document.getElementById("lastUpdated")
                .textContent =
                "Last synced: " +
                new Date().toLocaleTimeString();

            if (wasEmpty && members.length === 0) {

                await initializeSampleData();

            }

        },

        error => {

            console.error("Firebase listener error:", error);

            setConnectionStatus(
                false,
                "Database connection failed"
            );

            teamList.innerHTML = `
                <tr>
                    <td colspan="5" class="loading-cell">
                        Unable to load team members.
                        Check your Firebase setup and security rules.
                    </td>
                </tr>
            `;

            showToast("Firebase connection error.");

        }

    );

}


// ======================================
// 8. RENDER TEAM MEMBERS
// ======================================

function renderMembers() {

    const search = searchInput.value
        .trim()
        .toLowerCase();

    const filteredMembers = members.filter(member => {

        return (
            (member.name || "").toLowerCase().includes(search) ||
            (member.role || "").toLowerCase().includes(search)
        );

    });

    teamList.replaceChildren();

    if (filteredMembers.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.className = "loading-cell";

        cell.textContent = members.length === 0
            ? "No team members found."
            : "No matching team members found.";

        row.appendChild(cell);

        teamList.appendChild(row);

        document.getElementById("memberSummary").textContent =
            "Showing 0 members";

        return;

    }


    filteredMembers.forEach(member => {

        const row = document.createElement("tr");


        // NAME

        const nameCell = document.createElement("td");

        const nameContainer = document.createElement("div");

        nameContainer.className = "member-info";

        const avatar = document.createElement("span");

        avatar.className = "avatar";

        avatar.textContent = member.name
            .split(/\s+/)
            .map(word => word.charAt(0))
            .join("")
            .slice(0, 2)
            .toUpperCase();

        const name = document.createElement("span");

        name.textContent = member.name;

        nameContainer.append(avatar, name);

        nameCell.appendChild(nameContainer);


        // ROLE

        const roleCell = document.createElement("td");

        roleCell.className = "role-text";

        roleCell.textContent = member.role;


        // STATUS

        const statusCell = document.createElement("td");

        const badge = document.createElement("span");

        const available = member.available === true;

        badge.className = available
            ? "status available"
            : "status busy";

        badge.textContent = available
            ? "● AVAILABLE"
            : "● BUSY";

        statusCell.appendChild(badge);


        // TOGGLE

        const toggleCell = document.createElement("td");

        const label = document.createElement("label");

        label.className = "toggle";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = available;

        checkbox.setAttribute(
            "aria-label",
            `Set ${member.name} availability`
        );

        const slider = document.createElement("span");

        slider.className = "slider";

        checkbox.addEventListener("change", async () => {

            await changeAvailability(
                member.id,
                checkbox.checked,
                checkbox
            );

        });

        label.append(checkbox, slider);

        toggleCell.appendChild(label);


        // DELETE

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {

            await deleteMember(member.id);

        });

        actionCell.appendChild(deleteButton);


        // APPEND ROW

        row.append(
            nameCell,
            roleCell,
            statusCell,
            toggleCell,
            actionCell
        );

        teamList.appendChild(row);

    });


    document.getElementById("memberSummary")
        .textContent =
        `Showing ${filteredMembers.length} of ${members.length} members`;

}


// ======================================
// 9. CHANGE AVAILABILITY IN FIRESTORE
// ======================================

async function changeAvailability(memberId, newStatus, checkbox) {

    if (!isConnected) {

        checkbox.checked = !newStatus;

        showToast("Database is not connected.");

        return;

    }

    checkbox.disabled = true;

    try {

        const memberRef = doc(
            db,
            "teamMembers",
            memberId
        );

        await updateDoc(memberRef, {

            available: newStatus,

            updatedAt: serverTimestamp()

        });

        showToast(
            newStatus
                ? "Member is now Available"
                : "Member is now Busy"
        );

        // The real-time listener refreshes the UI.

    } catch (error) {

        console.error("Availability update failed:", error);

        checkbox.checked = !newStatus;

        showToast("Unable to update availability.");

    } finally {

        checkbox.disabled = false;

    }

}


// ======================================
// 10. UPDATE STATISTICS
// ======================================

function updateStatistics() {

    const total = members.length;

    const available = members.filter(
        member => member.available === true
    ).length;

    const busy = total - available;

    totalCount.textContent = total;

    availableCount.textContent = available;

    busyCount.textContent = busy;

}


// ======================================
// 11. SEARCH MEMBERS
// ======================================

searchInput.addEventListener("input", () => {

    renderMembers();

});


// ======================================
// 12. OPEN MODAL
// ======================================

document.getElementById("addMemberBtn")
    .addEventListener("click", () => {

        modal.classList.add("active");

        document.getElementById("memberName").focus();

    });


// ======================================
// 13. CLOSE MODAL
// ======================================

document.getElementById("closeModal")
    .addEventListener("click", () => {

        modal.classList.remove("active");

    });


modal.addEventListener("click", event => {

    if (event.target === modal) {

        modal.classList.remove("active");

    }

});


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        modal.classList.remove("active");

    }

});


// ======================================
// 14. ADD NEW MEMBER
// ======================================

memberForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (!isConnected) {

        showToast("Firebase is not connected.");

        return;

    }

    const name = document.getElementById("memberName")
        .value.trim();

    const role = document.getElementById("memberRole")
        .value.trim();

    if (!name || !role) {

        showToast("Please enter all details.");

        return;

    }

    submitMemberBtn.disabled = true;

    submitMemberBtn.textContent = "Adding...";

    try {

        await addDoc(membersCollection, {

            name: name,

            role: role,

            available: true,

            createdAt: serverTimestamp(),

            updatedAt: serverTimestamp()

        });

        memberForm.reset();

        modal.classList.remove("active");

        showToast("Team member added successfully!");

    } catch (error) {

        console.error("Add member error:", error);

        showToast("Unable to add team member.");

    } finally {

        submitMemberBtn.disabled = false;

        submitMemberBtn.textContent = "Add Team Member";

    }

});


// ======================================
// 15. DELETE MEMBER
// ======================================

async function deleteMember(memberId) {

    if (!isConnected) {

        showToast("Database is not connected.");

        return;

    }

    const member = members.find(
        item => item.id === memberId
    );

    if (!member) return;

    const confirmation = confirm(
        `Delete ${member.name} from the team?`
    );

    if (!confirmation) return;

    try {

        await deleteDoc(
            doc(db, "teamMembers", memberId)
        );

        showToast("Member deleted successfully!");

    } catch (error) {

        console.error("Delete member error:", error);

        showToast("Unable to delete member.");

    }

}


// ======================================
// 16. START APPLICATION
// ======================================

function startApplication() {

    displayDate();

    listenToMembers();

}

startApplication();
