//Mini-Project 2
//Saahil Patel
//251446830

//Course class to create course objects so we can sort them
class Course {
    //Constructor to create course objects
    constructor(obj) {
        //Put in all of the information for each class
        this.id = obj.id || "Unknown ID";
        this.title = obj.title || "Untitled Course";
        this.department = obj.department || "Unknown Department";
        this.level = typeof obj.level === "number" ? obj.level : null;
        this.credits = typeof obj.credits === "number" ? obj.credits : null;
        this.instructor = obj.instructor || "TBA";
        this.description = obj.description || "No description provided.";
        this.semester = obj.semester || "Unknown Semester";
    }

    //Label used in the listing
    getListLabel() {
        return `${this.id}: ${this.title} (${this.semester})`;
    }

    //Turning date labels into a number value we can sort by
    getSemesterRank() {
        //Expected format: "Winter, Spring, Summer, Fall"
        if (!this.semester) return 0;

        //Split the string into parts
        const parts = this.semester.split(" ");
        if (parts.length !== 2) return 0;

        //take the term parts and year to compare values
        const term = parts[0];
        const year = parseInt(parts[1], 10);
        if (isNaN(year)) return 0;

        //Assign an index to each term
        let termIndex;
        switch (term) {
            case "Winter": termIndex = 0; break;
            case "Spring": termIndex = 1; break;
            case "Summer": termIndex = 2; break;
            case "Fall":   termIndex = 3; break;
            default:       termIndex = 0;
        }

        // Just a way to combine year + term into one number
        return year * 10 + termIndex;
    }
}

// Declaring global array values to filter and sort classes
let allCourses = [];
let filteredCourses = [];

//DOM elements, filtering and inputs
let fileInput;
let errorBox;
let courseListDiv;
let courseDetailsDiv;
let levelFilter;
let creditsFilter;
let instructorFilter;
let departmentFilter;
let semesterFilter;
let sortSelect;

//Event listener to load content
document.addEventListener("DOMContentLoaded", () => {
    // Grab references to elements 
    fileInput = document.getElementById("fileInput");
    errorBox = document.getElementById("errorBox");
    courseListDiv = document.getElementById("courseList");
    courseDetailsDiv = document.getElementById("courseDetails");

    //Filter elements
    levelFilter = document.getElementById("levelFilter");
    creditsFilter = document.getElementById("creditsFilter");
    instructorFilter = document.getElementById("instructorFilter");
    departmentFilter = document.getElementById("departmentFilter");
    semesterFilter = document.getElementById("semesterFilter");
    sortSelect = document.getElementById("sortSelect");

    //Event listener for file inputting
    fileInput.addEventListener("change", handleFileSelected);

    //Event listeners for the filters to change sorting and filtering
    levelFilter.addEventListener("change", handleFilterOrSortChange);
    creditsFilter.addEventListener("change", handleFilterOrSortChange);
    instructorFilter.addEventListener("change", handleFilterOrSortChange);
    departmentFilter.addEventListener("change", handleFilterOrSortChange);
    semesterFilter.addEventListener("change", handleFilterOrSortChange);
    sortSelect.addEventListener("change", handleFilterOrSortChange);
});

//When user picks a file handle errors and allow JSON files
function handleFileSelected(event) {
    clearError();
    const file = event.target.files[0];

    //If the element isn't a file then prompt user to select a file
    if (!file) {
        showError("No file selected. Please choose a JSON file.");
        return;
    }

    //Create a file reading object to take data from it
    const reader = new FileReader();

    //Onload the file reader to a function
    reader.onload = function (e) {
        //Try catch for error handling to ensure that JSON is selected
        try {
            const text = e.target.result;
            const data = JSON.parse(text);

            if (!Array.isArray(data)) {
                showError("JSON format error: expected an array of courses.");
                return;
            }

            //Turn objects into Course instances
            allCourses = data.map(obj => new Course(obj));

            //Build filter dropdowns for courses
            buildFilterOptions(allCourses);

            //Apply filters and sorting
            handleFilterOrSortChange();
        } catch (err) {//Catching the JSON file error for example if another file is entered
            console.error(err);
            showError("Could not read JSON file. Please check the format.");
        }
    };

    //Reading errors for files
    reader.onerror = function () {
        showError("Error reading the file. Please try again.");
    };
    reader.readAsText(file);
}

//Build dropdown options using to collect new values
function buildFilterOptions(courses) {
    //Building a dropdown
    function fillSelect(selectEl, values, formatter = (v) => v) {
        //Reset values but keep "all" as the default
        selectEl.innerHTML = "";
        const allOption = document.createElement("option");
        allOption.value = "all";
        allOption.textContent = "All";
        //Add an option
        selectEl.appendChild(allOption);

        values.forEach(v => {
            if (v === null || v === undefined) return;
            const opt = document.createElement("option");
            opt.value = String(v);
            opt.textContent = formatter(v);
            selectEl.appendChild(opt);
        });
    }

    //Creating sets for the subsets of data per course
    const levelSet = new Set();
    const creditsSet = new Set();
    const instructorSet = new Set();
    const departmentSet = new Set();
    const semesterSet = new Set();

    //For each for courses to add a course to a set
    courses.forEach(c => {
        if (c.level !== null) levelSet.add(c.level);
        if (c.credits !== null) creditsSet.add(c.credits);
        instructorSet.add(c.instructor);
        departmentSet.add(c.department);
        semesterSet.add(c.semester);
    });

    //Fill a set using the selected values
    fillSelect(levelFilter, Array.from(levelSet).sort((a, b) => a - b));
    fillSelect(creditsFilter, Array.from(creditsSet).sort((a, b) => a - b));
    fillSelect(instructorFilter, Array.from(instructorSet).sort());
    fillSelect(departmentFilter, Array.from(departmentSet).sort());
    fillSelect(semesterFilter, Array.from(semesterSet).sort());
}

