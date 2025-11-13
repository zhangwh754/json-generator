"use strict";

const NODE_TYPE = (function (globalWindow) {
  const rootNodeType = ["array", "object"];
  const childNodeType = [
    "array",
    "object",
    "number",
    "string",
    "boolean",
    "null",
  ];

  return {
    rootNodeType,
    childNodeType,
  };
})(window);

const TOOLS = (function () {
  const { rootNodeType, childNodeType } = NODE_TYPE;

  function isEmpty() {
    const treeRoot = document.querySelector("#tree-root");
    return treeRoot.childNodes.length === 0;
  }

  function generateId() {
    return "node-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9);
  }

  function appendRootNode(event) {
    const nodeType = event.currentTarget.dataset.type;
    const treeRoot = document.querySelector("#tree-root");

    if (isEmpty()) {
      if (!rootNodeType.includes(nodeType)) {
        return showToast("根节点只能是 array 或 object", { type: "warning" });
      }

      // 创建根节点
      const rootNode = createNode(nodeType, null, true);
      treeRoot.appendChild(rootNode);
      updateJsonPreview();
    } else {
      showToast("已存在根节点，请在节点下添加子节点", { type: "warning" });
    }
  }

  function createNode(type, key = null, isRoot = false) {
    const nodeId = generateId();
    const nodeDiv = document.createElement("div");
    nodeDiv.className = "tree-node";
    nodeDiv.dataset.id = nodeId;
    nodeDiv.dataset.type = type;

    const wrapper = document.createElement("div");
    wrapper.className = "node-wrapper";

    // 切换按钮（仅对 object 和 array 显示）
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "node-toggle";
    if (type !== "object" && type !== "array") {
      toggleBtn.classList.add("hidden");
    } else {
      toggleBtn.innerHTML = '<i class="bi bi-chevron-right"></i>';
      toggleBtn.addEventListener("click", () => toggleChildren(nodeDiv));
    }

    // 节点内容
    const content = document.createElement("div");
    content.className = "node-content";

    // Key 输入（根节点不需要 key）
    if (!isRoot) {
      const keyWrapper = document.createElement("span");
      keyWrapper.className = "node-key";
      const keyInput = document.createElement("input");
      keyInput.type = "text";
      keyInput.value = key || "key";
      keyInput.placeholder = "键名";
      keyInput.addEventListener("input", () => updateJsonPreview());
      keyWrapper.appendChild(keyInput);
      content.appendChild(keyWrapper);

      const colon = document.createElement("span");
      colon.className = "node-colon";
      colon.textContent = ":";
      content.appendChild(colon);
    }

    // 类型标签
    const typeLabel = document.createElement("span");
    typeLabel.className = `node-type type-${type}`;
    typeLabel.textContent = type;
    content.appendChild(typeLabel);

    // 值输入（仅对基本类型）
    if (!["object", "array"].includes(type)) {
      const valueWrapper = document.createElement("span");
      valueWrapper.className = "node-value";

      if (type === "boolean") {
        const select = document.createElement("select");
        select.innerHTML =
          '<option value="true">true</option><option value="false">false</option>';
        select.addEventListener("change", () => updateJsonPreview());
        valueWrapper.appendChild(select);
      } else if (type === "null") {
        const nullSpan = document.createElement("span");
        nullSpan.textContent = "null";
        nullSpan.style.color = "#6c757d";
        valueWrapper.appendChild(nullSpan);
      } else {
        const valueInput = document.createElement("input");
        valueInput.type = type === "number" ? "number" : "text";
        valueInput.value = type === "number" ? "0" : "";
        valueInput.placeholder = type === "number" ? "数字" : "字符串值";
        valueInput.addEventListener("input", () => updateJsonPreview());
        valueWrapper.appendChild(valueInput);
      }

      content.appendChild(valueWrapper);
    }

    // 操作按钮
    const actions = document.createElement("div");
    actions.className = "node-actions";

    // 添加子节点按钮（仅对 object 和 array）
    if (type === "object" || type === "array") {
      const addBtn = document.createElement("button");
      addBtn.className = "add-child-btn";
      addBtn.innerHTML = '<i class="bi bi-plus-circle"></i>';
      addBtn.title = "添加子节点";
      addBtn.addEventListener("click", () => showAddChildMenu(nodeDiv));
      actions.appendChild(addBtn);
    }

    // 删除按钮（根节点也可以删除）
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';
    deleteBtn.title = "删除节点";
    deleteBtn.addEventListener("click", () => deleteNode(nodeDiv));
    actions.appendChild(deleteBtn);

    content.appendChild(actions);
    wrapper.appendChild(toggleBtn);
    wrapper.appendChild(content);
    nodeDiv.appendChild(wrapper);

    // 子节点容器（仅对 object 和 array）
    if (type === "object" || type === "array") {
      const childrenContainer = document.createElement("div");
      childrenContainer.className = "node-children";
      nodeDiv.appendChild(childrenContainer);
    }

    return nodeDiv;
  }

  function showAddChildMenu(parentNode) {
    const parentType = parentNode.dataset.type;
    const childrenContainer = parentNode.querySelector(".node-children");

    if (!childrenContainer) return;

    // 创建临时菜单
    const menu = document.createElement("div");
    menu.className = "add-child-menu d-flex gap-2 mb-2";
    menu.innerHTML = `
      <button class="btn btn-sm btn-outline-primary" data-type="object"><i class="bi bi-braces"></i> 对象</button>
      <button class="btn btn-sm btn-outline-warning" data-type="array">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M3 0a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1V1a1 1 0 0 0-1-1H3zm0 1h1v14H3V1zm9 0a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1h1zm0 1h-1v14h1V1z"/>
        </svg> 数组
      </button>
      <button class="btn btn-sm btn-outline-success" data-type="string"><i class="bi bi-quote"></i> 字符串</button>
      <button class="btn btn-sm btn-outline-danger" data-type="number"><i class="bi bi-123"></i> 数字</button>
      <button class="btn btn-sm btn-outline-info" data-type="boolean"><i class="bi bi-toggle-on"></i> 布尔</button>
      <button class="btn btn-sm btn-outline-secondary" data-type="null"><i class="bi bi-circle"></i> null</button>
    `;

    // 如果已有菜单，先移除
    const existingMenu = childrenContainer.querySelector(".add-child-menu");
    if (existingMenu) {
      existingMenu.remove();
    }

    childrenContainer.insertBefore(menu, childrenContainer.firstChild);

    // 绑定事件
    menu.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const childType = btn.dataset.type;
        const childNode = createNode(
          childType,
          `key${childrenContainer.querySelectorAll(".tree-node").length}`
        );
        childrenContainer.appendChild(childNode);
        menu.remove();

        // 确保父节点展开
        const toggle = parentNode.querySelector(".node-toggle");
        if (toggle && !toggle.classList.contains("expanded")) {
          toggle.click();
        }

        updateJsonPreview();
      });
    });
  }

  function toggleChildren(node) {
    const toggle = node.querySelector(".node-toggle");
    const children = node.querySelector(".node-children");

    if (!toggle || !children) return;

    toggle.classList.toggle("expanded");
    children.style.display =
      children.style.display === "none" ? "block" : "none";
  }

  function deleteNode(node) {
    const treeRoot = document.querySelector("#tree-root");

    if (node.parentElement === treeRoot) {
      // 删除根节点
      if (confirm("确定要删除根节点吗？这将清空整个 JSON 结构。")) {
        node.remove();
        updateJsonPreview();
      }
    } else {
      // 删除子节点
      node.remove();
      updateJsonPreview();
    }
  }

  function updateJsonPreview() {
    const treeRoot = document.querySelector("#tree-root");
    const output = document.querySelector("#json-output");

    if (isEmpty()) {
      output.textContent = "// 点击上方按钮开始构建 JSON";
      return;
    }

    const rootNode = treeRoot.querySelector(".tree-node");
    if (!rootNode) {
      output.textContent = "// 点击上方按钮开始构建 JSON";
      return;
    }

    try {
      const json = nodeToJson(rootNode);
      output.textContent = JSON.stringify(json, null, 2);
    } catch (error) {
      output.textContent = "// 生成 JSON 时出错: " + error.message;
    }
  }

  function nodeToJson(node) {
    const type = node.dataset.type;

    if (type === "object") {
      const obj = {};
      const children = node.querySelector(".node-children");
      if (children) {
        children.querySelectorAll(":scope > .tree-node").forEach((child) => {
          const keyInput = child.querySelector(".node-key input");
          const key = keyInput ? keyInput.value : "key";
          obj[key] = nodeToJson(child);
        });
      }
      return obj;
    }

    if (type === "array") {
      const arr = [];
      const children = node.querySelector(".node-children");
      if (children) {
        children.querySelectorAll(":scope > .tree-node").forEach((child) => {
          arr.push(nodeToJson(child));
        });
      }
      return arr;
    }

    if (type === "string") {
      const input = node.querySelector(".node-value input");
      return input ? input.value : "";
    }

    if (type === "number") {
      const input = node.querySelector(".node-value input");
      return input ? parseFloat(input.value) || 0 : 0;
    }

    if (type === "boolean") {
      const select = node.querySelector(".node-value select");
      return select ? select.value === "true" : false;
    }

    if (type === "null") {
      return null;
    }

    return null;
  }

  function getControlBtns() {
    return Array.from(document.querySelectorAll(".control-btn"));
  }

  return {
    isEmpty,
    appendRootNode,
    getControlBtns,
    updateJsonPreview,
  };
})();

(function (globalWindow) {
  const { appendRootNode, getControlBtns } = TOOLS;

  const controlBtns = getControlBtns();

  // 为每个按钮添加 data-type 属性
  const typeMap = {
    addObjectBtn: "object",
    addArrayBtn: "array",
    addStringBtn: "string",
    addNumberBtn: "number",
    addBoolBtn: "boolean",
    addNullBtn: "null",
  };

  controlBtns.forEach((btn) => {
    const type = typeMap[btn.id];
    if (type) {
      btn.dataset.type = type;
    }
    btn.addEventListener("click", appendRootNode);
  });

  // 初始化预览
  TOOLS.updateJsonPreview();
})(window);
