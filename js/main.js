// ===== كلاس الطالب مع التغليف وحارس الأمان =====
class Student {
  #name = "";
  #grade1 = 0;
  #grade2 = 0;
  #grade3 = 0;
  #attendance = 0;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // دالة مساعدة خاصة: تتحقق من أي رقم بين 0 و 100
  static #checkPercent(value, label) {
    if (value === "" || value === null || value === undefined || String(value).trim() === "") {
      throw new Error(`حقل ${label} فارغ، من فضلك أدخل قيمة.`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error(`حقل ${label} يجب أن يكون رقماً.`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب فارغ، من فضلك أدخل الاسم.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.#checkPercent(value, "درجة المادة 1"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.#checkPercent(value, "درجة المادة 2"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.#checkPercent(value, "درجة المادة 3"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.#checkPercent(value, "نسبة الحضور"); }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== سلة حفظ الطلاب =====
const studentsList = [];

// ===== الإمساك بعناصر الشاشة =====
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// تحويل النص إلى HTML آمن (لأن الأسماء تُدرج داخل قوالب HTML)
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function renderStudents() {
  if (studentsList.length === 0) {
    studentsBox.innerHTML = `<p class="text-muted mb-0">لم تتم إضافة أي طالب بعد.</p>`;
    return;
  }
  studentsBox.innerHTML = studentsList
    .map((s) => `
      <div class="student-item">
        <span>${escapeHTML(s.name)}</span>
        <span class="text-muted">المتوسط: ${s.average.toFixed(1)}</span>
      </div>`)
    .join("");
}

// ===== زر إضافة طالب =====
addBtn.onclick = function () {
  try {
    // القيم تُمرَّر كنص خام حتى يكتشف حارس الأمان الحقول الفارغة
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();
    clearError();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    showError(error.message);
  }
};

// ===== زر تفعيل لجنة الرأفة =====
mercyBtn.onclick = function () {
  // Filter: المتوسط بين 40 و 49
  const struggling = studentsList.filter((s) => s.average >= 40 && s.average < 50);

  // Map: إضافة 5 درجات رأفة
  const afterMercy = struggling.map((s) => ({
    name: s.name,
    newAverage: s.average + 5
  }));

  // Reduce: مجموع المتوسطات الجديدة
  const total = afterMercy.reduce((sum, s) => sum + s.newAverage, 0);

  // شرط يمنع القسمة على صفر
  const overall = afterMercy.length > 0 ? total / afterMercy.length : 0;

  if (afterMercy.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49) حالياً.</div>`;
    return;
  }

  reportBox.innerHTML = `
    <p><strong>عدد الطلاب المتعثرين:</strong> ${afterMercy.length}</p>
    <ul class="list-group mb-3">
      ${afterMercy
        .map((s) => `
          <li class="list-group-item d-flex justify-content-between">
            <span>${escapeHTML(s.name)}</span>
            <span>${s.newAverage.toFixed(1)}</span>
          </li>`)
        .join("")}
    </ul>
    <p class="mb-0"><strong>المتوسط العام بعد الرأفة:</strong> ${overall.toFixed(1)}</p>`;
};