//Filter or sort dropdown changes are evaluated here
function handleFilterOrSortChange() {
    if (allCourses.length === 0) {
        courseListDiv.innerHTML = '<p class="placeholder">Load a JSON file to see courses.</p>';
        courseDetailsDiv.innerHTML = '<p class="placeholder">Click on a course to see more details.</p>';
        return;
    }

    //Use filter() to filter through the courses and getting values for each subset of course data
    filteredCourses = allCourses.filter(course => {
        //Collect current filter values to see what to filter
        const levelVal = levelFilter.value;
        const creditsVal = creditsFilter.value;
        const instructorVal = instructorFilter.value;
        const departmentVal = departmentFilter.value;
        const semesterVal = semesterFilter.value;

        //Check each filter one by one to see which filters are applied
        if (levelVal !== "all" && String(course.level) !== levelVal) {
            return false;
        }
        if (creditsVal !== "all" && String(course.credits) !== creditsVal) {
            return false;
        }
        if (instructorVal !== "all" && course.instructor !== instructorVal) {
            return false;
        }
        if (departmentVal !== "all" && course.department !== departmentVal) {
            return false;
        }
        if (semesterVal !== "all" && course.semester !== semesterVal) {
            return false;
        }

        return true;
    });

    //Sort the filtered list depending on the dropdown
    applySorting();

    //Update the list of courses based on what filters are detected
    renderCourseList();
}

//Sorting with sort() method and switch case
function applySorting() {
    //Sort mode for the switch case
    const sortMode = sortSelect.value;
    //If there isn;t any sort that just use "none"
    if (sortMode === "none") return;

    //Compare the sort to see which courses belong 
    filteredCourses.sort((a, b) => {
        switch (sortMode) {
            case "title-asc":
                return a.title.localeCompare(b.title);
            case "title-desc":
                return b.title.localeCompare(a.title);
            case "id-asc":
                return a.id.localeCompare(b.id);
            case "id-desc":
                return b.id.localeCompare(a.id);
            case "semester-old":
                return a.getSemesterRank() - b.getSemesterRank();
            case "semester-new":
                return b.getSemesterRank() - a.getSemesterRank();
            default:
                return 0;
        }
    });
}

//Render the list of courses that match
function renderCourseList() {
    courseListDiv.innerHTML = "";

    //If there are no matched courses then list the matches
    if (filteredCourses.length === 0) {
        courseListDiv.innerHTML = '<p class="placeholder">No courses match the selected filters.</p>';
        courseDetailsDiv.innerHTML = '<p class="placeholder">Click on a course to see more details.</p>';
        return;
    }

    //Render each filtered course
    filteredCourses.forEach(course => {
        const item = document.createElement("div");
        item.className = "course-item";
        item.textContent = course.getListLabel();

        //When user clicks a course display details
        item.addEventListener("click", () => {
            renderCourseDetails(course);
        });

        courseListDiv.appendChild(item);
    });

    //Auto-select the first one as the default
    renderCourseDetails(filteredCourses[0]);
}

//Show all courses in the details window
function renderCourseDetails(course) {
    courseDetailsDiv.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = `${course.title} (${course.id})`;

    const pDept = document.createElement("p");
    pDept.innerHTML = `<strong>Department:</strong> ${course.department}`;

    const pLevel = document.createElement("p");
    pLevel.innerHTML = `<strong>Level:</strong> ${course.level ?? "N/A"}`;

    const pCredits = document.createElement("p");
    pCredits.innerHTML = `<strong>Credits:</strong> ${course.credits ?? "N/A"}`;

    const pInstr = document.createElement("p");
    pInstr.innerHTML = `<strong>Instructor:</strong> ${course.instructor}`;

    const pSem = document.createElement("p");
    pSem.innerHTML = `<strong>Semester:</strong> ${course.semester}`;

    const pDesc = document.createElement("p");
    pDesc.innerHTML = `<strong>Description:</strong> ${course.description}`;

    //Append all in the details part
    courseDetailsDiv.appendChild(title);
    courseDetailsDiv.appendChild(pDept);
    courseDetailsDiv.appendChild(pLevel);
    courseDetailsDiv.appendChild(pCredits);
    courseDetailsDiv.appendChild(pInstr);
    courseDetailsDiv.appendChild(pSem);
    courseDetailsDiv.appendChild(pDesc);
}

//Error message method
function showError(msg) {
    errorBox.textContent = msg;
}

//Clear error method
function clearError() {
    errorBox.textContent = "";
}
