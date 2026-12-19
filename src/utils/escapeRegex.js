// So a search like "Kathmandu (Kalanki)" is treated as plain text, not a pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

module.exports = escapeRegex
