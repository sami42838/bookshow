const fs = require("fs");
const path = require("path");

function logMiddleware(req, res, next) {
  const log = `Timestamp=${new Date().toISOString()}, URL=${req.url}, method=${req.method}`;

  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    console.log(log);
  } else {
    try {
      const logPath = path.join(__dirname, "../log.txt");
      fs.appendFileSync(logPath, `${log}\n`);
    } catch {
      console.log(log);
    }
  }

  next();
}

module.exports = logMiddleware;
