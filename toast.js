// Toast 提示函数
// "warning" | "danger" | "success" | "info";
function showToast(message, { type = "danger", position = "center" }) {
  const positionClass = {
    center: "top-0 start-50 translate-middle-x",
    right: "top-0 end-0",
  }[position];

  // 创建 toast 容器（如果不存在）
  let toastContainer = document.getElementById("toast-container");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "toast-container";
    toastContainer.className = `toast-container position-fixed p-3 ${positionClass}`;
    toastContainer.style.zIndex = "9999";
    document.body.appendChild(toastContainer);
  }

  // 创建 toast 元素
  const toastId = "toast-" + Date.now();
  const toastHTML = `
    <div id="${toastId}" class="toast align-items-center text-bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body">
          ${message}
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>
  `;

  // 添加到容器
  toastContainer.insertAdjacentHTML("beforeend", toastHTML);

  // 显示 toast
  const toastElement = document.getElementById(toastId);
  const toast = new bootstrap.Toast(toastElement, {
    autohide: true,
    delay: 3000,
  });
  toast.show();

  // 移除已隐藏的 toast
  toastElement.addEventListener("hidden.bs.toast", () => {
    toastElement.remove();
  });
}