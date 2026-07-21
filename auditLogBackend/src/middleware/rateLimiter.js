/**
 * Rate Limiter & Cooldown Middleware for Bulk Ingestion & API Protection
 */

const requestMap = new Map();

// Periodic cleanup of stale IP entries every 10 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of requestMap.entries()) {
    if (now - data.firstRequestTime > 15 * 60 * 1000) {
      requestMap.delete(ip);
    }
  }
}, 10 * 60 * 1000);

/**
 * Creates a rate limiter middleware instance
 * @param {Object} options
 * @param {number} options.windowMs - Time window in milliseconds (default: 15 mins)
 * @param {number} options.max - Maximum allowed requests within windowMs
 * @param {number} options.cooldownMs - Minimum cooldown time required between requests (in ms)
 * @param {string} options.message - Custom error message
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 5,
  cooldownMs = 5000,
  message = 'Too many requests. Please wait before trying again.'
}) => {
  return (req, res, next) => {
    const clientIp =
      req.headers['x-forwarded-for']?.split(',')[0] ||
      req.socket.remoteAddress ||
      '127.0.0.1';

    const now = Date.now();
    const clientData = requestMap.get(clientIp) || { count: 0, firstRequestTime: now, lastRequestTime: 0 };

    // 1. Check mandatory cooldown period between consecutive requests
    if (cooldownMs > 0 && clientData.lastRequestTime > 0) {
      const timeSinceLast = now - clientData.lastRequestTime;
      if (timeSinceLast < cooldownMs) {
        const remainingCooldownSeconds = Math.ceil((cooldownMs - timeSinceLast) / 1000);
        return res.status(429).json({
          success: false,
          message: `Cooldown active: Please wait ${remainingCooldownSeconds} second(s) before attempting another bulk upload.`,
          retryAfterSeconds: remainingCooldownSeconds
        });
      }
    }

    // 2. Check time window expiration
    if (now - clientData.firstRequestTime > windowMs) {
      clientData.count = 1;
      clientData.firstRequestTime = now;
    } else {
      clientData.count += 1;
    }

    // 3. Check rate limit max threshold
    if (clientData.count > max) {
      const resetTimeSeconds = Math.ceil((windowMs - (now - clientData.firstRequestTime)) / 1000);
      return res.status(429).json({
        success: false,
        message: `${message} Maximum ${max} requests allowed per ${Math.ceil(windowMs / 1000 / 60)} minutes.`,
        retryAfterSeconds: resetTimeSeconds
      });
    }

    clientData.lastRequestTime = now;
    requestMap.set(clientIp, clientData);

    next();
  };
};

/**
 * Specifically configured Rate Limiter for Bulk Log Uploads
 * Allows max 5 bulk uploads per IP per 15 minutes, with a 5-second mandatory cooldown between uploads.
 */
export const bulkUploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,                   // Max 5 bulk upload requests
  cooldownMs: 5000,         // 5 second cooldown between uploads
  message: 'Bulk ingestion rate limit reached.'
});
