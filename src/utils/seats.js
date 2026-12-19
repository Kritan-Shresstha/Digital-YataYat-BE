// Seats are laid out 2 + 2 across: 1A 1B | 1C 1D, 2A 2B | 2C 2D ...
const SEAT_LETTERS = ['A', 'B', 'C', 'D']

const generateSeatLabels = (totalSeats) => {
    const labels = []
    for (let i = 0; i < totalSeats; i++) {
        labels.push(`${Math.floor(i / 4) + 1}${SEAT_LETTERS[i % 4]}`)
    }
    return labels
}

module.exports = { generateSeatLabels }
