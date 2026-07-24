/* ============================================================
   LaunchPad Live - app.js

   The file is split into two parts that support each other:

     DATA   (part 1)  everything the page needs to KNOW
                      course names, statuses, launch dates
     LOGIC  (part 2)  the functions that THINK about that data
                      count days, label them, filter them

   Data sits at the top, functions below it. When something needs
   changing you always know where to go: change a VALUE at the
   top, change a BEHAVIOUR further down.

   Parts 3 to 5 use them: loops, console output, and the page.
   ============================================================ */

"use strict";


/* ============================================================
   PART 1  -  THE DATA
   ============================================================ */

/* ---------- Constants: values that never change ---------- */

const SCHOOL_NAME = "LaunchPad Live";
const TOTAL_SEATS_PER_COURSE = 25;

// milliseconds in one day: 1000 ms * 60 s * 60 min * 24 h
const MS_PER_DAY = 86400000;

/* TODAY, built at MIDNIGHT on purpose.
   new Date() on its own carries the current time of day, and that
   time is what makes a day count come out one too many or one too
   few. Rebuilding it from year / month / day drops the clock and
   leaves us at 00:00. See getDaysUntil below. */
const NOW = new Date();
const TODAY = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());

/* The status text, written ONCE here.
   Every comparison in this file uses these constants instead of a
   typed string, which is what stops the "filter returns nothing"
   bug: you cannot mistype a constant, but you can easily mistype
   "coming soon" when the data says "Coming Soon". */
const STATUS_OPEN = "Open";
const STATUS_SOON = "Coming Soon";
const STATUS_CLOSED = "Closed";

// the two breakpoints, shared by the menu and the slider
const TABLET_WIDTH = 576;
const DESKTOP_WIDTH = 992;


/* ---------- The parallel arrays ----------
   Three separate lists describing the SAME courses.
   The link between them is the POSITION (the index):

     index 0  ->  "HTML & CSS Foundations" | "Open" | "2026-08-01"

   All three lines above describe one single course.
   They must always be the same length. Adding a course means
   adding one item to EVERY array, together. */

const courseNames = [
  "HTML & CSS Foundations",
  "JavaScript Basics",
  "React Essentials",
  "Node.js & Express",
  "Python for Beginners"
];

const courseStatuses = [
  STATUS_OPEN,
  STATUS_OPEN,
  STATUS_SOON,
  STATUS_SOON,
  STATUS_CLOSED
];

const launchDates = [
  "2026-08-01",
  "2026-08-15",
  "2026-10-10",
  "2026-11-20",
  "2026-06-05"
];

// two more parallel arrays used for the summary numbers
const courseDurations = [4, 6, 6, 5, 5];       // weeks
const courseEnrolled = [22, 18, 9, 4, 25];     // students already in


/* ============================================================
   PART 2  -  THE LOGIC (the functions)

   Every function here takes an input and RETURNS a result.
   None of them print.

   That is the golden rule: a function that RETURNS its answer can
   be used inside a loop, inside another function, or printed
   later. A function that only prints is stuck doing one thing
   forever.
   ============================================================ */


/**
 * FUNCTION 1
 * How many whole days from today until a launch date.
 *
 * @param   {string} dateString  a date like "2026-08-01"
 * @returns {number}             positive = future, 0 = today,
 *                               negative = already passed
 *
 * THE OFF-BY-ONE FIX:
 * Both dates are built at MIDNIGHT before we subtract. If one date
 * carried 15:30 and the other carried 00:00, the difference would
 * include half a day and the answer would drift by one. Starting
 * both from the same point in the day makes the count exact.
 *
 * Note we build the date from its three numbers rather than
 * passing the text straight to new Date(). The text form is read
 * as UTC by the browser, which can shift the day for anyone not on
 * UTC. Splitting it keeps the date local, so it matches a calendar.
 */
