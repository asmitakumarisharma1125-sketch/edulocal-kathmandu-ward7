
const schoolList = document.getElementById("schoolList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortStudents = document.getElementById("sortStudents");

const totalSchools = document.getElementById("totalSchools");
const totalStudents = document.getElementById("totalStudents");
const averageFee = document.getElementById("averageFee");

const schoolForm = document.getElementById("schoolForm");
const formMessage = document.getElementById("formMessage");

let allSchools = [];

// Get saved favourite schools
let favoriteIds = JSON.parse(
    localStorage.getItem("favoriteSchools") || "[]"
);

// Calculate summary using reduce()
const updateSummary = (schools) => {

    totalSchools.textContent = schools.length;

    const students = schools.reduce((total, school) => {
        return total + Number(school.students);
    }, 0);

    totalStudents.textContent = students;

    const fees = schools.reduce((total, school) => {
        return total + Number(school.fee);
    }, 0);

    const average = schools.length > 0
        ? fees / schools.length
        : 0;

    averageFee.textContent = average.toFixed(2);
};


// Display school information
const displaySchools = (schools) => {

    updateSummary(schools);
    schoolList.innerHTML = "";

    if (schools.length === 0) {
        schoolList.textContent = "No schools found.";
        return;
    }

    schools.forEach((school) => {

        const card = document.createElement("article");
        card.className = "school-card";

        const title = document.createElement("h3");
        title.textContent = school.name;
        card.appendChild(title);

        const details = [
            "Category: " + school.category,
            "Level: " + school.level,
            "Students: " + school.students,
            "Monthly Fee: Rs. " + school.fee,
            "Facilities: " + school.facilities
        ];

        details.forEach((detail) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = detail;
            card.appendChild(paragraph);
        });

        // Favourite button
        const favoriteButton = document.createElement("button");

        favoriteButton.className = "favorite-btn";
        favoriteButton.dataset.id = school.id;

        favoriteButton.textContent =
            favoriteIds.includes(Number(school.id))
                ? "❤️ Remove Favourite"
                : "☆ Add Favourite";

        card.appendChild(favoriteButton);
        schoolList.appendChild(card);
    });
};


// Search, filter and sort schools
const filterSchools = () => {

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedSort = sortStudents.value;

    let result = allSchools.filter((school) => {

        const matchesName =
            school.name.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            school.category.trim().toLowerCase() ===
            selectedCategory.trim().toLowerCase();

        return matchesName && matchesCategory;
    });

    if (selectedSort === "low") {
        result.sort((a, b) => Number(a.students) - Number(b.students));
    }

    if (selectedSort === "high") {
        result.sort((a, b) => Number(b.students) - Number(a.students));
    }

    displaySchools(result);
};


// Load information from data.json
const loadSchools = async () => {

    try {
        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error("Unable to load school data");
        }

        const jsonSchools = await response.json();

        const savedSchools = JSON.parse(
            localStorage.getItem("addedSchools") || "[]"
        );

        allSchools = [...jsonSchools, ...savedSchools];

        displaySchools(allSchools);

    } catch (error) {

        schoolList.textContent =
            "Error loading school information.";

        console.error(error);
    }
};


// Search and filter event listeners
searchInput.addEventListener("input", filterSchools);

categoryFilter.addEventListener("change", filterSchools);

sortStudents.addEventListener("change", filterSchools);


// Favourite functionality using event delegation
schoolList.addEventListener("click", (event) => {

    const button = event.target.closest(".favorite-btn");

    if (!button) {
        return;
    }

    const schoolId = Number(button.dataset.id);

    if (favoriteIds.includes(schoolId)) {
        favoriteIds = favoriteIds.filter(
            (id) => id !== schoolId
        );
    } else {
        favoriteIds.push(schoolId);
    }

    localStorage.setItem(
        "favoriteSchools",
        JSON.stringify(favoriteIds)
    );

    filterSchools();
});


// Form validation
schoolForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const newSchool = {
        name: document.getElementById("schoolName").value.trim(),
        category: document.getElementById("schoolCategory").value,
        level: document.getElementById("schoolLevel").value.trim(),
        students: Number(document.getElementById("studentCount").value),
        fee: Number(document.getElementById("schoolFee").value),
        facilities: document.getElementById("schoolFacilities").value.trim()
    };

    const errors = {};

    // Check school name
    if (!newSchool.name) {
        errors.schoolName = "Please enter school name.";
    }

    // Check category
    if (!newSchool.category) {
        errors.schoolCategory = "Please select school category.";
    }

    // Check education level
    if (!newSchool.level) {
        errors.schoolLevel = "Please enter education level.";
    }

    // Check student number
    const studentValue =
        document.getElementById("studentCount").value;

    if (studentValue.trim() === "" ||
        !Number.isInteger(newSchool.students) ||
        newSchool.students < 0) {

        errors.studentCount =
            "Please enter a valid student number.";
    }

    // Check monthly fee
    const feeValue =
        document.getElementById("schoolFee").value;

    if (feeValue.trim() === "" ||
        !Number.isFinite(newSchool.fee) ||
        newSchool.fee < 0) {

        errors.schoolFee =
            "Please enter a valid monthly fee.";
    }

    // Check facilities
    if (!newSchool.facilities) {
        errors.schoolFacilities =
            "Please enter school facilities.";
    }

    // Clear old error messages
    document.querySelectorAll(".error").forEach((element) => {
        element.textContent = "";
    });

    formMessage.textContent = "";

    // Display new error messages
    Object.entries(errors).forEach(([field, message]) => {

        document.getElementById(field + "Error").textContent = message;
    });

    // Stop if errors exist
    if (Object.keys(errors).length > 0) {

        formMessage.textContent =
            "Please correct the errors.";

        document.getElementById(
            Object.keys(errors)[0]
        ).focus();

        return;
    }

    // Give the new school a unique ID
    newSchool.id = Date.now();

    // Save new school in localStorage
    const savedSchools = JSON.parse(
        localStorage.getItem("addedSchools") || "[]"
    );

    savedSchools.push(newSchool);

    localStorage.setItem(
        "addedSchools",
        JSON.stringify(savedSchools)
    );

    allSchools.push(newSchool);

    // Reset search, category and sorting
    searchInput.value = "";
    categoryFilter.value = "all";
    sortStudents.value = "none";

    displaySchools(allSchools);

    // Show success message
    formMessage.textContent =
        "School added successfully!";

    // Clear the form
    schoolForm.reset();
});


// Start the program
loadSchools();
