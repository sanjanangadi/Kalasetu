const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const Otp = require('../models/Otp');
const TTL = 5 * 60 * 1000, RESEND = 60 * 1000, MAX_ATTEMPTS = 5;
const fail = (status, message) => Object.assign(new Error(message), { status });

exports.issueOtp = async (email, purpose) => {
  const old = await Otp.findOne({ email, purpose });
  if (old) {
    const wait = RESEND - (Date.now() - old.lastSentAt.getTime());
    if (wait > 0) throw fail(429, `Please wait ${Math.ceil(wait / 1000)} seconds before asking for a new code.`);
  }
  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);
  await Otp.findOneAndUpdate({ email, purpose },
    { codeHash, attempts: 0, locked: false, lastSentAt: new Date(), expiresAt: new Date(Date.now() + TTL) },
    { upsert: true, setDefaultsOnInsert: true });
  return code;
};

exports.checkOtp = async (email, purpose, code) => {
  const doc = await Otp.findOne({ email, purpose });
  if (!doc || doc.expiresAt < new Date()) throw fail(400, 'This code has expired. Please ask for a new one.');
  if (doc.locked || doc.attempts >= MAX_ATTEMPTS) throw fail(429, 'Too many wrong tries. Ask for a new code after 1 minute.');
  const ok = await bcrypt.compare(code, doc.codeHash);
  if (!ok) {
    doc.attempts += 1;
    if (doc.attempts >= MAX_ATTEMPTS) doc.locked = true;
    await doc.save();
    throw fail(400, doc.locked ? 'Too many wrong tries. Ask for a new code after 1 minute.' : `Wrong code. ${MAX_ATTEMPTS - doc.attempts} tries left.`);
  }
  await doc.deleteOne();
};
