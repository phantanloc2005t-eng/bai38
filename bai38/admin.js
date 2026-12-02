(() => {
  "use strict";

  // Phải trùng với khóa lưu dữ liệu trong script.js của giao diện đặt lịch.
  const STORAGE_KEY = "careplus_appointments";
  const $ = (id) => document.getElementById(id);
  const rows = $("appointmentRows");
  const searchInput = $("searchInput");
  const sortOrder = $("sortOrder");
  const statusFilter = $("statusFilter");
  let toastTimer = null;

  const VALID_STATUSES = ["Chờ xác nhận", "Đã xác nhận", "Đã hủy"];

  function getAppointments() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      showToast("Không đọc được dữ liệu lịch hẹn trong localStorage.");
      return [];
    }
  }

  function saveAppointments(appointments) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function formatDate(isoDate) {
    if (!isoDate) return "Chưa có ngày";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function dateValue(appointment) {
    // YYYY-MM-DD sắp xếp trực tiếp được; giờ khám là khung giờ sáng/chiều.
    return String(appointment.visitDate || "");
  }

  function getStatus(appointment) {
    return VALID_STATUSES.includes(appointment.status)
      ? appointment.status
      : "Chờ xác nhận";
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function updateStats(appointments) {
    $("totalCount").textContent = appointments.length;
    $("pendingCount").textContent = appointments.filter(a => getStatus(a) === "Chờ xác nhận").length;
    $("confirmedCount").textContent = appointments.filter(a => getStatus(a) === "Đã xác nhận").length;
    $("cancelledCount").textContent = appointments.filter(a => getStatus(a) === "Đã hủy").length;
  }

  function getVisibleAppointments(appointments) {
    const query = searchInput.value.trim().toLocaleLowerCase("vi");
    const wantedStatus = statusFilter.value;
    const filtered = appointments.filter((appointment) => {
      const code = String(appointment.code || "").toLocaleLowerCase("vi");
      const phone = String(appointment.phone || "").toLocaleLowerCase("vi");
      const matchesSearch = !query || code.includes(query) || phone.includes(query);
      const matchesStatus = !wantedStatus || getStatus(appointment) === wantedStatus;
      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => {
      const aDate = dateValue(a);
      const bDate = dateValue(b);
      const comparison = aDate.localeCompare(bDate);
      return sortOrder.value === "desc" ? -comparison : comparison;
    });
    return filtered;
  }

  function render() {
    const allAppointments = getAppointments();
    const visibleAppointments = getVisibleAppointments(allAppointments);
    updateStats(allAppointments);
    rows.innerHTML = "";

    $("resultCount").textContent = `Đang hiển thị ${visibleAppointments.length} / ${allAppointments.length} lịch hẹn`;
    $("footerCount").textContent = `Hiển thị ${visibleAppointments.length} lịch hẹn`;
    $("emptyState").classList.toggle("show", visibleAppointments.length === 0);
    document.querySelector(".admin-table-scroll").style.display = visibleAppointments.length ? "block" : "none";
    document.querySelector(".admin-table-footer").style.display = allAppointments.length ? "flex" : "none";

    if (!visibleAppointments.length) {
      const hasFilters = searchInput.value.trim() || statusFilter.value;
      $("emptyTitle").textContent = hasFilters ? "Không tìm thấy lịch hẹn phù hợp" : "Chưa có lịch hẹn nào";
      $("emptyDescription").textContent = hasFilters
        ? "Thử kiểm tra lại số điện thoại, mã lịch hẹn hoặc bộ lọc trạng thái."
        : "Lịch hẹn được tạo từ giao diện đặt lịch sẽ xuất hiện tại đây.";
      return;
    }

    const fragment = document.createDocumentFragment();
    visibleAppointments.forEach((appointment) => {
      const tr = document.createElement("tr");
      const status = getStatus(appointment);
      const statusClass = status === "Đã xác nhận" ? "is-confirmed" : status === "Đã hủy" ? "is-cancelled" : "is-pending";

      tr.innerHTML = `
        <td><span class="appointment-code">${escapeHTML(appointment.code || "—")}</span></td>
        <td><span class="patient-name">${escapeHTML(appointment.name || "—")}</span></td>
        <td><a class="patient-phone" href="tel:${escapeHTML(appointment.phone || "")}">${escapeHTML(appointment.phone || "—")}</a></td>
        <td><span class="department-chip">${escapeHTML(appointment.department || "—")}</span></td>
        <td><span class="appointment-date">${escapeHTML(formatDate(appointment.visitDate))}</span><small class="appointment-time">${escapeHTML(appointment.visitTime || "Chưa chọn giờ")}</small></td>
        <td>
          <label class="sr-only" for="status-${escapeHTML(appointment.code || "")}">Trạng thái lịch ${escapeHTML(appointment.code || "")}</label>
          <select id="status-${escapeHTML(appointment.code || "")}" class="appointment-status ${statusClass}" data-code="${escapeHTML(appointment.code || "")}">
            ${VALID_STATUSES.map(option => `<option value="${option}" ${option === status ? "selected" : ""}>${option}</option>`).join("")}
          </select>
        </td>`;
      fragment.appendChild(tr);
    });
    rows.appendChild(fragment);
  }

  // Cập nhật trạng thái của đúng lịch hẹn và ghi lại toàn bộ mảng vào localStorage.
  rows.addEventListener("change", (event) => {
    const select = event.target.closest(".appointment-status");
    if (!select) return;

    const code = select.dataset.code;
    const newStatus = select.value;
    if (!VALID_STATUSES.includes(newStatus)) return;

    const appointments = getAppointments();
    const appointment = appointments.find(item => String(item.code) === code);
    if (!appointment) {
      showToast("Không tìm thấy lịch hẹn. Danh sách sẽ được tải lại.");
      render();
      return;
    }

    appointment.status = newStatus;
    try {
      saveAppointments(appointments);
      render();
      showToast(`Đã cập nhật ${code} thành "${newStatus}".`);
    } catch (error) {
      showToast("Không thể lưu thay đổi vào localStorage.");
      render();
    }
  });

  searchInput.addEventListener("input", render);
  sortOrder.addEventListener("change", render);
  statusFilter.addEventListener("change", render);

  $("clearSearch").addEventListener("click", () => {
    searchInput.value = "";
    searchInput.focus();
    render();
  });

  $("refreshButton").addEventListener("click", () => {
    render();
    showToast("Danh sách lịch hẹn đã được làm mới.");
  });

  // Nếu trang đặt lịch ở tab khác cập nhật localStorage, đồng bộ bảng khi trình duyệt phát sự kiện storage.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) render();
  });

  render();
})();
