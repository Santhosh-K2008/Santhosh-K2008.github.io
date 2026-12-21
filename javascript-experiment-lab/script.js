const sampleStudents = [
    { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
    { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 },
    { id: 3, name: "Kumar", subject: "Java Programming", mark: 75 },
    { id: 4, name: "Priya", subject: "Database Management", mark: 88 },
    { id: 5, name: "Arun", subject: "Computer Networks", mark: 65 }
];
 
function validateRecords(records) {
    if (!Array.isArray(records) || records.length > 10000) {
        return false;
    }
 
    const ids = new Set();
 
    return records.every(student => {
        if (
            !student ||
            typeof student !== "object" ||
            !Number.isSafeInteger(student.id) ||
            student.id < 1 ||
            ids.has(student.id) ||
            typeof student.name !== "string" ||
            typeof student.subject !== "string" ||
            typeof student.mark !== "number" ||
            !Number.isFinite(student.mark) ||
            !Number.isInteger(student.mark) ||
            student.mark < 0 ||
            student.mark > 100 ||
            student.name.trim().length === 0 ||
            student.name.trim().length > 60 ||
            student.subject.trim().length === 0 ||
            student.subject.trim().length > 60
        ) {
            return false;
        }
 
        ids.add(student.id);
        return true;
    });
}
 
function loadSavedStudents() {
    try {
        const savedData = localStorage.getItem("studentRecords");
 
        if (savedData === null) {
            return [...sampleStudents];
        }
 
        const records = JSON.parse(savedData);
 
        return validateRecords(records) ? records : [...sampleStudents];
 
    } catch (error) {
        return [...sampleStudents];
    }
}
 
let students = loadSavedStudents();
 
const studentForm = document.getElementById("studentForm");
const studentName = document.getElementById("studentName");
const studentSubject = document.getElementById("studentSubject");
const studentMark = document.getElementById("studentMark");
const searchInput = document.getElementById("searchInput");
const studentTableBody = document.getElementById("studentTableBody");
const totalStudents = document.getElementById("totalStudents");
const averageMark = document.getElementById("averageMark");
const highestMark = document.getElementById("highestMark");
const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const fileInput = document.getElementById("fileInput");
const resetBtn = document.getElementById("resetBtn");
const message = document.getElementById("message");
const emptyMessage = document.getElementById("emptyMessage");
 
function getGrade(mark) {
    if (mark >= 90) return "A+";
    if (mark >= 80) return "A";
    if (mark >= 70) return "B";
    if (mark >= 60) return "C";
    if (mark >= 50) return "D";
    return "Needs practice";
}
 
function calculateAverage() {
    if (students.length === 0) {
        return 0;
    }
 
    const total = students.reduce(
        (sum, student) => sum + student.mark,
        0
    );
 
    return (total / students.length).toFixed(2);
}
 
function findHighestMark() {
    if (students.length === 0) {
        return 0;
    }
 
    return Math.max(...students.map(student => student.mark));
}
 
function updateStatistics() {
    totalStudents.textContent = students.length;
    averageMark.textContent = calculateAverage();
    highestMark.textContent = findHighestMark();
}
 
function renderStudents(records = students) {
    studentTableBody.innerHTML = "";
 
    emptyMessage.hidden = records.length !== 0;
 
    records.forEach(student => {
        const row = document.createElement("tr");
 
        const values = [
            student.id,
            student.name,
            student.subject,
            student.mark
        ];
 
        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
 
        const gradeCell = document.createElement("td");
        const grade = document.createElement("span");
 
        grade.className = "grade";
        grade.textContent = getGrade(student.mark);
 
        gradeCell.appendChild(grade);
        row.appendChild(gradeCell);
 
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");
 
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
 
        deleteButton.addEventListener("click", function() {
            deleteStudent(student.id);
        });
 
        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
 
        studentTableBody.appendChild(row);
    });
 
    updateStatistics();
}
 
function addStudent(name, subject, mark) {
    const newStudent = {
        id: Date.now(),
        name: name,
        subject: subject,
        mark: mark
    };
 
    students.push(newStudent);
 
    saveStudents();
    renderStudents();
}
 
function deleteStudent(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );
 
    if (!confirmed) {
        return;
    }
 
    students = students.filter(student => student.id !== id);
 
    saveStudents();
    renderStudents();
 
    showMessage("Student deleted successfully.");
}
 
function searchStudents() {
    const query = searchInput.value.trim().toLowerCase();
 
    const filteredStudents = students.filter(student => {
        return (
            student.name.toLowerCase().includes(query) ||
            student.subject.toLowerCase().includes(query)
        );
    });
 
    renderStudents(filteredStudents);
}
 
function showMessage(text) {
    message.textContent = text;
}
 
function saveStudents() {
    localStorage.setItem(
        "studentRecords",
        JSON.stringify(students)
    );
}
 
function exportJSON() {
    const jsonText = JSON.stringify(students, null, 2);
 
    const blob = new Blob(
        [jsonText],
        { type: "application/json" }
    );
 
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
 
    link.href = url;
    link.download = "student-records.json";
 
    document.body.appendChild(link);
    link.click();
    link.remove();
 
    URL.revokeObjectURL(url);
 
    showMessage("Student records exported successfully.");
}
 
async function importJSON(file) {
    try {
        if (!file) {
            return;
        }
 
        if (
            !file.name.toLowerCase().endsWith(".json") ||
            file.size > 2 * 1024 * 1024
        ) {
            throw new Error("Please select a JSON file under 2 MB.");
        }
 
        const text = await file.text();
        const records = JSON.parse(text);
 
        if (!validateRecords(records)) {
            throw new Error("Invalid student data. Check the JSON format.");
        }
 
        students = records;
 
        saveStudents();
        renderStudents();
 
        searchInput.value = "";
 
        showMessage("Student records imported successfully.");
 
    } catch (error) {
        showMessage("Import failed: " + error.message);
    }
}
 
function resetData() {
    const confirmed = confirm(
        "Do you want to restore the original sample records?"
    );
 
    if (!confirmed) {
        return;
    }
 
    students = [...sampleStudents];
 
    saveStudents();
 
    searchInput.value = "";
 
    renderStudents();
 
    showMessage("Sample data restored successfully.");
}
 
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();
 
    const name = studentName.value.trim();
    const subject = studentSubject.value.trim();
    const mark = Number(studentMark.value);
 
    if (!name || !subject) {
        showMessage("Please enter student name and subject.");
        return;
    }
 
    if (!Number.isInteger(mark) || mark < 0 || mark > 100) {
        showMessage("Mark must be a whole number between 0 and 100.");
        return;
    }
 
    addStudent(name, subject, mark);
 
    studentForm.reset();
    searchInput.value = "";
 
    showMessage("Student added successfully.");
});
 
searchInput.addEventListener("input", searchStudents);
 
exportBtn.addEventListener("click", exportJSON);
 
importBtn.addEventListener("click", function() {
    fileInput.click();
});
 
fileInput.addEventListener("change", async function() {
    const file = fileInput.files[0];
 
    await importJSON(file);
 
    fileInput.value = "";
});
 
resetBtn.addEventListener("click", resetData);
 
renderStudents();