function getDaysUntil(dateString) {
  const parts = dateString.split("-");

  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;   // JavaScript months start at 0
  const day = Number(parts[2]);

  const launchAtMidnight = new Date(year, month, day);

  const difference = launchAtMidnight.getTime() - TODAY.getTime();

  // both are midnight, so this divides evenly. round() guards
  // against the one hour that daylight saving can add or remove.
  return Math.round(difference / MS_PER_DAY);
}


/**
 * FUNCTION 2
 * Turns a number of days into a friendly label. Three cases.
 *
 * @param   {number} daysLeft  the result of getDaysUntil
 * @returns {string}           the label to show
 */
function getStatusLabel(daysLeft) {
  if (daysLeft > 0) {
    return daysLeft + " days left";
  } else if (daysLeft === 0) {
    return "Launching today";
  } else {
    return "Already launched";
  }
}


/**
 * FUNCTION 3
 * Returns only the courses whose status matches the one asked for.
 *
 * @param   {string} status  for example STATUS_OPEN
 * @returns {Array}          the matching courses, as objects
 *
 * A LOOP LIVES INSIDE THIS FUNCTION: it walks the statuses array
 * position by position, and every time the status matches it
 * collects that course. Positions that do not match are skipped.
 *
 * The comparison is EXACT: "Open" does not match "open".
 * That is why we pass the constants around instead of typing the
 * text again. If this ever returns an empty list while you can see
 * matches in the data, it is almost always a capital letter.
 */
function filterByStatus(status) {
  const matches = [];

  for (let i = 0; i < courseStatuses.length; i++) {
    if (courseStatuses[i] === status) {
      // the index is the link: it reads the same course out of
      // all three parallel arrays at once
      matches.push({
        name: courseNames[i],
        status: courseStatuses[i],
        launchDate: launchDates[i]
      });
    }
  }

  return matches;
}


/* ---------- small helper functions ---------- */

/**
 * Turns "2026-08-01" into "01 Aug 2026" so it reads nicely.
 */
function formatDate(dateString) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const parts = dateString.split("-");
  const day = parts[2];
  const month = months[Number(parts[1]) - 1];
  const year = parts[0];

  return day + " " + month + " " + year;
}


/**
 * How many courses have a given status.
 * Reuses filterByStatus instead of writing a second loop.
 */
function countByStatus(status) {
  return filterByStatus(status).length;
}


/**
 * Adds up every number in an array.
 */
function sumArray(numbers) {
  let total = 0;

  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }

  return total;
}


/**
 * How many seats are left in a course.
 */
function seatsLeft(enrolled) {
  const remaining = TOTAL_SEATS_PER_COURSE - enrolled;
  return remaining > 0 ? remaining : 0;
}


/**
 * The name of the course that launches soonest, out of the ones
 * that have not launched yet and are not closed.
 */
function findNextCourse() {
  let nextName = "None";
  let smallestGap = Infinity;

  for (let i = 0; i < courseNames.length; i++) {
    const gap = getDaysUntil(launchDates[i]);

    if (gap >= 0 && courseStatuses[i] !== STATUS_CLOSED && gap < smallestGap) {
      smallestGap = gap;
      nextName = courseNames[i];
    }
  }

  return nextName;
}


/* ============================================================
   PART 3  -  CHECKING THE DATA AND THE FUNCTIONS

   The page can load and look perfectly fine while the logic
   underneath it is wrong. These checks run first, before anything
   is drawn, so a problem shows up in the console straight away
   instead of hiding until later.
   ============================================================ */


/**
 * The parallel arrays must all be the same length. If one gets an
 * extra or a missing item they stop lining up, and the wrong date
 * ends up paired with the wrong course - silently.
 */
function checkArraysAreInSync() {
  console.group("Data check: are the parallel arrays in sync?");

  const expected = courseNames.length;

  const lists = [
    { label: "courseNames", list: courseNames },
    { label: "courseStatuses", list: courseStatuses },
    { label: "launchDates", list: launchDates },
    { label: "courseDurations", list: courseDurations },
    { label: "courseEnrolled", list: courseEnrolled }
  ];

  let allMatch = true;

  for (let i = 0; i < lists.length; i++) {
    const isSameLength = lists[i].list.length === expected;

    if (!isSameLength) {
      allMatch = false;
      console.error(lists[i].label + " has " + lists[i].list.length +
                    " items but should have " + expected);
    }
  }

  if (allMatch) {
    console.log("OK - all arrays have " + expected + " items.");
  } else {
    console.error("The arrays are OUT OF SYNC. " +
                  "Add or remove an item from every array together.");
  }

  console.groupEnd();
  return allMatch;
}


