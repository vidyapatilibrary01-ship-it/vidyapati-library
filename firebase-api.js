// firebase-api.js — Master Firebase Auth & Firestore Engine
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    deleteDoc,
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAnSj0FMU7eh6dKpdIL29JAed8isHLVKMs",
    authDomain: "vidyapati-library.firebaseapp.com",
    projectId: "vidyapati-library",
    storageBucket: "vidyapati-library.firebasestorage.app",
    messagingSenderId: "214205867688",
    appId: "1:214205867688:web:00e85f7180f8267cad049d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const DEFAULT_LIBRARY_SETTINGS = {
    libraryName: "Vidyapati Library",
    tagline: "Self-Study Sanctuary",
    shortLocation: "Mahendru Post Office, Patna",
    address: "Near Mahendru Post Office, Ashok Rajpath, Patna 800006",
    phoneDisplay: "+91 91234 56789",
    phoneRaw: "919123456789",
    whatsapp: "919123456789",
    email: "contact@vidyapatilibrary.in",
    hours: "07:00 AM – 10:00 PM",
    dailyHoursCount: "15",
    totalSeats: 73,
    shifts: [
        { id: "morning",   name: "Morning Shift",     shortName: "Morning",   time: "07:00 AM – 12:00 PM", fee: 300, durationText: "5 Hours" },
        { id: "afternoon", name: "Afternoon Shift",   shortName: "Afternoon", time: "12:00 PM – 05:00 PM", fee: 300, durationText: "5 Hours" },
        { id: "evening",   name: "Evening Shift",     shortName: "Evening",   time: "05:00 PM – 10:00 PM", fee: 300, durationText: "5 Hours" },
        { id: "fullday",   name: "Full-Day Reserved", shortName: "Reserved",  time: "07:00 AM – 10:00 PM", fee: 600, durationText: "15 Hours" }
    ]
};

export const LibraryAPI = {
    // --- AUTH ---
    async loginAdmin(email, password) {
        return await signInWithEmailAndPassword(auth, email, password);
    },

    async logoutAdmin() {
        document.body.style.visibility = "hidden";
        await signOut(auth);
        window.location.replace("admin.html");
    },

    requireAuth(onAuthenticated) {
        // Mobile back button dabane par purana cached page turant chhupa kar reload karo
        window.addEventListener("pageshow", (event) => {
            if (event.persisted) {
                document.body.style.visibility = "hidden";
                window.location.reload();
            }
        });

        onAuthStateChanged(auth, (user) => {
            if (!user) {
                document.body.style.visibility = "hidden";
                window.location.replace("admin.html");
            } else {
                document.body.style.visibility = "visible";
                if (typeof onAuthenticated === "function") {
                    onAuthenticated(user);
                }
            }
        });
    },

    // --- LIBRARY SETTINGS (PROFILE) ---
    async getSettings() {
        try {
            const snap = await getDoc(doc(db, "settings", "library_profile"));
            if (snap.exists()) {
                return { ...DEFAULT_LIBRARY_SETTINGS, ...snap.data() };
            }
            return DEFAULT_LIBRARY_SETTINGS;
        } catch (err) {
            console.error("Error loading settings:", err);
            return DEFAULT_LIBRARY_SETTINGS;
        }
    },

    async saveSettings(newSettings) {
        await setDoc(doc(db, "settings", "library_profile"), newSettings, { merge: true });
        return true;
    },

    // --- STUDENTS ---
    async getStudents() {
        const snap = await getDocs(collection(db, "students"));
        const list = [];
        snap.forEach((docSnap) => {
            list.push({ id: docSnap.id, ...docSnap.data() });
        });
        return list;
    },

    async addStudent(studentObj) {
        await setDoc(doc(db, "students", studentObj.id), studentObj);
        return true;
    },

    async updateStudent(studentId, updatedData) {
        await updateDoc(doc(db, "students", studentId), updatedData);
        return true;
    },

    async deleteStudent(studentId) {
        await deleteDoc(doc(db, "students", studentId));
        return true;
    }
};