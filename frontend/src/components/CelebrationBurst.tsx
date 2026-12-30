export function CelebrationBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const pieces = ['⭐', '✨', '🎉', '🌟', '💜', '🌈', '⭐', '✨', '🎊', '💫'];

  return (
    <div className="celebration-burst" aria-hidden="true">
      {pieces.map((emoji, idx) => (
        <span
          key={idx}
          className="confetti-piece"
          style={{
            left: `${8 + idx * 9}%`,
            animationDelay: `${(idx % 4) * 0.14}s`,
          }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}
