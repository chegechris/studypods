// Configuration
const pods = ["Pod A", "Pod B", "Pod C", "Pod D"];
const capacity = 4;
const bookings = [];

// Setup
const podSelect = document.getElementById("podSelect");
const timeInput = document.getElementById("timeInput");
const studentsInput = document.getElementById("studentsInput");
const bookBtn = document.getElementById("bookBtn");
const errorsBox = document.getElementById("errors");
const tableBody = document.getElementById("bookingsBody");
const kpiWrap = document.getElementById("kpiWrap");
const perPodWrap = document.getElementById("perPodWrap");

// Populate pod dropdown
pods.forEach(pod => {
  const opt = document.createElement("option");
  opt.value = pod;
  opt.textContent = pod;
  podSelect.appendChild(opt);
});

// Event: Book button click
bookBtn.addEventListener("click", () => {
  const pod = podSelect.value;
  const time = timeInput.value;
  const students = studentsInput.value.split(",").map(s => s.trim()).filter(s => s !== "");

  // Validation
  const errors = [];
  if (!time) errors.push("Select a time.");
  if (students.length === 0) errors.push("Enter at least 1 student ID.");
  if (students.length > capacity) errors.push(`Max ${capacity} students allowed.`);
  if (students.some(s => s === "")) errors.push("Empty student ID found.");

  // Check for duplicate students within same pod & time
  const existing = bookings.filter(b => b.pod === pod && b.time === time);
  const alreadyBooked = existing.flatMap(b => b.students);
  const conflicts = students.filter(s => alreadyBooked.includes(s));
  if (conflicts.length > 0) errors.push(`Student(s) already booked in ${pod} at ${time}: ${conflicts.join(", ")}`);

  // Check for duplicate students in different pods at same time
  const crossBooked = bookings.filter(b => b.time === time);
  const crossConflicts = students.filter(s => crossBooked.some(b => b.students.includes(s)));
  if (crossConflicts.length > 0) errors.push(`Student(s) already booked in another pod at ${time}: ${crossConflicts.join(", ")}`);

  if (errors.length > 0) {
    errorsBox.textContent = errors.join("\n");
    errorsBox.classList.add("show");
    return;
  }

  errorsBox.textContent = "";
  errorsBox.classList.remove("show");

  // Add booking
  bookings.push({ pod, time, students: [...students] });
  studentsInput.value = "";
  updateTable();
});

// Update table
function updateTable() {
  tableBody.innerHTML = "";
  bookings.forEach((booking, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${booking.pod}</td>
      <td>${booking.time}</td>
      <td>${booking.students.length}</td>
      <td>${booking.students.map(s => `<span class="tag">${s}</span>`).join(" ")}</td>
      <td><button class="danger" onclick="deleteBooking(${index})">X</button></td>
    `;

    tableBody.appendChild(row);
  });

  updateKPIs();
}

// Delete booking
window.deleteBooking = function(index) {
  bookings.splice(index, 1);
  updateTable();
};

// Update KPIs and Insights
function updateKPIs() {
  const total = bookings.length;
  const totalStudents = bookings.reduce((acc, b) => acc + b.students.length, 0);
  const studentSet = new Set(bookings.flatMap(b => b.students));
  const unique = studentSet.size;

  kpiWrap.innerHTML = `
    <span class="kpi">📚 Bookings: <strong>${total}</strong></span>
    <span class="kpi">👨‍🎓 Unique Students: <strong>${unique}</strong></span>
    <span class="kpi">🧮 Total Seats Filled: <strong>${totalStudents}</strong></span>
  `;

  // Insights per pod
  const perPod = {};
  bookings.forEach(b => {
    if (!perPod[b.pod]) perPod[b.pod] = { sessions: 0, seats: 0 };
    perPod[b.pod].sessions += 1;
    perPod[b.pod].seats += b.students.length;
  });

  perPodWrap.innerHTML = "<h3>📊 Pod Usage</h3>";
  for (const pod of pods) {
    const stat = perPod[pod] || { sessions: 0, seats: 0 };
    perPodWrap.innerHTML += `<div class="muted">${pod}: ${stat.sessions} bookings, ${stat.seats} students</div>`;
  }
}
