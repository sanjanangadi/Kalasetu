exports.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Safe case-insensitive regex from user text
exports.rx = s => new RegExp(String(s).slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
exports.page = q => { const page = Math.max(1, parseInt(q.page) || 1), limit = 12; return { page, limit, skip: (page - 1) * limit }; };