/**
 * Tests each function against a known input and a known answer.
 * If a function is ever changed and breaks, this says so loudly
 * instead of leaving a wrong number on the page.
 */
function testFunctions() {
  console.group("Function tests");

  // ---- getStatusLabel: the three cases ----
  // this function is pure: the same input always gives the same
  // answer, so we can check it against fixed expectations.
  const labelTests = [
    { input: 10, expected: "10 days left" },
    { input: 0,  expected: "Launching today" },
    { input: -2, expected: "Already launched" }
  ];

  for (let i = 0; i < labelTests.length; i++) {
    const actual = getStatusLabel(labelTests[i].input);
    const passed = actual === labelTests[i].expected;

    console.log((passed ? "PASS" : "FAIL") +
                "  getStatusLabel(" + labelTests[i].input + ")" +
                "  ->  \"" + actual + "\"" +
                (passed ? "" : "   expected \"" + labelTests[i].expected + "\""));
  }

  // ---- getDaysUntil: check it against a real calendar ----
  // today compared with today must be exactly 0, never 1 or -1.
  // If this line says anything but 0, the midnight fix is broken.
  const todayText = TODAY.getFullYear() + "-" +
                    String(TODAY.getMonth() + 1).padStart(2, "0") + "-" +
                    String(TODAY.getDate()).padStart(2, "0");

  const zero = getDaysUntil(todayText);
  console.log((zero === 0 ? "PASS" : "FAIL") +
              "  getDaysUntil(today = " + todayText + ")  ->  " + zero +
              "   (must be 0)");

  // ---- filterByStatus: exact text matching ----
  const openOnes = filterByStatus(STATUS_OPEN);
  console.log((openOnes.length > 0 ? "PASS" : "FAIL") +
              "  filterByStatus(\"" + STATUS_OPEN + "\")  ->  " +
              openOnes.length + " course(s)");

  // the same word with a small letter finds nothing, on purpose.
  // This is the "filter returns nothing" bug, shown deliberately.
  const wrongCase = filterByStatus("open");
  console.log("      filterByStatus(\"open\") -> " + wrongCase.length +
              " course(s)   <- lower case matches nothing. " +
              "The text must match exactly.");

  console.groupEnd();
}


/* ============================================================
   PART 4  -  THE LOOPS AND THE CONSOLE OUTPUT

   ONE loop style is used everywhere in this file: the classic
   for loop, always written the same way:

       for (let i = 0; i < list.length; i++)

   It starts at 0, the first position, and stops BEFORE
   list.length. That "<" is what keeps it from running one step
   too far. With "<=" it would try to read one position past the
   end and hand back undefined.

   Mixing for in one place and forEach in another makes the file
   harder to scan, so we pick one and stay with it.
   ============================================================ */


/**
 * Walks every course by position and prints one line each.
 *
 * Notice that it does not do any of the maths itself. It calls
 * getDaysUntil and getStatusLabel, so the logic stays in ONE
 * place. Change how a day is counted and every line here, and
 * every other caller, updates together.
 */
