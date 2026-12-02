(() => {
  "use strict";
  const STORAGE_KEY = "careplus_appointments";
  const $ = id => document.getElementById(id);
  const rows = $("appointmentRows");
  const empty = $("emptyState");
  const detailModal = $("detailModal");
  let toastTimer;

  function readData() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (_) { return []; }
  }
  function writeData(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
  }
  function formatDate(date) {
    if (!date) return "—";
    const [y, m, d] = date.split("-");
    return `${d}/${m}/${y}`;
  }
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }
  function updateStats(all) {
    $("totalCount").textContent = all.length;
    $("pendingCount").textContent = all.filter(x => (x.status || "Chờ xác nhận") === "Chờ xác nhận").length;
    $("confirmedCount").textContent = all.filter(x => x.status === "Đã xác nhận").length;
    $("completedCount").textContent = all.filter(x => x.status === "Đã hoàn thành").length;
  }
  function filteredAppointments(all) {
    const q = $("searchInput").value.trim().toLocaleLowerCase("vi");
    const status = $("statusFilter").value;
    const dept = $("departmentFilter").value;
    return all.filter(item => {
      const text = [item.code, item.name, item.phone, item.email].join(" ").toLocaleLowerCase("vi");
      return (!q || text.includes(q)) && (!status || (item.status || "Chờ xác nhận") === status) && (!dept || item.department === dept);
    });
  }
  function render() {
    const all = readData();
    updateStats(all);
    const visible = filteredAppointments(all);
    rows.innerHTML = "";
    $("resultCount").textContent = `${visible.length} lịch hẹn`;
    $("tableFooterText").textContent = `Hiển thị ${visible.length} / ${all.length} lịch hẹn`;
    empty.classList.toggle("show", visible.length === 0);
    document.querySelector(".table-scroll").style.display = visible.length ? "block" : "none";
    $("tableFooterText").parentElement.style.display = all.length ? "flex" : "none";

    visible.forEach(item => {
      const tr = document.createElement("tr");
      const status = item.status || "Chờ xác nhận";
      tr.innerHTML = `
        <td><div class="patient-cell"><strong>${escapeHTML(item.code)}</strong><small>${escapeHTML(item.name)}</small></div></td>
        <td><div class="contact-cell"><span>☎ ${escapeHTML(item.phone)}</span><span class="email-text">${escapeHTML(item.email)}</span></div></td>
        <td><span class="department-tag">${escapeHTML(item.department)}</span></td>
        <td><div class="date-cell"><strong>${escapeHTML(formatDate(item.visitDate))}</strong><small>${escapeHTML(item.visitTime)}</small></div></td>
        <td><select class="status-select" data-status-code="${escapeHTML(item.code)}" aria-label="Trạng thái lịch ${escapeHTML(item.code)}">
          ${["Chờ xác nhận","Đã xác nhận","Đã hoàn thành","Đã hủy"].map(s => `<option ${s === status ? "selected" : ""} value="${s}">${s}</option>`).join("")}
        </select></td>
        <td><div class="action-buttons"><button class="icon-btn" data-view-code="${escapeHTML(item.code)}" title="Xem chi tiết" aria-label="Xem chi tiết">⌕</button><button class="icon-btn delete" data-delete-code="${escapeHTML(item.code)}" title="Xóa lịch hẹn" aria-label="Xóa lịch hẹn">×</button></div></td>`;
      rows.appendChild(tr);
    });
  }
  function showDetails(code) {
    const item = readData().find(x => x.code === code);
    if (!item) return;
    $("detailContent").innerHTML = "";
    const detailRows = [
      ["Mã lịch hẹn", item.code], ["Họ tên bệnh nhân", item.name],
      ["Số điện thoại", item.phone], ["Email", item.email],
      ["Khoa khám", item.department], ["Ngày khám", formatDate(item.visitDate)],
      ["Khung giờ", item.visitTime], ["Trạng thái", item.status || "Chờ xác nhận"],
      ["Triệu chứng bệnh", item.symptoms, true],
      ["Thời điểm đặt lịch", item.createdAt ? new Date(item.createdAt).toLocaleString("vi-VN") : "Không có thông tin", true]
    ];
    detailRows.forEach(([label, value, wide]) => {
      const div = document.createElement("div");
      div.className = `detail-row${wide ? " wide" : ""}`;
      const span = document.createElement("span");
      span.textContent = label;
      const b = document.createElement("b");
      b.textContent = value || "—";
      if (label === "Triệu chứng bệnh") b.className = "detail-symptoms";
      div.append(span, b);
      $("detailContent").appendChild(div);
    });
    detailModal.classList.add("show");
    detailModal.setAttribute("aria-hidden", "false");
  }
  function closeDetails() {
    detailModal.classList.remove("show");
    detailModal.setAttribute("aria-hidden", "true");
  }

  $("searchInput").addEventListener("input", render);
  $("statusFilter").addEventListener("change", render);
  $("departmentFilter").addEventListener("change", render);
  $("refreshList").addEventListener("click", () => { render(); showToast("Danh sách lịch hẹn đã được làm mới."); });
  rows.addEventListener("change", event => {
    const code = event.target.dataset.statusCode;
    if (!code) return;
    const data = readData();
    const item = data.find(x => x.code === code);
    if (item) {
      item.status = event.target.value;
      writeData(data);
      render();
      showToast("Đã cập nhật trạng thái lịch hẹn.");
    }
  });
  rows.addEventListener("click", event => {
    const viewButton = event.target.closest("[data-view-code]");
    if (viewButton) { showDetails(viewButton.dataset.viewCode); return; }
    const deleteButton = event.target.closest("[data-delete-code]");
    if (deleteButton) {
      const code = deleteButton.dataset.deleteCode;
      const data = readData();
      const item = data.find(x => x.code === code);
      if (!item) return;
      if (!window.confirm(`Bạn có chắc muốn xóa lịch hẹn ${code} của ${item.name}?`)) return;
      writeData(data.filter(x => x.code !== code));
      render();
      showToast("Đã xóa lịch hẹn.");
    }
  });
  $("closeDetail").addEventListener("click", closeDetails);
  $("doneDetail").addEventListener("click", closeDetails);
  detailModal.addEventListener("click", event => { if (event.target === detailModal) closeDetails(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeDetails(); });
  $("exportCsv").addEventListener("click", () => {
    const data = filteredAppointments(readData());
    if (!data.length) { showToast("Không có lịch hẹn để xuất."); return; }
    const headers = ["Mã lịch hẹn","Họ tên","Số điện thoại","Email","Khoa khám","Ngày khám","Khung giờ","Triệu chứng","Trạng thái","Thời điểm đặt"];
    const values = data.map(x => [x.code,x.name,x.phone,x.email,x.department,formatDate(x.visitDate),x.visitTime,x.symptoms,x.status || "Chờ xác nhận",x.createdAt || ""]);
    const csvCell = val => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csv = "\uFEFF" + [headers, ...values].map(row => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "danh-sach-lich-hen-careplus.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Đã xuất danh sách lịch hẹn thành file CSV.");
  });
  window.addEventListener("storage", render);
  render();
})();
