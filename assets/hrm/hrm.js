/* HRM documentation shell. Data files register pages in window.HRM_DATA. */
(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const display = (value) =>
    value == null
      ? "—"
      : typeof value === "boolean"
        ? value
          ? "Bật"
          : "Tắt"
        : Array.isArray(value)
          ? value.map(display).join(", ")
          : typeof value === "object"
            ? JSON.stringify(value)
            : String(value);
  const arr = (value) => (Array.isArray(value) ? value : []);
  const fold = (value) =>
    String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  const paths = {
    "file-pen":
      '<path d="M13 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m15 5 4-4 3 3-10 10-4 1 1-4Z"/>',
    "file-text":
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    layout:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
    settings:
      '<path d="m9 3-1 3-3 1-2 4 2 2v4l4 3 3-1 3 1 4-3v-4l2-2-2-4-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    stamp:
      '<path d="M5 17h14v4H5zM8 17v-4l2-2V5a2 2 0 0 1 4 0v6l2 2v4M3 21h18"/>',
    box: '<path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 6 6 6-6 6"/>',
    "arrow-right": '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    print:
      '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6zM18 12h.01"/>',
    panel:
      '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m7-14-4 5 4 5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    calendar:
      '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2"/>',
    upload:
      '<path d="M12 16V3m-5 5 5-5 5 5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    warn: '<path d="m10.3 3.8-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.2l-8-14a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  const icon = (name) =>
    `<svg class="icon ${esc(name)}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths["file-text"]}</svg>`;
  const nav = arr(window.HRM_NAV);
  const entries = new Map();
  function indexNodes(nodes, module, parents = []) {
    nodes.forEach((node) => {
      entries.set(node.id, { ...node, module, parents });
      indexNodes(arr(node.children), module, [...parents, node]);
    });
  }
  nav.forEach((module) => {
    entries.set(module.id, {
      ...module,
      module,
      parents: [],
      children: module.items,
    });
    indexNodes(arr(module.items), module);
  });
  const data = new Map(
    arr(window.HRM_DATA)
      .filter((p) => p && typeof p.id === "string")
      .map((p) => [p.id, p]),
  );
  const statusNames = {
    empty: "Chưa soạn",
    draft: "Bản nháp",
    review: "Chờ rà soát",
    done: "Hoàn tất",
  };
  const kindNames = {
    overview: "Tổng quan",
    settings: "Cài đặt",
    catalog: "Danh mục",
    form: "Biểu mẫu",
    object: "Đối tượng",
  };
  const expected = {
    overview: [
      "Mục đích & phạm vi",
      "Vai trò tham gia",
      "Luồng nghiệp vụ",
      "Trang liên quan",
    ],
    settings: [
      "Màn hình cài đặt",
      "Giá trị mặc định",
      "Điều kiện phụ thuộc",
      "Quy tắc nghiệp vụ",
    ],
    catalog: [
      "Danh sách danh mục",
      "Bộ lọc & thao tác",
      "Trường thông tin",
      "Quy tắc dữ liệu",
    ],
    form: [
      "Biểu mẫu nhập liệu",
      "Trường bắt buộc",
      "Kiểm tra hợp lệ",
      "Luồng xử lý",
    ],
    object: [
      "Thông tin đối tượng",
      "Danh sách & thao tác",
      "Trạng thái",
      "Quy tắc nghiệp vụ",
    ],
  };
  const fallbackId = entries.has("don-tu/tong-quan")
    ? "don-tu/tong-quan"
    : entries.keys().next().value;
  let currentId = "",
    currentModule = nav[0],
    flyoutId = null,
    flyoutTimer,
    tocObserver,
    mermaidPromise,
    renderVersion = 0,
    searchIndex = 0;
  const expanded = new Map();
  const isMobile = () => matchMedia("(max-width: 899px)").matches;
  function hasContent(page) {
    return !!(page && arr(page.sections).length);
  }
  function status(id) {
    const page = data.get(id);
    return hasContent(page)
      ? statusNames[page.status]
        ? page.status
        : "draft"
      : "empty";
  }
  const dot = (id) =>
    `<i class="status-dot ${status(id)}" title="${statusNames[status(id)]}"><span class="sr-only">${statusNames[status(id)]}</span></i>`;
  const pill = (id) =>
    `<span class="status-pill ${status(id)}">${dot(id)}${statusNames[status(id)]}</span>`;
  const href = (id) =>
    `#/${String(id).split("/").map(encodeURIComponent).join("/")}`;
  function kindOf(node, page) {
    if (page && kindNames[page.kind]) return page.kind;
    if (/tong-quan$/.test(node.id) || arr(node.children).length)
      return "overview";
    if (/\/tao-don\//.test(node.id)) return "form";
    if (/\/danh-muc\//.test(node.id)) return "catalog";
    if (/\/cai-dat\/|cai-dat-chung$|phan-quyen/.test(node.id))
      return "settings";
    if (/\/doi-tuong\//.test(node.id)) return "catalog";
    return "object";
  }
  function leafNodes(node) {
    return arr(node.children).length
      ? node.children.flatMap((child) => leafNodes(child))
      : [node];
  }
  function moduleBadge(module) {
    return `<span class="module-icon" style="--module-color:${module.id === "ho-so" ? "#6A4BEA" : "#1463E6"}">${icon(module.icon)}</span>`;
  }
  function moduleTabs() {
    const html = nav
      .map(
        (module) =>
          `<a class="module-tab${currentModule.id === module.id ? " active" : ""}" href="${href(module.id + "/tong-quan")}"${currentModule.id === module.id ? ' aria-current="true"' : ""}>${moduleBadge(module)}<span>${esc(module.label)}</span></a>`,
      )
      .join("");
    $("#module-tabs").innerHTML = html;
    $("#mobile-modules").innerHTML = html;
    $("#module-title").innerHTML =
      `${moduleBadge(currentModule)}<span>${esc(currentModule.label)}</span>`;
    document.documentElement.style.setProperty(
      "--accent",
      currentModule.id === "ho-so" ? "#6A4BEA" : "#1463E6",
    );
    const leaves = Array.from(entries.values()).filter(
      (node) => node.id.includes("/") && !arr(node.children).length,
    );
    const written = leaves.filter((node) =>
      hasContent(data.get(node.id)),
    ).length;
    $("#progress").textContent = `${written}/${leaves.length} trang đã soạn`;
  }
  function navRow(node, level) {
    const children = arr(node.children),
      active = node.id === currentId,
      parent = currentId.startsWith(node.id + "/");
    const open = expanded.has(node.id)
      ? expanded.get(node.id)
      : parent || active;
    const fly = children.length && level === 1;
    const toggle = children.length
      ? `<button class="icon-button nav-toggle" type="button" data-${fly ? "fly-toggle" : "expand"}="${esc(node.id)}" aria-label="${open ? "Thu gọn" : "Mở"} ${esc(node.label)}" aria-expanded="${fly && !isMobile() ? flyoutId === node.id : open}"${!fly || isMobile() ? ` aria-controls="tree-${esc(node.id.replaceAll("/", "-"))}"` : ' aria-controls="flyout"'}>${icon(fly ? "chevron-right" : "chevron-down")}</button>`
      : "";
    const row = `<div class="nav-row${active ? " active" : ""}${parent ? " current-group" : ""}"${fly ? ` data-fly-row="${esc(node.id)}"` : ""}><a class="nav-link" href="${href(node.id)}" title="${esc(node.label)}"${active ? ' aria-current="page"' : ""}>${level === 0 ? icon(node.icon) : ""}<span class="label">${esc(node.label)}</span>${!children.length ? dot(node.id) : ""}</a>${toggle}</div>`;
    const subtree = children.length
      ? `<div id="tree-${esc(node.id.replaceAll("/", "-"))}" class="${fly ? "inline-subtree" : "tree"}"${open ? "" : " hidden"}>${children.map((child) => `<div class="tree-item">${navRow(child, level + 1)}</div>`).join("")}</div>`
      : "";
    return row + subtree;
  }
  function renderSidebar() {
    $("#sidebar-nav").innerHTML = arr(currentModule.items)
      .map((node) => `<div class="nav-group">${navRow(node, 0)}</div>`)
      .join("");
  }
  function closeFlyout() {
    clearTimeout(flyoutTimer);
    flyoutId = null;
    $("#flyout").hidden = true;
    $$("[data-fly-toggle]").forEach((button) =>
      button.setAttribute("aria-expanded", "false"),
    );
  }
  function openFlyout(id, focus = false) {
    if (isMobile() || document.body.classList.contains("sidebar-collapsed"))
      return;
    clearTimeout(flyoutTimer);
    if (flyoutId === id && !$("#flyout").hidden) {
      if (focus) $("a", $("#flyout"))?.focus();
      return;
    }
    const node = entries.get(id),
      row = $$("[data-fly-row]").find((el) => el.dataset.flyRow === id);
    if (!node || !row) return;
    flyoutId = id;
    $$("[data-fly-toggle]").forEach((button) =>
      button.setAttribute(
        "aria-expanded",
        String(button.dataset.flyToggle === id),
      ),
    );
    const flyout = $("#flyout");
    flyout.innerHTML = `<div class="flyout-heading">${esc(node.label)}</div>${arr(
      node.children,
    )
      .map(
        (child) =>
          `<a href="${href(child.id)}"${child.id === currentId ? ' class="active" aria-current="page"' : ""}>${esc(child.label)}${dot(child.id)}</a>`,
      )
      .join(
        "",
      )}<a class="group-index" href="${href(id)}">Xem mục lục nhóm ${icon("arrow-right")}</a>`;
    flyout.hidden = false;
    const rect = row.getBoundingClientRect();
    flyout.style.maxHeight = `${innerHeight - 80}px`;
    flyout.style.left = `${$("#sidebar").getBoundingClientRect().right - 7}px`;
    flyout.style.top = `${Math.max(64, Math.min(rect.top, innerHeight - flyout.offsetHeight - 14))}px`;
    if (focus) $("a", flyout)?.focus();
  }
  function setDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    $("#drawer-backdrop").hidden = !open;
    $("#drawer-toggle").setAttribute("aria-expanded", String(open));
    $("#sidebar").inert = isMobile() && !open;
    if (open) $("#drawer-close").focus();
  }
  function sanitizeHTML(html) {
    const template = document.createElement("template");
    template.innerHTML = String(html ?? "");
    const allowed = new Set([
      "P",
      "UL",
      "OL",
      "LI",
      "B",
      "STRONG",
      "EM",
      "CODE",
      "BR",
    ]);
    const blocked = new Set([
      "SCRIPT",
      "STYLE",
      "IFRAME",
      "OBJECT",
      "EMBED",
      "SVG",
      "MATH",
      "TEMPLATE",
    ]);
    function clean(parent) {
      Array.from(parent.childNodes).forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (blocked.has(node.tagName)) {
            node.remove();
            return;
          }
          clean(node);
          if (!allowed.has(node.tagName)) node.replaceWith(...node.childNodes);
          else
            Array.from(node.attributes).forEach((attr) =>
              node.removeAttribute(attr.name),
            );
        } else if (node.nodeType !== Node.TEXT_NODE) node.remove();
      });
    }
    clean(template.content);
    return template.innerHTML;
  }
  function table(columns, rows) {
    return `<div class="table-wrap" tabindex="0" role="region" aria-label="Bảng dữ liệu, cuộn ngang để xem thêm"><table class="data-table"><thead><tr>${columns.map((col) => `<th scope="col">${esc(typeof col === "object" && col ? col.label : col)}${col && typeof col === "object" && col.note ? `<small>${esc(col.note)}</small>` : ""}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map((row) => `<tr>${columns.map((_, i) => `<td>${esc(display(arr(row)[i]))}</td>`).join("")}</tr>`).join("") : `<tr><td class="empty-row" colspan="${Math.max(columns.length, 1)}">Chưa có dữ liệu minh hoạ</td></tr>`}</tbody></table></div>`;
  }
  const switchHTML = (value, label, extra = "") =>
    `<button type="button" class="switch" role="switch" aria-checked="${value === true || value === "true" || value === 1}" data-initial-checked="${value === true || value === "true" || value === 1}" aria-label="${esc(label)}" ${extra}></button>`;
  function optionsHTML(item) {
    const selected = item.default;
    const options = arr(item.options);
    const values =
      selected != null &&
      !options.some((value) => String(value) === String(selected))
        ? [selected, ...options]
        : options;
    return `${selected == null ? '<option value="">Chọn giá trị…</option>' : ""}${values.map((value) => `<option${String(value) === String(selected) ? " selected" : ""}>${esc(value)}</option>`).join("")}`;
  }
  function matrix(item) {
    const columns = arr(item.columns).length
      ? item.columns
      : ["Ngày", "Tuần", "Tháng", "Năm"];
    const value = item.default;
    let rows;
    if (Array.isArray(value))
      rows = value.map((row, i) =>
        Array.isArray(row)
          ? { label: `Phạm vi ${i + 1}`, values: row }
          : row && typeof row === "object"
            ? {
                label: row.label || row.name || `Phạm vi ${i + 1}`,
                values: columns.map((c) => row[c]),
              }
            : { label: `Phạm vi ${i + 1}`, values: columns.map(() => row) },
      );
    else if (value && typeof value === "object") {
      const nested = Object.values(value).some(
        (v) => v && typeof v === "object",
      );
      rows = nested
        ? Object.entries(value).map(([key, v]) => ({
            label: key,
            values: Array.isArray(v) ? v : columns.map((c) => v?.[c]),
          }))
        : [{ label: "Giới hạn", values: columns.map((c) => value[c]) }];
    } else rows = [{ label: "Giới hạn", values: columns.map(() => value) }];
    return `<div class="matrix-wrap"><table class="mini-matrix"><thead><tr><th scope="col">Phạm vi</th>${columns.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr><th scope="row">${esc(row.label)}</th>${columns.map((_, i) => `<td>${esc(display(row.values[i]))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function control(item, fieldId, form = false) {
    const label = esc(item.label || item.key || "Giá trị"),
      value = item.default,
      attrs = `id="${fieldId}" aria-label="${label}"${form && item.required ? ' aria-required="true"' : ""}`;
    const input = (type, extra = "") =>
      `<input class="field-control" type="${type}" ${attrs} value="${esc(value ?? "")}" ${extra}>`;
    switch (item.control) {
      case "toggle":
        return switchHTML(value, item.label, `id="${fieldId}"`);
      case "number":
      case "duration":
      case "money":
        return form && !item.unit
          ? input("number", 'step="any"')
          : `<div class="input-unit"><input type="${item.control === "duration" ? "text" : "number"}" ${attrs} value="${esc(value ?? "")}" step="any">${item.unit ? `<span>${esc(item.unit)}</span>` : ""}</div>`;
      case "select":
        return `<select class="field-control" ${attrs}>${optionsHTML(item)}</select>`;
      case "multiselect": {
        const values = Array.isArray(value)
          ? value
          : value == null || value === ""
            ? []
            : [value];
        return `<div class="input-shell" id="${fieldId}" role="group" aria-label="${label}"><div class="control-chips">${values.length ? values.map((v) => `<span class="chip">${esc(v)}</span>`).join("") : '<span class="field-note">Chưa chọn giá trị</span>'}</div>${icon("chevron-down")}</div>`;
      }
      case "list":
      case "link":
        return item.target
          ? `<a class="catalog-link" href="${href(item.target)}">Thiết lập danh mục ${icon("chevron-right")}</a>`
          : `<span class="catalog-link no-target">Thiết lập danh mục ${icon("chevron-right")}</span>`;
      case "matrix":
        return matrix(item);
      case "textarea":
        return `<textarea class="field-control" ${attrs} rows="3">${esc(value ?? "")}</textarea>`;
      case "date":
      case "datetime":
      case "time":
        return `<div class="input-shell"><input type="${item.control === "datetime" ? "datetime-local" : item.control}" ${attrs} value="${esc(value ?? "")}">${icon(item.control === "time" ? "clock" : "calendar")}</div>`;
      case "employee": {
        const values =
          value == null ? [] : Array.isArray(value) ? value : [value];
        return `<div class="input-shell" id="${fieldId}" role="group" aria-label="${label}">${
          values.length
            ? values
                .map(
                  (v) =>
                    `<span class="employee-chip"><span class="avatar">${esc(
                      String(v)
                        .split(/\s+/)
                        .slice(-2)
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase(),
                    )}</span>${esc(v)}</span>`,
                )
                .join("")
            : '<span class="field-note">Chọn nhân sự…</span>'
        }${icon("chevron-down")}</div>`;
      }
      case "file":
        return `<label class="file-drop" for="${fieldId}">${icon("upload")}<span class="file-caption">Kéo thả tệp hoặc bấm để chọn</span><input type="file" ${attrs}></label>`;
      case "radio":
        return `<div class="radio-group" id="${fieldId}" role="group" aria-label="${label}">${arr(
          item.options,
        )
          .map(
            (v) =>
              `<label><input type="radio" name="${fieldId}" value="${esc(v)}"${String(v) === String(value) ? " checked" : ""}>${esc(v)}</label>`,
          )
          .join("")}</div>`;
      default:
        return input("text");
    }
  }
  function settingsSection(section, index) {
    const items = arr(section.items);
    const mockup = `<div class="panel"><div class="mockup-toolbar"><span>${icon("settings")}${esc(section.title || "Cài đặt")}</span><span class="preview-label">Màn hình minh hoạ</span></div>${items
      .map((item, i) => {
        const dependency = item.dependsOn
          ? items.find((other) => other.key === item.dependsOn)
          : null;
        return `<div class="settings-row${item.dependsOn ? " dependent" : ""}"><div><label class="setting-label" for="setting-${index}-${i}">${esc(item.label)}</label><div class="setting-description">${esc(item.description)}</div>${item.example != null ? `<div class="setting-example">VD: ${esc(display(item.example))}</div>` : ""}${item.dependsOn ? `<div class="dependency-label">Phụ thuộc: ${esc(dependency?.label || item.dependsOn)}</div>` : ""}</div><div class="setting-control">${control(item, `setting-${index}-${i}`)}</div></div>`;
      })
      .join("")}</div>`;
    return (
      mockup +
      `<details class="detail-table"><summary>Xem bảng chi tiết</summary>${table(
        ["Mã", "Tên cài đặt", "Kiểu", "Mặc định", "Mô tả", "Quy tắc"],
        items.map((item) => [
          item.key,
          item.label,
          item.control,
          item.default,
          item.description,
          [
            display(item.rules ?? ""),
            item.dependsOn ? `Phụ thuộc: ${item.dependsOn}` : "",
          ]
            .filter(Boolean)
            .join(" · "),
        ]),
      )}</details>`
    );
  }
  function formSection(section, index) {
    const fields = arr(section.fields);
    return `<form class="panel mock-form-panel"><div class="mockup-toolbar"><span>${icon("file-pen")}${esc(section.title || "Biểu mẫu")}</span><span class="preview-label">Màn hình minh hoạ</span></div><div class="mock-form">${fields.map((field, i) => `<div class="form-field${["textarea", "file"].includes(field.control) ? " wide" : ""}"><label class="form-label" for="field-${index}-${i}">${esc(field.label)}${field.required ? '<span class="required" aria-label="bắt buộc">*</span>' : ""}</label>${control(field, `field-${index}-${i}`, true)}${field.note ? `<div class="field-note">${esc(field.note)}</div>` : ""}</div>`).join("")}</div><div class="form-footer"><span class="preview-note">Bản minh hoạ · Không lưu dữ liệu</span><button class="button" type="reset">Huỷ</button><button class="button primary" type="button" data-preview-save>Lưu</button></div><span class="sr-only preview-feedback" role="status"></span></form><details class="detail-table"><summary>Xem bảng trường</summary>${table(
      [
        "Trường",
        "Kiểu",
        "Bắt buộc",
        "Mặc định",
        "Nguồn dữ liệu",
        "Kiểm tra hợp lệ",
        "Ghi chú",
      ],
      fields.map((field) => [
        `${field.label} (${field.key})`,
        field.control,
        field.required ? "Có" : "Không",
        field.default,
        field.source,
        field.validation,
        field.note,
      ]),
    )}</details>`;
  }
  function listSection(section) {
    return `<div class="panel"><div class="mockup-toolbar"><span>${icon("list")}${esc(section.title || "Danh sách")}</span><span class="preview-label">Màn hình minh hoạ</span></div><div class="filter-bar"><div class="filters">${arr(
      section.filters,
    )
      .map(
        (filter) =>
          `<span class="filter-chip">${esc(filter)} ${icon("chevron-down")}</span>`,
      )
      .join("")}</div><div class="list-actions">${arr(section.actions)
      .map(
        (action, i) =>
          `<button class="button${i === 0 ? " primary" : ""}" type="button" disabled title="Thao tác minh hoạ">${esc(action)}</button>`,
      )
      .join(
        "",
      )}</div></div>${table(arr(section.columns), arr(section.sample))}<div class="list-footer"><span>${arr(section.sample).length} dòng minh hoạ</span><span>Trang 1</span></div></div>`;
  }
  const defaultTitles = {
    text: "Nội dung",
    callout: "Lưu ý",
    settings: "Cài đặt",
    form: "Biểu mẫu",
    list: "Danh sách",
    rules: "Quy tắc nghiệp vụ",
    diagram: "Luồng nghiệp vụ",
    states: "Trạng thái",
    table: "Bảng thông tin",
  };
  function renderSection(section, index) {
    let body;
    switch (section.type) {
      case "text":
        body = `<div class="panel panel-pad prose">${sanitizeHTML(section.html)}</div>`;
        break;
      case "callout": {
        const tone = ["info", "warn", "tip"].includes(section.tone)
          ? section.tone
          : "info";
        body = `<div class="callout ${tone}">${icon(tone === "tip" ? "check" : tone)}<div class="callout-content"><div class="prose">${sanitizeHTML(section.html)}</div></div></div>`;
        break;
      }
      case "settings":
        body = settingsSection(section, index);
        break;
      case "form":
        body = formSection(section, index);
        break;
      case "list":
        body = listSection(section);
        break;
      case "rules":
        body = `<div class="panel">${arr(section.items)
          .map(
            (item) =>
              `<div class="rule-row"><code class="rule-code">${esc(item.code)}</code><div class="rule-text">${esc(item.text)}</div></div>`,
          )
          .join("")}</div>`;
        break;
      case "diagram":
        body = `<figure class="panel diagram-figure"><div class="diagram-body" data-diagram="${index}"><p class="diagram-note" role="status">Đang tải sơ đồ…</p><pre class="diagram-source">${esc(section.mermaid)}</pre></div>${section.caption ? `<figcaption class="diagram-caption">${esc(section.caption)}</figcaption>` : ""}</figure>`;
        break;
      case "states":
        body = `<div class="panel">${arr(section.rows)
          .map(
            (row) =>
              `<div class="state-row"><span class="status-pill ${["gray", "blue", "green", "red", "amber", "purple"].includes(row.color) ? row.color : "gray"}">${esc(row.state)}</span><span>${esc(row.meaning)}</span><span class="transition">${icon("arrow-right")}${esc(display(row.transitions))}</span></div>`,
          )
          .join("")}</div>`;
        break;
      case "table":
        body = `<div class="panel">${table(arr(section.columns), arr(section.rows))}</div>`;
        break;
      default:
        body =
          '<div class="panel panel-pad section-description">Loại nội dung này chưa được hỗ trợ.</div>';
    }
    return `<section class="section" id="section-${index}" data-toc="${esc(section.title || defaultTitles[section.type] || "Nội dung")}"><h2 class="section-heading"><span class="section-number">${String(index + 1).padStart(2, "0")}</span>${esc(section.title || defaultTitles[section.type] || "Nội dung")}</h2>${body}</section>`;
  }
  function pageCard(node) {
    const children = arr(node.children),
      leaves = leafNodes(node),
      count = leaves.filter((child) => hasContent(data.get(child.id))).length;
    return `<a class="page-card" href="${href(node.id)}"><div class="card-top">${icon(node.icon || (children.length ? "box" : "file-text"))}${children.length ? `<span class="chip">${leaves.length} trang</span>` : pill(node.id)}</div><div class="card-title">${esc(data.get(node.id)?.title || node.label)}</div><div class="card-bottom"><span>${children.length ? `${count}/${leaves.length} trang đã soạn` : kindNames[kindOf(node, data.get(node.id))]}</span>${icon("arrow-right")}</div></a>`;
  }
  function groupPage(node) {
    const moduleOverview =
      node.id === node.module.id || node.id === `${node.module.id}/tong-quan`;
    const children = moduleOverview
      ? arr(node.module.items).filter(
          (child) => child.id !== node.id && !child.id.endsWith("/tong-quan"),
        )
      : arr(node.children);
    const leaves = children.flatMap(leafNodes),
      count = leaves.filter((child) => hasContent(data.get(child.id))).length;
    return `<div class="panel overview-banner">${moduleBadge(node.module)}<div><h2>${moduleOverview ? "Không gian tài liệu " + esc(node.module.label) : esc(node.label)}</h2><p>Tra cứu đặc tả và theo dõi tiến độ từng trang.</p></div><div class="overview-stats"><div class="overview-stat"><b>${leaves.length}</b>trang tài liệu</div><div class="overview-stat"><b>${count}</b>đã soạn</div></div></div><section class="section" id="section-index" data-toc="Mục lục ${esc(moduleOverview ? "phân hệ" : "nhóm")}"><h2 class="section-heading">${moduleOverview ? "Khám phá tài liệu" : "Các trang trong nhóm"}<span class="chip">${children.length} mục</span></h2><div class="card-grid">${children.map((child) => pageCard(entries.get(child.id) || { ...child, module: node.module })).join("")}</div></section>`;
  }
  function placeholder(kind) {
    return `<section class="section panel placeholder" id="section-pending" data-toc="Nội dung đang soạn"><div class="paper-illustration" aria-hidden="true">${icon("file-pen")}</div><h2>Đang soạn</h2><p>Nội dung đặc tả của trang này đang được chuẩn bị.<br>Tài liệu dự kiến gồm các phần:</p><div class="expected-sections">${expected[kind].map((label) => `<span>${icon("check")}${esc(label)}</span>`).join("")}</div></section>`;
  }
  function renderPage(node) {
    const page = data.get(node.id),
      kind = kindOf(node, page),
      title = page?.title || node.label;
    const breadcrumb = [node.module, ...node.parents, node].filter(
      (item, i, all) => all.findIndex((other) => other.id === item.id) === i,
    );
    const header = `<nav class="breadcrumb" aria-label="Đường dẫn">${breadcrumb.map((item, i) => `${i ? icon("chevron-right") : ""}${i < breadcrumb.length - 1 ? `<a href="${href(item.id)}">${esc(item.label)}</a>` : `<span aria-current="page">${esc(title)}</span>`}`).join("")}</nav><header class="page-header"><p class="page-eyebrow">TÀI LIỆU ĐẶC TẢ NGHIỆP VỤ / HRM</p><h1>${esc(title)}</h1><div class="page-meta"><span class="kind-badge">${kindNames[kind]}</span>${pill(node.id)}</div>${page?.purpose ? `<p class="purpose">${esc(page.purpose)}</p>` : ""}${arr(page?.actors).length ? `<div class="actors"><span>Vai trò</span>${page.actors.map((actor) => `<span class="chip">${icon("user")}${esc(actor)}</span>`).join("")}</div>` : ""}</header>`;
    const isGroup =
      arr(node.children).length ||
      node.id.endsWith("/tong-quan") ||
      node.id === node.module.id;
    const content = hasContent(page)
      ? page.sections.map((section, i) => renderSection(section, i)).join("")
      : isGroup
        ? groupPage(node)
        : placeholder(kind);
    const related = arr(page?.related).filter(
      (id) => entries.has(id) && id !== node.id,
    );
    $("#document").innerHTML =
      header +
      content +
      (related.length
        ? `<section class="section" id="section-related" data-toc="Trang liên quan"><h2 class="section-heading">Trang liên quan</h2><div class="card-grid related-grid">${related.map((id) => pageCard(entries.get(id))).join("")}</div></section>`
        : "");
    document.title = `${title} | Đặc tả nghiệp vụ Phân hệ HRM | ACEO`;
    setupTOC();
    renderDiagrams(arr(page?.sections), renderVersion);
  }
  function setupTOC() {
    tocObserver?.disconnect();
    const sections = $$("[data-toc]", $("#document"));
    $("#toc").innerHTML =
      `<div class="toc-inner"><h2>Trên trang này</h2>${sections.map((section) => `<a href="#${section.id}" data-toc-link="${section.id}">${esc(section.dataset.toc)}</a>`).join("")}<div class="toc-note">Tài liệu nội bộ<br>Đặc tả nghiệp vụ · HRM</div></div>`;
    const activate = (id) =>
      $$("[data-toc-link]").forEach((link) => {
        link.classList.toggle("active", link.dataset.tocLink === id);
        if (link.dataset.tocLink === id)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    if (sections[0]) activate(sections[0].id);
    const update = () => {
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top <= 140,
      );
      const active = passed[passed.length - 1] || sections[0];
      if (active) activate(active.id);
    };
    if ("IntersectionObserver" in window) {
      tocObserver = new IntersectionObserver(update, {
        rootMargin: "-80px 0px -55% 0px",
        threshold: [0, 1],
      });
      sections.forEach((section) => tocObserver.observe(section));
    }
    // A tall section may span the entire observer band; scrolling still updates its heading.
    window.onscroll = update;
  }
  async function loadMermaid() {
    if (!mermaidPromise)
      mermaidPromise =
        import("https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs").then(
          (module) => {
            const mermaid = module.default;
            mermaid.initialize({
              startOnLoad: false,
              securityLevel: "strict",
              theme: "base",
              fontFamily: "Inter, sans-serif",
              flowchart: { nodeSpacing: 28, rankSpacing: 32, padding: 10, curve: "basis", useMaxWidth: true },
              sequence: { useMaxWidth: true },
              themeVariables: {
                primaryColor: "#EAF2FF",
                primaryTextColor: "#1F2329",
                primaryBorderColor: "#1463E6",
                lineColor: "#7C90AE",
                secondaryColor: "#F0ECFF",
                tertiaryColor: "#F5F8FC",
                fontFamily: "Inter, sans-serif",
              },
            });
            return mermaid;
          },
        );
    return mermaidPromise;
  }
  async function renderDiagrams(sections, version) {
    const diagrams = sections
      .map((section, index) => ({ section, index }))
      .filter((item) => item.section.type === "diagram");
    if (!diagrams.length) return;
    let mermaid;
    try {
      mermaid = await loadMermaid();
    } catch {
      if (version === renderVersion)
        $$(".diagram-note").forEach((note) => {
          note.textContent =
            "Không tải được sơ đồ. Mã nguồn được hiển thị bên dưới.";
        });
      return;
    }
    for (const { section, index } of diagrams) {
      if (version !== renderVersion) return;
      const container = $(`[data-diagram="${index}"]`);
      if (!container) continue;
      try {
        const { svg } = await mermaid.render(
          `hrm-diagram-${version}-${index}`,
          String(section.mermaid || ""),
        );
        if (version === renderVersion && container.isConnected)
          container.innerHTML = svg;
      } catch {
        // Mermaid may append a temporary error SVG outside the target container.
        document.getElementById(`dhrm-diagram-${version}-${index}`)?.remove();
        if (container.isConnected)
          $(".diagram-note", container).textContent =
            "Chưa thể vẽ sơ đồ này. Xem mã nguồn bên dưới.";
      }
    }
  }
  function route() {
    let id;
    try {
      id = decodeURIComponent(location.hash.replace(/^#\/?/, "")) || fallbackId;
    } catch {
      id = "";
    }
    if (!location.hash && fallbackId)
      history.replaceState(null, "", href(fallbackId));
    currentId = id;
    const node = entries.get(id);
    renderVersion++;
    closeFlyout();
    setDrawer(false);
    if (node) {
      currentModule = node.module;
      node.parents.forEach((parent) => expanded.set(parent.id, true));
      if (arr(node.children).length) expanded.set(node.id, true);
    }
    if (!currentModule) return;
    moduleTabs();
    renderSidebar();
    if (node) renderPage(node);
    else {
      tocObserver?.disconnect();
      window.onscroll = null;
      $("#toc").innerHTML = "";
      $("#document").innerHTML =
        `<div class="panel unknown-panel"><div class="page-eyebrow">TÀI LIỆU HRM</div><h1>Không tìm thấy trang</h1><p>Đường dẫn này chưa có trong mục lục tài liệu.</p><a class="button primary" href="${href(fallbackId)}">Về tổng quan Đơn từ ${icon("arrow-right")}</a></div>`;
      document.title = "Đặc tả nghiệp vụ Phân hệ HRM | ACEO";
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  const searchable = Array.from(entries.values()).filter((node) =>
    node.id.includes("/"),
  );
  function updateSearch() {
    const terms = fold($("#search-input").value)
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const results = searchable.filter((node) =>
      terms.every((term) =>
        fold(
          [
            node.module.label,
            ...node.parents.map((p) => p.label),
            node.label,
            data.get(node.id)?.title || "",
          ].join(" "),
        ).includes(term),
      ),
    );
    searchIndex = 0;
    $("#search-results").innerHTML = results.length
      ? results
          .map(
            (node, i) =>
              `<a class="search-result${i === 0 ? " selected" : ""}" href="${href(node.id)}"><div class="search-result-title"><span>${esc(data.get(node.id)?.title || node.label)}</span>${pill(node.id)}</div><div class="search-result-path">${esc([node.module.label, ...node.parents.map((p) => p.label)].join(" › "))}</div></a>`,
          )
          .join("")
      : '<div class="search-empty">Không tìm thấy trang phù hợp. Thử một từ khoá khác.</div>';
    $("#search-count").textContent = `${results.length} kết quả`;
  }
  function openSearch() {
    closeFlyout();
    setDrawer(false);
    $("#search-dialog").showModal();
    $("#search-input").value = "";
    updateSearch();
    $("#search-input").focus();
  }
  $("#search-launch").addEventListener("click", openSearch);
  $("#search-input").addEventListener("input", updateSearch);
  $("#search-dialog").addEventListener("keydown", (event) => {
    if (
      !["ArrowDown", "ArrowUp", "Enter"].includes(event.key) ||
      event.target.closest(".search-heading")
    )
      return;
    const results = $$(".search-result");
    if (!results.length) return;
    event.preventDefault();
    if (event.key === "Enter") {
      results[searchIndex].click();
      return;
    }
    searchIndex =
      (searchIndex + (event.key === "ArrowDown" ? 1 : -1) + results.length) %
      results.length;
    results.forEach((el, i) =>
      el.classList.toggle("selected", i === searchIndex),
    );
    results[searchIndex].scrollIntoView({ block: "nearest" });
    results[searchIndex].focus({ preventScroll: true });
  });
  $("#search-dialog").addEventListener("click", (event) => {
    if (event.target === $("#search-dialog")) {
      const rect = event.target.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        event.target.close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (!$("#search-dialog").open) openSearch();
      return;
    }
    if (event.key === "Escape") {
      if (flyoutId) {
        const trigger = $$("[data-fly-toggle]").find(
          (el) => el.dataset.flyToggle === flyoutId,
        );
        closeFlyout();
        trigger?.focus();
      }
      if (document.body.classList.contains("drawer-open")) {
        setDrawer(false);
        $("#drawer-toggle").focus();
      }
    }
    if (
      event.key === "Tab" &&
      document.body.classList.contains("drawer-open")
    ) {
      const focusable = $$("a,button", $("#sidebar")).filter(
        (el) => el.getClientRects().length,
      );
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest(".skip-link")) {
      event.preventDefault();
      $("#main").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const toggle = event.target.closest("[data-expand]");
    if (toggle) {
      const nodeId = toggle.dataset.expand;
      expanded.set(nodeId, toggle.getAttribute("aria-expanded") !== "true");
      closeFlyout();
      renderSidebar();
      $$("[data-expand]")
        .find((button) => button.dataset.expand === nodeId)
        ?.focus();
      return;
    }
    const flyToggle = event.target.closest("[data-fly-toggle]");
    if (flyToggle) {
      const nodeId = flyToggle.dataset.flyToggle;
      if (isMobile()) {
        expanded.set(
          nodeId,
          flyToggle.getAttribute("aria-expanded") !== "true",
        );
        renderSidebar();
        $$("[data-fly-toggle]")
          .find((button) => button.dataset.flyToggle === nodeId)
          ?.focus();
      } else if (flyoutId === nodeId) closeFlyout();
      else openFlyout(nodeId, true);
      return;
    }
    const tocLink = event.target.closest("[data-toc-link]");
    if (tocLink) {
      event.preventDefault();
      document.getElementById(tocLink.dataset.tocLink)?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      });
      return;
    }
    const toggleSwitch = event.target.closest(".switch");
    if (toggleSwitch)
      toggleSwitch.setAttribute(
        "aria-checked",
        String(toggleSwitch.getAttribute("aria-checked") !== "true"),
      );
    const save = event.target.closest("[data-preview-save]");
    if (save) {
      const form = save.closest("form");
      $(".preview-feedback", form).textContent =
        "Đây là màn hình minh hoạ. Không có dữ liệu được lưu.";
      $(".preview-note", form).textContent =
        "Màn hình minh hoạ · Không có dữ liệu được lưu";
    }
    const link = event.target.closest('a[href^="#/"]');
    if (link) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      if ($("#search-dialog").open) $("#search-dialog").close();
      if (location.hash === link.getAttribute("href")) {
        if (link.closest("#sidebar-nav")) {
          const node = entries.get(currentId);
          if (arr(node?.children).length) {
            const button = link.parentElement.querySelector(".nav-toggle");
            expanded.set(
              currentId,
              button?.getAttribute("aria-expanded") !== "true",
            );
            renderSidebar();
          }
        }
        closeFlyout();
        setDrawer(false);
      }
      if (
        isMobile() ||
        link.closest("#search-results") ||
        link.closest("#flyout")
      )
        requestAnimationFrame(() => $("#main").focus({ preventScroll: true }));
    } else if (!event.target.closest("#flyout,[data-fly-row]")) closeFlyout();
  });
  $("#sidebar-nav").addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    const row = event.target.closest("[data-fly-row]");
    if (row) openFlyout(row.dataset.flyRow);
    else if (flyoutId) flyoutTimer = setTimeout(closeFlyout, 180);
  });
  $("#sidebar-nav").addEventListener("pointerleave", () => {
    if (flyoutId) flyoutTimer = setTimeout(closeFlyout, 180);
  });
  $("#sidebar-nav").addEventListener("scroll", closeFlyout);
  $("#flyout").addEventListener("pointerenter", () =>
    clearTimeout(flyoutTimer),
  );
  $("#flyout").addEventListener("pointerleave", () => {
    flyoutTimer = setTimeout(closeFlyout, 180);
  });
  $("#flyout").addEventListener("focusout", (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) closeFlyout();
  });
  $("#drawer-toggle").addEventListener("click", () =>
    setDrawer(!document.body.classList.contains("drawer-open")),
  );
  $("#drawer-close").addEventListener("click", () => {
    setDrawer(false);
    $("#drawer-toggle").focus();
  });
  $("#drawer-backdrop").addEventListener("click", () => {
    setDrawer(false);
    $("#drawer-toggle").focus();
  });
  $("#collapse-sidebar").addEventListener("click", () => {
    const collapsed = document.body.classList.toggle("sidebar-collapsed");
    $("#collapse-sidebar").setAttribute("aria-expanded", String(!collapsed));
    $("#collapse-sidebar").setAttribute(
      "aria-label",
      collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên",
    );
    $(".collapse-label").textContent = collapsed
      ? "Mở rộng thanh bên"
      : "Thu gọn thanh bên";
    closeFlyout();
  });
  $("#document").addEventListener("submit", (event) => event.preventDefault());
  $("#document").addEventListener("reset", (event) => {
    const form = event.target;
    requestAnimationFrame(() => {
      $$(".switch", form).forEach((button) =>
        button.setAttribute(
          "aria-checked",
          button.dataset.initialChecked || "false",
        ),
      );
      $$(".file-caption", form).forEach((caption) => {
        caption.textContent = "Kéo thả tệp hoặc bấm để chọn";
      });
      $(".preview-note", form).textContent = "Bản minh hoạ · Không lưu dữ liệu";
      $(".preview-feedback", form).textContent = "";
    });
  });
  function showFiles(input, files) {
    const caption = $(".file-caption", input.closest(".file-drop"));
    caption.textContent = files.length
      ? Array.from(files)
          .map((file) => file.name)
          .join(", ")
      : "Kéo thả tệp hoặc bấm để chọn";
  }
  $("#document").addEventListener("change", (event) => {
    if (event.target.type === "file")
      showFiles(event.target, event.target.files);
  });
  $("#document").addEventListener("dragover", (event) => {
    if (event.target.closest(".file-drop")) event.preventDefault();
  });
  $("#document").addEventListener("drop", (event) => {
    const drop = event.target.closest(".file-drop");
    if (drop) {
      event.preventDefault();
      showFiles($("input", drop), event.dataTransfer.files);
    }
  });
  $("#print").addEventListener("click", () => window.print());
  let printDetails = [];
  window.addEventListener("beforeprint", () => {
    printDetails = $$(".detail-table").map((el) => ({ el, open: el.open }));
    printDetails.forEach(({ el }) => {
      el.open = true;
    });
  });
  window.addEventListener("afterprint", () => {
    printDetails.forEach(({ el, open }) => {
      el.open = open;
    });
  });
  window.addEventListener("resize", () => {
    closeFlyout();
    setDrawer(false);
    renderSidebar();
  });
  window.addEventListener("hashchange", route);
  $$(".search-icon").forEach((el) => {
    el.innerHTML = icon("search");
  });
  $("#drawer-toggle").innerHTML = icon("menu");
  $("#drawer-close").innerHTML = icon("close");
  $("#collapse-sidebar").innerHTML =
    `${icon("panel")}<span class="collapse-label">Thu gọn thanh bên</span>`;
  $("#print-icon").innerHTML = icon("print");
  $(".search-launch kbd").textContent = /Mac|iPhone|iPad/.test(
    navigator.platform,
  )
    ? "⌘ K"
    : "Ctrl K";
  if (nav.length) route();
  else
    $("#document").innerHTML =
      '<div class="panel panel-pad">Chưa tải được cây tài liệu. Vui lòng tải lại trang.</div>';
})();