function printAllCourses() {
  console.group("All courses (" + courseNames.length + ")");

  for (let i = 0; i < courseNames.length; i++) {

    const name = courseNames[i];
    const status = courseStatuses[i];
    const launch = launchDates[i];

    // the functions do the thinking, the loop just walks
    const daysLeft = getDaysUntil(launch);
    const label = getStatusLabel(daysLeft);

    console.log((i + 1) + ". " + name);
    console.log("   Status      : " + status);
    console.log("   Launch date : " + formatDate(launch));
    console.log("   Timing      : " + label);
    console.log("   Duration    : " + courseDurations[i] + " weeks");
    console.log("   Seats left  : " + seatsLeft(courseEnrolled[i]) +
                " of " + TOTAL_SEATS_PER_COURSE);

    // conditional on the STATUS
    if (status === STATUS_OPEN) {
      console.log("   Note        : You can enrol right now.");
    } else if (status === STATUS_SOON) {
      console.log("   Note        : Not open yet, but the date is set.");
    } else {
      console.log("   Note        : This round is full.");
    }

    // a conditional that combines the status AND the date
    if (status === STATUS_OPEN && daysLeft > 0) {
      console.log("   >> Enrol early, the course has not started yet.");
    }

    console.log("   ------------------------------------------");
  }

  console.groupEnd();
}


/**
 * FILTERED VIEW 1: only the courses with one given status.
 *
 * Two steps, exactly as the brief describes:
 *   1. get the matching courses  (filterByStatus)
 *   2. loop over that shorter list
 */
function printCoursesByStatus(status) {
  const matching = filterByStatus(status);

  console.group("Filtered view: " + status + " (" + matching.length + ")");

  // conditional: say so clearly instead of printing nothing at all
  if (matching.length === 0) {
    console.log("No courses match this status.");
  } else {
    for (let i = 0; i < matching.length; i++) {
      const daysLeft = getDaysUntil(matching[i].launchDate);

      console.log((i + 1) + ". " + matching[i].name +
                  "  |  " + formatDate(matching[i].launchDate) +
                  "  |  " + getStatusLabel(daysLeft));
    }
  }

  console.groupEnd();
}


/**
 * FILTERED VIEW 2: the upcoming courses, meaning every course
 * whose launch date has not arrived yet (days left above zero).
 *
 * This one filters on the DATE rather than the status, so it does
 * the check inside the loop.
 */
function printUpcomingCourses() {
  console.group("Filtered view: upcoming (not launched yet)");

  let found = 0;

  for (let i = 0; i < courseNames.length; i++) {
    const daysLeft = getDaysUntil(launchDates[i]);

    if (daysLeft > 0) {
      found++;
      console.log(found + ". " + courseNames[i] +
                  "  |  " + getStatusLabel(daysLeft) +
                  "  |  " + formatDate(launchDates[i]));
    }
  }

  if (found === 0) {
    console.log("Every course has already launched.");
  }

  console.groupEnd();
}


/**
 * The totals at the end of the report.
 */
function printSummary() {
  console.group("Summary");

  console.log("Open          : " + countByStatus(STATUS_OPEN));
  console.log("Coming soon   : " + countByStatus(STATUS_SOON));
  console.log("Closed        : " + countByStatus(STATUS_CLOSED));
  console.log("Total weeks   : " + sumArray(courseDurations));
  console.log("Total students: " + sumArray(courseEnrolled));
  console.log("Next to launch: " + findNextCourse());

  // a table view of the three parallel arrays side by side,
  // which makes it obvious that position 0 in each one is the
  // same course
  console.table({
    "Course names": courseNames,
    "Statuses": courseStatuses,
    "Launch dates": launchDates
  });

  console.groupEnd();
}


/**
 * Runs the whole report in order.
 */
function printCourseReport() {
  console.log("==========================================");
  console.log("   " + SCHOOL_NAME + " - COURSE REPORT");
  console.log("   Today: " + formatDate(
    TODAY.getFullYear() + "-" +
    String(TODAY.getMonth() + 1).padStart(2, "0") + "-" +
    String(TODAY.getDate()).padStart(2, "0")
  ));
  console.log("==========================================");

  // check the data BEFORE trusting anything built from it
  checkArraysAreInSync();
  testFunctions();

  printAllCourses();
  printCoursesByStatus(STATUS_OPEN);
  printCoursesByStatus(STATUS_SOON);
  printUpcomingCourses();
  printSummary();

  console.log("==========================================");
}


/* ============================================================
   PART 5  -  THE PAGE

   Everything below reads the SAME data and calls the SAME
   functions as the console report above, so the page and the
   console can never disagree with each other.
   ============================================================ */


