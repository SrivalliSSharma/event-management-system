const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../frontend');
const files = ['index.html', 'login.html', 'register.html', 'user-dashboard.html', 'admin-dashboard.html', 'event-details.html', 'event-form.html'];

files.forEach(f => {
  const filePath = path.join(dir, f);
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  // Remove the entire header tag
  content = content.replace(/<header>[\s\S]*?<\/header>\s*/, '');
  fs.writeFileSync(filePath, content);
});
console.log('Headers removed successfully');
