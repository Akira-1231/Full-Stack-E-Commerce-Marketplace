function isInCooldown(lastSentAt, cooldownMinutes) {
    if (!lastSentAt) return false;

    const now = new Date();
    return now - lastSentAt < cooldownMinutes * 60 * 1000;
}

module.exports = { isInCooldown };