/** Writes the counts into the three boxes above the course cards. */
function fillStatusSummary() {
  const openBox = document.getElementById("openCount");
  const soonBox = document.getElementById("soonCount");
  const closedBox = document.getElementById("closedCount");

  if (!openBox || !soonBox || !closedBox) return;

  openBox.textContent = countByStatus(STATUS_OPEN);
  soonBox.textContent = countByStatus(STATUS_SOON);
  closedBox.textContent = countByStatus(STATUS_CLOSED);
}


/** Fills the course dropdown in the sign up form from the arrays. */
function fillCourseSelect() {
  const select = document.getElementById("courseChoice");
  if (!select) return;

  for (let i = 0; i < courseNames.length; i++) {
    const option = document.createElement("option");

    option.value = courseNames[i];
    option.textContent = courseNames[i] + "  (" + courseStatuses[i] + ")";

    // a closed course cannot be picked
    if (courseStatuses[i] === STATUS_CLOSED) {
      option.disabled = true;
    }

    select.appendChild(option);
  }
}


/** Handles the sign up form submit. */
function handleSignupForm() {
  const form = document.getElementById("signupForm");
  const messageBox = document.getElementById("formMessage");
  if (!form || !messageBox) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();   // stop the page from reloading

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const course = document.getElementById("courseChoice").value;

    if (name === "" || email === "" || course === "") {
      messageBox.textContent = "Please fill in your name, email and course.";
      messageBox.classList.remove("d-none");
      return;
    }

    messageBox.textContent =
      "Thanks " + name + "! You are signed up for " + course + ". " +
      "We sent the details to " + email + ".";
    messageBox.classList.remove("d-none");

    console.log("New sign up ->", { name: name, email: email, course: course });

    form.reset();
  });
}


/** Shrinks the navbar once the visitor scrolls down. */
function handleNavbarScroll() {
  const nav = document.getElementById("mainNav");
  if (!nav) return;

  window.addEventListener("scroll", function () {
    if (window.scrollY > 60) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  });
}


/* ------------------------------------------------------------
   Mobile menu.

   We use the Bootstrap Navbar component rather than the custom
   checkbox-and-label drawer. Both are accepted; Bootstrap is
   faster to build, responsive out of the box, and accessible by
   default. Our own CSS still styles the colours and turns the
   hamburger into an X, so we keep the look we designed.
   ------------------------------------------------------------ */

/** Closes the panel through Bootstrap's own API, so Bootstrap's
 *  internal state stays correct. */
function closeMobileMenu() {
  const menu = document.getElementById("navLinks");
  if (!menu || !menu.classList.contains("show")) return;

  const panel = bootstrap.Collapse.getInstance(menu);
  if (panel) {
    panel.hide();
  } else {
    menu.classList.remove("show");
  }
}


/** Closes the mobile menu after a link is clicked. */
function closeMenuOnClick() {
  const links = document.querySelectorAll("#navLinks .nav-link, #navLinks .btn");

  for (let i = 0; i < links.length; i++) {
    links[i].addEventListener("click", closeMobileMenu);
  }
}


/** Closes the drawer as the window grows into desktop size, so it
 *  cannot spring open on its own if the window is narrowed again. */
function closeMenuOnResize() {
  window.addEventListener("resize", function () {
    if (window.innerWidth >= DESKTOP_WIDTH) {
      closeMobileMenu();
    }
  });
}


/** Lets the heart icon on each course card be turned on and off. */
function handleSaveButtons() {
  const buttons = document.querySelectorAll(".btn-icon");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      const icon = this.querySelector("i");

      // the closed course shows a lock, not a heart, so leave it alone
      if (icon.classList.contains("bi-lock")) return;

      if (this.classList.contains("saved")) {
        this.classList.remove("saved");
        icon.className = "bi bi-heart";
      } else {
        this.classList.add("saved");
        icon.className = "bi bi-heart-fill";
      }
    });
  }
}


