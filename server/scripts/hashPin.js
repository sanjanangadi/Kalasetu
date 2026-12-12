// Usage: npm run hash-pin -- 123456   -> prints a bcrypt hash for ADMIN_PIN_HASH
const bcrypt = require('bcryptjs');
const pin = process.argv[2];
if (!pin || pin.length < 6) { console.error('Usage: npm run hash-pin -- <PIN of at least 6 characters>'); process.exit(1); }
bcrypt.hash(pin, 12).then(h => { console.log('\nPaste this into ADMIN_PIN_HASH (wrap in single quotes in .env):\n\n' + h + '\n'); });
