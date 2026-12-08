/**
 * Enter Approve — 渲染器模块
 * Enter = 批准当前弹出请求（工具权限"允许一次"/计划批准/提问提交）
 * Esc   = 拒绝
 */

function isVisible(el) {
  return !!el && el.getClientRects().length > 0;
}

function isEditable(el) {
  return el instanceof HTMLElement &&
    (el.matches('textarea, input, [contenteditable="true"], [contenteditable=""]') || el.isContentEditable);
}

function editableHasContent(el) {
  if (!isEditable(el)) return false;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) return el.value.trim().length > 0;
  return (el.textContent || '').trim().length > 0;
}

function overlayOpen() {
  for (const el of document.querySelectorAll('.overlay, dialog[open]')) {
    if (isVisible(el)) return true;
  }
  return false;
}

// 找到当前待处理请求卡片及其 批准/拒绝 按钮
function findTarget() {
  // 1) 工具权限卡：按钮顺序为 拒绝 / 始终允许 / 允许一次
  const permission = document.querySelector('.permission-card');
  if (isVisible(permission)) {
    const buttons = permission.querySelectorAll('.permission-card-actions button');
    if (buttons.length >= 3) {
      return { approve: buttons[buttons.length - 1], deny: buttons[0] };
    }
  }
  // 2) 计划 / Goal 审批条（仅 pending）
  const plan = document.querySelector('.plan-approval-bar[data-status="pending"]');
  if (isVisible(plan)) {
    const approve = plan.querySelector('.plan-approval-approve-main');
    const deny = plan.querySelector('.plan-approval-reject');
    if (approve && deny) return { approve, deny };
  }
  // 3) Agent 提问卡：Enter 仅在已有选择时提交，避免凭空作答
  const ask = document.querySelector('.asktool-card');
  if (isVisible(ask)) {
    const headerButtons = ask.querySelectorAll('.asktool-card-header-actions button');
    const approve = headerButtons[headerButtons.length - 1]; // 下一题/提交
    const deny = ask.querySelector('.asktool-decline');
    const customInput = ask.querySelector('.asktool-custom-input');
    const answered = !!ask.querySelector('.asktool-option.selected') ||
      (customInput instanceof HTMLInputElement && customInput.value.trim().length > 0);
    if (approve && deny) return { approve: answered ? approve : null, deny };
  }
  return null;
}

function onKeyDown(e) {
  if (e.defaultPrevented || e.repeat) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key !== 'Enter' && e.key !== 'Escape') return;

  const active = document.activeElement;
  if (active && active.closest && active.closest('[role="menu"]')) return; // 菜单自行处理键盘
  if (overlayOpen()) return; // 模态弹窗自行处理键盘

  const target = findTarget();
  if (!target) return;

  if (e.key === 'Enter') {
    // 正在输入消息（提问卡的自定义输入框除外）时不拦截
    if (editableHasContent(active) && !(active.closest && active.closest('.asktool-card'))) return;
    if (!target.approve || target.approve.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    target.approve.click();
  } else {
    if (!target.deny || target.deny.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    target.deny.click();
  }
}

let listening = false;

export function onLoad() {
  if (!listening) {
    window.addEventListener('keydown', onKeyDown, true);
    listening = true;
  }
}

export function onUnload() {
  if (listening) {
    window.removeEventListener('keydown', onKeyDown, true);
    listening = false;
  }
}