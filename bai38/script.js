(() => {
  "use strict";
  const STORAGE_KEY = "careplus_appointments";
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);
  const dateInput = $("visitDate");
  const symptoms = $("symptoms");
  const modal = $("successModal");
  const toast = $("toast");

  function localDateString(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  dateInput.min = localDateString();

  function getAppointments() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return [];
    }
  }
  function saveAppointments(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }
  function createAppointmentCode(visitDate) {
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    const [year, month, day] = visitDate.split("-");
    return `CC-${random}-${day}${month}${year}`;
  }
  function setError(id, message) {
    const node = $(id + "Error");
    if (node) node.textContent = message || "";
  }
  function clearErrors() {
    ["fullName", "phone", "email", "department", "visitDate", "visitTime", "symptoms", "consent"].forEach(id => setError(id, ""));
    form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
  }
  function validate() {
    clearErrors();
    let valid = true;
    const name = $("fullName").value.trim();
    const phone = $("phone").value.trim();
    const email = $("email").value.trim();
    const department = $("department").value;
    const visitDate = dateInput.value;
    const visitTime = form.querySelector('input[name="visitTime"]:checked')?.value || "";
    const symptomText = symptoms.value.trim();

    if (!name) { setError("fullName", "Vui lòng nhập họ tên bệnh nhân."); valid = false; }
    if (!phone) { setError("phone", "Vui lòng nhập số điện thoại."); valid = false; }
    else if (!/^0\d{9}$/.test(phone)) { setError("phone", "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0."); valid = false; }
    if (!email) { setError("email", "Vui lòng nhập email."); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Vui lòng nhập địa chỉ email hợp lệ."); valid = false; }
    if (!department) { setError("department", "Vui lòng chọn khoa khám."); valid = false; }
    if (!visitDate) { setError("visitDate", "Vui lòng chọn ngày khám."); valid = false; }
    else if (visitDate < localDateString()) { setError("visitDate", "Ngày khám không được nằm trong quá khứ."); valid = false; }
    if (!visitTime) { setError("visitTime", "Vui lòng chọn khung giờ khám."); valid = false; }
    if (!symptomText) { setError("symptoms", "Vui lòng mô tả triệu chứng hoặc lý do khám."); valid = false; }
    if (!$("consent").checked) { setError("consent", "Vui lòng xác nhận thông tin trước khi đặt lịch."); valid = false; }
    return valid ? { name, phone, email, department, visitDate, visitTime, symptoms: symptomText } : null;
  }
  function formatDate(isoDate) {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}/${month}/${year}`;
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
  }
  function openModal(appointment) {
    $("successCode").textContent = appointment.code;
    $("modalDetails").innerHTML = "";
    const details = [
      ["Bệnh nhân", appointment.name],
      ["Khoa khám", appointment.department],
      ["Ngày khám", formatDate(appointment.visitDate)],
      ["Khung giờ", appointment.visitTime]
    ];
    details.forEach(([label, value]) => {
      const item = document.createElement("div");
      item.className = "modal-detail";
      const span = document.createElement("span");
      span.textContent = label;
      const b = document.createElement("b");
      b.textContent = value;
      item.append(span, b);
      $("modalDetails").appendChild(item);
    });
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    $("doneModal").focus();
  }
  function closeModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
  }

  symptoms.addEventListener("input", () => {
    $("symptomCount").textContent = `${symptoms.value.length}/1000`;
  });
  $("phone").addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 10);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = validate();
    if (!data) {
      const firstError = form.querySelector(".field-error:not(:empty)");
      if (firstError) {
        const field = firstError.previousElementSibling;
        (field?.querySelector?.("input,select,textarea") || firstError.closest(".field")?.querySelector("input,select,textarea") || $("fullName")).focus();
      }
      return;
    }
    const appointments = getAppointments();
    let code = createAppointmentCode(data.visitDate);
    while (appointments.some(item => item.code === code)) code = createAppointmentCode(data.visitDate);
    const appointment = {
      ...data,
      code,
      status: "Chờ xác nhận",
      createdAt: new Date().toISOString()
    };
    appointments.unshift(appointment);
    try {
      saveAppointments(appointments);
      openModal(appointment);
      form.reset();
      $("symptomCount").textContent = "0/1000";
      dateInput.min = localDateString();
    } catch (error) {
      showToast("Không thể lưu lịch hẹn. Vui lòng kiểm tra dung lượng trình duyệt.");
    }
  });
  $("closeModal").addEventListener("click", closeModal);
  $("doneModal").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
  $("copyCode").addEventListener("click", async () => {
    const code = $("successCode").textContent;
    try {
      await navigator.clipboard.writeText(code);
      showToast("Đã sao chép mã lịch hẹn.");
    } catch (error) {
      const range = document.createRange();
      range.selectNodeContents($("successCode"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      showToast("Hãy nhấn Ctrl+C để sao chép mã.");
    }
  });
})();
