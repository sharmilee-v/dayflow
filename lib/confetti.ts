export async function celebrate() {
  try {
    const confetti = (await import("canvas-confetti")).default;
    const colors = ["#7c5cff", "#ff5cc8", "#ff8a3d", "#3ddc97", "#f5f2ff"];
    confetti({
      particleCount: 70,
      spread: 74,
      startVelocity: 34,
      gravity: 0.9,
      scalar: 0.85,
      ticks: 160,
      origin: { x: 0.5, y: 0.72 },
      colors,
      disableForReducedMotion: true,
    });
  } catch {
    // Confetti is a nice-to-have.
  }
}

export async function bigCelebration() {
  try {
    const confetti = (await import("canvas-confetti")).default;
    const colors = ["#7c5cff", "#ff5cc8", "#ff8a3d", "#3ddc97"];
    confetti({
      particleCount: 130,
      spread: 100,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.65 },
      colors,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore.
  }
}