/* ============================================================
   THE COURSE SLIDER

   The track is a flex row wider than its viewport. Moving it left
   with translateX() is what reveals the next card. The smooth
   movement comes from the CSS transition on .slider-track, not
   from JavaScript.
   ============================================================ */

function startCourseSlider() {

  const track = document.getElementById("sliderTrack");
  const prevButton = document.getElementById("sliderPrev");
  const nextButton = document.getElementById("sliderNext");
  const dotsBox = document.getElementById("sliderDots");

  if (!track || !prevButton || !nextButton || !dotsBox) return;

  const slides = track.querySelectorAll(".slide");
  const GAP = 24;                 // must match the gap in the CSS

  let currentIndex = 0;
  let perView = 3;
  let slideWidth = 0;


  /** How many cards fit, at the SAME breakpoints as the CSS:
   *    < 576px         mobile   -> 1
   *    576px - 991px   tablet   -> 2
   *    >= 992px        desktop  -> 3 */
  function getPerView() {
    if (window.innerWidth < TABLET_WIDTH) {
      return 1;
    } else if (window.innerWidth < DESKTOP_WIDTH) {
      return 2;
    } else {
      return 3;
    }
  }


  /** The last position we are allowed to slide to. */
  function maxIndex() {
    const last = slides.length - perView;
    return last > 0 ? last : 0;
  }


  /** Measures the viewport and gives every slide the same width. */
  function measure() {
    const viewport = track.parentElement;

    perView = getPerView();

    const totalGaps = GAP * (perView - 1);
    slideWidth = (viewport.clientWidth - totalGaps) / perView;

    for (let i = 0; i < slides.length; i++) {
      slides[i].style.width = slideWidth + "px";
    }

    // if the screen got wider while we were far to the right,
    // pull back so we never scroll past the last card
    if (currentIndex > maxIndex()) {
      currentIndex = maxIndex();
    }
  }


  /** Moves the track and updates the arrows and dots. */
  function update() {
    const distance = currentIndex * (slideWidth + GAP);
    track.style.transform = "translateX(-" + distance + "px)";

    if (currentIndex === 0) {
      prevButton.classList.add("is-disabled");
    } else {
      prevButton.classList.remove("is-disabled");
    }

    if (currentIndex >= maxIndex()) {
      nextButton.classList.add("is-disabled");
    } else {
      nextButton.classList.remove("is-disabled");
    }

    const dots = dotsBox.querySelectorAll(".slider-dot");
    for (let i = 0; i < dots.length; i++) {
      if (i === currentIndex) {
        dots[i].classList.add("is-active");
      } else {
        dots[i].classList.remove("is-active");
      }
    }
  }


  /** Builds one dot per possible position. */
  function buildDots() {
    dotsBox.innerHTML = "";

    for (let i = 0; i <= maxIndex(); i++) {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.className = "slider-dot";
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.dataset.index = i;

      dot.addEventListener("click", function () {
        currentIndex = Number(this.dataset.index);
        update();
      });

      dotsBox.appendChild(dot);
    }
  }


  /** Moves one step. step is -1 (back) or +1 (forward). */
  function move(step) {
    const target = currentIndex + step;

    if (target < 0 || target > maxIndex()) {
      return;
    }

    currentIndex = target;
    update();
  }


  prevButton.addEventListener("click", function () { move(-1); });
  nextButton.addEventListener("click", function () { move(1); });

  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });

  window.addEventListener("resize", function () {
    measure();
    buildDots();
    update();
  });

  measure();
  buildDots();
  update();

  console.log("Slider ready: " + slides.length + " slides, " +
              perView + " visible at a time.");
}


/* ============================================================
   START EVERYTHING once the page is ready
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {

  // the logic first, so any problem shows in the console
  // BEFORE it can quietly reach the page
  printCourseReport();

  // then the page
  fillStatusSummary();
  fillCourseSelect();
  handleSignupForm();
  handleNavbarScroll();
  closeMenuOnClick();
  closeMenuOnResize();
  handleSaveButtons();
  startCourseSlider();
});
